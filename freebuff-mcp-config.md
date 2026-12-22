# Freebuff MCP Integration Configuration

## ภาพรวม
เอกสารนี้อธิบายวิธีการเชื่อมต่อ Freebuff กับ DNA OS MCP Server ผ่าน HTTPS

## MCP Server Endpoint

### Development
```
https://localhost:8443/mcp
```
- TLS: Self-signed certificate (cert.pem, key.pem)
- Authentication: Bearer token (MCP_SERVER_ACCESS_TOKEN)

### Production (เมื่อ deploy แล้ว)
```
https://mcp.dnaos.dev/mcp
```
- TLS: Cloudflare-managed SSL (อัตโนมัติ)
- Authentication: Bearer token (MCP_SERVER_ACCESS_TOKEN) + OAuth optional

## Authentication

### MCP Access Token (จำเป็น)
```
Authorization: Bearer <MCP_SERVER_ACCESS_TOKEN>
```
- Token นี้ gates การเข้าถึง MCP server เอง
- ต้องตั้งค่าใน environment: `MCP_SERVER_ACCESS_TOKEN`

### DNA OS API Token (สำหรับ runtime.query)
```
DNA_OS_API_TOKEN: <token-from-admin>
```
- Token นี้ gates การเข้าถึง DNA OS API (/api/v1/query)
- ต้องตั้งค่าใน environment: `DNA_OS_API_TOKEN`
- ไม่จำเป็นสำหรับ tools อื่นๆ (เช่น registry.list_modules, architecture.system_summary)

### OAuth 2.0 (ทางเลือกสำหรับ user-delegated access)
```
Flow: Authorization Code
Authorization endpoint: /oauth/authorize
Token endpoint: /oauth/token
Scopes: mcp:tools.read, mcp:tools.run
```

## MCP Tools ที่พร้อมใช้งาน

### Read-only Tools (ไม่ต้อง DNA_OS_API_TOKEN)
1. **architecture.system_summary** — DNA OS layer stack, core/canonical principles, authority model
2. **registry.list_modules** — List every registered DNA OS module
3. **registry.list_commands** — List every registered DNA OS command
4. **architecture.get_dependency_graph** — DNA OS's allowed cross-layer import graph

### Execution Tools (ต้อง DNA_OS_API_TOKEN)
1. **runtime.query** — Passthrough to POST /api/v1/query — executes a single read-only DNA OS command
   - Requires: `command` (string), `args` (object, optional)
   - Example: `{"command": "partner.list"}`

### Contractor Tools (ต้อง DNA_OS_API_TOKEN + scope)
1. **contractor.task.claim** — Claim a contractor task
2. **contractor.evidence.submit** — Submit contractor result/evidence
3. **contractor.status** — Read contractor job status

## MCP Client Connection Example (Python)

```python
import requests
import json

MCP_URL = "https://localhost:8443/mcp"
TOKEN = "your-MCP_SERVER_ACCESS_TOKEN"

headers = {
    "Content-Type": "application/json",
    "Accept": "application/json, text/event-stream",
    "Authorization": f"Bearer {TOKEN}"
}

# Step 1: Initialize
init_payload = {
    "jsonrpc": "2.0",
    "id": 1,
    "method": "initialize",
    "params": {
        "protocolVersion": "2024-11-05",
        "capabilities": {},
        "clientInfo": {"name": "freebuff-client", "version": "1.0"}
    }
}

response = requests.post(MCP_URL, headers=headers, json=init_payload, verify=False)
session_id = response.headers.get("mcp-session-id")

# Step 2: notifications/initialized
notif_payload = {"jsonrpc": "2.0", "method": "notifications/initialized"}
requests.post(MCP_URL, headers=headers, json=notif_payload, verify=False)

# Step 3: tools/list
tools_payload = {"jsonrpc": "2.0", "id": 2, "method": "tools/list"}
tools_response = requests.post(MCP_URL, headers=headers, json=tools_payload, verify=False)
tools = tools_response.json().get("result", {}).get("tools", [])

# Step 4: Call runtime.query
if any(t["name"] == "runtime.query" for t in tools):
    query_payload = {
        "jsonrpc": "2.0",
        "id": 3,
        "method": "tools/call",
        "params": {
            "name": "runtime.query",
            "arguments": {"command": "partner.list"}
        }
    }
    query_response = requests.post(MCP_URL, headers=headers, json=query_payload, verify=False)
    print(query_response.json())
```

## MCP Client Connection Example (curl)

```bash
# Initialize
curl -k -s -D headers.txt -X POST \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -H "Authorization: Bearer $MCP_SERVER_ACCESS_TOKEN" \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"freebuff","version":"1"}}}' \
  https://localhost:8443/mcp > response.txt

# Get session ID
SESSION_ID=$(grep -i "mcp-session-id:" headers.txt | head -1 | sed 's/.*: //' | tr -d '\r')

# Send notifications/initialized
curl -k -s -X POST \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -H "Authorization: Bearer $MCP_SERVER_ACCESS_TOKEN" \
  -H "mcp-session-id: $SESSION_ID" \
  -d '{"jsonrpc":"2.0","method":"notifications/initialized"}' \
  https://localhost:8443/mcp

# tools/list
curl -k -s -X POST \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -H "Authorization: Bearer $MCP_SERVER_ACCESS_TOKEN" \
  -H "mcp-session-id: $SESSION_ID" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/list"}' \
  https://localhost:8443/mcp

# runtime.query
curl -k -s -X POST \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -H "Authorization: Bearer $MCP_SERVER_ACCESS_TOKEN" \
  -H "mcp-session-id: $SESSION_ID" \
  -d '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"runtime.query","arguments":{"command":"partner.list"}}}' \
  https://localhost:8443/mcp
```

## Environment Variables

### สำหรับ MCP Server
```
MCP_SERVER_ACCESS_TOKEN=<bearer-token-for-mcp-access>
MCP_HTTPS_PORT=8443 (default)
MCP_HTTPS_KEY_PATH=./key.pem
MCP_HTTPS_CERT_PATH=./cert.pem
DNA_OS_BASE_URL=http://localhost:3000
DNA_OS_API_TOKEN=<token-from-admin-optional>
```

### สำหรับ OAuth
```
MCP_OAUTH_BASE_URL=https://mcp.dnaos.dev
MCP_OAUTH_CLIENT_ID=dna-os-mcp-client
MCP_OAUTH_REDIRECT_URI=https://your-client.example.com/oauth/callback
```

### สำหรับ Cloudflare Workers (production)
```
MCP_SERVER_ACCESS_TOKEN=<secret>
ORIGIN_URL=<origin-server-url-if-proxy-mode>
ORIGIN_ACCESS_TOKEN=<token-to-origin-if-proxy-mode>
DNA_OS_BASE_URL=https://api.dnaos.dev
DNA_OS_API_TOKEN=<secret>
MODE=PROXY (default) or NATIVE
```

## คำสั่งสำหรับ Freebuff Integration

### 1. เริ่ม MCP Server (development)
```bash
cd dna-runtime/app/dna-os-mcp-server
export MCP_SERVER_ACCESS_TOKEN=your-token-here
export MCP_HTTPS_PORT=8443
export MCP_HTTPS_KEY_PATH="./key.pem"
export MCP_HTTPS_CERT_PATH="./cert.pem"
export DNA_OS_BASE_URL="http://localhost:3000"
export DNA_OS_API_TOKEN=your-dna-os-token-here
npx tsx src/index-https.ts
```

### 2. ทดสอบการเชื่อมต่อ
```bash
# ใช้ curl ตามตัวอย่างด้านบน
# หรือใช้ Python script ตามตัวอย่างด้านบน
```

### 3. Deploy ไปยัง Cloudflare (ต้องการอนุญาต)
```bash
cd dna-runtime/app/dna-os-mcp-server
npx wrangler secret put MCP_SERVER_ACCESS_TOKEN
npx wrangler secret put DNA_OS_API_TOKEN
npx wrangler deploy
```

## ข้อควรทราบด้านความปลอดภัย

1. **MCP_SERVER_ACCESS_TOKEN** ต้องไม่เปิดเผยใน log หรือ public repository
2. **DNA_OS_API_TOKEN** ต้องไม่เปิดเผย — ใช้เฉพาะสำหรับ authenticated requests
3. **Self-signed certificate** ใช้ได้เฉพาะ development — production ต้องใช้ CA-signed certificate หรือ Cloudflare SSL
4. **OAuth tokens** มี expiration (1 ชั่วโมงสำหรับ access token, 10 นาทีสำหรับ authorization code)
5. **Production deployment** ต้องใช้ wrangler secret put สำหรับ tokens ทั้งหมด

## สถานะปัจจุบัน

- [x] HTTPS MCP Server สร้างเสร็จ
- [x] OAuth 2.0 authentication middleware สร้างเสร็จ
- [x] Cloudflare Workers configuration สร้างเสร็จ
- [x] Self-signed certificate สร้างเสร็จ
- [x] Testing ผ่าน MCP → API → Composer → Dispatcher สำเร็จ
- [ ] Production TLS Certificate (รออนุญาต)
- [ ] Cloudflare Deploy (รออนุญาต)
- [ ] OAuth Provider Integration (รออนุญาต)
- [ ] Custom Domain Setup (รออนุญาต)

## หลักฐานการทดสอบ

ดู `dna-runtime/app/.git/mcp-evidence/remote-mcp-prep.md` สำหรับหลักฐานการทดสอบทั้งหมด รวมถึง:
- Server logs
- HTTP response headers
- MCP protocol messages
- เส้นทาง Source Code
- Git Diff
