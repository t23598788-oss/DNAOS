import Link from "next/link"
import { requireAuthPage } from "@/core/auth/requireAuthPage"
import { supabaseAdmin } from "@/services/supabase/queries"

/**
 * /account/line-oa — LINE OA Settings ของบัญชีที่กำลังใช้งาน (read-only)
 *
 * หน้านี้ไม่ได้สร้างระบบใหม่: อ่านตาราง/ฟังก์ชันเดิมที่ผูกเจ้าของด้วย
 * owner_user_id อยู่แล้ว และแสดงเฉพาะแถวของ session นี้เท่านั้น
 *   - public.line_channels                  (owner_user_id)
 *   - public.connect_external_accounts      (owner_user_id, provider='line')
 *   - public.conversations                  (owner_user_id, channel_type='LINE')
 *   - public.line_workspace_messages_for_owner(uuid, int)  (ข้อความล่าสุด)
 *
 * ไม่เขียน DB, ไม่แก้ credential, ไม่เปลี่ยน business logic — การเชื่อม/หมุน
 * credential ยังทำที่หน้าผู้ดูแลเดิม (/admin/connectors) ตามสิทธิ์เดิม
 */

interface ChannelRow {
  channel_id: string
  label: string | null
  token_verified_at: string | null
}

interface CanonicalAccountRow {
  external_account_id: string
  label: string | null
  credential_ref: string | null
}

interface ConversationRow {
  external_account_id: string | null
}

interface WorkspaceMessage {
  conversation_id: string
  external_account_id: string | null
  body_text: string | null
  direction: string | null
  message_type: string | null
  occurred_at: string | null
  status: string | null
}

export default async function LineOaSettingsPage() {
  const user = await requireAuthPage("/account/line-oa")
  const db = supabaseAdmin()

  const [{ data: channelData }, { data: accountData }, { data: conversationData }] =
    await Promise.all([
      db.from("line_channels").select("channel_id, label, token_verified_at").eq("owner_user_id", user.id),
      db
        .from("connect_external_accounts")
        .select("external_account_id, label, credential_ref")
        .eq("provider", "line")
        .eq("owner_user_id", user.id),
      db
        .from("conversations")
        .select("external_account_id")
        .eq("owner_user_id", user.id)
        .eq("channel_type", "LINE"),
    ])

  const channels = (channelData ?? []) as ChannelRow[]
  const accounts = (accountData ?? []) as CanonicalAccountRow[]
  const conversations = (conversationData ?? []) as ConversationRow[]

  // ข้อความล่าสุดจากฟังก์ชันเดิม (สูงสุด 50 แถวตาม contract ของฟังก์ชัน)
  const { data: messageData, error: messageError } = await db.rpc(
    "line_workspace_messages_for_owner",
    { p_owner_user_id: user.id, p_limit: 50 },
  )
  const messages = (Array.isArray(messageData) ? messageData : []) as WorkspaceMessage[]

  const accountByChannel = new Map(accounts.map((a) => [a.external_account_id, a]))
  const conversationCount = new Map<string, number>()
  for (const c of conversations) {
    const key = c.external_account_id ?? ""
    conversationCount.set(key, (conversationCount.get(key) ?? 0) + 1)
  }
  const messageCount = new Map<string, number>()
  const latestMessage = new Map<string, string>()
  for (const m of messages) {
    const key = m.external_account_id ?? ""
    messageCount.set(key, (messageCount.get(key) ?? 0) + 1)
    if (m.occurred_at && !latestMessage.has(key)) latestMessage.set(key, m.occurred_at)
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="w-full max-w-2xl">
        <div className="bg-ui-surface rounded-xl shadow-sm border border-ui-border px-6 py-7">
          <header className="mb-6">
            <div className="text-[10px] font-bold tracking-[0.2em] text-ui-ink-muted uppercase mb-2">
              DNA OS
            </div>
            <h1 className="text-xl font-semibold text-ui-ink leading-tight">ตั้งค่า LINE OA</h1>
            <p className="mt-1.5 text-xs text-ui-ink-muted">
              ช่องทาง LINE OA ที่ผูกกับบัญชี {user.email} — อ่านจาก owner_user_id ของบัญชีนี้เท่านั้น
            </p>
          </header>

          {channels.length === 0 && (
            <div className="text-xs text-ui-ink-secondary bg-ui-surface-tip border border-ui-border rounded-lg px-3 py-2 mb-5">
              ยังไม่มี LINE OA ที่ผูกกับบัญชีนี้ — การเชื่อมช่องทางยังใช้หน้าผู้ดูแลเดิมตามสิทธิ์เดิม
            </div>
          )}

          {channels.map((channel) => {
            const account = accountByChannel.get(channel.channel_id)
            const convs = conversationCount.get(channel.channel_id) ?? 0
            const msgs = messageCount.get(channel.channel_id) ?? 0
            const latest = latestMessage.get(channel.channel_id)
            return (
              <section
                key={channel.channel_id}
                className="border border-ui-border rounded-lg p-4 mb-3 bg-ui-surface"
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <div className="text-xs font-semibold text-ui-ink">{channel.label ?? "LINE OA"}</div>
                    <div className="text-[11px] text-ui-ink-muted break-all">{channel.channel_id}</div>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      account
                        ? "bg-emerald-50 text-emerald-800 border border-emerald-100"
                        : "bg-amber-50 text-amber-800 border border-amber-100"
                    }`}
                  >
                    {account ? "ผูก Connect แล้ว" : "ยังไม่ผูก Connect"}
                  </span>
                </div>

                <dl className="divide-y divide-ui-border">
                  <div className="flex justify-between gap-4 py-1.5">
                    <dt className="text-xs text-ui-ink-secondary">เจ้าของ (owner_user_id)</dt>
                    <dd className="text-xs text-ui-ink break-all text-right">{user.id}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-1.5">
                    <dt className="text-xs text-ui-ink-secondary">ยืนยัน token</dt>
                    <dd className="text-xs text-ui-ink text-right">
                      {channel.token_verified_at ? "ยืนยันแล้ว" : "ยังไม่ยืนยัน"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-1.5">
                    <dt className="text-xs text-ui-ink-secondary">canonical account</dt>
                    <dd className="text-xs text-ui-ink text-right">
                      {account ? account.label ?? account.external_account_id : "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-1.5">
                    <dt className="text-xs text-ui-ink-secondary">credential ref</dt>
                    <dd className="text-xs text-ui-ink text-right break-all">
                      {account?.credential_ref ? "มี (ไม่แสดงค่า)" : "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-1.5">
                    <dt className="text-xs text-ui-ink-secondary">บทสนทนา / ข้อความล่าสุด</dt>
                    <dd className="text-xs text-ui-ink text-right">
                      {convs} บทสนทนา · {msgs} ข้อความ
                      {latest ? ` · ล่าสุด ${new Date(latest).toLocaleString("th-TH")}` : ""}
                    </dd>
                  </div>
                </dl>
              </section>
            )
          })}

          {messageError && (
            <div className="text-[11px] text-ui-ink-muted mb-4">
              อ่านข้อความผ่าน line_workspace_messages_for_owner ไม่ได้ในสภาพแวดล้อมนี้
            </div>
          )}

          <section className="mt-4">
            <h2 className="text-sm font-semibold text-ui-ink mb-2">ข้อความล่าสุดของบัญชีนี้</h2>
            {messages.length === 0 ? (
              <div className="text-xs text-ui-ink-secondary bg-ui-surface-tip border border-ui-border rounded-lg px-3 py-2">
                ยังไม่มีข้อความที่ผูกกับเจ้าของบัญชีนี้
              </div>
            ) : (
              <ul className="divide-y divide-ui-border border border-ui-border rounded-lg">
                {messages.slice(0, 10).map((m, i) => (
                  <li key={`${m.conversation_id}-${i}`} className="px-3 py-2">
                    <div className="flex justify-between gap-3">
                      <span className="text-[11px] text-ui-ink-muted">
                        {m.external_account_id ?? "—"} · {m.direction ?? "-"} · {m.message_type ?? "-"}
                      </span>
                      <span className="text-[11px] text-ui-ink-muted">
                        {m.occurred_at ? new Date(m.occurred_at).toLocaleString("th-TH") : ""}
                      </span>
                    </div>
                    <div className="text-xs text-ui-ink break-words">{m.body_text ?? "(ไม่มีข้อความ)"}</div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <nav className="mt-6 flex flex-col gap-2">
            <Link
              href="/account/settings"
              className="rounded-lg border border-ui-border px-4 py-2.5 text-center text-sm text-ui-ink transition hover:bg-ui-surface-tip"
            >
              กลับการตั้งค่าบัญชี
            </Link>
            <Link
              href="/workspace"
              className="rounded-lg bg-ui-accent px-4 py-2.5 text-center text-sm font-medium text-ui-accent-ink transition hover:brightness-95"
            >
              กลับ Workspace
            </Link>
          </nav>
        </div>
      </div>
    </div>
  )
}
