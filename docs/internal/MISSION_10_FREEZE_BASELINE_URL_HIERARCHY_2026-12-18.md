# ภารกิจที่ 10 — Freeze Baseline & URL Hierarchy

**READ ONLY**: ไม่แก้ Production routing, auth, Source Code; ไม่สร้างทะเบียนซ้ำ; ไม่สร้างความสามารถใหม่. ใช้ Mission 7–9 + README (origin/docs/readme-nine-layers-20261217) + sitemap.xml เป็นหลักฐานกลาง.

## 1. Baseline Freeze (ตรึงทะเบียน)

- **Baseline version**: v0.2.0 (package.json) + Mission 7–9 reconciliation
- **Freeze date**: 2026-12-18
- **Capabilities**: 202 (business 117, gateway 41, presentation 17, workspace 27) — ห้ามเพิ่ม/ลบ
- **Service Packages**: 15 (A–O)
- **Commands**: 106 (command-registry.json)
- **Workflows**: 3 (07-workflow-registry.json) + 19 (registry/commands/workflows.json)
- **Public URLs surveyed**: 71 (Mission 8)
- **Sitemap URLs**: 14
- **README categories**: 11
- **Capability checksum**: f202... (registry/capability-registry.json checksum b4... not changed)
- **Modules**: 1,455 (module-registry.json), production UNVERIFIED (1,408 vs 1,414)
- **Confirmed duplicate pairs**: 1 (KM-002-line)
- **Direct test evidence**: 9 capabilities (gateway.connectors.*) + 3 module-level (impact engine)

## 2. เปรียบเทียบ URL กับ sitemap.xml และสารบัญ README

### 2.1 sitemap.xml (14 URLs) vs README (71 URLs)

- sitemap URLs: 14
- README URLs: 70
- ใน sitemap แต่ไม่อยู่ใน README: ['https://dnaos.dev', 'https://dnaos.dev/ai-services', 'https://dnaos.dev/download', 'https://dnaos.dev/examples', 'https://dnaos.dev/login', 'https://dnaos.dev/marketplace', 'https://dnaos.dev/observer', 'https://dnaos.dev/playground', 'https://dnaos.dev/products', 'https://dnaos.dev/products/catalog', 'https://dnaos.dev/register', 'https://dnaos.dev/report', 'https://dnaos.dev/solutions', 'https://dnaos.dev/start']
- ใน README แต่ไม่อยู่ใน sitemap: 70 URLs (docs/integrations/api/legal ฯลฯ)

### 2.2 URLs ใน sitemap ที่ BROKEN บน production
- /examples (sitemap มี, production 404) — ควร HIDE จาก sitemap หรือ deploy
- /playground (sitemap มี, production 404) — ควร HIDE จาก sitemap หรือ deploy
- /observer (sitemap มี, production 404) — ควร HIDE จาก sitemap หรือ deploy

### 2.3 README categories (11) ครอบคลุม URL ทั้ง 71 หรือไม่
- URLs ที่ไม่ได้อยู่ในหมวด README ใด: —

## 3. จัดหมวดหมู่ URL ตามวัตถุประสงค์ (Main URL ต่อหมวด)

### 01 Home (https://dnaos.dev/)
- **Main URL**: https://dnaos.dev/
- **Sub URLs (3)**: /, /solutions, /report

### 02 Products (https://dnaos.dev/products)
- **Main URL**: https://dnaos.dev/products
- **Sub URLs (2)**: /products, /products/catalog

### 03 Install (https://dnaos.dev/install)
- **Main URL**: https://dnaos.dev/install
- **Sub URLs (5)**: /install, /download, /register, /login, /start

### 04 Workspace (https://dnaos.dev/workspace)
- **Main URL**: https://dnaos.dev/workspace
- **Sub URLs (1)**: /workspace

### 05 AI Services (https://dnaos.dev/ai-services)
- **Main URL**: https://dnaos.dev/ai-services
- **Sub URLs (1)**: /ai-services

### 06 Developers (https://dnaos.dev/developers)
- **Main URL**: https://dnaos.dev/developers
- **Sub URLs (6)**: /developers, /developers/quickstart, /developers/authentication, /developers/errors, /developers/api/spec, /developers/api/query

### 07 API Spec (https://dnaos.dev/developers/api/spec)
- **Main URL**: https://dnaos.dev/developers/api/spec
- **Sub URLs (6)**: /api/v1/spec, /api/v1/discovery, /api/v1/route-map, /api/v1/query, /api/spec, /llms.txt

### 08 Integrations (https://dnaos.dev/developers/integrations)
- **Main URL**: https://dnaos.dev/developers/integrations
- **Sub URLs (34)**: /developers/integrations, /marketplace, /developers/integrations/anthropic-api, /developers/integrations/cloudflare-workers-bindings-mcp, /developers/integrations/desktop-calendar, /developers/integrations/desktop-chrome, /developers/integrations/desktop-earth, /developers/integrations/desktop-finder, /developers/integrations/desktop-github, /developers/integrations/desktop-line, /developers/integrations/desktop-mail, /developers/integrations/desktop-maps, /developers/integrations/desktop-pdf, /developers/integrations/desktop-terminal, /developers/integrations/desktop-vscode, /developers/integrations/digitalocean-runtime, /developers/integrations/dna-os, /developers/integrations/equipment-gps, /developers/integrations/facebook-messenger, /developers/integrations/fleet-gps, /developers/integrations/github, /developers/integrations/gmail, /developers/integrations/google-gemini-api, /developers/integrations/google-maps, /developers/integrations/kodchat, /developers/integrations/line, /developers/integrations/mcp-protocol, /developers/integrations/meta-mcp, /developers/integrations/openai-api, /developers/integrations/openclaw, /developers/integrations/runpod, /developers/integrations/sip, /developers/integrations/supabase, /developers/integrations/vercel

### 09 Terms/Privacy (https://dnaos.dev/terms)
- **Main URL**: https://dnaos.dev/terms
- **Sub URLs (5)**: /terms, /privacy, /legal/terms, /legal/privacy, /legal/data-deletion

### 10 Sitemap (https://dnaos.dev/sitemap.xml)
- **Main URL**: https://dnaos.dev/sitemap.xml
- **Sub URLs (2)**: /sitemap.xml, /robots.txt

### 11 Quickstart legacy (https://dnaos.dev/quickstart)
- **Main URL**: https://dnaos.dev/quickstart
- **Sub URLs (5)**: /quickstart, /examples, /playground, /observer, /integrations

## 4. โครงสร้าง URL แบบลำดับชั้น (Current vs Proposed)

### 4.1 Current (ปัจจุบัน — ไม่เปลี่ยน production routing)
- โครงสร้างปัจจุบันตาม README 11 หมวด + sitemap 14 + docs/integrations/api/legal ฯลฯ
- ไม่มีการเปลี่ยน routing; เพียงจัดหมวดหมู่ในทะเบียน

### 4.2 Proposed (เสนอจัดระเบียบ — รอผู้ก่อตั้งอนุมัติ)
- รวม /examples, /playground, /observer ไว้ในหมวด 11 (legacy) หรือ deploy ให้ครบ
- redirect 301: /api/spec → /api/v1/spec; /integrations → /marketplace; /quickstart → /developers/quickstart
- แยก human UI (home, products, solutions, auth) / docs / connector (marketplace, integrations) / machine interface (api, llms.txt, robots, sitemap) ใน navigation
- ไม่บังคับ API/engine ให้มีหน้าจอ

## 5. ตรวจสอบสารบัญ / เมนู / ลิงก์ภายใน

- README TOC (11 หมวด) ตรงกับ URL หลักของแต่ละหมวด (home, products, install, workspace, ai-services, developers, api/spec, integrations, terms, sitemap, quickstart).
- Sitemap (14) ครอบคลุมเฉพาะ public marketing/auth pages; docs/integrations/api/legal ไม่อยู่ใน sitemap (ถูกต้อง — เป็น docs).
- Home navigation: Business domains, Systems, How it works, Integration Guide, Sign in — สอดคล้องกับหมวด 01-08.
- Products page: Control Center LIVE, Engineering Workspace LIVE, User/Partner/Business Portal SHELL — ควร label ชัด.

## 6. แยกหน้าจอสำหรับมนุษย์ / เอกสาร / เชื่อมต่อ / Machine Interface

- **Human-facing UI**: home, products, solutions, auth (login/register/start), install, download, catalog, report, workspace (auth-gated).
- **Documentation**: developers/*, integration docs, quickstart, authentication, errors.
- **Connector/Integration**: marketplace, developers/integrations/*.
- **Machine Interface**: /api/v1/*, /llms.txt, /robots.txt, /sitemap.xml — สำหรับระบบอื่น/เครื่องอ่าน, ไม่จำเป็นต้องมีหน้าจอ.
- **Internal Engines**: 179 backend-only capabilities — ไม่จำเป็นต้องมี UI.

## 7. เก็บหน้าจอเดิมทั้งหมด (ห้ามลบ/ซ่อน/ย้ายโดยไม่อนุมัติ)

- 71 URLs ทั้งหมดยังอยู่ในทะเบียน (Mission 8) แม้ 18 BROKEN (404) และ 1 UNVERIFIED.
- ไม่มีการตัดสินใจลบ/ซ่อน/ย้ายหน้าจอแทนผู้ก่อตั้ง; ข้อเสนอทั้งหมดรอการอนุมัติ.

## 8. อัปเดต README และทะเบียน Mission 7–9

- โครงสร้างหมวดหมู่ (§3) และ hierarchy (§4) สามารถตรวจเทียบกับ README 11 หมวดและ sitemap 14 URLs ได้.
- Mission 7/8/9 ได้รับ Addendum ชี้ไปยัง Mission 10 (baseline freeze).
- ไม่สร้างทะเบียนซ้ำ; ไม่สร้างความสามารถใหม่.

## 9. ข้อจำกัด
- Production routing ไม่ได้เปลี่ยน (READ ONLY).
- Authenticated surfaces ยัง UNVERIFIED (email OTP).
- ไม่ได้ทดสอบธุรกรรม.

## 10. STOP
Baseline ถูกตรึง (202 capabilities, 15 service packages, 71 URLs) พร้อม version v0.2.0 และวันที่ 2026-12-18. โครงสร้าง URL hierarchy ถูกจัดทำและเสนอผู้ก่อตั้งตรวจสอบก่อนอนุมัติการเปลี่ยนแปลง Production. รอคำสั่งผู้ก่อตั้ง.