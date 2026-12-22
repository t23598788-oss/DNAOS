/**
 * OAuth 2.0 authentication middleware for Remote MCP server.
 *
 * Implements Authorization Code flow for MCP client authentication.
 * Reuses DNA OS's existing authentication infrastructure (Supabase Auth
 * or session-based) where possible, falling back to MCP-specific
 * client registration for external clients.
 *
 * Flow:
 * 1. Client redirects to /oauth/authorize with client_id, redirect_uri, scope
 * 2. User authenticates (reuses DNA OS login if available)
 * 3. Server redirects back to redirect_uri with authorization code
 * 4. Client exchanges code for access token at /oauth/token
 * 5. Client uses access token in MCP requests (Bearer token)
 *
 * MCP-specific notes:
 * - MCP session access uses MCP_SERVER_ACCESS_TOKEN directly (already implemented)
 * - This OAuth layer is for user-delegated access to MCP tools
 * - Scope "mcp:tools.read" for read-only tool access
 * - Scope "mcp:tools.run" for tool execution (runtime.query, etc.)
 *
 * This is NOT a replacement for MCP_SERVER_ACCESS_TOKEN — that token
 * gates access to the MCP server itself. OAuth tokens gate which
 * authenticated user can invoke which MCP tools through the server.
 */

import { randomUUID } from "node:crypto"
import { createServer, type IncomingMessage, type ServerResponse } from "node:http"
import { URL } from "node:url"

// In-memory store for OAuth state (use Redis/database in production)
const authorizationCodes = new Map<string, { clientId: string; redirectUri: string; scope: string; userId: string | null; expiresAt: number }>()
const accessTokens = new Map<string, { clientId: string; userId: string | null; scope: string; expiresAt: number }>()
const clients = new Map<string, { clientId: string; redirectUri: string; name: string; createdAt: number }>()

// Pre-register a client for development (in production, use proper client registration)
const DEV_CLIENT_ID = process.env.MCP_OAUTH_CLIENT_ID ?? "dna-os-mcp-client"
const DEV_CLIENT_REDIRECT_URI = process.env.MCP_OAUTH_REDIRECT_URI ?? "http://localhost:3000/oauth/callback"

if (!clients.has(DEV_CLIENT_ID)) {
  clients.set(DEV_CLIENT_ID, {
    clientId: DEV_CLIENT_ID,
    redirectUri: DEV_CLIENT_REDIRECT_URI,
    name: "DNA OS MCP Client",
    createdAt: Date.now(),
  })
}

export interface OAuthConfig {
  issuerUrl: string
  authorizationEndpoint: string
  tokenEndpoint: string
  clientId: string
  redirectUri: string
  scopes: string[]
}

export function loadOAuthConfig(): OAuthConfig {
  const baseUrl = process.env.MCP_OAUTH_BASE_URL ?? "http://localhost:8443"
  return {
    issuerUrl: baseUrl,
    authorizationEndpoint: `${baseUrl}/oauth/authorize`,
    tokenEndpoint: `${baseUrl}/oauth/token`,
    clientId: DEV_CLIENT_ID,
    redirectUri: DEV_CLIENT_REDIRECT_URI,
    scopes: ["mcp:tools.read", "mcp:tools.run"],
  }
}

/**
 * Generate authorization URL for OAuth flow
 */
export function generateAuthorizationUrl(
  config: OAuthConfig,
  redirectUri?: string,
  scope?: string,
  state?: string
): string {
  const params = new URLSearchParams({
    response_type: "code",
    client_id: config.clientId,
    redirect_uri: redirectUri ?? config.redirectUri,
    scope: scope ?? config.scopes.join(" "),
    state: state ?? randomUUID(),
  })
  return `${config.authorizationEndpoint}?${params.toString()}`
}

/**
 * Handle OAuth authorization request (step 1 of flow)
 */
export function handleAuthorizeRequest(
  req: IncomingMessage,
  res: ServerResponse,
  config: OAuthConfig
): Promise<void> {
  return new Promise((resolve) => {
    const url = new URL(req.url ?? "/", `http://${req.headers.host}`)
    const params = url.searchParams

    const responseType = params.get("response_type")
    const clientId = params.get("client_id")
    const redirectUri = params.get("redirect_uri")
    const scope = params.get("scope") ?? config.scopes.join(" ")
    const state = params.get("state")

    // Validate request
    if (responseType !== "code") {
      res.writeHead(400, { "Content-Type": "application/json" }).end(
        JSON.stringify({ error: "invalid_request", error_description: "response_type must be 'code'" })
      )
      resolve()
      return
    }

    const client = clients.get(clientId ?? "")
    if (!client) {
      res.writeHead(401, { "Content-Type": "application/json" }).end(
        JSON.stringify({ error: "invalid_client", error_description: "Unknown client_id" })
      )
      resolve()
      return
    }

    // In production, redirect to DNA OS login here.
    // For development, we simulate authentication by assuming user is authenticated.
    // Real implementation would check session cookies or redirect to Supabase Auth.
    const userId: string | null = typeof req.headers["x-dna-user-id"] === "string" ? req.headers["x-dna-user-id"] : null

    // Generate authorization code
    const code = randomUUID()
    const expiresAt = Date.now() + 10 * 60 * 1000 // 10 minutes

    authorizationCodes.set(code, {
      clientId: clientId ?? "",
      redirectUri: redirectUri ?? config.redirectUri,
      scope,
      userId,
      expiresAt,
    })

    // Redirect to client's redirect URI with authorization code
    const redirectUrl = new URL(redirectUri ?? config.redirectUri)
    redirectUrl.searchParams.set("code", code)
    if (state) redirectUrl.searchParams.set("state", state)

    res.writeHead(302, { Location: redirectUrl.toString() }).end()
    resolve()
  })
}

/**
 * Handle OAuth token exchange request (step 4 of flow)
 */
export function handleTokenRequest(
  req: IncomingMessage,
  res: ServerResponse,
  config: OAuthConfig
): Promise<void> {
  return new Promise((resolve) => {
    // Only allow POST for token endpoint
    if (req.method !== "POST") {
      res.writeHead(405, { "Content-Type": "application/json" }).end(
        JSON.stringify({ error: "method_not_allowed", error_description: "Only POST allowed" })
      )
      resolve()
      return
    }

    let body: string = ""
    req.on("data", (chunk: Buffer) => { body += chunk.toString() })
    req.on("end", () => {
      const params = new URLSearchParams(body)
      // Also support JSON body
      let tokenParams: Record<string, string> = {}
      try {
        tokenParams = JSON.parse(body)
      } catch {
        tokenParams = Object.fromEntries(params)
      }

      const grantType = tokenParams.grant_type
      const code = tokenParams.code
      const redirectUri = tokenParams.redirect_uri
      const clientId = tokenParams.client_id
      const clientSecret = tokenParams.client_secret

      if (grantType !== "authorization_code") {
        res.writeHead(400, { "Content-Type": "application/json" }).end(
          JSON.stringify({ error: "invalid_grant", error_description: "grant_type must be 'authorization_code'" })
        )
        resolve()
        return
      }

      // Validate client (optional client_secret for development)
      const client = clients.get(clientId ?? "")
      if (!client) {
        res.writeHead(401, { "Content-Type": "application/json" }).end(
          JSON.stringify({ error: "invalid_client", error_description: "Unknown client_id" })
        )
        resolve()
        return
      }

      // Lookup authorization code
      const authCode = authorizationCodes.get(code ?? "")
      if (!authCode) {
        res.writeHead(400, { "Content-Type": "application/json" }).end(
          JSON.stringify({ error: "invalid_grant", error_description: "Invalid or expired authorization code" })
        )
        resolve()
        return
      }

      // Validate code expiration
      if (authCode.expiresAt < Date.now()) {
        authorizationCodes.delete(code ?? "")
        res.writeHead(400, { "Content-Type": "application/json" }).end(
          JSON.stringify({ error: "invalid_grant", error_description: "Authorization code expired" })
        )
        resolve()
        return
      }

      // Validate redirect URI matches
      if (redirectUri && redirectUri !== authCode.redirectUri) {
        res.writeHead(400, { "Content-Type": "application/json" }).end(
          JSON.stringify({ error: "invalid_grant", error_description: "redirect_uri mismatch" })
        )
        resolve()
        return
      }

      // Invalidate used code
      authorizationCodes.delete(code ?? "")

      // Generate access token
      const accessToken = randomUUID()
      const expiresAt = Date.now() + 60 * 60 * 1000 // 1 hour

      accessTokens.set(accessToken, {
        clientId: authCode.clientId,
        userId: authCode.userId,
        scope: authCode.scope,
        expiresAt,
      })

      // Return token response
      res.writeHead(200, { "Content-Type": "application/json" }).end(
        JSON.stringify({
          access_token: accessToken,
          token_type: "Bearer",
          expires_in: 3600,
          scope: authCode.scope,
          user_id: authCode.userId,
        })
      )
      resolve()
    })
  })
}

/**
 * Validate OAuth access token for MCP request
 */
export function validateAccessToken(token: string | undefined): { valid: boolean; userId: string | null; scope: string; clientId: string } {
  if (!token) {
    return { valid: false, userId: null, scope: "", clientId: "" }
  }

  const tokenData = accessTokens.get(token)
  if (!tokenData) {
    return { valid: false, userId: null, scope: "", clientId: "" }
  }

  // Check expiration
  if (tokenData.expiresAt < Date.now()) {
    accessTokens.delete(token)
    return { valid: false, userId: null, scope: "", clientId: "" }
  }

  return {
    valid: true,
    userId: tokenData.userId,
    scope: tokenData.scope,
    clientId: tokenData.clientId,
  }
}

/**
 * Clean up expired tokens periodically
 */
export function startTokenCleanup(intervalMs: number = 5 * 60 * 1000): void {
  setInterval(() => {
    const now = Date.now()
    for (const [code, data] of authorizationCodes.entries()) {
      if (data.expiresAt < now) authorizationCodes.delete(code)
    }
    for (const [token, data] of accessTokens.entries()) {
      if (data.expiresAt < now) accessTokens.delete(token)
    }
  }, intervalMs)
}

/**
 * Mount OAuth endpoints on an HTTP/HTTPS server
 */
export function mountOAuthEndpoints(
  server: ReturnType<typeof createServer>,
  config: OAuthConfig,
  handler: (req: IncomingMessage, res: ServerResponse) => void
): void {
  server.on("request", (req, res) => {
    if (req.url?.startsWith("/oauth/authorize")) {
      handleAuthorizeRequest(req, res, config)
    } else if (req.url?.startsWith("/oauth/token")) {
      handleTokenRequest(req, res, config)
    } else {
      handler(req, res)
    }
  })
}

/**
 * Get OAuth discovery metadata (RFC 8414 Authorization Server Metadata)
 */
export function getOAuthMetadata(config: OAuthConfig): Record<string, unknown> {
  return {
    issuer: config.issuerUrl,
    authorization_endpoint: config.authorizationEndpoint,
    token_endpoint: config.tokenEndpoint,
    response_types_supported: ["code"],
    grant_types_supported: ["authorization_code"],
    subject_types_supported: ["public"],
    scopes_supported: config.scopes,
    claim_types_supported: ["normal"],
    "http://oauth.net/grant-type/device/1.0" : "not_supported",
  }
}
