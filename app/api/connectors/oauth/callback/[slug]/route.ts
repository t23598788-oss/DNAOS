/**
 * GET /api/connectors/oauth/callback/[slug]
 *
 * บริการภายนอก redirect กลับมาที่นี่พร้อม ?code=...&state=<connector_id>.<nonce>
 * แลก code เป็น access_token ที่ token_url จริง แล้วบันทึกกลับ ผูกกับ Core อัตโนมัติ
 *
 * P0 SECURITY CLOSURE (2026-11-30):
 *   1. ต้องเป็นมนุษย์ ADMIN_TIER คนเดียวกับที่กด Connect (ไม่ใช่ใครก็ได้ที่ถือ code)
 *   2. state ต้องตรงกับคุกกี้ httpOnly ที่ authorize route ออกให้ "ผู้ใช้คนนี้"
 *      สำหรับ "connector นี้" (id + nonce ที่เทียบแบบ timing-safe)
 *   3. state มีอายุ 10 นาที และใช้ได้ครั้งเดียว — คุกกี้ถูกล้างก่อนเริ่มแลก token
 *      จึง replay callback เดิมไม่ได้
 */

import { NextRequest, NextResponse } from "next/server"
import { recordConnectorTest, updateConnector } from "@/gateway/connectors"
import { getConnector } from "@/core/connector-loader"
import { getAuthedUser, ADMIN_TIER } from "@/core/auth/session"
import { OAUTH_STATE_COOKIE, verifyOAuthState } from "@/core/auth/oauthState"
import { supabaseAdmin } from "@/services/supabase/queries"

type Params = { params: Promise<{ slug: string }> }
export async function GET(req: NextRequest, { params }: Params) {
  // 1 — the connection-secret write path requires the same ADMIN_TIER human as Connect.
  const user = await getAuthedUser()
  if (!user || !ADMIN_TIER.includes(user.role)) {
    const loginUrl = new URL("/login", req.url)
    loginUrl.searchParams.set("next", req.nextUrl.pathname)
    return NextResponse.redirect(loginUrl)
  }

  const { slug } = await params
  const url = new URL(req.url)
  const code = url.searchParams.get("code")
  const state = url.searchParams.get("state")
  const oauthError = url.searchParams.get("error")

  const connector = await getConnector(supabaseAdmin(), slug)

  if (!connector || connector.auth_type !== "oauth") {
    return NextResponse.json({ error: "ไม่พบ OAuth Connector นี้" }, { status: 404 })
  }

  // 2 + 3 — state must match THIS user's unexpired, single-use cookie for THIS connector.
  const verdict = verifyOAuthState({
    rawCookie: req.cookies.get(OAUTH_STATE_COOKIE)?.value ?? null,
    state,
    connectorId: connector.id,
    userId: user.id,
  })
  if (!verdict.ok) {
    console.log("[TRACE-OAUTH-STATE-REJECT]", { connector: connector.slug, reason: verdict.reason })
    return NextResponse.json(
      { error: "state ไม่ตรงกับผู้เริ่มรายการ หรือหมดอายุ — ต้องเริ่ม Connect ใหม่", reason: verdict.reason },
      { status: 400 }
    )
  }

  // Single-use: the state is consumed before any exchange, so a replayed callback
  // (same code/state) finds no cookie and is rejected above.
  const consumeState = <T extends NextResponse>(response: T): T => {
    response.cookies.set(OAUTH_STATE_COOKIE, "", { maxAge: 0, path: "/" })
    return response
  }

  if (oauthError) {
    await recordConnectorTest(connector.id, { ok: false, error: `บริการภายนอกปฏิเสธ: ${oauthError}` })
    return consumeState(NextResponse.redirect(new URL("/admin/connectors?error=oauth_denied", req.url)))
  }

  if (!code) {
    return consumeState(
      NextResponse.json({ error: "ไม่พบ code จากบริการภายนอก" }, { status: 400 })
    )
  }

  const config = connector.config as Record<string, unknown>
  const secret = connector.secret as Record<string, unknown>
  const tokenUrl = config.token_url as string
  const clientId = config.client_id as string
  const clientSecret = secret.client_secret as string
  const redirectUri = config.redirect_uri as string

  if (!tokenUrl || !clientId || !clientSecret) {
    return consumeState(
      NextResponse.json(
        { error: "Connector นี้ยังไม่ครบ config: ต้องมี token_url, client_id, client_secret" },
        { status: 400 }
      )
    )
  }

  try {
    const tokenRes = await fetch(tokenUrl, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri,
        client_id: clientId,
        client_secret: clientSecret,
      }),
    })

    if (!tokenRes.ok) {
      const body = await tokenRes.text()
      await recordConnectorTest(connector.id, { ok: false, error: `แลก token ไม่สำเร็จ: HTTP ${tokenRes.status} ${body.slice(0, 200)}` })
      return consumeState(NextResponse.redirect(new URL("/admin/connectors?error=token_exchange_failed", req.url)))
    }

    const tokenBody = await tokenRes.json()
    const expiresAt = tokenBody.expires_in
      ? new Date(Date.now() + Number(tokenBody.expires_in) * 1000).toISOString()
      : undefined

    await updateConnector(connector.id, {
      secret: {
        access_token: tokenBody.access_token,
        refresh_token: tokenBody.refresh_token ?? secret.refresh_token,
        expires_at: expiresAt,
      },
    })

    await recordConnectorTest(connector.id, { ok: true })
    console.log("[TRACE-OAUTH-CONNECTED]", { connector: connector.slug, completedBy: user.id })
    return consumeState(NextResponse.redirect(new URL("/admin/connectors?connected=" + slug, req.url)))
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    await recordConnectorTest(connector.id, { ok: false, error: msg })
    return consumeState(NextResponse.redirect(new URL("/admin/connectors?error=exception", req.url)))
  }
}
