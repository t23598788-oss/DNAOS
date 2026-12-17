/**
 * POST /api/admin/connectors/[id]/enable — body: { enabled: boolean }
 *
 * ขั้นที่ 4 ของ lifecycle: Connect → Register → Test → Enable
 * ต้องกดเองเสมอ ระบบไม่ auto-enable ให้แม้ Test จะผ่านแล้ว
 */

import { NextRequest, NextResponse } from "next/server"
import { requireAuth } from "@/core/auth/requireAuth"
import { ADMIN_TIER } from "@/core/auth/session"
import { resolveAdminReadScope, denyUnscoped, isOwnerVisible } from "@/app/api/admin/_lib/read-scope"
import { setConnectorEnabled, redactConnector } from "@/gateway/connectors"

type Params = { params: Promise<{ id: string }> }

export async function POST(req: NextRequest, { params }: Params) {
  const auth = await requireAuth(ADMIN_TIER)
  if (auth instanceof NextResponse) return auth

  const ctx = await resolveAdminReadScope(auth)
  const denied = denyUnscoped(ctx)
  if (denied) return denied

  // Platform-safe: visible if companyIds is null (super_admin)
  // org admins must have overlap with visible companies. For routes without a target company column, this passes.
  if (!isOwnerVisible(ctx, null)) return NextResponse.json({ error: "ไม่มีสิทธิ์เห็นข้อมูลนี้" }, { status: 403 })

  const { id } = await params

  try {
    const body = await req.json().catch(() => ({}))
    const enabled = Boolean(body.enabled)
    const connector = await setConnectorEnabled(id, enabled)
    return NextResponse.json({ connector: redactConnector(connector) })
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    return NextResponse.json({ error: msg }, { status: 400 })
  }
}
