import type { HandlerContext } from "../events/types.ts"
import { saveEvent } from "../events/store.ts"
import { applyContactState } from "../../_shared/contact-state.ts"

export async function handleUnfollow(ctx: HandlerContext): Promise<void> {
  const saved = await saveEvent(ctx.supabase, {
    event:   ctx.event,
    userId:  ctx.userId,
    groupId: ctx.groupId,
    channelDestination: ctx.channelDestination,
    channelAccessToken: ctx.channelAccessToken,
    rawType: "unfollow",
    rawText: "unfollow",
  })

  // LINE sends `unfollow` when the contact blocks this OA. The state becomes
  // BLOCKED and every sender (webhook, cron, workspace, admin) is suspended for
  // this OA through public.channel_send_permission. The event row itself is
  // kept untouched as the historical evidence.
  await applyContactState(ctx.supabase, {
    externalAccountId: ctx.channelDestination ?? null,
    contactUserId: ctx.userId,
    eventType: "unfollow",
    isUnblocked: false,
    eventAt: new Date(ctx.event.timestamp).toISOString(),
    lineEventId: saved?.id ?? null,
  })
}
