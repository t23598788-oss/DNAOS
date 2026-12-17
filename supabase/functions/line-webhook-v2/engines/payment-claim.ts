// Payment Verification Engine — Waiting Bank Confirmation (owner, 2026-07-18)
//
// A customer typing "โอนแล้วครับ" with no slip photo previously produced no
// record at all — the claim just vanished into the generic fallback reply.
// Owner's design: "ลูกค้าบางคนแจ้งก่อน เงินจริงเข้าทีหลัง" — the claim itself
// is real evidence worth keeping, distinct from an actual slip (handled by
// engines/ocr-classify.ts + handlers/image.ts). This creates a
// receipt_documents row with NO amount/media (none exists yet) and status
// "waiting_bank_confirmation" — never auto-confirmed, always needs either a
// slip or a human to move it forward, per Rule 72/73/83.
//
// P4b (owner approval 2026-09-24): the row itself now goes through the
// Connect inbound bridge → recordInboundSource (canonical writer + audit) —
// provider tier ไม่ insert business table ตรง อีกต่อไป · claim ไม่มีรูป ⇒
// media_path null + raw_ocr_text เป็นหลักฐาน (Rule 115 Level 1 ·
// verification_level 1 · status waiting_bank_confirmation — closed
// vocabulary ของ canonical writer)
//
// Fail-closed, no fallback: transport/writer failure = ไม่มีแถว = คืน null
// (ของเดิม insert error ก็เงียบหายเหมือนกัน แต่ยังตอบว่า "ระบบกำลังรอ
// ตรวจสอบ" ซึ่งสัญญาเท็จ — รอบนี้ caller จัดการ fallback เอง ไม่สัญญาอะไร
// กับลูกค้าเรื่องที่ไม่มีบันทึกจริง)

import { sendConnectInboundSource } from "../../_shared/connect-inbound.ts"
import { resolveExternalIdentity, resolveLineEventProvenance } from "../../_shared/connect-identity.ts"

const PAYMENT_CLAIM_PATTERN = /(โอน(เงิน)?(ให้)?แล้ว|โอนไปแล้ว|จ่าย(เงิน)?แล้ว|ชำระ(เงิน)?แล้ว)/

export function isPaymentClaim(text: string): boolean {
  return PAYMENT_CLAIM_PATTERN.test(text)
}

export async function tryRecordPaymentClaim(
  supabase: any,
  userId: string,
  text: string,
  lineEventId: string | null,
): Promise<string | null> {
  if (!isPaymentClaim(text)) return null
  if (!lineEventId) return null

  // Canonical Connect identity (connect_identity_current) — the ONE read model
  // every other consumer uses (process-classified-image, receipt-reconcile-sweep).
  // The legacy company_line_links projection is HISTORICAL (migration
  // 20260923000003) and empty for real senders, which silently dropped every
  // payment claim. No company match => fail-closed: no row, no false promise.
  const identity = await resolveExternalIdentity(supabase, "line", userId)
  const companyId = identity?.companyId ?? null
  if (!companyId) return null

  const sourceEvent = await resolveLineEventProvenance(supabase, lineEventId)
  const created = await sendConnectInboundSource({
    channel: "line",
    media_path: null,
    document_type: "transfer_slip",
    status: "waiting_bank_confirmation",
    customer_company_id: companyId,
    raw_ocr_text: text,
    verification_level: 1,
    line_event_id: lineEventId,
    provenance: { provider: "line", received_via: "edge:line-webhook-v2", claim_kind: "text", channel_destination: sourceEvent.channelDestination, external_line_user_id: sourceEvent.lineUserId ?? userId },
  }, "system:line-claim", sourceEvent.ownerUserId)
  if (!created.ok || !created.data) {
    console.error(`[payment-claim] INBOUND_CONNECT_FAILED: ${created.error}`)
    return null // ไม่มีแถวจริง = ไม่สัญญาเรื่อง "กำลังรอตรวจสอบ" กับลูกค้า
  }

  return "รับทราบครับ 🙏 ระบบกำลังรอตรวจสอบยอดเงินเข้า หากมีสลิปโอนเงินรบกวนส่งรูปมาด้วยได้เลยครับ จะได้ตรวจสอบและปิดยอดให้เร็วขึ้นครับ"
}
