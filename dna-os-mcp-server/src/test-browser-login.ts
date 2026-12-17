import { createHash, randomBytes } from "node:crypto"
import { execFile } from "node:child_process"
import { createServer } from "node:http"
import { Client } from "@modelcontextprotocol/sdk/client/index.js"
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js"
import { createDnaOsMcpServer } from "./server.js"
import { createDnaOsConfigFromBrowserAuth } from "./config.js"

async function main() {
  const origin = new URL(process.argv[2] ?? "http://127.0.0.1:3000").origin
  // This executable is for the local acceptance run only.
  if (!["127.0.0.1", "localhost"].includes(new URL(origin).hostname)) {
    throw new Error("Use a local DNA OS runtime")
  }
  const verifier = randomBytes(32).toString("base64url")
  const state = randomBytes(32).toString("base64url")
  const callbackPath = "/oauth/callback"

  let settle!: (code: string) => void
  let fail!: (error: Error) => void
  const callback = new Promise<string>((resolve, reject) => {
    settle = resolve
    fail = reject
  })
  void callback.catch(() => {}) // setup can fail before the callback is awaited
  let waiting = false
  const listener = createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1")
    res.setHeader("Cache-Control", "no-store")
    res.setHeader("Content-Type", "text/plain; charset=utf-8")
    if (!waiting || req.method !== "GET" || url.pathname !== callbackPath ||
        url.searchParams.getAll("state").length !== 1 || url.searchParams.get("state") !== state) {
      res.writeHead(400).end("Invalid callback.")
      return
    }
    waiting = false
    const code = url.searchParams.get("code")
    if (url.searchParams.has("error") || url.searchParams.getAll("code").length !== 1 || !code) {
      res.writeHead(400).end("Authorization failed. Return to the terminal.")
      fail(new Error("AUTHORIZATION_DENIED"))
      return
    }
    res.end("Callback received. Return to the terminal.")
    settle(code)
  })

  const endpoint = (path: string) => new URL(path, origin).href
  async function request(url: string, init?: RequestInit) {
    if (new URL(url).origin !== origin) throw new Error("OAuth metadata origin mismatch")
    const response = await fetch(url, {
      ...init, redirect: "error", signal: AbortSignal.timeout(15_000),
    })
    if (!response.ok) throw new Error(`${new URL(url).pathname}: HTTP ${response.status}`)
    return response.json()
  }
  let timer: NodeJS.Timeout | undefined
  try {
    await new Promise<void>((resolve, reject) => {
      listener.once("error", reject)
      listener.listen(0, "127.0.0.1", resolve)
    })
    const address = listener.address()
    if (!address || typeof address === "string") throw new Error("Callback listener unavailable")
    const redirectUri = `http://127.0.0.1:${address.port}${callbackPath}`

    const metadata = await request(endpoint("/.well-known/oauth-authorization-server"))
    const resource = await request(endpoint("/.well-known/oauth-protected-resource"))
    if (metadata.issuer !== origin || resource.resource !== endpoint("/api/v1/query")) {
      throw new Error("OAuth metadata does not identify this local DNA OS instance")
    }
    const authorize = new URL(metadata.authorization_endpoint)
    if (authorize.origin !== origin) throw new Error("Authorization endpoint origin mismatch")
    const { client_id: clientId } = await request(metadata.registration_endpoint, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ client_name: "DNA OS Terminal", redirect_uris: [redirectUri] }),
    })
    if (typeof clientId !== "string" || !clientId) throw new Error("OAuth registration failed")

    authorize.search = new URLSearchParams({
      client_id: clientId, redirect_uri: redirectUri, response_type: "code", scope: "read",
      state, resource: resource.resource, code_challenge_method: "S256",
      code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    }).toString()
    waiting = true
    console.error("WAITING_FOR_AUTH")
    timer = setTimeout(() => fail(new Error("AUTHORIZATION_TIMEOUT")), 180_000)
    execFile("open", [authorize.href], error => {
      if (error) fail(new Error("BROWSER_OPEN_FAILED"))
    })
    const code = await callback
    clearTimeout(timer)
    const tokens = await request(metadata.token_endpoint, {
      method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code", code, client_id: clientId,
        redirect_uri: redirectUri, code_verifier: verifier, resource: resource.resource,
      }),
    })
    if (tokens.token_type !== "Bearer" || typeof tokens.access_token !== "string" || !tokens.access_token) {
      throw new Error("INVALID_TOKEN_RESPONSE")
    }

    const server = createDnaOsMcpServer(createDnaOsConfigFromBrowserAuth(origin, tokens.access_token))
    const client = new Client({ name: "dna-os-terminal-acceptance", version: "0.1.0" })
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair()
    try {
      await server.connect(serverTransport)
      await client.connect(clientTransport)
      const result = await client.callTool({ name: "runtime.query", arguments: { command: "partner.list" } })
      const block = Array.isArray(result.content) ? result.content[0] : undefined
      if (!block || block.type !== "text") throw new Error("MCP_RESPONSE_MISSING")
      const payload = JSON.parse(block.text)
      if (result.isError) {
        const code = payload?.error?.code
        throw new Error(typeof code === "string" && /^[A-Z_]+$/.test(code) ? code : "MCP_TOOL_ERROR")
      }
      const business = payload?.content
      if (business?.ok !== true || business.command !== "partner.list" ||
          !Array.isArray(business.data) || typeof business.request_id !== "string") {
        throw new Error("BUSINESS_RESULT_UNVERIFIED")
      }
      console.log(JSON.stringify({
        command: business.command, ok: true, isError: false,
        request_id: business.request_id, row_count: business.data.length,
      }))
    } finally {
      await client.close().finally(() => server.close())
    }
  } finally {
    clearTimeout(timer)
    waiting = false
    listener.close()
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "AUTH_FLOW_FAILED")
  process.exitCode = 1
})
