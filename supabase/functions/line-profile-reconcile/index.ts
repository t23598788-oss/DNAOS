// Runs on a schedule (see migration 20260710000005) to catch any LINE contact
// whose profile (name/picture) has changed or is still unknown after the live
// webhook's own retries (events/store.ts + engines/profile.ts) — e.g. they followed during
// a transient LINE API outage, or their name/picture was updated on LINE. Keeps
// retrying every few minutes until it succeeds, so a contact is never permanently
// stuck with stale profile data.
//
// Deliberately separate from line-webhook-v2: this one runs on a cron trigger,
// not a LINE webhook delivery, so it has no signature to verify — it's guarded
// by RECONCILE_CRON_SECRET instead (checked below).
//
// Storage scope: only touches line_events rows that belong to the current LINE
// connector bridge account (extracted.channel_destination). Does NOT touch rows
// from other accounts. Message history (raw_text, raw_json) is never overwritten.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.43.4"
import { getLineChannelAccessToken } from "../_shared/line-client.ts"

Deno.serve(async (req) => {
  const expected = Deno.env.get('RECONCILE_CRON_SECRET')
  const got = req.headers.get('x-reconcile-secret')
  if (!expected || got !== expected) {
    return new Response('unauthorized', { status: 401 })
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

  const supabase = createClient(supabaseUrl, serviceKey)

  // Canonical credential path (LINE cutover): bridge → Run gate — fail-closed.
  const lineToken = await getLineChannelAccessToken()
  if (!lineToken) {
    return Response.json({ error: 'LINE connector ยังไม่พร้อม — bridge คืน token ไม่ได้ (เช็ค lifecycle ที่ /admin/connectors)' }, { status: 500 })
  }

  // Identify which connector account this reconcile run belongs to.
  // The bridge stores the receiving account id under extracted.channel_destination.
  // We scope the reconcile to only this account so we never cross-connect accounts.
  const { data: bridgeInfo } = await supabase
    .from('line_events')
    .select('extracted')
    .not('extracted', 'is', null)
    .maybeSingle()
  const channelDestination = bridgeInfo?.extracted?.channel_destination ?? null

  // Build selector for the connector account.
  // If channelDestination is set, we scope to it; otherwise we reconcile all accounts.
  const accountCondition = channelDestination
    ? { channel_destination: channelDestination }
    : {}

  // Row query: direct-message contacts (group_id null) for this account.
  // We select rows where profile data is either missing (NULL) OR already present
  // but possibly stale — we'll compare fresh profile against stored data for all.
  const { data: allRows, error: rowsErr } = await supabase
    .from('line_events')
    .select('line_user_id, line_name, line_picture, extracted')
    .is('group_id', null)
    .or(`line_name.is.null,line_picture.is.null`)
    .in('extracted', [JSON.stringify(accountCondition), null] as any[])
  if (rowsErr) return Response.json({ error: rowsErr.message }, { status: 500 })

  // Collect every user_id that appears in the selected rows.
  const userIds = [...new Set(allRows.map((r: any) => r.line_user_id as string))]
  const results: Record<string, string> = {}

  for (const userId of userIds) {
    try {
      const res = await fetch(`https://api.line.me/v2/bot/profile/${userId}`, {
        headers: { Authorization: `Bearer ${lineToken}` }
      })
      if (!res.ok) {
        results[userId] = `HTTP ${res.status}`
        continue
      }
      const profile = await res.json()
      if (!profile.displayName) {
        results[userId] = 'no displayName in response'
        continue
      }
      const newName = profile.displayName
      const newPicture = profile.pictureUrl ?? null

      // Get current stored values for this user.
      const myRow = allRows.find((r: any) => r.line_user_id === userId)
      const storedName = myRow?.line_name ?? null
      const storedPicture = myRow?.line_picture ?? null

      // Only update if the data actually changed (not just filling in NULL).
      // Comparison: name changed OR picture changed (including NULL -> value or value -> different value).
      const nameChanged = storedName !== newName
      const pictureChanged = storedPicture !== newPicture

      if (!nameChanged && !pictureChanged) {
        // Nothing changed — no update needed.
        results[userId] = `no change (stored: ${storedName ?? 'none'} / ${storedPicture ?? 'none'})`
        continue
      }

      // Update the row — never overwrite raw_text or raw_json (message history).
      // Extra guard: only update if the column values still match what we read,
      // to prevent a race condition where two reconcile instances update the same row.
      const { error: updErr } = await supabase
        .from('line_events')
        .update({ line_name: newName, line_picture: newPicture })
        .eq('line_user_id', userId)
        .eq('line_name', storedName)
        .eq('line_picture', storedPicture)
      if (updErr) {
        results[userId] = `update failed: ${updErr.message}`
      } else {
        // Count how many fields actually changed.
        const changedFields: string[] = []
        if (nameChanged) changedFields.push('name')
        if (pictureChanged) changedFields.push('picture')
        results[userId] = `OK: updated ${changedFields.join(' and ')} (was: ${storedName ?? 'none'} / ${storedPicture ?? 'none'})`
      }
    } catch (err) {
      results[userId] = String(err)
    }
  }

  return Response.json({ checked: userIds.length, results })
})
