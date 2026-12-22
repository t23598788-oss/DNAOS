// One-off: re-runs the completeness check + price quote for an existing
// awaiting_info event without waiting for the customer to send another
// message — used to catch up backlog while iterating on tryCompleteAwaitingEvent.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.43.4"
import { tryCompleteAwaitingEvent } from "../line-webhook-v2/engines/event-followup.ts"
import { sendLinePush } from "../_shared/line-send.ts"

Deno.serve(async (req) => {
  const expected = Deno.env.get('RECONCILE_CRON_SECRET')
  const got = req.headers.get('x-reconcile-secret')
  if (!expected || got !== expected) return new Response('unauthorized', { status: 401 })

  const { userId } = await req.json()
  if (!userId) return Response.json({ error: 'userId required' }, { status: 400 })

  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  const reply = await tryCompleteAwaitingEvent(supabase, userId, "")

  let delivery: Record<string, unknown> | null = null
  if (reply) {
    // Central send: contact lifecycle + OA gate, per-OA credential, evidence.
    const sent = await sendLinePush(supabase, {
      to: userId,
      messages: [{ type: 'text', text: reply }],
      contactUserId: userId,
      source: 'trigger-complete',
    })
    delivery = {
      ok: sent.ok,
      blocked: sent.blocked ?? false,
      delivery_status: sent.deliveryStatus ?? null,
      external_account_id: sent.externalAccountId ?? null,
      error: sent.error ?? null,
    }
  }

  return Response.json({ reply, delivery })
})
