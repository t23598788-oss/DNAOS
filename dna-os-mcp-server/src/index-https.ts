/**
 * HTTPS version of the Streamable HTTP transport entrypoint.
 *
 * Mirrors http.ts's role — this is the ONLY file that knows the transport is HTTPS.
 * Uses the same createDnaOsMcpServer(config) from server.ts, unmodified,
 * so every tool's behavior is identical across both transports.
 *
 * Requires:
 * - MCP_SERVER_ACCESS_TOKEN: bearer token for MCP session access
 * - MCP_HTTPS_PORT: port for HTTPS listener (optional, default 8443)
 * - MCP_HTTPS_KEY_PATH: path to TLS private key
 * - MCP_HTTPS_CERT_PATH: path to TLS certificate
 * - DNA_OS_BASE_URL: DNA OS API base URL (default http://localhost:3000)
 * - DNA_OS_API_TOKEN: optional, for runtime.query and tools that call DNA OS API
 *
 * For development: generate self-signed cert with:
 *   openssl req -x509 -newkey rsa:2048 -keyout key.pem -out cert.pem -days 365 -nodes -subj "/CN=localhost"
 */

import { createServer } from "node:https"
import type { IncomingMessage, ServerResponse } from "node:http"
import { readFileSync } from "node:fs"
import { randomUUID } from "node:crypto"
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js"
import { isInitializeRequest } from "@modelcontextprotocol/sdk/types.js"
import { loadConfig, tokenStatus } from "./config.js"
import { loadHttpTransportConfig } from "./httpTransportConfig.js"
import { createDnaOsMcpServer } from "./server.js"

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

function isAuthorized(req: IncomingMessage, accessToken: string): boolean {
  const header = req.headers.authorization ?? ""
  const presented = header.startsWith("Bearer ") ? header.slice("Bearer ".length) : ""
  return presented.length > 0 && timingSafeEqual(presented, accessToken)
}

export async function startHttpsServer(): Promise<void> {
  const dnaOsConfig = loadConfig()
  const httpConfig = loadHttpTransportConfig()

  if (!httpConfig.accessToken) {
    console.error(
      "[dna-os-mcp-server][https] Refusing to start: MCP_SERVER_ACCESS_TOKEN is not set. " +
        "The remote transport must not be reachable without an access token."
    )
    process.exit(1)
  }
  const accessToken = httpConfig.accessToken

  // Load TLS certificate and key
  const keyPath = process.env.MCP_HTTPS_KEY_PATH ?? "./key.pem"
  const certPath = process.env.MCP_HTTPS_CERT_PATH ?? "./cert.pem"
  const port = Number(process.env.MCP_HTTPS_PORT ?? "8443")

  let key: Buffer
  let cert: Buffer
  try {
    key = readFileSync(keyPath)
    cert = readFileSync(certPath)
  } catch (err) {
    console.error(
      `[dna-os-mcp-server][https] Failed to load TLS certificate: ${err instanceof Error ? err.message : String(err)}`
    )
    console.error(`  Key path: ${keyPath}`)
    console.error(`  Cert path: ${certPath}`)
    console.error(`  Generate self-signed cert with:`)
    console.error(`    openssl req -x509 -newkey rsa:2048 -keyout ${keyPath} -out ${certPath} -days 365 -nodes -subj "/CN=localhost"`)
    process.exit(1)
  }

  console.error(
    `[dna-os-mcp-server][https] dna_os_base_url=${dnaOsConfig.baseUrl} dna_os_token=${tokenStatus(dnaOsConfig)} port=${port} auth=required tls=enabled`
  )

  // One transport (+ MCP server binding) per client session, keyed by the
  // protocol's own mcp-session-id — a shared single transport would reject
  // every second concurrent client with "Server already initialized" (found
  // live during this phase's integration testing). Each session still binds
  // to the same createDnaOsMcpServer(config) / tool implementations; only
  // the transport plumbing is per-session.
  const sessions = new Map<string, StreamableHTTPServerTransport>()

  const httpsServer = createServer(
    { key, cert },
    async (req: IncomingMessage, res: ServerResponse) => {
      if (req.url !== "/mcp") {
        res.writeHead(404, { "Content-Type": "application/json" }).end(
          JSON.stringify({ error: { code: "BAD_REQUEST", message: "Only /mcp is served.", retryable: false } })
        )
        return
      }

      if (!isAuthorized(req, accessToken)) {
        res.writeHead(401, { "Content-Type": "application/json" }).end(
          JSON.stringify({
            error: {
              code: "UNAUTHORIZED",
              message: "Missing or invalid Authorization: Bearer <MCP_SERVER_ACCESS_TOKEN>.",
              retryable: false,
            },
          })
        )
        return
      }

      try {
        const sessionIdHeader = req.headers["mcp-session-id"]
        const existingSessionId = Array.isArray(sessionIdHeader) ? sessionIdHeader[0] : sessionIdHeader

        let transport = existingSessionId ? sessions.get(existingSessionId) : undefined

        if (!transport) {
          let body: unknown
          const chunks: Buffer[] = []
          for await (const chunk of req) chunks.push(chunk as Buffer)
          const raw = Buffer.concat(chunks).toString("utf8")
          body = raw ? JSON.parse(raw) : undefined

          if (!isInitializeRequest(body)) {
            res.writeHead(400, { "Content-Type": "application/json" }).end(
              JSON.stringify({
                error: { code: "BAD_REQUEST", message: "No active session and request is not an initialize request.", retryable: false },
              })
            )
            return
          }

          transport = new StreamableHTTPServerTransport({
            sessionIdGenerator: () => randomUUID(),
            onsessioninitialized: (sessionId) => {
              sessions.set(sessionId, transport as StreamableHTTPServerTransport)
            },
          })
          transport.onclose = () => {
            if (transport?.sessionId) sessions.delete(transport.sessionId)
          }

          const mcpServer = createDnaOsMcpServer(dnaOsConfig)
          await mcpServer.connect(transport)

          await transport.handleRequest(req, res, body)
          return
        }

        await transport.handleRequest(req, res)
      } catch (err) {
        if (!res.headersSent) {
          res.writeHead(500, { "Content-Type": "application/json" }).end(
            JSON.stringify({
              error: {
                code: "UPSTREAM_ERROR",
                message: err instanceof Error ? err.message : "Internal transport error",
                retryable: true,
              },
            })
          )
        }
      }
    }
  )

  httpsServer.listen(port, () => {
    console.error(`[dna-os-mcp-server][https] listening on https://localhost:${port}/mcp (TLS enabled)`)
  })
}

// If run directly, start HTTPS server
if (process.argv[1]?.endsWith("index-https.ts") || process.argv[1]?.endsWith("index-https.js")) {
  startHttpsServer().catch((err) => {
    console.error("[dna-os-mcp-server][https] Fatal:", err instanceof Error ? err.message : String(err))
    process.exit(1)
  })
}
