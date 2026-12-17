/**
 * GET /api/connectors/oauth/authorize/[slug]
 *
 * ปุ่ม "Connect" ของ OAuth Connector ลิงก์มาที่นี่ — สร้าง authorize_url
 * จาก config ที่กรอกไว้ (authorize_url, client_id, scope, redirect_uri) แล้ว
 * redirect ออกไปหาบริการภายนอกจริง
 *
 * P0 SECURITY CLOSURE (2026-11-30): `state` ไม่ใช่แค่ connector id อีกต่อไป —
 * มันผูกกับ "ผู้เริ่มรายการ" (auth user ที่กด Connect) + nonce สุ่ม + เวลาออก
 * และถูกเก็บฝั่งเซิร์ฟเวอร์ในคุกกี้ httpOnly อายุ 10 นาที. callback จะยอมรับ
 * เฉพาะ state ที่ตรงกับคุกกี้ของผู้ใช้คนเดิม, ยังไม่หมดอายุ และใช้ได้ครั้งเดียว
 * (คุกกี้ถูกล้างทันทีที่เริ่มแลก token) — กันทั้ง CSRF และการใช้ state ซ้ำ.
 */

import { NextRequest, NextResponse } from "next/server"
import { getAuthedUser, ADMIN_TIER } from "@/core/auth/session"
import {
  OAUTH_RETURN_COOKIE,
  OAUTH_STATE_COOKIE,
  OAUTH_STATE_TTL_SECONDS,
  createOAuthState,
  isAllowedOAuthReturnPath,
} from "@/core/auth/oauthState"
import { getConnector } from "@/core/connector-loader"
import { gmailMailboxOwner, hasOnlyGmailReadScope, resolveGmailOAuthApp } from "@/engines/connect/gmailAccountOAuth"
import { canManageOAuthConnector } from "@/engines/connect/platformAccounts"
import { supabaseServiceRole } from "@/services/supabase/queries"

type Params = { params: Promise<{ slug: string }> }

export async function GET(req: NextRequest, { params }: Params) {
  const user = await getAuthedUser()
  if (!user) {
    const loginUrl = new URL("/login", req.url)
    loginUrl.searchParams.set("next", req.nextUrl.pathname)
    return NextResponse.redirect(loginUrl)
  }

  const { slug } = await params
  const db = supabaseServiceRole()
  if (!db) {
    return NextResponse.json({ error: "BACKEND_NOT_CONFIGURED" }, { status: 503 })
  }
  const connector = await getConnector(db, slug)

  if (!connector || connector.auth_type !== "oauth") {
    return NextResponse.json({ error: "ไม่พบ OAuth Connector นี้" }, { status: 404 })
  }

  // Account connectors require the registry owner; platform connectors retain the admin rule.
  if (!(await canManageOAuthConnector(db, connector, user.id, ADMIN_TIER.includes(user.role)))) {
    console.log("[TRACE-OAUTH-AUTHORIZE-DENY]", { connector: connector.slug, userId: user.id })
    return NextResponse.json({ error: "ไม่ได้รับอนุญาตให้เชื่อมต่อ Connector นี้" }, { status: 403 })
  }

  const config = connector.config as Record<string, unknown>
  const authorizeUrl = config.authorize_url as string
  const clientId = config.client_id as string
  const scope = (config.scope as string) ?? ""
  const redirectUri = config.redirect_uri as string

  if (!authorizeUrl || !clientId || !redirectUri) {
    return NextResponse.json(
      { error: "Connector นี้ยังไม่ครบ config: ต้องมี authorize_url, client_id, redirect_uri" },
      { status: 400 }
    )
  }

  if (config.provider === "gmail" && typeof config.app_connector_id === "string") {
    const app = await resolveGmailOAuthApp(db).catch(() => null)
    const account = await gmailMailboxOwner(db, connector.slug, user.id)
    if (!app || app.id !== config.app_connector_id || !account || config.owner_user_id !== user.id ||
        app.config.client_id !== clientId || app.config.authorize_url !== authorizeUrl ||
        app.config.redirect_uri !== redirectUri || !hasOnlyGmailReadScope(scope)) {
      return NextResponse.json({ error: "GMAIL_ACCOUNT_NOT_AUTHORIZED" }, { status: 403 })
    }
  }

  const url = new URL(authorizeUrl)
  url.searchParams.set("client_id", clientId)
  url.searchParams.set("redirect_uri", redirectUri)
  url.searchParams.set("response_type", "code")
  if (scope) url.searchParams.set("scope", scope)

  // state = <connector id>.<nonce>; the nonce + initiator are only in the
  // httpOnly cookie, so a caller cannot fabricate a matching pair.
  const { state, cookieValue } = createOAuthState({ connectorId: connector.id, userId: user.id })
  url.searchParams.set("state", state)

  // Google ต้องการ access_type=offline + prompt=consent เพื่อให้ได้ refresh_token
  // อย่างน่าเชื่อถือจาก code exchange (ไม่งั้น Google คืนแค่ access_token อายุ ~1 ชม.)
  // เงื่อนไขคือ host ของ authorize_url เท่านั้น — ห้าม branch ตาม slug/ชื่อ connector
  // (กฎ lifecycle: ห้าม if/switch ตามตัวตน connector) — provider อื่นไม่ได้รับ 2 พารามิเตอร์นี้
  if (new URL(authorizeUrl).hostname === "accounts.google.com") {
    url.searchParams.set("access_type", "offline")
    url.searchParams.set("prompt", "consent")
  }

  const response = NextResponse.redirect(url.toString())
  response.cookies.set(
    OAUTH_STATE_COOKIE,
    cookieValue,
    {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: OAUTH_STATE_TTL_SECONDS,
    }
  )

  // ปลายทางกลับหลัง consent — รับเฉพาะพาธภายในที่อนุญาต (allowlist) และเก็บใน
  // คุกกี้ httpOnly ของ "ผู้ใช้คนนี้" เท่านั้น; ไม่ส่งผลต่อการตรวจ state
  const requestedReturn = req.nextUrl.searchParams.get("return")
  const returnTo = isAllowedOAuthReturnPath(requestedReturn) ? requestedReturn : null
  response.cookies.set(OAUTH_RETURN_COOKIE, returnTo ?? "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: OAUTH_STATE_TTL_SECONDS,
  })
  console.log("[TRACE-OAUTH-STATE-ISSUED]", { connector: connector.slug, initiator: user.id, hasReturn: Boolean(returnTo) })
  return response
}
