/**
 * Cloudflare Worker entry point for DNA OS MCP Server.
 *
 * This worker can operate in two modes:
 *
 * Mode A: Reverse Proxy to Origin Server
 * - Forwards MCP requests to an origin server running the Node.js MCP server
 * - Useful for adding Cloudflare CDN, DDoS protection, and custom domain
 * - Origin server handles MCP protocol, this worker handles edge routing
 *
 * Mode B: Native Cloudflare Workers MCP Handler
 * - Handles MCP protocol directly using Workers APIs
 * - Uses Workers KV/D1 for state storage
 * - Uses fetch for outbound DNA OS API calls
 * - More complex but removes need for separate origin server
 *
 * Default: Mode A (reverse proxy) for compatibility with existing MCP server.
 * To use Mode B, set ENVIRONMENT MODE=NATIVE
 *
 * Authentication:
 * - MCP_SERVER_ACCESS_TOKEN: Bearer token for MCP session access
 * - OAuth integration available via oauth.ts (Authorization Code flow)
 *
 * Environment variables (set via wrangler secret put or [vars]):
 * - MCP_SERVER_ACCESS_TOKEN: Bearer token for MCP access
 * - ORIGIN_URL: Origin server URL (Mode A only)
 * - ORIGIN_ACCESS_TOKEN: Token to authenticate to origin (Mode A only)
 * - DNA_OS_BASE_URL: DNA OS API base URL (for Mode B direct calls)
 * - DNA_OS_API_TOKEN: Token for DNA OS API calls (Mode B only)
 * - MCP_OAUTH_CLIENT_ID: OAuth client ID
 * - MODE: "PROXY" (default) or "NATIVE"
 *
 * Custom domain:
 * - After deploying, add custom domain in Cloudflare Dashboard
 * - Or use: npx wrangler pages project create --custom-domain mcp.dnaos.dev
 */

import { createDnaOsMcpServer } from "./server.js"
import { loadConfig, tokenStatus } from "./config.js"
import { loadHttpTransportConfig } from "./httpTransportConfig.js"
import { loadOAuthConfig, validateAccessToken } from "./oauth.js"

export interface Env {
  MCP_SERVER_ACCESS_TOKEN: string
  ORIGIN_URL?: string
  ORIGIN_ACCESS_TOKEN?: string
  DNA_OS_BASE_URL?: string
  DNA_OS_API_TOKEN?: string
  MCP_OAUTH_CLIENT_ID?: string
  MODE?: string
}

/**
 * Handle MCP request in "PROXY" mode (reverse proxy to origin)
 */
async function handleProxyMode(request: Request, env: Env): Promise<Response> {
  const originUrl = env.ORIGIN_URL
  const originToken = env.ORIGIN_ACCESS_TOKEN

  if (!originUrl) {
    return new Response(
      JSON.stringify({ error: { code: "CONFIGURATION_ERROR", message: "ORIGIN_URL not configured" } }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    )
  }

  // Check MCP access token
  const authHeader = request.headers.get("Authorization")
  const presentedToken = authHeader?.startsWith("Bearer ") ? authHeader.slice("Bearer ".length) : ""

  if (!presentedToken || presentedToken !== env.MCP_SERVER_ACCESS_TOKEN) {
    return new Response(
      JSON.stringify({
        error: {
          code: "UNAUTHORIZED",
          message: "Missing or invalid Authorization: Bearer <MCP_SERVER_ACCESS_TOKEN>",
          retryable: false,
        },
      }),
      { status: 401, headers: { "Content-Type": "application/json" } }
    )
  }

  // Check if this is an MCP request
  const url = new URL(request.url)
  if (url.pathname !== "/mcp") {
    return new Response(
      JSON.stringify({ error: { code: "BAD_REQUEST", message: "Only /mcp is served.", retryable: false } }),
      { status: 404, headers: { "Content-Type": "application/json" } }
    )
  }

  // Forward to origin server
  const originRequest = new Request(`${originUrl}/mcp`, {
    method: request.method,
    headers: request.headers,
    body: request.body,
  })

  try {
    const response = await fetch(originRequest)
    return new Response(response.body, {
      status: response.status,
      headers: response.headers,
    })
  } catch (err) {
    return new Response(
      JSON.stringify({
        error: {
          code: "UPSTREAM_ERROR",
          message: err instanceof Error ? err.message : "Origin server error",
          retryable: true,
        },
      }),
      { status: 502, headers: { "Content-Type": "application/json" } }
    )
  }
}

/**
 * Handle MCP request in "NATIVE" mode (handle directly in Workers)
 *
 * NOTE: This is a simplified version. Full implementation would require:
 * - Using Workers KV for session storage (replacing Map<string, Transport>)
 * - Using fetch for DNA OS API calls
 * - Using Web Crypto API for secure token comparison
 * - Implementing Streamable HTTP protocol manually or adapting SDK
 *
 * For now, this mode is a placeholder that would require significant
 * adaptation of the @modelcontextprotocol/sdk for Workers environment.
 */
async function handleNativeMode(request: Request, env: Env): Promise<Response> {
  // Check MCP access token
  const authHeader = request.headers.get("Authorization")
  const presentedToken = authHeader?.startsWith("Bearer ") ? authHeader.slice("Bearer ".length) : ""

  if (!presentedToken || presentedToken !== env.MCP_SERVER_ACCESS_TOKEN) {
    return new Response(
      JSON.stringify({
        error: {
          code: "UNAUTHORIZED",
          message: "Missing or invalid Authorization: Bearer <MCP_SERVER_ACCESS_TOKEN>",
          retryable: false,
        },
      }),
      { status: 401, headers: { "Content-Type": "application/json" } }
    )
  }

  const url = new URL(request.url)

  // OAuth endpoints
  if (url.pathname === "/oauth/authorize") {
    return handleOAuthAuthorize(request, env)
  } else if (url.pathname === "/oauth/token") {
    return handleOAuthToken(request, env)
  } else if (url.pathname === "/oauth/.well-known/oauth-authorization-server") {
    return handleOAuthDiscovery(env)
  }

  // MCP endpoint
  if (url.pathname !== "/mcp") {
    return new Response(
      JSON.stringify({ error: { code: "BAD_REQUEST", message: "Only /mcp is served.", retryable: false } }),
      { status: 404, headers: { "Content-Type": "application/json" } }
    )
  }

  // In native mode, we would handle MCP protocol here.
  // For now, return error indicating this mode needs more implementation.
  return new Response(
    JSON.stringify({
      error: {
        code: "NOT_IMPLEMENTED",
        message: "Native MCP mode requires additional implementation for Workers environment. Use PROXY mode or run MCP server on origin.",
        retryable: false,
      },
    }),
    { status: 501, headers: { "Content-Type": "application/json" } }
  )
}

/**
 * Handle OAuth authorize endpoint
 */
async function handleOAuthAuthorize(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url)
  const params = url.searchParams

  const responseType = params.get("response_type")
  const clientId = params.get("client_id")
  const redirectUri = params.get("redirect_uri")
  const scope = params.get("scope") ?? "mcp:tools.read mcp:tools.run"
  const state = params.get("state")

  if (responseType !== "code") {
    return new Response(
      JSON.stringify({ error: "invalid_request", error_description: "response_type must be 'code'" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    )
  }

  // For development, accept any client_id
  if (!clientId) {
    return new Response(
      JSON.stringify({ error: "invalid_client", error_description: "client_id required" }),
      { status: 401, headers: { "Content-Type": "application/json" } }
    )
  }

  // In production, would verify client_id against registered clients
  // and redirect to DNA OS login if user not authenticated.
  // For development, accept request and generate code.

  const code = crypto.randomUUID()
  const expiresAt = Date.now() + 10 * 60 * 1000

  // Store code (in production, use Workers KV)
  // For this demo, we use a global Map (not persistent across Workers reloads)
  const codesStore = (globalThis as any).__oauth_codes ?? new Map()
  // NOTE: leading semicolon is required — the next line starts with "(", and
  // without it ASI parses `new Map()(globalThis as any)...` (TS1005).
  ;(globalThis as any).__oauth_codes = codesStore
  codesStore.set(code, {
    clientId,
    redirectUri,
    scope,
    userId: url.searchParams.get("user_id") ?? null,
    expiresAt,
  })

  // Redirect to client
  const redirectUrl = new URL(redirectUri ?? "")
  redirectUrl.searchParams.set("code", code)
  if (state) redirectUrl.searchParams.set("state", state)

  return new Response(null, {
    status: 302,
    headers: { Location: redirectUrl.toString() },
  })
}

/**
 * Handle OAuth token endpoint
 */
async function handleOAuthToken(request: Request, env: Env): Promise<Response> {
  if (request.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "method_not_allowed", error_description: "Only POST allowed" }),
      { status: 405, headers: { "Content-Type": "application/json" } }
    )
  }

  let body: any
  try {
    const text = await request.text()
    body = JSON.parse(text)
  } catch {
    const params = new URLSearchParams(await request.text())
    body = Object.fromEntries(params)
  }

  const grantType = body.grant_type
  const code = body.code
  const redirectUri = body.redirect_uri

  if (grantType !== "authorization_code") {
    return new Response(
      JSON.stringify({ error: "invalid_grant", error_description: "grant_type must be 'authorization_code'" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    )
  }

  // Lookup code
  const codesStore = (globalThis as any).__oauth_codes ?? new Map()
  const authCode = codesStore.get(code)

  if (!authCode) {
    return new Response(
      JSON.stringify({ error: "invalid_grant", error_description: "Invalid or expired authorization code" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    )
  }

  if (authCode.expiresAt < Date.now()) {
    codesStore.delete(code)
    return new Response(
      JSON.stringify({ error: "invalid_grant", error_description: "Authorization code expired" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    )
  }

  if (redirectUri && redirectUri !== authCode.redirectUri) {
    return new Response(
      JSON.stringify({ error: "invalid_grant", error_description: "redirect_uri mismatch" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    )
  }

  // Invalidate code
  codesStore.delete(code)

  // Generate access token
  const accessToken = crypto.randomUUID()
  const expiresAt = Date.now() + 60 * 60 * 1000

  const tokensStore = (globalThis as any).__oauth_tokens ?? new Map()
  ;(globalThis as any).__oauth_tokens = tokensStore
  tokensStore.set(accessToken, {
    clientId: authCode.clientId,
    userId: authCode.userId,
    scope: authCode.scope,
    expiresAt,
  })

  return new Response(
    JSON.stringify({
      access_token: accessToken,
      token_type: "Bearer",
      expires_in: 3600,
      scope: authCode.scope,
      user_id: authCode.userId,
    }),
    {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }
  )
}

/**
 * Handle OAuth discovery endpoint
 */
async function handleOAuthDiscovery(env: Env): Promise<Response> {
  const baseUrl = env.MCP_OAUTH_BASE_URL ?? new URL(request.url).origin

  return new Response(
    JSON.stringify({
      issuer: baseUrl,
      authorization_endpoint: `${baseUrl}/oauth/authorize`,
      token_endpoint: `${baseUrl}/oauth/token`,
      response_types_supported: ["code"],
      grant_types_supported: ["authorization_code"],
      scopes_supported: ["mcp:tools.read", "mcp:tools.run"],
    }),
    {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }
  )
}

/**
 * Main fetch handler for Cloudflare Worker
 */
export default {
  async fetch(request: Request, env: Env, ctx: any): Promise<Response> {
    const mode = env.MODE ?? "PROXY"

    if (mode === "NATIVE") {
      return handleNativeMode(request, env)
    } else {
      return handleProxyMode(request, env)
    }
  },
}

// Export for use in other modules
export { handleProxyMode, handleNativeMode, handleOAuthAuthorize, handleOAuthToken, handleOAuthDiscovery }
export { loadOAuthConfig, validateAccessToken, generateAuthorizationUrl } from "./oauth.js"
