/**
 * GET /api/connectors/oauth/callback/[slug]
 *
 * บริการภายนอก redirect กลับมาที่นี่พร้อม ?code=...&state=<connector_id>.<nonce>
 * แลก code เป็น access_token ที่ token_url จริง แล้วบันทึกกลับ ผูกกับ Core อัตโนมัติ
 *
 * P0 SECURITY CLOSURE (2026-11-30):
 *   1. ต้องเป็นมนุษย์คนเดิมกับที่กด Connect (ADMIN_TIER หรือเจ้าของ connector
 *      รายบุคคลนั้นจริง ๆ — ไม่ใช่ใครก็ได้ที่ถือ code)
 *   2. state ต้องตรงกับคุกกี้ httpOnly ที่ authorize route ออกให้ "ผู้ใช้คนนี้"
 *      สำหรับ "connector นี้" (id + nonce ที่เทียบแบบ timing-safe)
 *   3. state มีอายุ 10 นาที และใช้ได้ครั้งเดียว — คุกกี้ถูกล้างก่อนเริ่มแลก token
 *      จึง replay callback เดิมไม่ได้
 *
 * WORKSPACE GMAIL PLUGIN (2026-12-10): connector รายบัญชีใช้ redirect_uri ของ
 * OAuth app เดิม (path เดียวที่ลงทะเบียนไว้กับ Google) — จึง resolve connector
 * จาก state cookie ที่ตรวจแล้ว ไม่ใช่จาก slug ใน URL แล้วยืนยันว่า path ของ
 * คำขอนี้ตรงกับ redirect_uri ของ connector นั้นจริง. ผู้ใช้ที่ไม่ได้ถือ
 * connector จะถูกปฏิเสธก่อนแตะ token เสมอ.
 *
 * หลังแลก token สำเร็จ: ถ้า connector ประกาศ `config.identity_url` ไว้ จะยืนยัน
 * ตัวตนบัญชีต้นทาง (Google: users/me/profile) แล้วบันทึกความสัมพันธ์กับ
 * Canonical User ผ่าน connect_external_accounts.owner_user_id + audit_logs —
 * ไม่คัดลอกข้อมูล ไม่เก็บ token ลง audit.
 */

import { NextRequest, NextResponse } from "next/server"
import { recordConnectorTest, updateConnector, getConnectorById } from "@/gateway/connectors"
import { getConnector } from "@/core/connector-loader"
import { getAuthedUser, ADMIN_TIER } from "@/core/auth/session"
import {
  OAUTH_RETURN_COOKIE,
  OAUTH_STATE_COOKIE,
  isAllowedOAuthReturnPath,
  peekOAuthState,
  verifyOAuthState,
} from "@/core/auth/oauthState"
import { canManageOAuthConnector, platformCredentialRef } from "@/engines/connect/platformAccounts"
import { GMAIL_PROFILE_URL, gmailMailboxOwner, hasOnlyGmailReadScope, resolveGmailOAuthApp } from "@/engines/connect/gmailAccountOAuth"
import { verifiedGmailIdentity } from "@/engines/connect/platformAccounts"
import { supabaseServiceRole } from "@/services/supabase/queries"

type Params = { params: Promise<{ slug: string }> }

const DEFAULT_RETURN_PATH = "/admin/connectors"

function withQuery(path: string, params: Record<string, string>): string {
  const url = new URL(path, "https://placeholder.invalid")
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value)
  return `${url.pathname}${url.search}`
}

export async function GET(req: NextRequest, { params }: Params) {
  // 1 — identity of the human finishing the flow (checked before any DB work).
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
  const url = new URL(req.url)
  const code = url.searchParams.get("code")
  const state = url.searchParams.get("state")
  const oauthError = url.searchParams.get("error")

  // Connector ที่ state cookie อ้างถึง (ยังไม่ถือว่าผ่าน — แค่ใช้เลือกแถวที่จะตรวจ)
  const stateCookie = peekOAuthState(req.cookies.get(OAUTH_STATE_COOKIE)?.value ?? null)
  let connector = stateCookie ? await getConnectorById(stateCookie.c) : null
  if (!connector || connector.auth_type !== "oauth") {
    connector = await getConnector(db, slug)
  }

  if (!connector || connector.auth_type !== "oauth") {
    return NextResponse.json({ error: "ไม่พบ OAuth Connector นี้" }, { status: 404 })
  }

  // คำขอต้องมาจาก path ของ redirect_uri ที่ connector นั้นประกาศไว้จริง
  const declaredRedirect = typeof connector.config?.redirect_uri === "string" ? connector.config.redirect_uri : ""
  if (declaredRedirect) {
    let declaredPath: string | null = null
    try {
      declaredPath = new URL(declaredRedirect).pathname
    } catch {
      declaredPath = null
    }
    if (declaredPath !== req.nextUrl.pathname) {
      console.log("[TRACE-OAUTH-CALLBACK-PATH-MISMATCH]", { connector: connector.slug, path: req.nextUrl.pathname })
      return NextResponse.json({ error: "callback path ไม่ตรงกับ redirect_uri ของ connector นี้" }, { status: 400 })
    }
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

  // Account connectors require the registry owner; platform connectors retain the admin rule.
  if (!(await canManageOAuthConnector(db, connector, user.id, ADMIN_TIER.includes(user.role)))) {
    console.log("[TRACE-OAUTH-CALLBACK-DENY]", { connector: connector.slug, userId: user.id })
    return NextResponse.json({ error: "ไม่ได้รับอนุญาตให้เชื่อมต่อ Connector นี้" }, { status: 403 })
  }

  const requestedReturn = req.cookies.get(OAUTH_RETURN_COOKIE)?.value ?? null
  const returnPath = isAllowedOAuthReturnPath(requestedReturn) ? requestedReturn : DEFAULT_RETURN_PATH
  const connectorSlug = typeof connector.slug === "string" ? connector.slug : slug

  // Single-use: the state is consumed before any exchange, so a replayed callback
  // (same code/state) finds no cookie and is rejected above.
  const consumeState = <T extends NextResponse>(response: T): T => {
    response.cookies.set(OAUTH_STATE_COOKIE, "", { maxAge: 0, path: "/" })
    response.cookies.set(OAUTH_RETURN_COOKIE, "", { maxAge: 0, path: "/" })
    return response
  }

  if (oauthError) {
    await recordConnectorTest(connector.id, { ok: false, error: `บริการภายนอกปฏิเสธ: ${oauthError}` })
    return consumeState(NextResponse.redirect(new URL(withQuery(returnPath, { error: "oauth_denied" }), req.url)))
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
  const redirectUri = config.redirect_uri as string

  // OAuth app credentials (client_secret) ของ connector รายบัญชีถูกอ้างผ่าน
  // config.app_connector_id — ไมคัดลอก secret ลงหลายแถว และไม่ส่งออกไปที่ใด.
  const accountGmail = config.provider === "gmail" && typeof config.app_connector_id === "string"
  let clientSecret = !accountGmail && typeof secret.client_secret === "string" ? secret.client_secret : ""
  if (!accountGmail && !clientSecret && typeof config.app_connector_id === "string" && config.app_connector_id) {
    const app = await getConnectorById(config.app_connector_id)
    const appSecret = (app?.secret ?? {}) as Record<string, unknown>
    if (typeof appSecret.client_secret === "string") clientSecret = appSecret.client_secret
  }

  const gmailError = (error: string) => consumeState(NextResponse.redirect(
    new URL(withQuery("/workspace/plugins?plugin=gmail", { error }), req.url),
  ))
  const gmailAccount = accountGmail ? await gmailMailboxOwner(db, connector.slug, user.id) : null
  if (accountGmail) {
    const app = await resolveGmailOAuthApp(db).catch(() => null)
    if (!gmailAccount || config.owner_user_id !== user.id ||
        !app || app.id !== config.app_connector_id || app.config.client_id !== clientId ||
        app.config.token_url !== tokenUrl || app.config.redirect_uri !== redirectUri ||
        !hasOnlyGmailReadScope(config.scope)) return gmailError("gmail_account_not_authorized")
    clientSecret = app.secret.client_secret
  }

  if (!tokenUrl || !clientId || !clientSecret) {
    return consumeState(
      NextResponse.json(
        { error: "Connector นี้ยังไม่ครบ config: ต้องมี token_url, client_id, client_secret" },
        { status: 400 }
      )
    )
  }

  const successRedirect = new URL(withQuery(returnPath, { connected: connectorSlug }), req.url)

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
      if (accountGmail) return gmailError("token_exchange_failed")
      const body = await tokenRes.text()
      await recordConnectorTest(connector.id, { ok: false, error: `แลก token ไม่สำเร็จ: HTTP ${tokenRes.status} ${body.slice(0, 200)}` })
      return consumeState(NextResponse.redirect(new URL(withQuery(returnPath, { error: "token_exchange_failed" }), req.url)))
    }

    const tokenBody = await tokenRes.json()
    const expiresAt = tokenBody.expires_in
      ? new Date(Date.now() + Number(tokenBody.expires_in) * 1000).toISOString()
      : undefined

    if (accountGmail && gmailAccount) {
      if (!hasOnlyGmailReadScope(tokenBody.scope) || typeof tokenBody.access_token !== "string" ||
          !tokenBody.access_token || !expiresAt) return gmailError("gmail_read_scope_required")
      const profile = await fetch(GMAIL_PROFILE_URL, {
        headers: { Authorization: `Bearer ${tokenBody.access_token}` },
        signal: AbortSignal.timeout(8000),
      })
      const identity = profile.ok ? await profile.json() : null
      const email = typeof identity?.emailAddress === "string" ? identity.emailAddress.trim().toLowerCase() : ""
      const priorIdentity = verifiedGmailIdentity(gmailAccount)
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
          (priorIdentity && priorIdentity.email !== email)) return gmailError("gmail_identity_mismatch")
      const refreshToken = tokenBody.refresh_token ?? (priorIdentity ? secret.refresh_token : null)
      if (typeof refreshToken !== "string" || !refreshToken) return gmailError("gmail_refresh_not_granted")

      // The existing primary key (provider, external_account_id) rejects a
      // mailbox already registered to a different account.
      const verifiedAt = new Date().toISOString()
      const linked = await db.from("connect_external_accounts").update({
        external_account_id: email,
        label: email,
        config: { ...gmailAccount.config, app_connector_id: config.app_connector_id, identity_source: "users/me/profile",
          identity_email: email, identity_verified_at: verifiedAt },
        updated_at: verifiedAt,
      }).eq("provider", "gmail").eq("owner_user_id", user.id)
        .eq("credential_ref", platformCredentialRef(connector.slug))
        .eq("external_account_id", gmailAccount.externalAccountId)
        .select("external_account_id").maybeSingle()
      if (linked.error || !linked.data) return gmailError("gmail_mailbox_already_linked")
      await updateConnector(connector.id, {
        config: { granted_scope: tokenBody.scope },
        secret: { access_token: tokenBody.access_token, refresh_token: refreshToken, expires_at: expiresAt },
      })
      await recordConnectorTest(connector.id, { ok: true })
      return consumeState(NextResponse.redirect(successRedirect))
    }

    await updateConnector(connector.id, {
      secret: {
        access_token: tokenBody.access_token,
        refresh_token: tokenBody.refresh_token ?? secret.refresh_token,
        expires_at: expiresAt,
      },
    })

    // ── ตัวตนบัญชีต้นทาง (เฉพาะ connector ที่ประกาศ identity_url ไว้) ────────
    // Google: https://www.googleapis.com/gmail/v1/users/me/profile → emailAddress
    // ล้มเหลว = ไม่บันทึกความสัมพันธ์ (fail closed) และไม่ทำให้ Connect ล้มทั้งกระบวน
    let identityEmail: string | null = null
    let identityNote: string | null = null
    const identityUrl = typeof config.identity_url === "string" ? config.identity_url : ""
    if (identityUrl && typeof tokenBody.access_token === "string") {
      try {
        const identRes = await fetch(identityUrl, {
          headers: { Authorization: `Bearer ${tokenBody.access_token}` },
        })
        if (!identRes.ok) {
          identityNote = `identity HTTP ${identRes.status}`
        } else {
          const ident = await identRes.json()
          const raw = typeof ident?.emailAddress === "string" ? ident.emailAddress.trim().toLowerCase() : ""
          identityEmail = raw && raw.includes("@") ? raw : null
          if (!identityEmail) identityNote = "identity response ไม่มี emailAddress"
        }
      } catch {
        identityNote = "identity request ล้มเหลว"
      }
    }

    if (identityEmail) {
      // ความสัมพันธ์กับ Canonical User: แถว Connect ที่ถือ connector นี้ = ผู้ใช้ที่ลงชื่อ
      // (owner_user_id อ้าง auth.users.id ซึ่งเป็น canonical profile id เดียวกัน)
      const { data: ownRow } = await db
        .from("connect_external_accounts")
        .select("external_account_id, owner_user_id, credential_ref")
        .eq("credential_ref", platformCredentialRef(connector.slug))
        .maybeSingle()

      if (ownRow && ownRow.owner_user_id && ownRow.owner_user_id !== user.id) {
        // ห้ามย้ายแถวของบัญชีอื่นมาที่ผู้ใช้นี้
        identityNote = "ACCOUNT_OWNED_BY_ANOTHER_USER"
      } else if (ownRow) {
        const { data: taken } = await db
          .from("connect_external_accounts")
          .select("external_account_id, owner_user_id")
          .eq("provider", String(config.provider ?? ""))
          .eq("external_account_id", identityEmail)
          .maybeSingle()
        if (taken && taken.owner_user_id && taken.owner_user_id !== user.id) {
          identityNote = "EMAIL_LINKED_TO_ANOTHER_USER"
        } else {
          const { error: updErr } = await db
            .from("connect_external_accounts")
            .update({
              external_account_id: identityEmail,
              label: identityEmail,
              config: {
                ...(config.provider ? { provider: config.provider } : {}),
                identity_verified_at: new Date().toISOString(),
                identity_source: "users/me/profile",
                identity_email: identityEmail,
              },
              updated_at: new Date().toISOString(),
            })
            .eq("credential_ref", platformCredentialRef(connector.slug))
            .eq("owner_user_id", user.id)
          if (updErr) identityNote = "IDENTITY_LINK_WRITE_FAILED"
        }
      } else {
        identityNote = "CONNECT_ACCOUNT_ROW_MISSING"
      }

      await db.from("audit_logs").insert({
        entity_type: "connector",
        entity_id: connector.slug,
        action: "oauth_identity_verified",
        field: "external_account_id",
        actor_user_id: user.id,
        new_value: JSON.stringify({
          value: { external_account_id: identityEmail },
          evidence: {
            actor: `user:${user.id}`,
            connector_slug: connector.slug,
            identity_source: "users/me/profile",
            identity_url: identityUrl,
            note: identityNote,
          },
        }),
        created_at: new Date().toISOString(),
      })
    }

    await recordConnectorTest(connector.id, { ok: true })
    console.log("[TRACE-OAUTH-CONNECTED]", {
      connector: connector.slug,
      completedBy: user.id,
      identityVerified: Boolean(identityEmail),
    })
    return consumeState(NextResponse.redirect(successRedirect))
  } catch (e) {
    if (accountGmail) return gmailError("gmail_connection_unavailable")
    const msg = e instanceof Error ? e.message : String(e)
    await recordConnectorTest(connector.id, { ok: false, error: msg })
    return consumeState(NextResponse.redirect(new URL(withQuery(returnPath, { error: "exception" }), req.url)))
  }
}
