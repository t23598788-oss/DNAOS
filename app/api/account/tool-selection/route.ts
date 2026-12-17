import { NextRequest, NextResponse } from "next/server"
import { requireAuth } from "@/core/auth/requireAuth"
import { ANY_AUTHENTICATED, getAccessToken, resolveActorProfileId } from "@/core/auth/session"
import { WORKSPACE_TOOLS } from "@/app/plugins/workspaceTools"
import {
  loadWorkspaceToolSelection,
  saveWorkspaceToolSelection,
} from "@/core/config/workspace-tool-settings"

/**
 * รายการเครื่องมือที่บัญชีนี้เลือกเปิดใช้ — เก็บใน app_configs
 * (กลไกการตั้งค่าบัญชีเดิม) โดย key มาจาก session เท่านั้น
 *
 * - ไม่มีการยืนยันตัวตนใหม่: ใช้ requireAuth/getAccessToken ตัวเดิม
 * - ไม่รับ account key จาก client จึงอ่าน/เขียนข้ามบัญชีไม่ได้
 * - เก็บเฉพาะ id ของเครื่องมือที่รู้จัก ไม่เก็บ credential ใด ๆ
 */

const KNOWN_TOOL_IDS = new Set(WORKSPACE_TOOLS.map((tool) => tool.id))

function sanitizeTools(input: unknown): string[] | null {
  // ไม่ยอมรับ body ที่ไม่ใช่ array — กันการล้างรายการเดิมโดยไม่ตั้งใจ
  if (!Array.isArray(input)) return null
  const seen = new Set<string>()
  for (const value of input) {
    if (typeof value === "string" && KNOWN_TOOL_IDS.has(value)) seen.add(value)
  }
  return [...seen]
}

export async function GET() {
  const auth = await requireAuth(ANY_AUTHENTICATED)
  if (auth instanceof NextResponse) return auth

  try {
    const tools = await loadWorkspaceToolSelection(resolveActorProfileId(auth))
    return NextResponse.json({ ok: true, tools })
  } catch {
    return NextResponse.json(
      { ok: false, error: "TOOL_SELECTION_READ_FAILED" },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  const auth = await requireAuth(ANY_AUTHENTICATED)
  if (auth instanceof NextResponse) return auth

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: "INVALID_JSON" }, { status: 400 })
  }

  const tools = sanitizeTools((body as { tools?: unknown } | null)?.tools)
  if (tools === null) {
    return NextResponse.json({ ok: false, error: "INVALID_TOOLS" }, { status: 400 })
  }

  const token = await getAccessToken()
  if (!token) {
    return NextResponse.json({ ok: false, error: "NO_ACCESS_TOKEN" }, { status: 401 })
  }

  const ownerId = resolveActorProfileId(auth)

  try {
    await saveWorkspaceToolSelection(token, ownerId, tools)
  } catch {
    return NextResponse.json(
      { ok: false, error: "TOOL_SELECTION_WRITE_FAILED" },
      { status: 500 }
    )
  }

  // ยืนยันผลจริงก่อนตอบสำเร็จ — ไม่รายงานสำเร็จเพียงเพราะ write ไม่ throw
  try {
    const saved = await loadWorkspaceToolSelection(ownerId)
    const matches =
      saved.length === tools.length && tools.every((id) => saved.includes(id))
    if (!matches) {
      return NextResponse.json(
        { ok: false, error: "TOOL_SELECTION_UNCONFIRMED" },
        { status: 500 }
      )
    }
    return NextResponse.json({ ok: true, tools: saved })
  } catch {
    return NextResponse.json(
      { ok: false, error: "TOOL_SELECTION_READ_FAILED" },
      { status: 500 }
    )
  }
}
