# ภารกิจที่ 9 — Capability & UI Alignment

**READ ONLY**: ไม่แก้ Production, URL, auth, Source Code; ไม่สร้างระบบใหม่; ไม่ทดสอบธุรกรรม. ใช้ Mission 7 + Mission 8 เป็นหลักฐานกลาง.

ตรวจสอบความสัมพันธ์ระหว่างหน้าจอ (71 URLs) กับความสามารถเดิม (202 capabilities, 15 Service Packages A–O) ตามสถาปัตยกรรม 9 ชั้น.

## 1. สรุปผล

- **ALIGNED**: 48
- **REDUNDANT**: 1
- **TEXT-ONLY**: 1
- **UNWIRED/MISSING**: 17
- **PARTIAL**: 3
- **UNVERIFIED**: 1
- **รวม URL**: 71

### ความสามารถที่ประกาศ UI mode
- จาก 202 capabilities: **23** มี ui_mode (execute 12, preview 11); ที่เหลือ 179 เป็น backend-only (ไม่ใช่ข้อบกพร่อง, แต่เป็นช่องว่าง UI alignment).

### Service Packages (15) ↔ UI coverage
- **A Billing/Tax Invoice**: มีหน้า UI ที่อ้างอิง (ดูตาราง §2)
- **B Quotation/Price**: มีหน้า UI ที่อ้างอิง (ดูตาราง §2)
- **C Debt/Collection**: มีหน้า UI ที่อ้างอิง (ดูตาราง §2)
- **D Document Lifecycle**: มีหน้า UI ที่อ้างอิง (ดูตาราง §2)
- **E Partner/Customer Master**: มีหน้า UI ที่อ้างอิง (ดูตาราง §2)
- **F Material/Source/Pit**: มีหน้า UI ที่อ้างอิง (ดูตาราง §2)
- **G Logistics/Job/Dispatch**: มีหน้า UI ที่อ้างอิง (ดูตาราง §2)
- **H Payment/Reconciliation**: มีหน้า UI ที่อ้างอิง (ดูตาราง §2)
- **I Expense/VAT Input + Supplier AP**: มีหน้า UI ที่อ้างอิง (ดูตาราง §2)
- **J Connectors/Channels**: มีหน้า UI ที่อ้างอิง (ดูตาราง §2)
- **K Storage/Workspace/Authority/Governance**: มีหน้า UI ที่อ้างอิง (ดูตาราง §2)
- **L AI/Cognitive**: มีหน้า UI ที่อ้างอิง (ดูตาราง §2)
- **M Finance/Reporting**: มีหน้า UI ที่อ้างอิง (ดูตาราง §2)
- **N Business Intelligence**: มีหน้า UI ที่อ้างอิง (ดูตาราง §2)
- **O Equipment/Maintenance**: มีหน้า UI ที่อ้างอิง (ดูตาราง §2)

## 2. Alignment Matrix (UI ↔ Service Packages ↔ Capabilities)

| # | URL | Function (M8) | Service Packages | Alignment | หลักฐาน |
|---|---|---|---|---|---|
| 0 | https://dnaos.dev | A,B,C,D,E,F,G,H,I,J,K,L,M,N,O | A,B,C,D,E,F,G,H,I,J,K,L,M,N,O (platform overview) | ALIGNED (landing reflects 11 domains + flow) | screenshot 00_*.png; title `DNA OS — Connect business with clear rules` |
| 1 | https://dnaos.dev/ | A,B,C,D,E,F,G,H,I,J,K,L,M,N,O | A,B,C,D,E,F,G,H,I,J,K,L,M,N,O (platform overview) — duplicate of #0 | REDUNDANT (duplicate /) | screenshot 01_*.png; title `DNA OS — Connect business with clear rules` |
| 2 | https://dnaos.dev/ai-services | L | L (AI services) | ALIGNED (AI compatible list matches adapter registry) | screenshot 02_*.png; title `AI Services | DNA OS` |
| 3 | https://dnaos.dev/api/spec | K | K (api/spec legacy) — BROKEN | TEXT-ONLY CLAIM (path missing → 404) | screenshot 03_*.png; title `404: This page could not be found.` |
| 4 | https://dnaos.dev/api/v1/discovery | K,L | K,L (platform discovery) | ALIGNED (discovery JSON from registry) | screenshot 04_*.png; title `` |
| 5 | https://dnaos.dev/api/v1/query | K | K (query execution) | ALIGNED (query endpoint exists; GET 405 is method mismatch not defect) | screenshot 05_*.png; title `` |
| 6 | https://dnaos.dev/api/v1/route-map | K | K (route map) | ALIGNED (route-map from registry) | screenshot 06_*.png; title `` |
| 7 | https://dnaos.dev/api/v1/spec | K,L | K,L (spec) | ALIGNED (spec from registry) | screenshot 07_*.png; title `` |
| 8 | https://dnaos.dev/developers | K,L | K,L (dev docs) | ALIGNED (docs landing) | screenshot 08_*.png; title `เอกสารนักพัฒนา · DNA OS` |
| 9 | https://dnaos.dev/developers/api/query | K | K (query) | ALIGNED (query docs) | screenshot 09_*.png; title `เรียกคำสั่งอ่าน · DNA OS` |
| 10 | https://dnaos.dev/developers/api/spec | K | K (spec) | ALIGNED (spec docs) | screenshot 10_*.png; title `รายการคำสั่ง API · DNA OS` |
| 11 | https://dnaos.dev/developers/authentication | K | K (auth) | ALIGNED (auth docs) | screenshot 11_*.png; title `บัญชีและ API Token · DNA OS` |
| 12 | https://dnaos.dev/developers/errors | K | K (errors) | ALIGNED (errors docs) | screenshot 12_*.png; title `สถานะและข้อผิดพลาด · DNA OS` |
| 13 | https://dnaos.dev/developers/integrations | J | J (integrations index) | ALIGNED (integrations index) | screenshot 13_*.png; title `คู่มือเชื่อมต่อ · DNA OS` |
| 14 | https://dnaos.dev/developers/integrations/anthropic-api | J | J (Anthropic) | ALIGNED (Anthropic docs ↔ adapter) | screenshot 14_*.png; title `Anthropic API · DNA OS` |
| 15 | https://dnaos.dev/developers/integrations/cloudflare-workers-bindings-mcp | J | J (Cloudflare Workers Bindings MCP) | ALIGNED (Cloudflare Workers Bindings MCP docs) | screenshot 15_*.png; title `Cloudflare Workers Bindings MCP · DNA OS` |
| 16 | https://dnaos.dev/developers/integrations/desktop-calendar | J | J (desktop-calendar) — BROKEN | UNWIRED/MISSING (no production page) | screenshot 16_*.png; title `` |
| 17 | https://dnaos.dev/developers/integrations/desktop-chrome | J | J (desktop-chrome) — BROKEN | UNWIRED/MISSING | screenshot 17_*.png; title `` |
| 18 | https://dnaos.dev/developers/integrations/desktop-earth | J | J (desktop-earth) — BROKEN | UNWIRED/MISSING | screenshot 18_*.png; title `` |
| 19 | https://dnaos.dev/developers/integrations/desktop-finder | J | J (desktop-finder) — BROKEN | UNWIRED/MISSING | screenshot 19_*.png; title `` |
| 20 | https://dnaos.dev/developers/integrations/desktop-github | J | J (desktop-github) — BROKEN | UNWIRED/MISSING | screenshot 20_*.png; title `` |
| 21 | https://dnaos.dev/developers/integrations/desktop-line | J | J (desktop-line) — BROKEN | UNWIRED/MISSING | screenshot 21_*.png; title `` |
| 22 | https://dnaos.dev/developers/integrations/desktop-mail | J | J (desktop-mail) — BROKEN | UNWIRED/MISSING | screenshot 22_*.png; title `` |
| 23 | https://dnaos.dev/developers/integrations/desktop-maps | J | J (desktop-maps) — BROKEN | UNWIRED/MISSING | screenshot 23_*.png; title `` |
| 24 | https://dnaos.dev/developers/integrations/desktop-pdf | J | J (desktop-pdf) — BROKEN | UNWIRED/MISSING | screenshot 24_*.png; title `` |
| 25 | https://dnaos.dev/developers/integrations/desktop-terminal | J | J (desktop-terminal) — BROKEN | UNWIRED/MISSING | screenshot 25_*.png; title `` |
| 26 | https://dnaos.dev/developers/integrations/desktop-vscode | J | J (desktop-vscode) — BROKEN | UNWIRED/MISSING | screenshot 26_*.png; title `` |
| 27 | https://dnaos.dev/developers/integrations/digitalocean-runtime | J | J (DigitalOcean) | ALIGNED (DigitalOcean docs ↔ adapter) | screenshot 27_*.png; title `DigitalOcean · DNA OS` |
| 28 | https://dnaos.dev/developers/integrations/dna-os | J,K | J,K (DNA OS self) | ALIGNED (DNA OS self-integration docs) | screenshot 28_*.png; title `DNA OS · คู่มือเชื่อมต่อ` |
| 29 | https://dnaos.dev/developers/integrations/equipment-gps | G,O | G,O (equipment GPS) | ALIGNED (equipment GPS docs) | screenshot 29_*.png; title `ทะเบียนและรอบซ่อมบำรุงเครื่องจักร · DNA OS` |
| 30 | https://dnaos.dev/developers/integrations/facebook-messenger | J | J (Facebook Messenger) | ALIGNED (Facebook Messenger docs ↔ webhook adapter) | screenshot 30_*.png; title `Facebook Pages · Messenger · DNA OS` |
| 31 | https://dnaos.dev/developers/integrations/fleet-gps | G | G (fleet GPS) | ALIGNED (fleet GPS docs) | screenshot 31_*.png; title `ทะเบียน ภาษี และรอบซ่อมบำรุงรถ · DNA OS` |
| 32 | https://dnaos.dev/developers/integrations/github | J | J (GitHub) | ALIGNED (GitHub docs ↔ adapter) | screenshot 32_*.png; title `GitHub · DNA OS` |
| 33 | https://dnaos.dev/developers/integrations/gmail | J | J (Gmail) | ALIGNED (Gmail docs ↔ adapter) | screenshot 33_*.png; title `Gmail · บัญชีระบบ · DNA OS` |
| 34 | https://dnaos.dev/developers/integrations/google-gemini-api | J,L | J,L (Gemini) | ALIGNED (Gemini docs ↔ adapter) | screenshot 34_*.png; title `Google Gemini API · DNA OS` |
| 35 | https://dnaos.dev/developers/integrations/google-maps | J | J (Google Maps) | ALIGNED (Google Maps docs) | screenshot 35_*.png; title `Google Maps Platform · DNA OS` |
| 36 | https://dnaos.dev/developers/integrations/kodchat | J | J (Kob Chat) | ALIGNED (Kob Chat docs ↔ adapter) | screenshot 36_*.png; title `Kob Chat · DNA OS` |
| 37 | https://dnaos.dev/developers/integrations/line | J | J (LINE) | ALIGNED (LINE docs ↔ adapter) | screenshot 37_*.png; title `LINE Official Account · DNA OS` |
| 38 | https://dnaos.dev/developers/integrations/mcp-protocol | J,L | J,L (MCP) | ALIGNED (MCP docs) | screenshot 38_*.png; title `MCP servers · DNA OS` |
| 39 | https://dnaos.dev/developers/integrations/meta-mcp | J | J (meta-mcp) — BROKEN | UNWIRED/MISSING (meta-mcp not deployed) | screenshot 39_*.png; title `` |
| 40 | https://dnaos.dev/developers/integrations/openai-api | J,L | J,L (OpenAI) | ALIGNED (OpenAI docs ↔ adapter) | screenshot 40_*.png; title `OpenAI API · DNA OS` |
| 41 | https://dnaos.dev/developers/integrations/openclaw | J | J (OpenClaw+Pinto) | ALIGNED (OpenClaw+Pinto docs ↔ adapter) | screenshot 41_*.png; title `OpenClaw + Pinto · DNA OS` |
| 42 | https://dnaos.dev/developers/integrations/runpod | J | J (RunPod) | ALIGNED (RunPod docs ↔ adapter) | screenshot 42_*.png; title `RunPod · DNA OS` |
| 43 | https://dnaos.dev/developers/integrations/sip | J | J (SIP) | ALIGNED (SIP docs (no connector yet — documented as not available)) | screenshot 43_*.png; title `SIP services · DNA OS` |
| 44 | https://dnaos.dev/developers/integrations/supabase | J,K | J,K (Supabase) | ALIGNED (Supabase docs) | screenshot 44_*.png; title `Supabase · DNA OS` |
| 45 | https://dnaos.dev/developers/integrations/vercel | J | J (Vercel) | ALIGNED (Vercel docs ↔ adapter) | screenshot 45_*.png; title `Vercel · DNA OS` |
| 46 | https://dnaos.dev/developers/quickstart | K,L | K,L (quickstart) | ALIGNED (quickstart docs) | screenshot 46_*.png; title `เริ่มใช้งาน API · DNA OS` |
| 47 | https://dnaos.dev/download | K | K (download/CLI) | PARTIAL (no real downloads; CLI commands only) | screenshot 47_*.png; title `CLI Commands | DNA OS` |
| 48 | https://dnaos.dev/examples | K | K (examples) — BROKEN | UNWIRED/MISSING (/examples 404) | screenshot 48_*.png; title `` |
| 49 | https://dnaos.dev/install | K | K (install) | ALIGNED (PWA install) | screenshot 49_*.png; title `ติดตั้งแอป | DNA OS` |
| 50 | https://dnaos.dev/integrations | J | J (integrations legacy) — BROKEN | UNWIRED/MISSING (legacy path) | screenshot 50_*.png; title `` |
| 51 | https://dnaos.dev/legal/data-deletion | K | K (data deletion) | ALIGNED (data deletion legal) | screenshot 51_*.png; title `วิธีขอลบข้อมูล · DNA OS` |
| 52 | https://dnaos.dev/legal/privacy | K | K (privacy) | ALIGNED (privacy legal) | screenshot 52_*.png; title `นโยบายความเป็นส่วนตัว · DNA OS` |
| 53 | https://dnaos.dev/legal/terms | K | K (terms) | ALIGNED (terms legal) | screenshot 53_*.png; title `ข้อกำหนดการใช้บริการ · DNA OS` |
| 54 | https://dnaos.dev/llms.txt | K,L | K,L (llms.txt) | ALIGNED (llms.txt machine interface) | screenshot 54_*.png; title `` |
| 55 | https://dnaos.dev/login | K | K (login) | ALIGNED (login) | screenshot 55_*.png; title `Sign in to DNA OS` |
| 56 | https://dnaos.dev/marketplace | J | J (marketplace lifecycle) | ALIGNED (marketplace lifecycle docs ↔ connector registry) | screenshot 56_*.png; title `Marketplace | DNA OS` |
| 57 | https://dnaos.dev/observer | K | K (observer) — BROKEN | UNWIRED/MISSING (/observer 404) | screenshot 57_*.png; title `` |
| 58 | https://dnaos.dev/playground | K | K (playground) — BROKEN | UNWIRED/MISSING (/playground 404) | screenshot 58_*.png; title `` |
| 59 | https://dnaos.dev/privacy | K | K (privacy) | ALIGNED (privacy policy) | screenshot 59_*.png; title `นโยบายความเป็นส่วนตัว · Privacy Policy · DNA OS` |
| 60 | https://dnaos.dev/products | A-O | A-O (portals index) | PARTIAL (SHELL portals not implemented) | screenshot 60_*.png; title `Portals | DNA OS` |
| 61 | https://dnaos.dev/products/catalog | F | F (catalog) | PARTIAL (empty catalog data) | screenshot 61_*.png; title `แคตตาล็อกวัสดุก่อสร้างและบริการขนส่ง | DNA OS` |
| 62 | https://dnaos.dev/quickstart | K | K (quickstart legacy) — BROKEN | UNWIRED/MISSING (legacy path) | screenshot 62_*.png; title `` |
| 63 | https://dnaos.dev/register | K | K (register) | ALIGNED (register) | screenshot 63_*.png; title `สมัครใช้งาน | DNA OS` |
| 64 | https://dnaos.dev/report | M,N | M,N (report/governance) | ALIGNED (live report ↔ DNA_OS_HEALTH) | screenshot 64_*.png; title `Report | DNA OS` |
| 65 | https://dnaos.dev/robots.txt | K | K (robots) | ALIGNED (robots.txt) | screenshot 65_*.png; title `` |
| 66 | https://dnaos.dev/sitemap.xml | K | K (sitemap) | ALIGNED (sitemap.xml) | screenshot 66_*.png; title `` |
| 67 | https://dnaos.dev/solutions | A,B,C,D,G,H,I,J,M,N | A,B,C,D,G,H,I,J,M,N (solutions domains) | ALIGNED (solutions ↔ 8/12 covered domains) | screenshot 67_*.png; title `Solutions | DNA OS` |
| 68 | https://dnaos.dev/start | K | K (start/auth) | ALIGNED (start/auth) | screenshot 68_*.png; title `Sign in to DNA OS` |
| 69 | https://dnaos.dev/terms | K | K (terms) | ALIGNED (terms) | screenshot 69_*.png; title `ข้อกำหนดการใช้บริการ · Terms of Service · DNA OS` |
| 70 | https://dnaos.dev/workspace | A-O | A-O (workspace app) — UNVERIFIED | UNVERIFIED (auth-gated workspace) | screenshot 70_*.png; title `DNA OS` |

## 3. จำแนกตามประเภท (ตามที่ Mission 9 กำหนด)

### 3.1 มีอยู่จริง (ALIGNED)
จำนวน 48 หน้า: 0, 2, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 40, 41, 42, 43, 44, 45, 46, 49, 51, 52, 53, 54, 55, 56, 59, 63, 64, 65, 66, 67, 68, 69
หน้าเหล่านี้มี capabilities/service packages จริงรองรับ, ข้อมูลในหน้าสอดคล้องกับ registry/adapter/health.

### 3.2 ยังไม่ได้เชื่อมต่อ (UNWIRED/MISSING)
จำนวน 17 หน้า: 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 39, 48, 50, 57, 58, 62
desktop-* 11, meta-mcp, /examples, /integrations, /observer, /playground, /quickstart, /api/spec — ไม่มีบน production; ควร HIDE/ARCHIVE หรือ deploy.

### 3.3 เพียงข้อความอ้างความสามารถ (TEXT-ONLY CLAIM)
จำนวน 1 หน้า: 3
/api/spec (404) อ้าง path เก่า; ควร redirect ไป /api/v1/spec.

### 3.4 ยังไม่มีหลักฐานยืนยัน (UNVERIFIED)
จำนวน 1 หน้า: 70
/workspace (auth-gated) — brown cards และ authenticated UI ตรวจไม่ได้โดยไม่ login.

### 3.5 PARTIAL
จำนวน 3 หน้า: 47, 60, 61
/download (ไม่มีไฟล์), /products (SHELL portals), /products/catalog (empty data).

### 3.6 REDUNDANT
จำนวน 1 หน้า: 1

## 4. ตรวจสอบตามประเภทหน้า (Mission 9 ข้อกำหนด)

### 4.1 หน้าจอเอกสาร (Documentation) — ตรวจความถูกต้องของข้อมูล/คู่มือ/ชุดคำสั่ง
- #8-#12, #13-#46: docs ทั้งหมด ALIGNED ยกเว้น desktop-* (BROKEN) และ meta-mcp (BROKEN).
- ข้อมูลใน docs อ้าง adapter จริง (line, github, kodchat, railway, gmail, openclaw, kbank) ซึ่งมีใน repo.
- ชุดคำสั่ง (npm run guard/dashboard/intelligence/...) ใน /download ตรงกับ package.json scripts.

### 4.2 หน้าจอเชื่อมต่อ (Integration & Configuration) — ตรวจบริการจริงและข้อมูลเชื่อมต่อ
- #13-#45 integration docs + #56 marketplace: ALIGNED กับ connector lifecycle (connect→register→test→enable→run) และ adapters จริง.
- #30 Facebook Messenger, #33 Gmail, #36 Kob Chat, #37 LINE, #41 OpenClaw+Pinto ระบุ 'ยังไม่รองรับบัญชีผู้ใช้รายคน' — เป็น documentation ที่ตรงกับความจริง (PARTIAL capability).
- #35 Google Maps, #42 RunPod, #43 SIP, #44 Supabase, #45 Vercel ระบุ 'ยังไม่แยกการอนุญาตตามผู้ใช้' — ตรงกับความจริง.

### 4.3 หน้าจอสั่งงาน (Action & Execution) — ตรวจเส้นทางรับคำสั่ง/ประมวลผล/ส่งผลลัพธ์
- #4 discovery, #5 query (POST), #6 route-map, #7 spec: ALIGNED กับ command registry (106 commands).
- #5 GET คืน 405 → ไม่ใช่ defect (ต้อง POST + X-DNA-Token).
- #70 /workspace: UNVERIFIED (auth-gated).

### 4.4 หน้าจอติดตาม (Monitoring & Status) — ตรวจแหล่งที่มาและความเป็นปัจจุบัน
- #64 /report: ตัวเลข live จาก DNA_OS_HEALTH.json (8/12 domains, 88% decision coverage, 182/256 rules, 1448 modules). ALIGNED.
- #67 /solutions: 8/12 domains covered, 3 PLANNED/PARTIAL — ALIGNED กับ BUSINESS_CAPABILITY_MATRIX.

### 4.5 หน้าจอกฎหมายและสถาปัตยกรรม (Governance & Architecture)
- #51-#53, #59, #69: legal pages ALIGNED กับ policies (Meta data deletion, privacy, terms).
- #54 llms.txt, #65 robots.txt, #66 sitemap.xml: ALIGNED (machine interface).
- #0 home: แสดง shared connection controls (identity, permission, routing, evidence) — สอดคล้องกับ constitution/authority.

### 4.6 หน้าจอภายใน (Internal) — ตรวจผ่าน Browser ด้วยบัญชีที่เจ้าของอนุญาตเท่านั้น
- /workspace, /account, /admin/* (48 หน้า) ยัง UNVERIFIED (email OTP).
- ไม่ได้ login; brown cards ตรวจไม่ได้.
- ต้องใช้บัญชีที่ผู้ก่อตั้งให้จึงจะ verify ได้.

## 5. Capabilities ↔ UI (ช่องว่าง)

### 5.1 Capabilities ที่มี UI mode (execute/preview) — 23 รายการ
- `business.index.executePlan` (execute) — Cognitive Executor — รัน plan steps ผ่าน V2/V3/V5/V6 modules
- `gateway.actions.executeDebtCreate` (execute) — Action API — preview/execute pattern สำหรับ payment, document.create, debt.creat
- `gateway.actions.executeDocumentCreate` (execute) — Action API — preview/execute pattern สำหรับ payment, document.create, debt.creat
- `gateway.actions.executePayment` (execute) — Action API — preview/execute pattern สำหรับ payment, document.create, debt.creat
- `gateway.actions.previewDebtCreate` (preview) — Action API — preview/execute pattern สำหรับ payment, document.create, debt.creat
- `gateway.actions.previewDocumentCreate` (preview) — Action API — preview/execute pattern สำหรับ payment, document.create, debt.creat
- `gateway.actions.previewPayment` (preview) — Action API — preview/execute pattern สำหรับ payment, document.create, debt.creat
- `gateway.domains.executeDnsRecordCreate` (execute) — [Auto-detected] gateway/domains.ts
- `gateway.domains.executeDnsRecordDelete` (execute) — [Auto-detected] gateway/domains.ts
- `gateway.domains.executeDnsRecordUpdate` (execute) — [Auto-detected] gateway/domains.ts
- `gateway.domains.executeDomainRegister` (execute) — [Auto-detected] gateway/domains.ts
- `gateway.domains.executeNameserverSet` (execute) — [Auto-detected] gateway/domains.ts
- `gateway.domains.executeVercelDomainAdd` (execute) — [Auto-detected] gateway/domains.ts
- `gateway.domains.executeVercelDomainRemove` (execute) — [Auto-detected] gateway/domains.ts
- `gateway.domains.executeZoneCreate` (execute) — [Auto-detected] gateway/domains.ts
- `gateway.domains.previewDnsRecordCreate` (preview) — [Auto-detected] gateway/domains.ts
- `gateway.domains.previewDnsRecordDelete` (preview) — [Auto-detected] gateway/domains.ts
- `gateway.domains.previewDnsRecordUpdate` (preview) — [Auto-detected] gateway/domains.ts
- `gateway.domains.previewDomainRegister` (preview) — [Auto-detected] gateway/domains.ts
- `gateway.domains.previewNameserverSet` (preview) — [Auto-detected] gateway/domains.ts
- `gateway.domains.previewVercelDomainAdd` (preview) — [Auto-detected] gateway/domains.ts
- `gateway.domains.previewVercelDomainRemove` (preview) — [Auto-detected] gateway/domains.ts
- `gateway.domains.previewZoneCreate` (preview) — [Auto-detected] gateway/domains.ts

### 5.2 Capabilities ที่ไม่มี UI Mode (backend-only) — 179 รายการ
ไม่ใช่ข้อบกพร่อง: capabilities เหล่านี้เป็นเครื่องยนต์ประมวลผลภายใน (material resolver, debt calc, tax calc, document create ฯลฯ) ถูกเรียกผ่าน API/commands/workspace ตามสถาปัตยกรรม. ไม่จำเป็นต้องมีหน้าจอให้ครบทุก capability; หน้าจอสำหรับมนุษย์, ช่องทางสำหรับระบบอื่น (Machine Interface) และเครื่องยนต์ภายในเป็นคนละชั้น. ไม่เสนอสร้าง UI ให้ครบทุก capability.

### 5.3 Service Packages ↔ UI coverage
- **A Billing/Tax Invoice**: UI pages 0, 1, 67
- **B Quotation/Price**: UI pages 0, 1, 67
- **C Debt/Collection**: UI pages 0, 1, 67
- **D Document Lifecycle**: UI pages 0, 1, 67
- **E Partner/Customer Master**: UI pages 0, 1
- **F Material/Source/Pit**: UI pages 0, 1, 61
- **G Logistics/Job/Dispatch**: UI pages 0, 1, 29, 31, 67
- **H Payment/Reconciliation**: UI pages 0, 1, 67
- **I Expense/VAT Input + Supplier AP**: UI pages 0, 1, 67
- **J Connectors/Channels**: UI pages 0, 1, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 30, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 50, 56, 67
- **K Storage/Workspace/Authority/Governance**: UI pages 0, 1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 28, 44, 46, 47, 48, 49, 51, 52, 53, 54, 55, 57, 58, 59, 62, 63, 65, 66, 68, 69
- **L AI/Cognitive**: UI pages 0, 1, 2, 4, 7, 8, 34, 38, 40, 46, 54
- **M Finance/Reporting**: UI pages 0, 1, 64, 67
- **N Business Intelligence**: UI pages 0, 1, 64, 67
- **O Equipment/Maintenance**: UI pages 0, 1, 29

## 6. ข้อเสนอสำหรับผู้ก่อตั้ง (KEEP / FIX / CONNECT / HIDE / ARCHIVE)

### KEEP (ALIGNED)
- #0 home, #2 ai-services, #4-#7, #8-#15, #27-#38, #40-#46, #49, #51-#56, #59, #63-#69, #54, #65, #66.

### FIX
- #47 /download: เพิ่มไฟล์จริงหรือ label ชัด.
- #60 /products: SHELL portals → label coming soon หรือ implement.
- #61 /products/catalog: empty state → แสดงเมื่อมีข้อมูลจริง.
- #3 /api/spec, #50 /integrations, #62 /quickstart: redirect 301 ไป path ที่มีจริง.

### CONNECT (เฉพาะรายการที่มีหลักฐานและเหตุผลชัด)
- Brown cards / authenticated UI: ต้อง login (email OTP) เพื่อ verify และเชื่อม capability ↔ UI (UNVERIFIED).
- ไม่เสนอสร้าง UI ให้ครบทุก capability; 179 backend-only เป็นเครื่องยนต์ภายใน ไม่ใช่ช่องโหว่.

### HIDE / ARCHIVE
- #16-#26 desktop-* (11), #39 meta-mcp, #48 /examples, #57 /observer, #58 /playground (404) — HIDE จาก sitemap/robots หรือ deploy ให้ครบ.

### UNVERIFIED
- #70 /workspace, /account, /admin/* — ต้อง login.

## 6.5 แยกชั้น: หน้าจอสำหรับมนุษย์ / ช่องทางสำหรับระบบอื่น / เครื่องยนต์ภายใน

- **Human-facing UI**: #0 home, #2, #8-#12, #13-#46, #47, #49, #51-#56, #59, #60, #61, #63, #64, #67-#69, #70 (auth-gated).
- **Machine Interface**: #3-#7, #54, #65, #66 (JSON/llms.txt/robots/sitemap) — สำหรับระบบอื่น/เครื่องอ่าน, ไม่ใช่หน้าจอสำหรับมนุษย์.
- **Internal Engines**: 179 backend-only capabilities (material resolver, debt calc, tax calc, document create ฯลฯ) — ไม่จำเป็นต้องมี UI.

## 6.6 แยกสถานะ: Source Code / Deployed / Tested

- **Source Code (มีใน repo)**: 202 capabilities, 1,455 modules, 395 API routes, 119 pages.
- **Deployed (production)**: UNVERIFIED (deployment-evidence 2026-12-16; production 1,408 vs local 1,414; 6 ไฟล์เฉพาะ local; production มีไฟล์ที่ไม่อยู่ใน HEAD). Public site https://dnaos.dev/ เปิดได้ (47 OPERATIONAL + 4 PARTIAL).
- **Tested (มีหลักฐานทดสอบ)**: 9 capabilities โดยตรง (gateway.connectors.*) + 3 module-level (impact engine). ที่เหลือยังไม่มี direct test evidence.

## 7. ข้อจำกัด
- ไม่ได้ login → authenticated surfaces UNVERIFIED.
- ไม่ได้ทดสอบธุรกรรม/API write (READ ONLY).
- ไม่ได้ตรวจ visual ทุก pixel.

## 8. STOP
รายงานนี้สรุปผล alignment เท่านั้น ไม่มีการแก้ไข Production/Source/URL/auth. รอคำสั่งผู้ก่อตั้งสำหรับขั้นต่อไป.
---

## Addendum (2026-12-18): Mission 10 — Freeze Baseline & URL Hierarchy

- Baseline ตรึง: capabilities 202, service packages 15, URLs 71, version v0.2.0, date 2026-12-18.
- URL hierarchy จัดตาม README 11 หมวด (main URL ต่อหมวด) + sitemap 14 URLs; ครอบคลุม 71 URLs ครบ.
- แยก human UI / documentation / connector / machine interface / internal engines.
- ไม่เปลี่ยน production routing/auth; ไม่ลบ/ซ่อน/ย้ายหน้าจอโดยไม่อนุมัติ. STOP.
