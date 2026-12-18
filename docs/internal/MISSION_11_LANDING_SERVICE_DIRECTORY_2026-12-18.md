# ภารกิจที่ 11 — Landing Page & Service Directory (หมวด 01)

**READ ONLY (หมวด 01 เท่านั้น)**: ไม่แก้ Production, URL, auth, Source Code; ไม่สร้างหน้าจอ/API/ความสามารถใหม่; ไม่ทดสอบธุรกรรม; ไม่ deploy; ไม่กำหนดราคา. ใช้ Baseline Mission 7–10 + Commit `6526a515` เป็นหลักฐานอ้างอิง. ตรวจสอบประวัติ Source (git) + หน้าจอ Production ประกอบกัน ไม่ตัดสินจากรูปลักษณ์/HTTP status เพียงอย่างเดียว.

Production base: https://dnaos.dev/. หลักฐาน: `/tmp/dnaos-m4/mission8_ui_production_verification.md`, `/tmp/dnaos-m4/mission9_capability_ui_alignment.md`, `/tmp/dnaos-m4/mission10_freeze_baseline_url_hierarchy.md`, `registry/permissions.json`, `registry/portals.json`, source files.

---

## 1. สรุปผล

### 1.1 หน้าจอ Landing ที่เกี่ยวข้อง (หมวด 01)

| URL | ประเภทหน้าที่ | สถานะ Mission 11 | หมายเหตุ |
|---|---|---|---|
| https://dnaos.dev/ (landing-preview) | Landing Page | **CURRENT** | หน้า Landing จริง (iframe `/landing-preview/index.html`); HTTP 200; CTA Sign in → /login |
| https://dnaos.dev/solutions | Service Directory (business coverage) | **CURRENT** | แสดง business-coverage registry; OPERATIONAL |
| https://dnaos.dev/report | Service Directory (status) | **CURRENT** | Monitoring & Status; OPERATIONAL |
| https://dnaos.dev/products | Portal Directory | **CURRENT** (PARTIAL) | แสดง portals registry; user/partner/business = SHELL |
| https://dnaos.dev/products/catalog | Public Catalog | **CURRENT** (PARTIAL) | empty state ได้; publication gate จริง |
| https://dnaos.dev/marketplace | Integration Surface | **CURRENT** | connector lifecycle; OPERATIONAL |
| https://dnaos.dev/ai-services | Service Directory (AI) | **CURRENT** | OPERATIONAL |
| https://dnaos.dev/install | Onboarding | **CURRENT** | OPERATIONAL |
| https://dnaos.dev/start | Engineering Workspace | **CURRENT** | OPERATIONAL |
| https://dnaos.dev/developers/integrations | Integration Guide | **CURRENT** | OPERATIONAL |
| https://dnaos.dev/login | Auth Surface | **CURRENT** | Supabase Auth OTP (single auth system) |
| https://dnaos.dev/register | Auth Surface | **CURRENT** | Supabase signUp → /auth/confirm |
| https://dnaos.dev/terms, /privacy | Governance | **CURRENT** | OPERATIONAL |
| https://dnaos.dev/legal/* | Governance (Meta) | **CURRENT** | OPERATIONAL |
| https://dnaos.dev/download | Download Center | **PLACEHOLDER** | ไม่มีไฟล์ดาวน์โหลดจริง; แสดง CLI commands เท่านั้น (portals status = shell) |
| https://dnaos.dev/admin/login | Auth Surface (redirect) | **LEGACY** | redirect shim → /login?next=... (TASK-001 SSO) |
| https://dnaos.dev/business-workspace-template/login | Auth Surface (prototype) | **PLACEHOLDER** | static prototype; ไม่ผูก Supabase Auth; ปุ่ม LINE/Google ไม่ทำงาน |
| https://dnaos.dev/api/auth/auto-login | Auth API | **LEGACY** | retired (410, AUTH_PATH_RETIRED) |
| https://dnaos.dev/quickstart | Documentation | **BROKEN** | 404 (ควร redirect → /developers/quickstart) |
| https://dnaos.dev/examples | Documentation | **BROKEN** | 404 |
| https://dnaos.dev/playground | Documentation | **BROKEN** | 404 |
| https://dnaos.dev/observer | Documentation | **BROKEN** | 404 |
| https://dnaos.dev/integrations | Integration Surface | **BROKEN** | 404 (ควร redirect → /marketplace) |
| https://dnaos.dev/api/spec | Machine Interface | **BROKEN** | 404 (ควร redirect → /api/v1/spec) |
| https://dnaos.dev/developers/integrations/desktop-* (11) | Documentation | **BROKEN** | 404 (HIDE/ARCHIVE) |
| https://dnaos.dev/developers/integrations/meta-mcp | Documentation | **BROKEN** | 404 (HIDE/ARCHIVE) |
| https://dnaos.dev/workspace | Authenticated App | **UNVERIFIED** | auth-gated (email OTP) — ไม่มีหลักฐานเพียงพอ (Mission 8) |

### 1.2 DUPLICATE ที่พบ

| รายการ | หลักฐาน | สถานะ |
|---|---|---|
| `registry/portals.json` → `main`/`nav` (13 รายการ) vs Landing จริง (`landing-preview/index.html`) | `portals.json` `_main_nav_note` ระบุว่าเป็น "convenience view สำหรับหน้า Landing Page" แต่ Landing จริงใช้ nav ของตัวเอง (5 รายการ: Business domains, Systems, How it works, Integration Guide, Sign in) | **DUPLICATE** — สอง navigation definition; portals.json nav ไม่ถูกใช้โดย landing จริง |
| `/admin/login` (redirect shim) vs `/login` | `/admin/login` redirect ไป `/login` — หน้าจอเดียวกัน | **DUPLICATE** (redirect shim, ควรเก็บเพื่อ backward compat) |
| `/integrations` (404) vs `/marketplace` | ชื่อ/หน้าที่ซ้ำ; /integrations 404 | **DUPLICATE/BROKEN** |

### 1.3 Login หลายรุ่น — ตรวจสอบระบบ Authentication

| Route | รุ่น | ระบบ Auth | สถานะ Mission 11 |
|---|---|---|---|
| `/login` | CURRENT | Supabase Auth (email OTP, `signInWithOtp`, `shouldCreateUser: false`) + session cookie; provider callbacks ผ่าน `/auth/confirm` | **CURRENT** |
| `/admin/login` | LEGACY (shim) | redirect ไป `/login?next=...` — ใช้ระบบ Auth เดียวกัน (Supabase) | **LEGACY** (เก็บเป็น backward-compat redirect) |
| `/business-workspace-template/login` | PLACEHOLDER | static prototype; input ไม่ผูก Supabase; ปุ่ม LINE/Google ไม่ทำงาน; ลิงก์เข้า `/business-workspace-template/overview` โดยไม่ auth | **PLACEHOLDER** (ไม่ใช้ระบบ Auth เดียวกัน — ไม่ได้เชื่อม вообще) |
| `/api/auth/auto-login` | LEGACY (retired) | 410 `AUTH_PATH_RETIRED`; เคยใช้ password-grant (env ADMIN_PASSWORD) เป็นระบบ Auth ที่สอง | **LEGACY** (ยกเลิกแล้ว; เก็บไฟล์เพื่อ registry) |

**สรุป**: ระบบ Authentication จริงมีเพียงหนึ่งระบบ (Supabase Auth OTP ที่ `/login`). `/admin/login` เป็น shim ของระบบเดียวกัน. `/business-workspace-template/login` ไม่ใช้ระบบเดียวกัน (placeholder). `/api/auth/auto-login` ถูกยกเลิกแล้ว (ไม่ใช้ระบบเดียวกัน — password-grant ถูกถอดออก).

**ห้ามแก้เครื่องยนต์ Authentication**: ไม่มีการแก้ไข auth engine ในภารกิจนี้.

---

## 2. ประวัติเวอร์ชัน (Source + Production)

- `app/page.tsx` เปลี่ยนจากการเป็น marketing page (commit 62ca2dc0 Initial) → Workspace Console (6c84102b) → iframe ไป `/landing-preview/index.html` (d35fc341 "publish DNA OS landing as home page").
- `public/landing-preview/index.html` ถูกอัปเดต sign-in link จาก `/login?next=%2Fworkspace` → `/login` (d980b4cc "Point landing sign-in links to OTP form", 2026-11-23) — หลักฐานว่า landing ปัจจุบันชี้ไป OTP form แล้ว (CURRENT).
- `/login` page.tsx ระบุ "The ONE login page for the whole system (TASK-001 SSO)" — หลักฐานว่า /login เป็นรุ่นปัจจุบัน.
- `/admin/login` page.tsx ระบุ "TASK-001 (SSO): one real login page ... This route is kept only so old bookmarks/links ... still land somewhere real" — หลักฐาน LEGACY shim.
- `/business-workspace-template/login` page.tsx ระบุ "static prototype — ไม่ผูก Supabase Auth; ... ต้นแบบหน้าจอเท่านั้น ยังไม่เชื่อมระบบยืนยันตัวตนจริง" — หลักฐาน PLACEHOLDER.
- `/api/auth/auto-login` route.ts ระบุ "RETIRED — single authentication flow ... permanently refuses every request (410)" — หลักฐาน LEGACY retired.
- Production: `/` = 200 (landing), `/login` = 200, `/register` = 200, `/admin/login` = 307/redirect (shim), `/business-workspace-template/login` = 200 (placeholder).

---

## 3. ข้อเสนอ: Landing Page ควรชี้ไปยัง URL หลักของแต่ละบริการ

ไม่จำเป็นต้องแสดงลิงก์ย่อยทั้งหมดบนหน้าแรก. แนะนำให้ Landing ชี้ไป "main URL" ต่อ service:

| บริการ / หมวด | Main URL ที่เสนอ | ไม่ต้องแสดงบนหน้าแรก (sub-links) |
|---|---|---|
| ภาพรวม / Home | `/` | — |
| ความครอบคลุมธุรกิจ (Solutions) | `/solutions` | — |
| สถานะระบบ (Report) | `/report` | — |
| Portal Directory (Products) | `/products` | `/products/catalog`, `/products/{slug}` |
| แคตตาล็อกสาธารณะ | `/products/catalog` | `/products/{slug}` |
| Marketplace (integration lifecycle) | `/marketplace` | — |
| AI Services | `/ai-services` | — |
| ติดตั้ง (PWA) | `/install` | — |
| Download Center (CLI) | `/download` | (PLACEHOLDER — แก้ก่อน) |
| Engineering Workspace | `/start` | `/api/v1/*`, `/observer` |
| Integration Guide (Docs) | `/developers/integrations` | `/developers/integrations/{slug}` (20 รายการ) |
| เข้าสู่ระบบ | `/login` | `/admin/login` (legacy shim), `/register` |
| ข้อกำหนด/ความเป็นส่วนตัว | `/terms`, `/privacy` | `/legal/*` (Meta) |
| สารบัญเว็บ | `/sitemap.xml` | `/robots.txt` |

**ข้อเสนอเพิ่ม**: Landing nav ปัจจุบัน (`landing-preview/index.html`) มี "Integration Guide → /developers/integrations" แต่ไม่มีลิงก์ไป `/products`, `/marketplace`, `/ai-services`, `/install`, `/start`, `/solutions`, `/report`. แนะนำเพิ่มลิงก์หลัก (ไม่ใช่ sub-links) สำหรับบริการหลักด้านบน (รอผู้ก่อตั้งอนุมัติ). ไม่แก้ Production ก่อนอนุมัติ.

---

## 4. รายการที่ผู้ก่อตั้งต้องตัดสินใจ

### 4.1 ควรเก็บ (KEEP)
- `/` (landing-preview) — CURRENT, OPERATIONAL
- `/solutions`, `/report`, `/products`, `/products/catalog`, `/marketplace`, `/ai-services`, `/install`, `/start`, `/developers/integrations` — CURRENT
- `/login`, `/register` — CURRENT (single auth system)
- `/terms`, `/privacy`, `/legal/*` — CURRENT
- `/admin/login` — LEGACY shim (เก็บเพื่อ backward compat; redirect ไป /login)
- `/api/auth/auto-login` — LEGACY retired (เก็บไฟล์เพื่อ registry; 410)

### 4.2 ควรเปลี่ยนปลายทาง (REDIRECT)
- `/integrations` (404) → 301 → `/marketplace`
- `/api/spec` (404) → 301 → `/api/v1/spec`
- `/quickstart` (404) → 301 → `/developers/quickstart`

### 4.3 ควรแก้ไข (FIX)
- `/download` (PLACEHOLDER) — เพิ่มไฟล์ดาวน์โหลดจริง หรือเปลี่ยนเป็น "CLI commands only" อย่างชัดเจน (ปัจจุบัน portals status = shell)
- `/products` (PARTIAL/SHELL portals) — user/partner/business portals ยังเป็น shell; label "Shell" แล้ว แต่ควรทำให้ชัดเจนบน Landing
- `/products/catalog` (PARTIAL) — empty state ได้; ต้องมี published records

### 4.4 ควรนำรุ่นเก่าออก (REMOVE/ARCHIVE)
- `/business-workspace-template/login` (PLACEHOLDER) — static prototype; ไม่เชื่อม auth; ควร archive หรือ label "prototype only" (ไม่ลบ source ก่อนอนุมัติ)
- `/examples`, `/playground`, `/observer` (BROKEN 404) — HIDE/ARCHIVE (Mission 8 ข้อเสนอ)
- desktop-* (11) + meta-mcp (BROKEN 404) — HIDE/ARCHIVE

### 4.5 DUPLICATE ที่ต้องตัดสินใจ
- `portals.json` `main`/`nav` (13 items, รวม `/admin/login`) vs Landing จริง (5 items) — ควร sync ให้ Landing จริงใช้ registry เดียว หรือลบ nav ที่ไม่ใช้ (registry cleanup)
- `/admin/login` shim vs `/login` — เก็บ shim หรือ redirect 301 ถาวร

### 4.6 UNVERIFIED
- `/workspace` (auth-gated) — ยังไม่มีหลักฐานเพียงพอ (email OTP); รอผู้ก่อตั้งให้ credentials ทดสอบ

---

## 5. การอัปเดตทะเบียน/README (Mission 11)

- `registry/portals.json`: อัปเดต `main` และ `nav` รายการ "Login" จาก `/admin/login` → `/login` (แก้ stale link ให้ชี้ไป CURRENT login). ไม่สร้างทะเบียนใหม่.
- README หมวด 01: เพิ่มอ้างอิง Mission 11 report + สรุป classification + proposed main URLs.
- ไม่สร้างความสามารถใหม่; ไม่แก้ Production.

---

## 6. ขอบเขตที่ปิด (STOP)

ปิดงานเฉพาะหมวดที่ 01 (Landing Page & Service Directory) เท่านั้น. ไม่ดำเนินการหมวดอื่น. รอคำสั่งผู้ก่อตั้งสำหรับ: อนุมัติ redirect 301, archive BROKEN pages, แก้ PLACEHOLDER (/download, prototype login), sync portals.json nav, ทดสอบ authenticated routes.

รายงานฉบับเต็ม: ไฟล์นี้. Baseline: capabilities 202, service packages 15, commands 106, sitemap 44, version v0.2.0, freeze 2026-12-18. Commit อ้างอิง: 6526a515.

---

## 7. Finalize Category 01 — รายการเปลี่ยนแปลง (ก่อน/หลัง) เพื่อขออนุมัติก่อน Deploy

### 7.1 ตรึง Landing Page รุ่นปัจจุบันเป็นหน้าหลัก

| รายการ | ก่อน | หลัง |
|---|---|---|
| หน้าหลักระบบ | `app/page.tsx` (marketing/Workspace Console เก่า) | iframe → `/landing-preview/index.html` (CURRENT) — ตรึงใน `portals.control_center.note` (Mission 11 Finalize) |
| สถานะ registry | `portals.control_center.status = official` (เดิม) | เติมบันทึก Mission 11 Finalize (landing-preview, landing_nav, /login) |

### 7.2 เมนูนำทาง — ทะเบียนกลางเพียงชุดเดียว

| รายการ | ก่อน | หลัง |
|---|---|---|
| `_main_nav_note` | อ้างว่า `main/nav` เป็น convenience view สำหรับ Landing Page | แก้ไข: `main` = workspace nav; `nav` = portal nav; `landing_nav` = Landing nav (ชุดเดียว) |
| `landing_nav` (ใหม่ใน registry เดิม) | ไม่มี | เพิ่ม 5 รายการ: Business domains (#domains), Systems (#system-map), How it works (#rules), Integration Guide (/developers/integrations), Sign in (/login) |
| `nav` | 13 รายการ (รวม Observer ที่ BROKEN) | 12 รายการ (ลบ Observer ที่ BROKEN 404) |
| `portals.nav` ใช้งานจริง? | ไม่ถูกใช้โดย Landing (static HTML) | คงไว้เป็น portal-level nav; เอกสารชัดว่าไม่ใช่ Landing nav |

### 7.3 `/login` = ทางเข้าสู่ระบบหลักเพียงจุดเดียว (ไม่แก้ Auth engine)

| รายการ | ก่อน | หลัง |
|---|---|---|
| `portals.main` Login | `/admin/login` | `/login` (Mission 11 รอบก่อน) |
| `portals.nav` Login | `/admin/login` | `/login` (Mission 11 รอบก่อน) |
| Landing preview Sign in | `/login` (ตั้งแต่ d980b4cc) | `/login` (ไม่เปลี่ยน) |
| `/admin/login` | redirect shim → `/login` | คงไว้ (backward compat) |
| `/business-workspace-template/login` | static prototype | คงไว้ (PLACEHOLDER, ไม่ promote) |
| `/api/auth/auto-login` | retired (410) | คงไว้ (LEGACY) |
| Authentication engine | Supabase Auth OTP | **ไม่เปลี่ยน** (ห้ามแก้) |

### 7.4 หน้าจอรุ่นเก่า / ต้นแบบ / ไม่มีประโยชน์ — เหตุผลและผลกระทบ

| Route | สถานะ | เหตุผล | ผลกระทบ | ข้อเสนอ |
|---|---|---|---|---|
| `/admin/login` | LEGACY (shim) | redirect ไป `/login` | ไม่มีผลกระทบ (backward compat) | เก็บ shim |
| `/api/auth/auto-login` | LEGACY (retired) | 410 AUTH_PATH_RETIRED | ไม่มีผลกระทบ (caller ถูกถอด) | เก็บไฟล์เพื่อ registry |
| `/business-workspace-template/login` | PLACEHOLDER | static prototype, ไม่ผูก Supabase Auth | ไม่กระทบ login จริง | archive หรือ label prototype |
| `/download` | PLACEHOLDER | ไม่มีไฟล์ดาวน์โหลดจริง (portals status = shell) | Landing ไม่ promote | FIX: เพิ่มไฟล์ หรือ label "CLI only" |
| `/products` (user/partner/business portals) | PARTIAL/SHELL | portals status = shell | Landing ไม่ promote เป็นพร้อม | label "Shell" (มีอยู่แล้ว) |
| `/quickstart`, `/examples`, `/playground`, `/observer` | BROKEN (404) | ไม่มีหน้าจริง | Landing ไม่ link | HIDE/ARCHIVE หรือ redirect |
| `/integrations` | BROKEN (404) | ซ้ำกับ `/marketplace` | Landing ไม่ link | redirect 301 → `/marketplace` |
| `/api/spec` | BROKEN (404) | ซ้ำกับ `/api/v1/spec` | Landing ไม่ link | redirect 301 → `/api/v1/spec` |
| `desktop-*` (11), `meta-mcp` | BROKEN (404) | ไม่มีหน้าจริง | Landing ไม่ link | HIDE/ARCHIVE |
| `/workspace` | UNVERIFIED | auth-gated (email OTP) | Landing ไม่ link | รอ credentials ทดสอบ |

### 7.5 ตรวจสอบปุ่ม/ลิงก์ทุกตัวบน Landing Page

ตรวจสอบ `public/landing-preview/index.html` (12 unique hrefs): `#domains`, `#rules`, `#system-map`, `#top`, `/assets/brand/dna-os/v1/dna-os-mark-color.png`, `/assets/fonts/dna-fonts.css`, `/developers/integrations`, `/legal/data-deletion`, `/legal/privacy`, `/legal/terms`, `/login`, `/privacy`, `/terms` — ทุกลิงก์ชี้ปลายทางที่ถูกต้อง; ไม่มีลิงก์ไป BROKEN/PLACEHOLDER routes. ไม่มีการแก้ไข Landing HTML (ไม่ redesign).

### 7.6 บริการที่ยังไม่พร้อม — เก็บในทะเบียนเดิม ไม่ promote บน Landing

- BROKEN/PLACEHOLDER services ยังอยู่ใน `sitemap`/`permissions.public_routes`/`portals` (ไม่ลบ capabilities)
- `landing_nav` (5 items) มีเฉพาะ current services; ไม่รวม Observer/broken/placeholder
- ไม่แสดงบริการที่ยังไม่พร้อมเสมือนพร้อมใช้งาน

### 7.7 รายการเปลี่ยนแปลงที่แน่นอน (ก่อน/หลัง) — ขออนุมัติก่อน Deploy

**Registry (`registry/portals.json`):**
1. `main` Login: `/admin/login` → `/login` (Mission 11 รอบก่อน)
2. `nav` Login: `/admin/login` → `/login` (Mission 11 รอบก่อน)
3. `nav`: ลบ `Observer` (BROKEN 404)
4. เพิ่ม `landing_nav` (5 items) + `_landing_nav_note`
5. แก้ `_main_nav_note` (single central registry)
6. `control_center.note`: เติม Mission 11 Finalize (landing-preview, landing_nav, /login)

**README (`README.md` หมวด 01):**
7. เพิ่ม Mission 11 report reference + classification + proposed main URLs (Mission 11 รอบก่อน)
8. (รอบนี้) ไม่เพิ่ม section ใหม่ — ใช้รายงาน Mission 11 เป็นหลักฐาน

**Production:** ไม่แก้ (รออนุมัติ). ไม่ deploy. ไม่สร้างหน้าจอ/API/ความสามารถใหม่. ไม่แก้ Authentication. ไม่แก้ระบบหลังบ้าน. ไม่เปลี่ยนหมวดอื่น. ไม่ลบ capabilities.

**Commit อ้างอิง:** `f07528ee` (Mission 11 รอบก่อน) + commit รอบ Finalize นี้ (portals.json + report). Branch: `docs/readme-nine-layers-20261217` (ไม่ push main).

---

## 8. Mission 11 รอบต่อ — Landing เป็นศูนย์รวมหมวดหมู่บริการ (ก่อน/หลัง)

### 8.1 Landing Page เป็นศูนย์รวมบริการทั้งหมด

| รายการ | ก่อน | หลัง |
|---|---|---|
| เมนูนำทาง (nav) | 5 รายการ (Business domains, Systems, How it works, Integration Guide, Sign in) | 6 รายการ (+ Services → #services) |
| Service categories hub | ไม่มี (Landing เป็นหน้าแนะนำเท่านั้น) | เพิ่ม section `#services` 12 การ์ด (main URLs เท่านั้น) |
| ทะเบียนกลาง | `landing_nav` 5 items | + `landing_services` 12 items (single source) + `_landing_services_note` |
| รายการซ้ำ | ไม่มี (คงไว้) | ไม่สร้างทะเบียนซ้ำ; landing_services อ้างอิง main URLs เดิม |
| URL ย่อยบนหน้าแรก | ไม่แสดง | ไม่แสดง (เฉพาะ main URLs) |

### 8.2 หน้าจอ Login รุ่นปัจจุบันเพียงรุ่นเดียว

- `/login` = entry point เดียว (Supabase Auth OTP) — ไม่แก้ Auth engine
- `/admin/login` = LEGACY shim (คงไว้ backward compat)
- `/business-workspace-template/login` = PLACEHOLDER (ไม่ promote)
- `/api/auth/auto-login` = LEGACY retired (410) (คงไว้)

### 8.3 /download — ไม่มีไฟล์ดาวน์โหลด

| รายการ | สถานะ | ข้อเสนอ |
|---|---|---|
| `/download` | SHELL (ไม่มีไฟล์ดาวน์โหลดจริง) | ย้ายชุดคำสั่ง CLI/เครื่องมือที่มีอยู่ไปอยู่ภายใต้เอกสารนักพัฒนา (`/developers/cli` หรือ `/developers#cli`) — ไม่ลบชุดคำสั่งหรือเครื่องยนต์เดิม; `/download` คงเป็น shell หรือ redirect ไปยังเอกสารนักพัฒนา (รออนุมัติ) |

### 8.4 แยกหน้าจอรุ่นเก่า / ต้นแบบ / เสีย / ปัจจุบัน

| กลุ่ม | Route | สถานะ |
|---|---|---|
| CURRENT | `/`, `/landing-preview/index.html`, `/login`, `/solutions`, `/products`, `/marketplace`, `/ai-services`, `/install`, `/start`, `/developers`, `/developers/integrations`, `/report`, `/terms`, `/privacy` | เปิดใช้งาน |
| LEGACY | `/admin/login` (shim), `/api/auth/auto-login` (410) | backward compat / retired |
| PLACEHOLDER | `/business-workspace-template/login`, `/download` | ไม่ promote |
| BROKEN | `/quickstart`, `/examples`, `/playground`, `/observer`, `/integrations`, `/api/spec`, `desktop-*` (11), `meta-mcp` | 404 — ไม่ link |
| UNVERIFIED | `/workspace` | auth-gated รอ credentials |

### 8.5 ทดสอบผ่าน Browser บน Local

- รัน `next dev --webpack` (port 3000) — HTTP 200 สำหรับ `/landing-preview/index.html`
- ตรวจสอบ `#services` section + 12 การ์ด + nav `#services` ใน HTML ที่ render แล้ว
- Screenshot เก็บไว้ที่ `/tmp/landing_after.png` (hero + nav แสดง "Services")
- ไม่แก้ Authentication หรือระบบหลังบ้าน (landing เป็น static HTML + registry เท่านั้น)

### 8.6 ขออนุมัติก่อน Deploy

- รายการเปลี่ยนแปลงทั้งหมด (รอบ finalize + รอบนี้) อยู่ใน MISSION_11 report §7–§8
- ไม่ deploy, ไม่ push main, ไม่แก้ Production/auth/backend
- รออนุมัติจากผู้ก่อตั้ง: redirect 301, archive BROKEN, FIX placeholder, ทดสอบ /workspace, ย้าย CLI ไป dev docs

---

## 9. Mission 11 รอบ — หยุดใช้ URL กำหนดหมวด / ใช้ A–O + 202 capabilities

### 9.1 หยุดใช้ URL เป็นตัวกำหนดหมวดบริการ

| รายการ | ก่อน | หลัง |
|---|---|---|
| หมวดบริการบน Landing | URL-based (`/solutions`, `/products`, ... 12 การ์ด) | Service-group-based (A–O 15 กลุ่ม) จาก `registry/service-catalog.json` |
| แหล่งข้อมูล |  hardcoded ใน HTML | `registry/service-catalog.json` (single source) + published copy `public/data/service-catalog.json` |
| รายการซ้ำใน HTML | มี (12 การ์ด hardcode) | ไม่มี (fetch + render จาก JSON) |

### 9.2 ชุดบริการ A–O ทั้ง 15 กลุ่ม (จาก Mission 9)

A Billing/Tax Invoice, B Quotation/Price, C Debt/Collection, D Document Lifecycle, E Partner/Customer Master, F Material/Source/Pit, G Logistics/Job/Dispatch, H Payment/Reconciliation, I Expense/VAT Input + Supplier AP, J Connectors/Channels, K Storage/Workspace/Authority/Governance, L AI/Cognitive, M Finance/Reporting, N Business Intelligence, O Equipment/Maintenance.

### 9.3 ทะเบียนความสามารถ 202 รายการ → จัดหมวดตามหน้าที่

- 202/202 capabilities mapped ไม่ซ้ำ ไม่ตกหล่น (unique)
- แต่ละ service แสดง: ชื่อบริการ, ให้บริการอะไร, บริการย่อย, ความสามารถเดิมที่รองรับ (capability IDs), ช่องทางเข้าถึง, สถานะความพร้อม, รูปแบบค่าบริการตามข้อมูลที่มีอยู่
- ไม่สร้างความสามารถใหม่; ไม่กำหนดราคาเอง (ใช้ pricing format ที่มีอยู่ + 25% Platform Commission ตาม docs/PRICING_DOMAIN.md)

### 9.4 ตรวจสอบทีละหมวดและแสดงผลบน Local

- รัน `next dev --webpack` (port 3000): HTTP 200 สำหรับ `/landing-preview/index.html` และ `/data/service-catalog.json`
- Landing render 15 service cards (A–O) พร้อมรายละเอียดครบ 7 ฟิลด์
- Screenshot เก็บไว้ `/tmp/landing_catalog.png`
- ไม่แก้ Authentication หรือระบบหลังบ้าน (landing เป็น static HTML + JSON data เท่านั้น)

### 9.5 ขออนุมัติ Production

- รายการเปลี่ยนแปลงทั้งหมด (§7–§9) อยู่ใน MISSION_11 report
- ไม่ deploy, ไม่ push main, ไม่แก้ Production/auth/backend
- รออนุมัติจากผู้ก่อตั้ง
