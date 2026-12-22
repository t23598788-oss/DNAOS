# DNA OS — Main Website Navigation & Capability Mapping (READ-ONLY SURVEY)

- **วันที่สำรวจ:** 2026-12-02 (09:58–10:20 UTC)
- **ขอบเขต:** `https://dnaos.dev/` ทั้งเว็บสาธารณะ + เอกสารนักพัฒนา + คู่มือเชื่อมต่อ + API spec สาธารณะ
- **วิธี:** `curl` อ่าน HTML/JSON เท่านั้น — ไม่ล็อกอิน, ไม่ POST, ไม่แก้ไขเว็บ, ไม่ติดตั้งอะไรบนระบบปลายทาง
- **Baseline ที่ต้องไม่เปลี่ยน:** Workspace UI Baseline commit `ae7eef07` — ตรวจแล้วว่า `git status -- app/workspace app/plugins/workspaceTools.ts` ว่าง (ไม่มีการแก้ไฟล์ baseline ระหว่างสำรวจ)
- **สถานะ:** ผลสำรวจพร้อมให้เจ้าของตรวจรับ — **ยังไม่มีการจัดวางไอคอน/ปุ่ม/แก้เว็บใด ๆ**

---

## 1. สรุปผู้บริหาร

| ตัวชี้วัด | จำนวน |
|---|---|
| หน้าที่ตอบ 200 และอยู่ในโครงเว็บจริง | 41 (หน้าแรก 1 + เอกสารนักพัฒนา 7 + คู่มือเชื่อมต่อรายบริการ 32 + หน้าเข้าสู่ระบบ 1) |
| หมวดบริการในคู่มือเชื่อมต่อ | 9 หมวด (นับ "ความสามารถของ DNA OS" ด้วย) |
| รายการนำทางบนหน้าแรก (header/footer/CTA) | 13 anchor → 6 ปลายทางไม่ซ้ำ (#top, #domains, #system-map, #rules, /developers/integrations, /login) |
| บริการที่หน้ารายละเอียดมีลิงก์ "เอกสารผู้ให้บริการ" | 16 จาก 32 |
| คำสั่ง API ที่ประกาศใน `GET /api/v1/spec` | 90 คำสั่ง (public JSON, 38 KB) |
| ลิงก์/ปลายทางที่โฆษณาแต่ใช้งานไม่ได้ | 5 จุดจาก public API spec (4 ตอบ 404 + 1 fragment หาย; ดู §9.1) |
| ปลายทาง Workspace บนโดเมนหลัก | ไม่มี — `/workspace*` ตอบ 404 ทั้งหมด |
| `sitemap.xml` | 404 และ `robots.txt` ไม่ประกาศ Sitemap |

**ข้อสรุปสำคัญ:** เว็บหลักวันนี้เป็น **เว็บแนะนำผลิตภัณฑ์ + เอกสารนักพัฒนา/คู่มือเชื่อมต่อ** มีทางเข้าใช้งานจริงเพียง `/login` (หน้าเข้าสู่ระบบ) เท่านั้น — ไม่มีลิงก์ใดบนเว็บหลักที่พาเข้า Workspace, ไม่มีเมนูราคา/ความเป็นส่วนตัว/ข้อกำหนด, และหน้า `/plugins` (Plugin Directory ที่มีในเครื่องโลคอล) ยังไม่ถูก deploy บนโดเมนนี้

---

## 2. ทะเบียนหน้าเว็บที่ตรวจพบ (41 หน้า, HTTP 200)

| # | Path | ชื่อหน้า (H1) | ประเภท | หมายเหตุ |
|---|---|---|---|---|
| 1 | `/` | Connect business, people, and services with clear rules. | เว็บแนะนำผลิตภัณฑ์ (single page + anchor) | 8 href ไม่ซ้ำ |
| 2 | `/developers` | เริ่มต้นกับ DNA OS | เอกสารนักพัฒนา (ภาพรวม) | เข้าถึงได้จาก sidebar เท่านั้น |
| 3 | `/developers/quickstart` | เริ่มใช้งาน API | เอกสาร — quickstart | มี curl ตัวอย่าง `debt.list` |
| 4 | `/developers/authentication` | บัญชีและ API Token | เอกสาร — auth | Sandbox 30 นาที / Production token |
| 5 | `/developers/api/spec` | รายการคำสั่ง API | เอกสาร — API reference (GET) | |
| 6 | `/developers/api/query` | เรียกคำสั่งอ่าน | เอกสาร — API reference (POST) | |
| 7 | `/developers/errors` | สถานะและข้อผิดพลาด | เอกสาร — error codes | 400/401/403/503 |
| 8 | `/developers/integrations` | คู่มือเชื่อมต่อ | สารบัญคู่มือเชื่อมต่อ | 9 หมวด, 32 รายการ |
| 9 | `/login` | Sign in to DNA OS | หน้าเข้าสู่ระบบ (identity) | Apple/Google/Facebook/LINE/TikTok/Email OTP + ตั้งโปรไฟล์ |
| 10–41 | `/developers/integrations/<slug>` | ดู §5 | คู่มือเชื่อมต่อรายบริการ 32 หน้า | ทุกหน้าตอบ 200 |

**หน้าที่ยืนยันว่าไม่มีจริง (404):** `/workspace`, `/workspace/plugins`, `/workspace/usage`, `/workspace/login`, `/workspace/app`, `/plugins`, `/app`, `/dashboard`, `/admin`, `/admin/api-tokens` (ไม่ล็อกอิน), `/observer`, `/docs`, `/status`, `/pricing`, `/privacy`, `/terms`, `/partner`, `/sitemap`, `/sitemap.xml`, `/api/v1/discovery`, `/api/v1/route-map`

> `/api/v1/query` ด้วย GET ตอบ 404 — เอกสารระบุว่าเป็น POST จึงยังไม่จัดเป็นลิงก์เสีย แต่ **ไม่ได้ทดสอบ POST** เพราะเป็นการเรียก API ระบบจริง (นอกขอบเขต read-only)

---

## 3. ทะเบียนรายการนำทางบนหน้าแรก (`/`)

### 3.1 Header

| ลำดับ | ข้อความ | ไอคอน | ปลายทาง | ชนิดปลายทาง | สถานะ |
|---|---|---|---|---|---|
| 1 | โลโก้ DNA OS (aria-label "DNA OS home") | PNG โลโก้สี | `#top` | anchor ในหน้าเดียวกัน | ทำงาน |
| 2 | Business domains | ไม่มี (ข้อความ) | `#domains` | section ในหน้า | ทำงาน |
| 3 | Systems | ไม่มี | `#system-map` | section ในหน้า | ทำงาน |
| 4 | How it works | ไม่มี | `#rules` | section ในหน้า | ทำงาน |
| 5 | คู่มือเชื่อมต่อ | ไม่มี | `/developers/integrations` | หน้าสารบัญคู่มือ (เว็บเดียวกัน) | ทำงาน |
| 6 | Sign in | ไม่มี | `/login` | หน้าเข้าสู่ระบบ | ทำงาน |
| 7 | Explore DNA OS | ไม่มี (ปุ่มหลัก) | `/login` | หน้าเข้าสู่ระบบ | ทำงาน |

**Responsive:** ที่ `max-width:640px` เมนูซ่อนทุกตัว ยกเว้น "คู่มือเชื่อมต่อ" + Sign in + Explore DNA OS (ยืนยันจาก CSS ในหน้า)

### 3.2 Hero / CTA

| ข้อความ | ปลายทาง | ชนิด |
|---|---|---|
| Explore connected systems → | `#system-map` | anchor |
| See business domains | `#domains` | anchor |
| Explore the system map → (ท้ายบล็อก One connection framework) | `#system-map` | anchor |

### 3.3 Footer

| ข้อความ | ปลายทาง | หมายเหตุ |
|---|---|---|
| Business domains | `#domains` | ซ้ำกับ header |
| System map | `#system-map` | ซ้ำกับ header ("Systems") |
| Back to top | `#top` | |

### 3.4 บล็อกเนื้อหาที่ "ไม่มีปลายทาง" (static ทั้งหมด)

| บล็อก | จำนวนรายการ | รูปแบบ |
|---|---|---|
| การ์ดโดเมนธุรกิจ (ecosystem nodes) | 9 | ไอคอน SVG เส้น + ชื่อ (Finance & banking, Buyer social, Seller commerce, Merchants & partners, Companies & production, Warehousing & stock, Truck & air logistics, People & operations, AI & servers) |
| การ์ดหลักการเชื่อมต่อ (`#rules`) | 4 | ไอคอน SVG + หัวข้อ + คำอธิบาย |
| ขั้นตอนการทำงาน (governed flow) | 5 | PEOPLE/… + ชื่อ + คำอธิบาย |
| หมวด operating model | 6 หมวด / 30 ชื่อแพลตฟอร์ม | ป้ายข้อความล้วน |
| หลักการ 3 ข้อ (separate roles / scoped access / trace) | 3 | เครื่องหมาย ✓ |
| กลุ่มท้ายเว็บ (Business services / Development & partners / Platforms & services in scope) | 16 ชิป | ข้อความล้วน |

> ภาพ ecosystem มี node ทั้งหมด 9 จุด — ทั้งหมดเป็นข้อความ static ไม่มีลิงก์

---

## 4. ทะเบียนเอกสารนักพัฒนา (7 หน้า + เมนูร่วม)

เมนูซ้ายของทุกหน้าเอกสาร (ลำดับจริง):

| ลำดับ | ข้อความเมนู | URL | ประเภท |
|---|---|---|---|
| 1 | ภาพรวม | `/developers` | เอกสาร |
| 2 | เริ่มใช้งาน | `/developers/quickstart` | เอกสาร |
| 3 | บัญชีและ API Token | `/developers/authentication` | เอกสาร |
| 4 | อ้างอิง API | `/developers/api/spec` | เอกสาร/API reference |
| 5 | GET · รายการคำสั่ง | `/developers/api/spec` | **URL เดียวกับข้อ 4** (คนละป้าย) |
| 6 | POST · เรียกคำสั่งอ่าน | `/developers/api/query` | เอกสาร/API reference |
| 7 | สถานะและข้อผิดพลาด | `/developers/errors` | เอกสาร |
| 8 | รายการบริการ | `/developers/integrations` | สารบัญคู่มือ |
| 9 | LINE Official Account | `/developers/integrations/line` | คู่มือรายบริการ (ปักหมุดในเมนู) |

แถบบนของหน้าเอกสาร: โลโก้ → `/developers` (ตัวเอง), "หน้าแรก DNA OS" → `/`, "อ้างอิง API" → `/developers/api/spec` (ซ้ำกับเมนูซ้าย)

### 4.1 เนื้อหา/ความสามารถที่แต่ละหน้าประกาศ

| หน้า | สาระสำคัญ |
|---|---|
| `/developers` | ภาพรวม, CTA ไป quickstart และ integrations; TOC `#first-steps`, `#integration-guides` |
| `/developers/quickstart` | ตั้ง `DNA_BASE_URL`, อ่าน spec, ยิง `POST /api/v1/query` ด้วย `X-DNA-Token` ตัวอย่างคำสั่ง `debt.list` |
| `/developers/authentication` | Sandbox Token อายุ 30 นาที, Production Token (ขอบเขต `read`), header `X-DNA-Token`, สิทธิ์ตามบัญชี/องค์กร |
| `/developers/api/spec` | `GET /api/v1/spec` — รายการคำสั่งและพารามิเตอร์จากทะเบียนปัจจุบัน |
| `/developers/api/query` | `POST /api/v1/query` — คำขอ/ผลตอบกลับ/กรณีผิดพลาด |
| `/developers/errors` | 400 (JSON/ชื่อคำสั่ง/พารามิเตอร์/ขอบเขต), 401 (token), 403 (สิทธิ์/ต้องยืนยัน), 503 (ระบบตรวจ token ไม่พร้อม + `request_id`) |
| `/developers/integrations` | 9 หมวด + 32 รายการ; ทุกหมวดมี anchor ของตัวเอง |

### 4.2 API ที่ประกาศจริง (`GET /api/v1/spec`, 200)

| ฟิลด์ | ค่าที่พบ |
|---|---|
| `query_endpoint` | `/api/v1/query` |
| `discovery_endpoint` | `/api/v1/discovery` → **404** |
| `route_map_endpoint` | `/api/v1/route-map` → **404** |
| `documentation_url` | `/developers#api-entry` → **fragment ไม่มีอยู่จริง** |
| `auth` | `X-DNA-Token`; สร้างที่ `/admin/api-tokens` → **404 เมื่อไม่ล็อกอิน** |
| `observer_url` | `/observer` → **404** |
| `tools` | 90 คำสั่ง |

การกระจายชั้นของ 90 คำสั่ง: engines 45 · cognitive 16 · shared 11 · core 10 · services 8
คำนำหน้าคำสั่งที่พบบ่อย: `computer` 10 · `registry` 9 · `file` 8 · `hardcode` 7 · `storage` 6 · `workspace` 6 · `invoice` 5 · `debt` 5 · `document` 5 · `partner` 4 · `business` 4 · `job` 3 · `receipt` 3 · อื่น ๆ 13

---

## 5. ทะเบียนคู่มือเชื่อมต่อรายบริการ

รูปแบบเดียวกันทุกหน้า: `เตรียมและติดตั้ง → ตั้งค่า → ทดสอบ → สิทธิ์และเปิดใช้งาน → เอกสารผู้ให้บริการ` (5 หน้าพิเศษไม่มีหัวข้อ "เอกสารผู้ให้บริการ")
**ไอคอน:** หน้ารายการและหน้ารายละเอียด **ไม่มีไอคอนรายบริการ** — เป็นการ์ด/หัวข้อข้อความล้วน (มีเฉพาะโลโก้ DNA OS กับไอคอนเมนูของ layout)

### 5.1 ความสามารถของ DNA OS (1)

| ชื่อ | URL | คำอธิบายจากหน้าเว็บ | สถานะ/ความสามารถ | เอกสารผู้ให้บริการ |
|---|---|---|---|---|
| DNA OS | `/developers/integrations/dna-os` | เรียกใช้ความสามารถ ERP เอกสาร และงานจ่ายเงินจากระบบเดียว | หน้าแพลตฟอร์ม: ความสามารถ / วิธีทำงาน / เชื่อมต่อและใช้ Token | ไม่มีลิงก์ภายนอก (เอกสารในเว็บเอง) |

### 5.2 AI / LLM (3)

| ชื่อ | URL | คำอธิบายจากหน้าเว็บ | สถานะ/ความสามารถ | เอกสารผู้ให้บริการ |
|---|---|---|---|---|
| OpenAI API | `/developers/integrations/openai-api` | เชื่อมต่อขาออกจาก DNA OS ไปยัง OpenAI API; แยกจากบัญชี ChatGPT ของผู้ซื้อ | outbound connector (องค์กรอนุมัติ) | https://platform.openai.com/docs/ (200) |
| Anthropic API | `/developers/integrations/anthropic-api` | เชื่อมต่อขาออกด้วยสิทธิ์ที่องค์กรอนุมัติ; ไม่ใช่การเชื่อมบัญชี AI ของผู้ซื้อ | outbound connector | https://docs.anthropic.com/en/api/getting-started (200) |
| Google Gemini API | `/developers/integrations/google-gemini-api` | เชื่อมต่อขาออก; แยกจาก Google Sign-in และจาก AI ภายนอกที่เรียก DNA OS API | outbound connector | https://ai.google.dev/gemini-api/docs (200) |

### 5.3 ผู้ให้บริการโครงสร้างพื้นฐานการประมวลผล (2)

| ชื่อ | URL | คำอธิบายจากหน้าเว็บ | สถานะ/ความสามารถ | เอกสารผู้ให้บริการ |
|---|---|---|---|---|
| DigitalOcean | `/developers/integrations/digitalocean-runtime` | ชั้นประมวลผลเป้าหมาย; มี AI Inference adapter ใน Worker/IDE แต่ยังไม่ใช่เส้นทางหลักของ AI Gateway | adapter (ข้อจำกัดระบุไว้) | https://docs.digitalocean.com/ (200) |
| RunPod | `/developers/integrations/runpod` | ตัวควบคุม Pod เริ่ม/หยุด/อ่านสถานะ GPU; ยังไม่ต่อกับตัวเฝ้างาน AI หลัก | ตัวควบคุม Pod (ยังไม่ผูกกับ AI watcher) | https://docs.runpod.io/ (200) |

### 5.4 แพลตฟอร์มสื่อสารและแจ้งเตือน (5)

| ชื่อ | URL | คำอธิบายจากหน้าเว็บ | สถานะ/ความสามารถ | เอกสารผู้ให้บริการ |
|---|---|---|---|---|
| LINE Official Account | `/developers/integrations/line` | ตั้งค่า Webhook URL, Channel Secret, Channel access token แยกตามบัญชี | เชื่อมได้รายบัญชี (หน้าคู่มือเต็ม) | https://developers.line.biz/en/docs/ (200) |
| Gmail · บัญชีระบบ | `/developers/integrations/gmail` | บัญชีกลางของ DNA OS สำหรับงานอีเมลภายใน; ผู้ใช้ไม่ต้องเชื่อม Gmail ส่วนตัว | บัญชีระบบ (ไม่ใช่ per-user) | https://developers.google.com/gmail/api (200) |
| OpenClaw + Pinto | `/developers/integrations/openclaw` | bridge ช่องทางมือถือระดับระบบ; ยังไม่ใช่การเชื่อมบัญชีส่วนตัว | bridge ระดับระบบ | https://github.com/openclaw/openclaw (200) |
| Facebook Pages · Messenger | `/developers/integrations/facebook-messenger` | รับ webhook เพจ ตรวจลายเซ็น ส่งเข้า Integration Gateway แบบ Observe; การผูกเพจรายบัญชี/ส่งข้อความยังเป็นขั้นถัดไป | webhook observe (ยังไม่ผูกเพจรายบัญชี) | https://developers.facebook.com/docs/graph-api/webhooks/getting-started/webhooks-for-pages (200) |
| Kob Chat | `/developers/integrations/kodchat` | มี adapter + webhook ระดับระบบ; ยังไม่รองรับบัญชีผู้ขายรายคน | adapter ระดับระบบ | ไม่มี |

### 5.5 เว็บไซต์และแพลตฟอร์มออนไลน์ (2)

| ชื่อ | URL | คำอธิบายจากหน้าเว็บ | สถานะ/ความสามารถ | เอกสารผู้ให้บริการ |
|---|---|---|---|---|
| Google Maps Platform | `/developers/integrations/google-maps` | มีค้นหาสถานที่/ระยะทางในระบบ; ยังไม่รองรับ credential แยกตามผู้ใช้ | ใช้ระดับระบบ | https://developers.google.com/maps/documentation (200) |
| Supabase | `/developers/integrations/supabase` | ฐานข้อมูลและยืนยันตัวตนของระบบ; ไม่เปิดให้ผู้ใช้เชื่อมโปรเจกต์ส่วนตัว | ระบบภายใน (ไม่เปิด per-user) | https://supabase.com/docs (200) |

### 5.6 คลาวด์และโครงสร้างพื้นฐาน (2)

| ชื่อ | URL | คำอธิบายจากหน้าเว็บ | สถานะ/ความสามารถ | เอกสารผู้ให้บริการ |
|---|---|---|---|---|
| Cloudflare Workers Bindings MCP | `/developers/integrations/cloudflare-workers-bindings-mcp` | ปลั๊กอิน MCP สำหรับเครื่องมือ Workers และ resource bindings | MCP plugin | https://developers.cloudflare.com/agents/model-context-protocol/cloudflare/servers-for-cloudflare/ (200) |
| Vercel | `/developers/integrations/vercel` | adapter สถานะ/deployment ฝั่งระบบ; ยังไม่แยกการอนุญาตตามผู้ใช้ | adapter ระดับระบบ | https://vercel.com/docs (200) |

### 5.7 เครื่องมือนักพัฒนาและโปรโตคอล (4)

| ชื่อ | URL | คำอธิบายจากหน้าเว็บ | สถานะ/ความสามารถ | เอกสารผู้ให้บริการ |
|---|---|---|---|---|
| GitHub | `/developers/integrations/github` | เชื่อมบัญชีผู้ใช้ผ่าน OAuth; token เก็บแยกบัญชีหลังบ้าน | per-user OAuth | https://docs.github.com/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps (200) |
| MCP servers | `/developers/integrations/mcp-protocol` | MCP เป็นมาตรฐาน ไม่ใช่ผู้ให้บริการรายเดียว; แต่ละ server ต้องตรวจ OAuth/สิทธิ์แยก | มาตรฐาน/โปรโตคอล | https://modelcontextprotocol.io/ (200) |
| SIP services | `/developers/integrations/sip` | มาตรฐานสื่อสาร ไม่ใช่ผู้ให้บริการ; ยังไม่พบ connector สำหรับบัญชีผู้ใช้ | ยังไม่มี connector | https://www.rfc-editor.org/rfc/rfc3261 (200) |
| Meta MCP | `/developers/integrations/meta-mcp` | เครื่องมือจัดการ Meta App/Webhook จาก MCP client ของผู้ดูแล | เครื่องมือผู้ดูแล | ไม่มี |

### 5.8 ทะเบียน ภาษี และรอบซ่อมบำรุง (2)

| ชื่อ | URL | คำอธิบายจากหน้าเว็บ | สถานะ/ความสามารถ | เอกสารผู้ให้บริการ |
|---|---|---|---|---|
| ทะเบียน ภาษี และรอบซ่อมบำรุงรถ | `/developers/integrations/fleet-gps` | ผูกข้อมูลรถกับเอกสารทะเบียน รอบต่อภาษี และประวัติเข้ารับบริการ | ข้อมูลระบบ (มีหัวข้อ "สิ่งที่มีในระบบตอนนี้") | ไม่มี |
| ทะเบียนและรอบซ่อมบำรุงเครื่องจักร | `/developers/integrations/equipment-gps` | ผูกข้อมูลเครื่องจักรกับเอกสาร ประวัติงานซ่อม และรอบบริการตามชั่วโมงเครื่อง | ข้อมูลระบบ | ไม่มี |

## 6. การจัดกลุ่มบริการ (Grouping Proposal — ยังไม่ลงมือ)

หลักการ: **1 บริการ = 1 กลุ่ม** ประกอบด้วย ทางเข้าใช้งาน → หน้าการเชื่อมต่อ → เอกสารอ้างอิง (ใช้ข้อมูลที่ตรวจพบจริงเท่านั้น; ช่องที่ไม่มีให้ระบุ "ยังไม่มี")

```
LINE Official Account
├─ ทางเข้าใช้งาน: /developers/integrations/line (หน้าเดียวกับคู่มือ)
├─ การเชื่อมต่อ: /developers/integrations/line#setup, #webhook, #access
└─ เอกสาร: https://developers.line.biz/en/docs/

OpenAI / Anthropic / Gemini (กลุ่ม AI ผู้ให้บริการขาออก)
├─ ทางเข้า: /developers/integrations/{openai-api,anthropic-api,google-gemini-api}
├─ การเชื่อมต่อ: หน้าเดียวกัน §เตรียมและติดตั้ง → §สิทธิ์และเปิดใช้งาน
└─ เอกสาร: platform.openai.com/docs · docs.anthropic.com · ai.google.dev/gemini-api/docs

DigitalOcean / RunPod (กลุ่มประมวลผล)
├─ ทางเข้า: /developers/integrations/{digitalocean-runtime,runpod}
└─ เอกสาร: docs.digitalocean.com · docs.runpod.io

LINE / Gmail / OpenClaw / Facebook Messenger / Kob Chat (กลุ่มช่องทาง)
├─ ทางเข้า: /developers/integrations/{...}
└─ เอกสาร: มี 4/5 (Kob Chat ไม่มี)

Google Maps / Supabase (กลุ่ม "เว็บไซต์และแพลตฟอร์มออนไลน์" ตามเว็บ)
├─ ทางเข้า: /developers/integrations/{google-maps,supabase}
└─ เอกสาร: developers.google.com/maps · supabase.com/docs
   หมายเหตุ: การจัดหมวดของเว็บเองยังไม่ตรงธรรมชาติ (Supabase = infra/auth, Maps = platform API)
   — เสนอแยกเป็น "ข้อมูลและแผนที่" กับ "โครงสร้างพื้นฐานระบบ" ในรอบจัดวางไอคอน (รออนุมัติ)

Cloudflare MCP / Vercel (กลุ่มคลาวด์)
├─ ทางเข้า: /developers/integrations/{cloudflare-workers-bindings-mcp,vercel}
└─ เอกสาร: developers.cloudflare.com · vercel.com/docs

GitHub / MCP servers / SIP / Meta MCP (กลุ่มนักพัฒนาและโปรโตคอล)
├─ ทางเข้า: /developers/integrations/{github,mcp-protocol,sip,meta-mcp}
└─ เอกสาร: 3/4 (Meta MCP ไม่มี)

Fleet GPS / Equipment GPS (กลุ่มทะเบียนและซ่อมบำรุง)
├─ ทางเข้า: /developers/integrations/{fleet-gps,equipment-gps}
└─ เอกสาร: ยังไม่มีทั้งคู่ (หน้าในเว็บมี "สิ่งที่มีในระบบตอนนี้" แทน)

DNA OS (หน้าแพลตฟอร์ม)
├─ ทางเข้า: /developers/integrations/dna-os
└─ เอกสาร: API docs ภายในเว็บ (/developers, /developers/api/spec)
```

---

## 7. Sitemap (จากลิงก์ที่ตรวจพบจริง)

```
https://dnaos.dev/
├── /                                  หน้าแรก (single page)
│   ├── #top                           โลโก้ / Back to top
│   ├── #domains                       Business domains / See business domains
│   ├── #system-map                    Systems / Explore connected systems / System map
│   └── #rules                         How it works
├── /login                             Sign in · Explore DNA OS
│   ├── identity: Apple / Google / Facebook / LINE / TikTok / Email OTP
│   └── profile setup → 3. Next steps
├── /developers                        ภาพรวมเอกสาร (เข้าจาก sidebar ของ /developers/integrations)
│   ├── /developers/quickstart
│   ├── /developers/authentication
│   ├── /developers/api/spec
│   ├── /developers/api/query
│   ├── /developers/errors
│   └── /developers/integrations      คู่มือเชื่อมต่อ (ทางเข้าหลักจากหน้าแรก)
│       ├── #category-dna-os          → /developers/integrations/dna-os
│       ├── #category-ai              → openai-api · anthropic-api · google-gemini-api
│       ├── #category-compute         → digitalocean-runtime · runpod
│       ├── #category-channels        → line · gmail · openclaw · facebook-messenger · kodchat
│       ├── #category-business-data   → google-maps · supabase
│       ├── #category-cloud           → cloudflare-workers-bindings-mcp · vercel
│       ├── #category-developer-protocols → github · mcp-protocol · sip · meta-mcp
│       ├── #category-hardware        → fleet-gps · equipment-gps
└── /api/v1/spec                       JSON สาธารณะ (200, 90 commands)

ประกาศแต่ไม่มีจริง (404):
├── /api/v1/query (GET; เอกสารระบุ POST — ไม่ทดสอบ POST)
├── /api/v1/discovery                 (อ้างใน spec)
├── /api/v1/route-map                 (อ้างใน spec)
├── /observer                         (อ้างใน spec)
├── /developers#api-entry             (อ้างใน spec — fragment ไม่มี)
└── /admin/api-tokens                 (อ้างใน spec — 404 เมื่อไม่ล็อกอิน)

ยังไม่ deploy บนโดเมนนี้ (404, ไม่ได้ลิงก์จากเว็บ):
├── /workspace · /workspace/plugins · /workspace/usage
├── /plugins
├── /sitemap.xml
└── /privacy · /terms · /pricing · /status
```

---

## 8. Navigation Flow

### 8.1 เส้นทางที่ผู้ใช้เดินได้จริงวันนี้

```mermaid
flowchart TD
  Home["/ หน้าแรก"] -->|Business domains / See business domains| Domains["#domains (ในหน้า)"]
  Home -->|Systems / Explore connected systems / System map| System["#system-map (ในหน้า)"]
  Home -->|How it works| Rules["#rules (ในหน้า)"]
  Home -->|คู่มือเชื่อมต่อ| IntIdx["/developers/integrations"]
  Home -->|Sign in / Explore DNA OS| Login["/login"]
  Home -->|โลโก้| Top["#top"]
  Domains --> Top
  System --> Top
  Rules --> Top
  IntIdx -->|9 หมวด| Detail["32 หน้ารายละเอียด"]
  Detail -->|เอกสารผู้ให้บริการ 16 หน้า| Ext["เว็บผู้ให้บริการภายนอก (HTTP 200 ทุกลิงก์)"]
  IntIdx -->|sidebar| Dev["/developers"]
  Dev --> QS["/developers/quickstart"]
  Dev --> Auth["/developers/authentication"]
  Dev --> Spec["/developers/api/spec"]
  Dev --> Query["/developers/api/query"]
  Dev --> Err["/developers/errors"]
  Spec -->|GET| APISpec["/api/v1/spec (200)"]
  Query -->|POST + X-DNA-Token| APIQuery["/api/v1/query (ไม่ได้ทดสอบ)"]
  Login --> Workspace["Workspace — ไม่มีปลายทางบนเว็บนี้ (404)"]
```

### 8.2 ช่องว่างของเส้นทาง (Navigation Gaps)

1. **ไม่มีเส้นทางจากหน้าแรกไป `/developers` (ภาพรวม/API reference)** — มีเฉพาะ "คู่มือเชื่อมต่อ" ทำให้ผู้พัฒนาที่ต้องการ API ต้องเดาเมนูภายใน
2. **ไม่มีทางเข้า Workspace จากเว็บหลัก** — ปุ่ม "Explore DNA OS" พาไป `/login` เท่านั้น และ `/workspace*` 404 บนโดเมนนี้
3. **ไม่มีหน้า legal/support** (privacy/terms/status) และไม่มี sitemap ให้เครื่องมือค้นหา
4. **หน้าแรกเป็น anchor-only** — เนื้อหา 9 โดเมน/30 แพลตฟอร์ม ไม่สามารถกดเพื่ออ่านต่อได้
5. **หน้า `/login` ใช้ธีมเข้ม (dark) ต่างจากเว็บหลัก** แต่มี "Back to DNA OS" กลับหน้าแรกได้

---

## 9. ปัญหาที่ตรวจพบ

### 9.1 ลิงก์เสีย / ปลายทางหาย (Broken)

| # | จุดที่อ้าง | หลักฐาน | ระดับ |
|---|---|---|---|
| B1 | `discovery_endpoint: /api/v1/discovery` ใน `GET /api/v1/spec` | 404 | สูง — สัญญา public API ไม่ตรงจริง |
| B2 | `route_map_endpoint: /api/v1/route-map` | 404 | สูง |
| B3 | `observer_url: /observer` | 404 | สูง |
| B4 | `documentation_url: /developers#api-entry` | fragment `api-entry` ไม่มีในหน้า | กลาง — ลิงก์พาไปหน้าแรกของ docs ไม่ตรงจุด |
| B5 | `auth: สร้าง token ที่ /admin/api-tokens` | 404 เมื่อไม่ล็อกอิน (อาจเป็น auth-gated — ต้องยืนยันด้วยบัญชีผู้ดูแล) | ต้องยืนยัน |
| B6 | `/sitemap.xml` | 404; `robots.txt` ไม่มีบรรทัด `Sitemap:` | กลาง (SEO) |
| B7 | `/workspace`, `/workspace/plugins`, `/workspace/usage` | 404 ทั้งหมด | สูงสำหรับแผนผังไอคอน (ยังไม่มีที่หมาย) |
| B8 | `/plugins` | 404 (Plugin Directory มีเฉพาะในเครื่อง lokal) | กลาง |

### 9.2 รายการซ้ำ (Duplicates)

| # | รายการ | ลักษณะ | ข้อเสนอ |
|---|---|---|---|
| D1 | `#domains` / `#system-map` | header + footer + hero CTA (3 ตำแหน่ง) | คงไว้ได้ถ้าเป็น anchor ซ้ำโดยเจตนา — ระบุในผังว่าเป็น "same-page" |
| D2 | Sign in กับ Explore DNA OS | คนละป้าย → `/login` เดียวกัน | รวมเป็นปุ่มเดียวหรือแยกความหมาย (สมัคร/เข้าใช้) ให้ชัด |
| D3 | "อ้างอิง API" (top bar) กับ "GET · รายการคำสั่ง" (sidebar) | URL เดียวกัน `/developers/api/spec` | รวมป้ายหรือแยกหน้า `/developers/api` |
| D4 | "เริ่มใช้งาน" + "รายการบริการ" ใน sidebar และ "ในหน้านี้" | ซ้ำในหน้าเดียวกัน (TOC) | ปกติของ docs — ไม่ต้องแก้ |
| D5 | LINE Official Account | ปรากฏใน sidebar ทุกหน้า (รายการปักหมุด) | ปกติ — ไม่ใช่ duplicate content |

### 9.3 รายการที่ยังไม่มีปลายทาง (No Destination)

- การ์ดโดเมน 9 ใบ, การ์ดหลักการ 4 ใบ, ขั้นตอน 5 ใบ, หมวด operating model 6 หมวด (30 ชื่อ), หลักการ 3 ข้อ, กลุ่มท้ายเว็บ 16 ชิป → **เป็นข้อความ static ทั้งหมด** ไม่มี `<a>`
- ไม่มีหน้า `/developers` ลิงก์จากหน้าแรก, ไม่มีหน้า Workspace, ไม่มีหน้า legal
- หน้าเอกสาร 5 หน้าไม่มี "เอกสารผู้ให้บริการ": dna-os, fleet-gps, equipment-gps, kodchat, meta-mcp

### 9.4 ข้อสังเกตด้านข้อมูล (ไม่ใช่ข้อผิดพลาด)

- หน้า `/developers/integrations` จัด Supabase/Google Maps ไว้หมวด "เว็บไซต์และแพลตฟอร์มออนไลน์" ซึ่งต่างธรรมชาติจากหมวด cloud/dev tools — ควรทบทวนก่อนวางไอคอน
- "Systems" บนเมนูไม่ได้ไปหน้าใหม่ แต่เลื่อนไป `#system-map` (ไม่ใช่หน้าแยก)
- หน้าแรกซ่อนเมนูส่วนใหญ่บนมือถือ เหลือเพียง "คู่มือเชื่อมต่อ" + ปุ่มเข้าสู่ระบบ

---

## 10. ข้อจำกัดของการสำรวจ

1. ไม่ได้ล็อกอิน → ไม่เห็น Workspace, `/admin/api-tokens`, หรือหน้าภายในองค์กร; สถานะ 404 ของเส้นทางเหล่านี้อาจเป็น "ซ่อนจากผู้ไม่ล็อกอิน" ไม่ใช่ "ไม่มีจริง" (ยกเว้น `/workspace*` ที่ไม่มีลิงก์ใดอ้างถึงบนเว็บหลัก)
2. ไม่ได้ยิง `POST /api/v1/query` (เป็น API ระบบจริง) → ไม่ยืนยันผลตอบกลับ 200/400/401/403/503
3. ตรวจเฉพาะโดเมน `dnaos.dev` — ไม่ตรวจโดเมนย่อย/Workspace host อื่น เพราะไม่มีลิงก์ชี้จากเว็บหลัก
4. จำนวนไอคอน: หน้าแรกมี inline `<svg>` 35 จุดในเนื้อหา (ไอคอนเส้นใน ecosystem + rule cards) และ `<img>` 8 แท็ก (โลโก้ DNA OS ซ้ำ + โลโก้คู่ค้า 3 ไฟล์: Supabase, GitHub, LINE); หน้าคู่มือเชื่อมต่อไม่มีไอคอนรายบริการ
5. ภาพรวมเนื้อหาอ้างจาก HTML ที่ render แล้ว ณ เวลาสำรวจ — หากเว็บอัปเดตภายหลัง ตัวเลขอาจเปลี่ยน

---

## 11. สิ่งที่ยังไม่ทำ (รอการตรวจรับ)

- ไม่ได้แก้ไข/เพิ่ม/ลบ หน้าเว็บ dnaos.dev ใด ๆ
- ไม่ได้แตะ Workspace UI Baseline `ae7eef07` (ยืนยัน `git status` ของ `app/workspace` และ `app/plugins/workspaceTools.ts` ว่าง)
- ไม่ได้จัดวางไอคอน/ปุ่มนำทาง/เมนูใหม่ — รอเจ้าของอนุมัติทะเบียนและผังในเอกสารนี้ก่อน
- ไม่ได้ commit เอกสารนี้ (เป็นไฟล์ใหม่ใน working tree สำหรับตรวจรับ)

### คำถามที่ต้องให้เจ้าของตัดสินก่อนเฟสถัดไป

1. **ทางเข้า Workspace:** จะใช้ `/workspace` บนโดเมนหลัก หรือโดเมนย่อย (ยังไม่มีปลายทางจริงให้ผูก)
2. **หน้าแรก:** จะให้การ์ดโดเมน/แพลตฟอร์มกดได้หรือคงเป็นข้อความ (กำหนดว่าต้องมีหน้าใหม่กี่หน้า)
3. **API contract:** จะแก้ `discovery_endpoint`/`route_map_endpoint`/`observer_url`/`documentation_url` ให้ตรงจริง หรือถอนออกจาก spec (ต้องอนุมัติก่อนแก้)
4. **หมวดหมู่:** ยอมรับการจัดกลุ่ม 9 หมวดเดิม หรือปรับ Supabase/Maps ไปหมวด infra/แผนที่
5. **ปุ่มซ้ำ:** รวม Sign in + Explore DNA OS หรือแยกหน้า sign-up
