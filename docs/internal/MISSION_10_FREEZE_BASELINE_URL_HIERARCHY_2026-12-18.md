# ภารกิจที่ 10 — Freeze Baseline & URL Hierarchy (แก้ไขตาม Sitemap Production จริง)

**READ ONLY**: ไม่แก้ Production routing, auth, Source Code; ไม่สร้างทะเบียนซ้ำ; ไม่สร้างความสามารถใหม่. ใช้ Mission 7–9 + README (origin/docs/readme-nine-layers-20261217) + sitemap.xml (Production จริง, 44 URLs) เป็นหลักฐานกลาง.

## 1. Baseline Freeze (ตรึงทะเบียน)

- **Baseline version**: v0.2.0 (package.json) + Mission 7–9 reconciliation
- **Freeze date**: 2026-12-18
- **Capabilities**: 202 (business 117, gateway 41, presentation 17, workspace 27) — ห้ามเพิ่ม/ลบ
- **Service Packages**: 15 (A–O)
- **Commands**: 106 (command-registry.json)
- **Workflows**: 3 (07-workflow-registry.json) + 19 (registry/commands/workflows.json)
- **Public URLs surveyed**: 71 (Mission 8, 70 unique normalized)
- **Sitemap URLs (Production จริง)**: 44
- **README categories**: 11
- **Modules**: 1,455 (module-registry.json), production UNVERIFIED (1,408 vs 1,414)
- **Confirmed duplicate pairs**: 1 (KM-002-line)
- **Direct test evidence**: 9 capabilities (gateway.connectors.*) + 3 module-level (impact engine)

## 2. เปรียบเทียบ URL กับ Sitemap Production (44 URLs) และสารบัญ README

### 2.1 Sitemap (44) vs Surveyed (70 unique)

- Sitemap URLs: 44
- Surveyed URLs (Mission 8): 70
- URLs ที่อยู่ในทั้งสอง: 44
- URLs ที่อยู่ใน Sitemap แต่ไม่อยู่ใน Surveyed: 0 (—)
- URLs ที่อยู่ใน Surveyed แต่ไม่อยู่ใน Sitemap: 26

### 2.2 URLs ใน Sitemap ที่ BROKEN บน production
- /examples (sitemap มี, production 404) — ควร HIDE จาก sitemap หรือ deploy
- /observer (sitemap มี, production 404) — ควร HIDE จาก sitemap หรือ deploy
- /playground (sitemap มี, production 404) — ควร HIDE จาก sitemap หรือ deploy

### 2.3 README categories (11) ครอบคลุม Surveyed URLs หรือไม่
- URLs ที่ไม่ได้อยู่ในหมวด README ใด: —

### 2.4 รายการที่อยู่ใน Sitemap (44) ตามหมวด README
- **01 Home**: /, /solutions, /report
- **02 Products**: /products, /products/catalog
- **03 Install**: /install, /download, /register, /login, /start
- **05 AI Services**: /ai-services
- **06 Developers**: /developers, /developers/quickstart, /developers/authentication, /developers/errors, /developers/api/spec, /developers/api/query
- **07 API Spec**: /api/v1/spec, /llms.txt
- **08 Integrations**: /developers/integrations, /marketplace, /developers/integrations/anthropic-api, /developers/integrations/cloudflare-workers-bindings-mcp, /developers/integrations/digitalocean-runtime, /developers/integrations/dna-os, /developers/integrations/equipment-gps, /developers/integrations/facebook-messenger, /developers/integrations/fleet-gps, /developers/integrations/github, /developers/integrations/gmail, /developers/integrations/google-gemini-api, /developers/integrations/google-maps, /developers/integrations/kodchat, /developers/integrations/line, /developers/integrations/mcp-protocol, /developers/integrations/openai-api, /developers/integrations/openclaw, /developers/integrations/runpod, /developers/integrations/sip, /developers/integrations/supabase, /developers/integrations/vercel
- **11 Quickstart legacy**: /examples, /playground, /observer

### 2.5 รายการที่อยู่นอก Sitemap (26) — ยังอยู่ในทะเบียน
- /api/spec
- /api/v1/discovery
- /api/v1/query
- /api/v1/route-map
- /developers/integrations/desktop-calendar
- /developers/integrations/desktop-chrome
- /developers/integrations/desktop-earth
- /developers/integrations/desktop-finder
- /developers/integrations/desktop-github
- /developers/integrations/desktop-line
- /developers/integrations/desktop-mail
- /developers/integrations/desktop-maps
- /developers/integrations/desktop-pdf
- /developers/integrations/desktop-terminal
- /developers/integrations/desktop-vscode
- /developers/integrations/meta-mcp
- /integrations
- /legal/data-deletion
- /legal/privacy
- /legal/terms
- /privacy
- /quickstart
- /robots.txt
- /sitemap.xml
- /terms
- /workspace

### 2.6 รายการที่เปิดใช้งานไม่ได้ (BROKEN 404) — ยังอยู่ในทะเบียน
- /examples
- /playground
- /observer
- /quickstart
- /integrations
- /api/spec
- /developers/integrations/desktop-calendar
- /developers/integrations/desktop-chrome
- /developers/integrations/desktop-earth
- /developers/integrations/desktop-finder
- /developers/integrations/desktop-github
- /developers/integrations/desktop-line
- /developers/integrations/desktop-mail
- /developers/integrations/desktop-maps
- /developers/integrations/desktop-pdf
- /developers/integrations/desktop-terminal
- /developers/integrations/desktop-vscode
- /developers/integrations/meta-mcp

## 3. จัดหมวดหมู่ URL ตามวัตถุประสงค์ (Main URL ต่อหมวด)

### 01 Home (https://dnaos.dev/)
- **Main URL**: https://dnaos.dev/
- **Sub URLs (3)**: /, /solutions, /report
- **ใน Sitemap**: 3/3

### 02 Products (https://dnaos.dev/products)
- **Main URL**: https://dnaos.dev/products
- **Sub URLs (2)**: /products, /products/catalog
- **ใน Sitemap**: 2/2

### 03 Install (https://dnaos.dev/install)
- **Main URL**: https://dnaos.dev/install
- **Sub URLs (5)**: /install, /download, /register, /login, /start
- **ใน Sitemap**: 5/5

### 04 Workspace (https://dnaos.dev/workspace)
- **Main URL**: https://dnaos.dev/workspace
- **Sub URLs (1)**: /workspace
- **ใน Sitemap**: 0/1

### 05 AI Services (https://dnaos.dev/ai-services)
- **Main URL**: https://dnaos.dev/ai-services
- **Sub URLs (1)**: /ai-services
- **ใน Sitemap**: 1/1

### 06 Developers (https://dnaos.dev/developers)
- **Main URL**: https://dnaos.dev/developers
- **Sub URLs (6)**: /developers, /developers/quickstart, /developers/authentication, /developers/errors, /developers/api/spec, /developers/api/query
- **ใน Sitemap**: 6/6

### 07 API Spec (https://dnaos.dev/developers/api/spec)
- **Main URL**: https://dnaos.dev/developers/api/spec
- **Sub URLs (6)**: /api/v1/spec, /api/v1/discovery, /api/v1/route-map, /api/v1/query, /api/spec, /llms.txt
- **ใน Sitemap**: 2/6

### 08 Integrations (https://dnaos.dev/developers/integrations)
- **Main URL**: https://dnaos.dev/developers/integrations
- **Sub URLs (34)**: /developers/integrations, /marketplace, /developers/integrations/anthropic-api, /developers/integrations/cloudflare-workers-bindings-mcp, /developers/integrations/desktop-calendar, /developers/integrations/desktop-chrome, /developers/integrations/desktop-earth, /developers/integrations/desktop-finder, /developers/integrations/desktop-github, /developers/integrations/desktop-line, /developers/integrations/desktop-mail, /developers/integrations/desktop-maps, /developers/integrations/desktop-pdf, /developers/integrations/desktop-terminal, /developers/integrations/desktop-vscode, /developers/integrations/digitalocean-runtime, /developers/integrations/dna-os, /developers/integrations/equipment-gps, /developers/integrations/facebook-messenger, /developers/integrations/fleet-gps, /developers/integrations/github, /developers/integrations/gmail, /developers/integrations/google-gemini-api, /developers/integrations/google-maps, /developers/integrations/kodchat, /developers/integrations/line, /developers/integrations/mcp-protocol, /developers/integrations/meta-mcp, /developers/integrations/openai-api, /developers/integrations/openclaw, /developers/integrations/runpod, /developers/integrations/sip, /developers/integrations/supabase, /developers/integrations/vercel
- **ใน Sitemap**: 22/34

### 09 Terms/Privacy (https://dnaos.dev/terms)
- **Main URL**: https://dnaos.dev/terms
- **Sub URLs (5)**: /terms, /privacy, /legal/terms, /legal/privacy, /legal/data-deletion
- **ใน Sitemap**: 0/5

### 10 Sitemap (https://dnaos.dev/sitemap.xml)
- **Main URL**: https://dnaos.dev/sitemap.xml
- **Sub URLs (2)**: /sitemap.xml, /robots.txt
- **ใน Sitemap**: 0/2

### 11 Quickstart legacy (https://dnaos.dev/quickstart)
- **Main URL**: https://dnaos.dev/quickstart
- **Sub URLs (5)**: /quickstart, /examples, /playground, /observer, /integrations
- **ใน Sitemap**: 3/5

## 4. โครงสร้าง URL แบบลำดับชั้น (Current vs Proposed)

### 4.1 Current (ปัจจุบัน — ไม่เปลี่ยน production routing)
- โครงสร้างปัจจุบันตาม README 11 หมวด + sitemap 44 (Production จริง) + docs/integrations/api/legal ฯลฯ
- ไม่มีการเปลี่ยน routing; เพียงจัดหมวดหมู่ในทะเบียน

### 4.2 Proposed (เสนอจัดระเบียบ — รอผู้ก่อตั้งอนุมัติ)
- รวม /examples, /playground, /observer ไว้ในหมวด 11 (legacy) หรือ deploy ให้ครบ
- redirect 301: /api/spec → /api/v1/spec; /integrations → /marketplace; /quickstart → /developers/quickstart
- แยก human UI / docs / connector / machine interface ใน navigation
- ไม่บังคับ API/engine ให้มีหน้าจอ

## 5. ตรวจสอบสารบัญ / เมนู / ลิงก์ภายใน

- README TOC (11 หมวด) ตรงกับ URL หลักของแต่ละหมวด.
- Sitemap (44, Production จริง) ครอบคลุม public marketing/auth/docs/integrations/api pages.
- Home navigation: Business domains, Systems, How it works, Integration Guide, Sign in — สอดคล้องกับหมวด 01-08.
- Products page: Control Center LIVE, Engineering Workspace LIVE, User/Partner/Business Portal SHELL — ควร label ชัด.

## 6. แยกหน้าจอสำหรับมนุษย์ / เอกสาร / เชื่อมต่อ / Machine Interface

- **Human-facing UI**: home, products, solutions, auth (login/register/start), install, download, catalog, report, workspace (auth-gated).
- **Documentation**: developers/*, integration docs, quickstart, authentication, errors.
- **Connector/Integration**: marketplace, developers/integrations/*.
- **Machine Interface**: /api/v1/*, /llms.txt, /robots.txt, /sitemap.xml.
- **Internal Engines**: 179 backend-only capabilities — ไม่จำเป็นต้องมี UI.

## 7. เก็บหน้าจอเดิมทั้งหมด (ห้ามลบ/ซ่อน/ย้ายโดยไม่อนุมัติ)

- 71 URLs ทั้งหมดยังอยู่ในทะเบียน (Mission 8) แม้ 18 BROKEN (404) และ 1 UNVERIFIED.
- ไม่มีการตัดสินใจลบ/ซ่อน/ย้ายหน้าจอแทนผู้ก่อตั้ง; ข้อเสนอทั้งหมดรอการอนุมัติ.

## 8. อัปเดต README และทะเบียน Mission 7–9

- โครงสร้างหมวดหมู่ (§3) และ hierarchy (§4) สามารถตรวจเทียบกับ README 11 หมวดและ sitemap 44 URLs ได้.
- Mission 7/8/9 ได้รับ Addendum ชี้ไปยัง Mission 10 (baseline freeze).
- ไม่สร้างทะเบียนซ้ำ; ไม่สร้างความสามารถใหม่.

## 9. ข้อจำกัด
- Production routing ไม่ได้เปลี่ยน (READ ONLY).
- Authenticated surfaces ยัง UNVERIFIED (email OTP).
- ไม่ได้ทดสอบธุรกรรม.

## 10. STOP
Baseline ถูกตรึง (202 capabilities, 15 service packages, 71 URLs surveyed, 44 sitemap URLs) พร้อม version v0.2.0 และวันที่ 2026-12-18. โครงสร้าง URL hierarchy ถูกจัดทำและเสนอผู้ก่อตั้งตรวจสอบก่อนอนุมัติการเปลี่ยนแปลง Production. รอคำสั่งผู้ก่อตั้ง.