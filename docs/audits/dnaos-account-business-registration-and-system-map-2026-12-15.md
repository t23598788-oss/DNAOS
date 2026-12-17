# DNA OS — Account & Business Registration Audit + System Map (2026-12-15, Read-only)

> รายงานหลักฐานฉบับนี้ไม่ใช่ทะเบียนคู่ขนาน — สถานะที่บันทึกอย่างเป็นทางการอยู่ใน
> `registry/VALIDATION_RESULTS.json` (ทะเบียนกลางเดิม) และทะเบียนที่เกี่ยวข้องกับสถาปัตยกรรมยังใช้
> `registry/module-registry.json`, `registry/architecture-book.json`, `registry/services.json`,
> `registry/permissions.json`, `registry/capability-registry.json`, `registry/command-registry.json`
> ตามเดิม ไม่มีการ Deploy Production และไม่มีการแก้ Cloudflare Route ในรอบนี้

## 0) Evidence Boundary

| แหล่งหลักฐาน | สิ่งที่พิสูจน์ได้ | ข้อจำกัด |
|---|---|---|
| Owner-confirmed Cloudflare Route | `/account*` → Worker `dnaos-core-runtime` (ยืนยันโดยเจ้าของ; ไม่ค้น Route ซ้ำ) | ไม่ได้ดึง Route จาก Cloudflare API ในรอบนี้ |
| Cloudflare API / Wrangler | **ไม่มีหลักฐานใหม่**: OAuth หมดอายุ (`wrangler whoami`: auth token expired and could not be refreshed), ไม่มี `CLOUDFLARE_API_TOKEN`, `/tmp/cf_access_token.txt` ว่าง | Deployment Version ปัจจุบัน, Version History, Repository/Branch/Commit, Source Mapping/Build Metadata = **UNVERIFIED** |
| HTTP probe แบบไม่ล็อกอิน (`https://dnaos.dev`) | พฤติกรรม HTTP ที่สังเกตได้ ณ 2026-12-15 (ดู §1.2) | ไม่ใช่หลักฐาน Cloudflare Deployment; ไม่เห็นหน้า/ปุ่มหลังล็อกอิน |
| Git working tree | `HEAD=7e501a7def0b059cf8d4386f591a16a6aa906b15`, branch `release/reconciliation-20261211`, dirty 748 รายการ; `BusinessSettingsForm.tsx` ไม่อยู่ใน HEAD (`git cat-file -e HEAD:...` ไม่ผ่าน) | Working tree ไม่ถือว่าเท่ากับ Production artifact |
| Existing registries (source evidence) | Capability 202 รายการ (business 117 / gateway 41 / presentation 17 / workspace 27), Command Registry 106 รายการ, Services Registry มีรายการ stale | เป็นข้อมูลระดับ source/registry ไม่ใช่ CF deployment evidence |

## 1) Deployment → Repository → Branch → Commit → Source

### 1.1 สายหลักฐาน

```
Cloudflare Route  /account*                         [OWNER-CONFIRMED]
  └─ Worker       dnaos-core-runtime                [OWNER-CONFIRMED]
       ├─ Current Deployment / Version ID           [UNVERIFIED — ไม่มี Cloudflare credential]
       ├─ Repository / Branch / Commit               [UNVERIFIED — ไม่มี source mapping/build metadata]
       └─ Source candidate (working tree เท่านั้น)   [SOURCE-ONLY]
            app/account/settings/page.tsx          (modified vs HEAD)
            app/account/settings/BusinessSettingsForm.tsx (untracked, ไม่มีใน HEAD)
            app/api/account/settings/route.ts      (untracked)
            app/api/account/avatar/route.ts        (untracked)
```

**ข้อสรุปขั้น 2:** จับคู่ Deployment Version ปัจจุบันของ `dnaos-core-runtime` กับ Repository/Branch/Commit ซอร์สที่เผยแพร่จริง **ไม่ได้** → `UNVERIFIED` ทั้งสาย ห้ามเดา

### 1.2 Production probes (unauthenticated, read-only)

| Endpoint | ผลที่สังเกต | สถานะ |
|---|---|---|
| `GET /account/settings` | `307` → `/login?next=%2Faccount%2Fsettings` | VERIFIED (HTTP probe) — route อยู่หลัง auth; UI ภายในยัง UNVERIFIED |
| `GET /account/finance`, `/account/documents`, `/account/line-oa`, `/account/roles`, `/account/partners` | `307` → `/login?next=...` | VERIFIED (HTTP probe) |
| `GET /api/account/settings` | `401` JSON `{"ok":false,"error":"ต้อง login ก่อนใช้งาน"}` | VERIFIED (HTTP probe) — route API ตอบ auth gate; Worker mapping ของ `/api/*` = UNVERIFIED |
| `GET /api/account/avatar?path=x` | `401` JSON เดียวกัน | VERIFIED (HTTP probe) — auth gate; Worker mapping UNVERIFIED |
| `GET /developers` | `200` HTML | CONFLICT กับ source: ไม่มี `app/developers/**/page.tsx` (มีเฉพาะ `app/developers/dna-typography.css`) → Working tree ≠ Production |
| `GET /api/v1/capabilities`, `GET /api/v1/spec` | `200` JSON | VERIFIED (HTTP probe) |
| `GET /workspace`, `/workspace/plugins` | `200` HTML (ไม่มี session) | VERIFIED (HTTP probe) — หน้าเองมี auth handling ภายใน |
| `GET /v1/auth/me` (รอบก่อน) | `404` `{"error":"NOT_FOUND"}` | VERIFIED (HTTP probe) — source ไม่มี route `/v1/auth/*` เช่นกัน |

### 1.3 ข้อขัดแย้ง source ↔ Production ที่พบ

- Production `/developers` ตอบ 200 แต่ source ไม่มีหน้า route นี้ — **CONFLICT**; จึงสรุปไม่ได้ว่า source ปัจจุบันคือ Production
- HTML หน้า `/login` ของ Production มี inline JS เรียก `/v1/auth/refresh`, `/v1/auth/csrf` แต่ source `app/login/page.tsx` เรียก Supabase `signInWithOtp` / `verifyOtp` โดยตรง (ไม่มี route `/v1/auth/*`) — **CONFLICT**; เป็นหลักฐานเพิ่มว่า deployment ปัจจุบันอาจมาจากคนละ revision
- `/api/action`: ไม่มี `app/api/action/route.ts` แต่ `middleware.ts` และ `registry/permissions.json` ยังอ้าง — **CONFLICT (source)**; `registry/services.json` ระบุ `action-api` เป็น `stale` และมี `execute-api` (gateway/actions.ts) แยกต่างหาก

## 2) Account & Business Registration — Trace เต็มสาย (Source)

### 2.1 แผนผังลูกศร

```
Browser
  │ GET /account/settings
  ▼
app/account/settings/page.tsx (Server Component)                  [page.tsx:9]
  ├─ requireAuthPage('/account/settings')                         L10
  ├─ verified = resolvedBy==='id' && canonicalProfileId===id && emailConfirmed === true  L11-14
  ├─ supabaseAdmin() อ่าน identities/companies/business_profiles   L16-31   (อ่าน DB ตรง)
  └─ render BusinessSettingsForm + initial values                  L57-65
        │
        ├─ createBrowserSupabase().auth.getUser()                 Form L171
        ├─ fetch GET /api/account/avatar?path=...                 Form L158
        ├─ fetch POST/DELETE /api/account/avatar                  Form L211/L215/L233
        ├─ fetch Nominatim (openstreetmap.org)                    Form L297 (external)
        ├─ <iframe> openstreetmap embed                           Form L609 (external)
        └─ handleSave() → setStatus("ยังไม่ได้เชื่อมการบันทึกจริง...")  Form L342-345
              ▲ ปุ่ม submit disabled                             Form L766-772
              └─ ไม่มี fetch('/api/account/settings') ในฟอร์มนี้
```

API ที่มีอยู่จริงใน source แต่ **ไม่ถูกเรียกจากฟอร์ม**:

```
GET  /api/account/settings  →  app/api/account/settings/route.ts:44
  ├─ requireAuth(ANY_AUTHENTICATED)                              L45
  ├─ ตรวจ verified identity (403 IDENTITY_NOT_VERIFIED)          L48-50
  └─ resolveScope(userId) อ่าน identities/companies/business_profiles  L14-42

PATCH /api/account/settings  →  app/api/account/settings/route.ts:73
  ├─ requireAuth(ANY_AUTHENTICATED)                              L74
  ├─ ตรวจ verified identity (403)                                 L87-89
  ├─ resolveScope + ตรวจ company อยู่ใน owner scope                L91-113
  ├─ companies.update(... owner_user_id = auth.id)               L156-163
  ├─ customer_sites update/insert (ตาม company ที่มีสิทธิ์)        L168-198
  ├─ userDb.rpc('register_business_identity_for_company', ...)   L204-218
  ├─ business_profiles.update(company_name)                      L220-223
  └─ identities.update(display_name)                             L230-234
        │
        ▼
  Supabase Postgres/Auth (service-role client + user-scoped RPC)
  tables: identities, companies, business_profiles, customer_sites, auth.users metadata
  storage: private bucket `attachments` path `avatars/{auth.id}/...` (avatar route)
```

**Gateway:** route นี้ไม่ได้ผ่าน `gateway/actions.ts` (`dispatchAction`) หรือ Gateway เดิมอื่น ๆ; เขียน DB ตรงด้วย `supabaseAdmin()` (service role) และเรียก RPC ด้วย user token — **CONFLICT กับหลัก Data Gateway "ประตูเดียวสำหรับเขียน DB" (`gateway/index.ts`) และไม่มี audit log เฉพาะ route**.

### 2.2 UI controls → API → Data mapping

| UI (BusinessSettingsForm) | source | PATCH body ที่รองรับ | ปลายทางข้อมูล | สถานะ |
|---|---|---|---|---|
| รูปโปรไฟล์/โลโก้ร้าน | L381-392, L158, L211, L233 | — (แยก `/api/account/avatar`) | Storage `attachments/avatars/{auth.id}/...` | BROKEN: upload/delete ทำงานผ่าน API แต่ฟอร์มไม่เคยเขียน `auth.users.user_metadata.avatar_url` กลับ — รีโหลดแล้วรูปไม่คงอยู่ |
| `shopName` | L103, L395 | GET `supported_fields` มี `shopName` แต่ PATCH ไม่อ่าน `shopName` เลย | ไม่มี | CONFLICT/UNSUPPORTED |
| `firstName`, `lastName` | L106-107, L414/L418 | PATCH รับ `display_name` เท่านั้น (ไม่ใช่ `firstName`/`lastName`) | `identities.display_name` | CONFLICT (ชื่อฟิลด์ไม่ตรงกัน) |
| `contactEmail` | L108, L424 | `contactEmail` | `companies.email` | VERIFIED (source mapping) — ยังไม่ถูกเรียก |
| `contactPhone` | L109, L428 | `contactPhone` | `companies.phone` | VERIFIED (source mapping) |
| `businessType` (`individual` / `registered_individual` / `legal_entity`) | L10-14, L445 | `businessType`; RPC แปลงเฉพาะ `body.businessType === "company"` → COMPANY, นอกนั้น INDIVIDUAL | RPC `register_business_identity_for_company` | BROKEN mapping: ค่าจาก UI ไม่มีวันเท่ากับ `"company"` ทำให้ `legal_entity` ถูกส่งเป็น INDIVIDUAL |
| `registeredName` | L113, L455 | `registeredName` | `companies.name` + `business_profiles.company_name` (เฉพาะเมื่อ RPC สำเร็จ) | VERIFIED (source mapping) |
| `registrationNumber` | L114, L459 | `registrationNumber` → ใช้เฉพาะ RPC `p_registration_no` | RPC เท่านั้น | UNSUPPORTED ถ้าไม่มี organization_id / RPC ล้มเหลว |
| `taxId` | L115, L466 | `taxId` | `companies.tax_id` + RPC `p_tax_id` | VERIFIED (source mapping) |
| `businessCategory` | L116, L473 | `businessCategory` → `companies.type` และ RPC `p_operation_type` | `companies.type` เป็น enum `CompanyType` (CORE/CUSTOMER/SUPPLIER/FLEET) | BROKEN/CONFLICT: UI ให้กรอกข้อความอิสระ (placeholder "ค้าปลีก, บริการ") แต่ DB column เป็น enum |
| `vatStatus` | L117, L477 | ไม่อยู่ใน companyFields/PATCH | ไม่มี | UNSUPPORTED |
| `legalDocs` (PDF/JPG/PNG) | L118, L253, L494 | ไม่อยู่ใน PATCH | ไม่มี (GET บอก Document Engine แยก) | UNSUPPORTED |
| `registeredAddress` | L123, L521 | `registeredAddress` | `companies.address` | VERIFIED (source mapping) |
| `locations[]` | L124-129, L546-585 | `locations[]` | `customer_sites` (update/insert; ไม่มี delete) | VERIFIED (source mapping; ลบสถานที่ไม่อัปเดต DB) |
| `websites[]` | L130-131, L610-638 | ไม่อยู่ใน PATCH | ไม่มี (GET ระบุไม่มีคอลัมน์เว็บไซต์) | UNSUPPORTED |
| `bankAccounts[]` | L133-142, L641-712 | `bankAccounts[]` ต้องมี **1 บัญชีเท่านั้น**, ต้อง primary และ type receive/both; `accountName/accountHolder` ถูก 400 | `companies.bank_name`, `companies.bank_account_no` | BROKEN/UNSUPPORTED: ฟอร์มเพิ่มได้หลายบัญชี + มี accountHolder + มี type pay — ไม่ตรง contract |
| `docSlots` (5 ส่วน) | L145-153, L715-755 | ไม่อยู่ใน PATCH | ไม่มี | UNSUPPORTED |
| ปุ่ม `บันทึกข้อมูลและกลับสู่ Workspace` | L765-772 | — | — | BROKEN (source): `disabled`, `handleSave` L342-345 ไม่เรียก API |
| ลิงก์ย้อนกลับ Workspace | page L41-47 (`ArrowLeft`) | — | `/workspace` | VERIFIED (source) |
| ลิงก์ Terms / Privacy | page L67-68 | — | `/terms`, `/privacy` (target `_blank`) | VERIFIED (source); Production probe รอบก่อน 200 |

### 2.3 RPC / DB definition gaps

- `register_business_identity_for_company` ถูกเรียกจาก `app/api/account/settings/route.ts:207` และ `workers/business-onboarding/index.ts:584` แต่ไม่พบ `CREATE FUNCTION` ใน `supabase/migrations` — **UNVERIFIED/CONFLICT** (Production function มีจริงหรือไม่ ไม่ได้ตรวจ DB ในรอบนี้)
- `docs/ACCOUNT_SETTINGS_BACKEND_AUDIT.md` (2026-12-03, historical) ระบุว่า RPC ไม่มีใน Production และ `business_profiles` schema drift — เป็นเอกสารเก่า ต้องตรวจสถานะปัจจุบันกับ Production ก่อนสรุป
- `companies.type` เป็น enum `public."CompanyType"` (`supabase/migrations/20260619000000_baseline_spine_tables.sql:36,83`) — ขัดกับการเขียน `businessCategory` ตรง ๆ ใน PATCH

## 3) ปุ่มบันทึกที่ยังไม่เชื่อม API — Local หรือ Production?

| ประเด็น | Local working tree | Production |
|---|---|---|
| ฟอร์ม `BusinessSettingsForm.tsx` มีอยู่จริง | VERIFIED (source, untracked; ไม่มีใน HEAD) | UNVERIFIED — หน้า `/account/settings` ต้องล็อกอิน (307 → /login) จึงไม่สามารถเห็น UI หรือทดสอบปุ่มได้โดยไม่ใช้บัญชีจริง; ไม่มี CF deployment/source mapping |
| ปุ่ม submit disabled + handleSave ไม่เรียก API | **BROKEN (VERIFIED จาก source: L342-345, L766-772)** | **UNVERIFIED** |
| API `/api/account/settings` มีอยู่ | VERIFIED (source route) | VERIFIED (unauthenticated GET → 401) — แต่ Worker mapping `/api/*` UNVERIFIED |
| ข้อสรุป | เป็นปัญหาในซอร์ส Local แน่นอน | **สรุปไม่ได้ว่าเป็นเฉพาะ Local**: อาจเป็น Production deployment เดิมที่ยังไม่รวมไฟล์ untracked นี้ หรือ build จาก dirty tree; ต้องมี CF Deployment/Commit evidence หรือ authenticated Staging test ก่อน |

## 4) เอกสารระบบตามมาตรฐาน Overview → Engine → Module → Capability → API

### 4.1 🧭 Overview (ชั้นนำทาง)

```
Public Portal "/" ──► /login ──► /workspace ──► /workspace/plugins
   │                    │            │  └────► /workspace/usage
   ├─ /products/catalog │            └──────► /workspace/account
   ├─ /register         │
   ├─ /solutions        └─ Supabase Auth (email OTP)
   └─ /developers/integrations (Production 200; source route ไม่พบ)
                                 │
Workspace Settings Sidebar ──────┼──► /account/settings ──► BusinessSettingsForm ──► /api/account/avatar
                                 └──► /workspace/account
```

- ข้อมูลเข้า: HTTP request, session cookie (middleware refresh), path/query
- ข้อมูลออก: HTML/JS page, JSON API, redirect ไป `/login?next=...`
- ลิงก์รายละเอียด: §5 ตาราง UI, `registry/module-registry.json`, `registry/architecture-book.json`

### 4.2 ⚙️ Engine (เครื่องยนต์/รันไทม์ที่มีอยู่)

| Engine / Runtime | ไฟล์:บรรทัด | ข้อมูลเข้า | ข้อมูลออก | หมายเหตุสถานะ |
|---|---|---|---|---|
| Auth middleware + session | `middleware.ts:17-26,66-70` | request cookies | redirect/login หรือ response | protected pages `/admin,/business,/user,/partner,/account,...`; protected API บาง prefix (ไม่รวม `/api/account`) |
| Page/API auth guard | `core/auth/requireAuthPage.ts:22-45`, `core/auth/requireAuth.ts:11-32` | session | AuthedUser / 401/403/redirect | use REAL session เดิม |
| DataScope | `core/authority/data-scope-context.ts` | scope จาก HTTP boundary | fail-closed `NO_DATA_SCOPE` | request-scoped AsyncLocalStorage |
| Presentation Gateway | `core/workspace/gateway/presentationGateway.ts:46-67,70+` | session + DataScope + injected readers | DTO เท่านั้น | ต้อง ADMIN_TIER; อ่านผ่าน injected services |
| Command Dispatcher | `engines/validation/dispatcher.ts:759-826` | command ใน `command-registry.json` + input | read result / validation | read path ใช้ command registry |
| Data Gateway (actions) | `gateway/actions.ts:840-877` | `ActionRequest` (preview/execute + preview_token + actor) | `ActionResponse` | รองรับ payment/document.create/debt.create; execute ต้อง token + actor |
| Integration Gateway Event Bus | `engines/integration-gateway/event-bus/bus.ts:35-60` | `GatewayEvent` | observe/propose record + dispatchEvent | `publish()` reject channel ที่ไม่อยู่ใน policy |
| Webhook gate | `app/api/connectors/webhook/[slug]/_lib/webhookGate.ts` | connector + rawBody + headers | verified payload / reject | fail-closed signature/size/enable checks |
| LINE/Meta observe ingress | `app/api/gateway/observe/line/route.ts:31-67`, `meta/route.ts:31-79` | raw webhook + signature | event bus publish เท่านั้น | ไม่ execute งาน |
| Automation | `engines/integration-gateway/automationCommands.ts`, `app/api/admin/workspace/automation/route.ts`, `app/api/gateway/proposals/[id]/decide/route.ts` | command key ใน whitelist | exec result | ADMIN_TIER; proposal ต้อง owner verification |
| AI Gateway | `app/api/internal/ai/gateway/route.ts:11-37` | secret header + origin + `AiGatewayRequest` | AI result หรือ 502 | server-owned provider; ไม่ให้ client เลือก credential |
| Presentation/Workspace canvas | `core/workspace/gateway/presentationGateway.ts`, `core/workspace/**` | registry/capabilities | RenderModel/state | บางส่วนเป็น registry/คาวาส ไม่ผูก runtime จริง (ดู `workspace.workspacecontext` “not mounted anywhere yet”) |
| Speech | `app/workspace/WorkspaceFrame.tsx:1799-1853`, `components/admin/ttsSpeak.ts:19-36` | ไมค์เบราว์เซอร์ / ข้อความ | transcript → draft; TTS | STT ใช้ Web Speech API (`th-TH`), TTS ใช้ Tauri `speak_native` หรือ browser speechSynthesis; **ไม่พบ server Speech Engine แยก** |

### 4.3 🧩 Module (โมดูลหลักที่เกี่ยวข้อง)

| Module | ไฟล์ | I/O | เชื่อมต่อไป |
|---|---|---|---|
| Account Settings Page | `app/account/settings/page.tsx` | session → HTML; อ่าน identities/companies/business_profiles | BusinessSettingsForm, `/workspace`, `/terms`, `/privacy` |
| Business Settings Form | `app/account/settings/BusinessSettingsForm.tsx` | local state/FileList → UI; เรียก avatar API, Nominatim, OSM | `/api/account/avatar`, external map, (ยังไม่เรียก settings API) |
| Account Settings API | `app/api/account/settings/route.ts` | session + JSON body → JSON | Supabase tables + RPC |
| Avatar API | `app/api/account/avatar/route.ts` | multipart/query path → signed URL/storage | bucket `attachments` |
| Workspace Shell | `app/workspace/WorkspaceFrame.tsx` | session/profile/tools → UI | `/api/chat`, `/api/workspace/*`, `/api/account/avatar`, `/api/admin/upload`, `/api/chat/confirm`, `/api/admin/screen-vision`, `/api/workspace/system-runs` |
| Workspace Plugins Page | `app/workspace/plugins/page.tsx` + `PluginsScreen.tsx` | server reads connectors/accounts → PluginCard[] | `/api/account/line`, `/api/admin/plugins/permissions`, `/api/admin/connectors`, guide links |
| Sidebars | `SettingsSidebar.tsx`, `BusinessSidebar.tsx`, `InboxSidebar.tsx`, `OrgContextControl.tsx` | props/query → links/actions | `/account/settings`, `/workspace/account`, `/admin/*`, `/api/admin/pulse`, `/api/workspace/org-context` |
| Tool Registry | `app/plugins/workspaceTools.ts` | static metadata | routes/actions ตามรายการ tools |

### 4.4 🧠 Capability (ทะเบียนกลางเดิม)

- `registry/capability-registry.json`: frozen, generatedAt `2026-12-14T14:23:25.334Z`, **202 capabilities** — business 117 / gateway 41 / presentation 17 / workspace 27
- Capability ที่เกี่ยวกับเส้นทางนี้:
  - `gateway.actions.dispatchAction` → `gateway/actions.ts` (`dispatchAction`), Category gateway, mutating ตาม action — ใช้สำหรับ write ที่ต้อง preview→token→execute
  - `gateway.presentation.getDebtSummary` / `getDocumentSummary` / `getInvoiceSummary` / `getPartnerSummary` ฯลฯ → `core/workspace/gateway/presentationGateway.ts` (read-only DTO)
  - `gateway.presentermap.resolvePanelRenderModel` → `core/workspace/gateway/presenterMap.ts`
  - `workspace.workspacecontext.*` → `components/workspace/WorkspaceContext.tsx` (registry ระบุ “not mounted anywhere yet”)
  - `presentation.*.toRenderModel` → pure transform DTO → RenderModel
- **ไม่พบ capability สำหรับ “account settings update” / “business registration” ใน registry** — ช่องว่างนี้ทำให้ API settings  bypass Gateway; ถ้าจะแก้ต้องเพิ่ม/ผูก capability อย่างเป็นทางการผ่านกลไกเดิม ไม่สร้าง registry ใหม่

### 4.5 🔌 API (ทะเบียนปลายทางที่ตรวจ)

| Method + Path | ไฟล์ | Auth / scope (source) | ปลายทางข้อมูล / Runtime | สถานะ |
|---|---|---|---|---|
| `GET/PATCH /api/account/settings` | `app/api/account/settings/route.ts:44,73` | `requireAuth(ANY_AUTHENTICATED)` + verified identity + company owner_user_id scope | Supabase tables + RPC (service role + user token) | VERIFIED (source); production GET 401 auth gate; Worker mapping `/api/*` UNVERIFIED; save button ไม่เรียก |
| `GET/POST/DELETE /api/account/avatar` | `app/api/account/avatar/route.ts:31,60,78` | `requireAuth(ANY_AUTHENTICATED)` + path prefix `avatars/{auth.id}/` | Storage `attachments` | VERIFIED (source); production 401; cross-account 403 ตาม source |
| `GET /api/account/finance` | `app/api/account/finance/route.ts:29` | `requireAuth(ANY_AUTHENTICATED)` + `resolveSessionDataScope(auth)` | Finance engine result | source |
| `GET/PATCH /api/account/identity` | `app/api/account/identity/route.ts:8,26` | `requireAuth` | `identities` + signed avatar URL | source |
| `GET/POST /api/account/line` | `app/api/account/line/route.ts:14,91` | `requireAuth` | `connect_external_accounts`, `line_channels`, RPC | source |
| `GET/PUT /api/account/tool-selection` | `app/api/account/tool-selection/route.ts:31,46` | `requireAuth(ANY_AUTHENTICATED)` | tool selection persistence | source |
| `POST /api/internal/ai/gateway` | `app/api/internal/ai/gateway/route.ts:11` | secret header + origin header | `services/ai/gateway` | source |
| `POST /api/gateway/observe/line|meta|github|railway|vercel|kodchat` | `app/api/gateway/observe/*/route.ts` | provider signature (fail-closed), no session auth | event bus → `integration_gateway_events` / proposals | source |
| `POST /api/connectors/webhook/[slug]` | `app/api/connectors/webhook/[slug]/route.ts:30` | `evaluateWebhookRequest` (fail-closed) | store webhook event | source |
| `GET/POST /api/admin/workspace/automation` | route:25,35 | `requireAuth(ADMIN_TIER)` | `runAutomationCommand` whitelist | source |
| `POST /api/gateway/proposals/[id]/decide` | route:36 | `requireAuth(ADMIN_TIER)` + owner verification | automation command (whitelist) + proposal evidence | source |

## 5) UI Elements — หน้า/เมนู/ปุ่ม/ไอคอน/โลโก้/ลิงก์ (Source File + Line)

### 5.1 Public `/` (`app/page.tsx`) — VERIFIED source; Production Worker mapping UNVERIFIED

| องค์ประกอบ | ไอคอน/โลโก้ | ปลายทาง | Source line |
|---|---|---|---|
| โลโก้ DNA OS | `<img src="/brand/dna-os-mark-d.png">` | `/` | L97-100 |
| หน้าแรก | ข้อความ | `/` | L103 |
| สินค้าและราคาวัสดุ | ข้อความ | `/products/catalog?type=material` | L104 |
| เครื่องจักรและขนส่ง | ข้อความ | `/products/catalog?type=transport` | L105 |
| ระบบธุรกิจ | ข้อความ | `/workspace` | L106 |
| พาร์ตเนอร์ | ข้อความ | `/register` | L107 |
| โครงการและการลงทุน | ข้อความ | `/solutions` | L108 |
| ติดต่อ LINE | ข้อความ/anchor | `#line-contact` | L109 |
| ปุ่ม Login | — | `/login` | L113-114 |
| Hero buttons | — | dynamic `href={href}` (banner) | L174-192 |
| ภาพ hero | `<img src={hero}>` | — | L129 |
| ดูทั้งหมด / product cards | — | `/products/catalog`, `/products/${slug}` | L215, L219-221 |
| LineContactButton | inline LINE glyph; `NEXT_PUBLIC_LINE_OA_URL` | external `line.me` เฉพาะเมื่อตั้งค่า; ไม่งั้นแสดง not configured + `/register`,`/login` | `components/public/LineContactButton.tsx:37-107` |
| Footer | — | `/products/catalog?...`, `/register`, `/login`, `/solutions`, `/report`, `/products`, `/marketplace` | L269-292 |
| Terms/Privacy/Legal (Production probe พบในหน้า `/`) | — | `/privacy`, `/terms`, `/legal/terms`, `/legal/privacy`, `/legal/data-deletion` | Production HTML (source line ไม่ตรงกัน — UNVERIFIED) |

### 5.2 Login `/login` (`app/login/page.tsx`) — OTP untouched

| องค์ประกอบ | Source line | การทำงาน |
|---|---|---|
| โลโก้ DNA OS (`/brand/dna-os-mark-d.png`) | L349-355 | brand mark |
| ฟอร์ม Email OTP | L218-250 | `createBrowserSupabase().auth.signInWithOtp({ shouldCreateUser: false })` L115-127 |
| ฟอร์มยืนยัน OTP | L253-295 | `supabase.auth.verifyOtp({ email, token, type:'email' })` L165-171; regex บังคับ 6 หลัก L157 แต่ข้อความ error บางจุดเขียน “8 หลัก” — CONFLICT เล็กน้อย (ไม่แก้เพราะห้ามแตะ OTP) |
| ปุ่มย้อนกลับ/ส่งรหัสใหม่ | L298-318 | resend/back |
| หมายเหตุ | L323-324 | “เข้าสู่ระบบด้วยรหัสยืนยันอีเมล — ระบบเดิมของ DNA OS” |

### 5.3 Workspace shell `/workspace` (`app/workspace/WorkspaceFrame.tsx`)

| องค์ประกอบ | ไอคอน | การทำงาน/ปลายทาง | Source line |
|---|---|---|---|
| กล่องข้อความทุกช่องทาง (ซ้ายบน) | `MessagesSquare` | toggle `InboxSidebar` | L2287-2305 |
| ตั้งค่าบัญชี (ขวาบน) | รูปโปรไฟล์ หรือ `UserRound` | toggle `SettingsSidebar` | L2308-2335 |
| ธุรกิจของฉัน (ขวาบน) | `House` | toggle `BusinessSidebar` | L2338-2351 |
| เครือข่าย DNA OS | `Globe as DnaNetworkGlobe` | `aria-disabled="true"` (ยังไม่ทำงาน) | L2353-2362 |
| รางเครื่องมือซ้าย | `Plug`, `Clock`, `ChevronLeft/Right` | `/workspace/plugins`, `/workspace/usage`, toggle rail | L2366-2406 |
| Sidebar ซ้าย | ส่ง `InboxSidebar` | threads/events; `systemAction` → `startSystemRun` (`/api/workspace/system-runs`) | L2408-2454 |
| Sidebar ขวา | `BusinessSidebar`, `SettingsSidebar` | ตามสถานะ open | L2457, L2460 |
| ปุ่มเสียงตอบ | `Volume2` / `VolumeX` | toggle `voiceOn`; `speechSynthesis.cancel()` | L2526-2540 |
| ปุ่มยืนยัน | ข้อความ | `confirmMsg` → `/api/chat/confirm` | L2553-2560 |
| ปุ่ม + แนบไฟล์ | `Plus`, `Paperclip`, `ImageIcon` | เปิด attach menu → `pickFiles` → `/api/admin/upload` | L2650-2669, L2204-2220 |
| กล่องคำสั่ง | textarea | Enter → submit → `/api/chat` | L2672-2690, L2048-2086 |
| ปุ่มรับเสียงพูด | `Mic` | `SpeechRecognition` (`th-TH`) → `setDraft` | L1799-1853, L2702-2712 |
| ปุ่มส่ง/ถาม DNA OS | `ArrowUp` | submit → `/api/chat` | L2713-2715 |
| ปุ่ม/โหลดข้อมูล | — | `/api/workspace/messages`, `/api/workspace/system-runs`, `/api/workspace/org-context`, `/api/workspace/send`, `/api/account/avatar` | L1219, L1309, L1475, L1493, L1534, L1563, L1637, L1743, L1942, L1260 |
| Mobile/nav tools | `Grid2X2`, `X`, `MessageSquare` | `/workspace`, `APPS` จาก `workspaceTools` | L3210-3248 |

### 5.4 Settings Sidebar / Business Sidebar / Inbox Sidebar

| องค์ประกอบ | ไอคอน | ปลายทาง/API | Source line |
|---|---|---|---|
| Sidebar title “การตั้งค่า” + ปุ่มปิด | `Settings`, `X` | — | `SettingsSidebar.tsx:27-33,64-67` |
| ข้อมูลธุรกิจ | `Building2`, `ChevronRight` | `/account/settings` | `SettingsSidebar.tsx:41-48` |
| คลังเอกสาร | `FolderOpen`, `ChevronRight` | `/workspace/account` | `SettingsSidebar.tsx:51-58` |
| Business links | Boxes/Tag/Clock/FileText/Wallet/Activity/Truck | `/admin/pits`, `/admin/quotation-queue`, `/admin/jobs`, `/admin/documents`, `/admin/finance`, `/admin/event-inbox` | `BusinessSidebar.tsx:25-31,113-114` |
| Business metrics | — | `GET /api/admin/pulse` | `BusinessSidebar.tsx:44` |
| Inbox channels | inline/SimpleIcons CDN: LINE `cdn.simpleicons.org/line/00B900`, Messenger `.../messenger/00B2FF`, Gmail Wikimedia | channel filter; `router.push('/workspace/plugins')` | `InboxSidebar.tsx:38-41,388-393` |
| Inbox actions | `SlidersHorizontal`, `Bell`, `Archive` | กำหนดแหล่งข้อความ / การแจ้งเตือน / ข้อความเก็บถาวร | `InboxSidebar.tsx:416-440` |

### 5.5 Account `/account/settings` (`app/account/settings/page.tsx`)

| องค์ประกอบ | ไอคอน/โลโก้ | ปลายทาง/การทำงาน | Source line |
|---|---|---|---|
| ย้อนกลับ Workspace | `ArrowLeft` | `/workspace` | L41-47 |
| หัวข้อ “Account & Business Registration” | — | — | L52-54 |
| BusinessSettingsForm | — | form component | L57-65 |
| Terms / Privacy | — | `/terms`, `/privacy` (new tab) | L67-68 |
| (ไม่มีโลโก้ในหน้านี้) | — | — | — |

### 5.6 BusinessSettingsForm controls (`app/account/settings/BusinessSettingsForm.tsx`)

- ส่วนที่ 1 ข้อมูลบัญชี/ส่วนบุคคล: ปุ่มอัปโหลดรูป (`L381-392`, `aria-label='เปลี่ยนรูปโปรไฟล์หรือโลโก้ร้าน'`), `<img>` preview (`L386`), ชื่อร้าน (`L395`), email disabled (`L399`), ชื่อ/นามสกุล (`L414/L418`), email ติดต่อ/โทร (`L424/L428`)
- ส่วนที่ 2 ธุรกิจ/กฎหมาย: radio ประเภทผู้ประกอบการ (`L445`), registeredName (`L455`), registrationNumber (`L459`), taxId (`L466`), businessCategory (`L473`), vatStatus select (`L477`), file input legal docs (`L494`)
- ส่วนที่ 3 สถานประกอบการ/ช่องทาง: registeredAddress (`L521`), เพิ่มสถานที่ (`L585`), ปุ่ม `MapPin` (`L546-549`), ปุ่ม `Trash2` (`L555-558`), ค้นหาแผนที่ (`L602-603` → Nominatim `L297`), iframe OSM (`L609` → `https://www.openstreetmap.org/export/embed...` L354), websites (`L610-638`)
- ส่วนที่ 4 บัญชีธนาคาร: การ์ดรายการ + `Trash2` (`L672-673`), select accountType/type (`L692/L698`), checkbox primary (`L704`), `Plus` (`L708`)
- ส่วนที่ 5 เอกสาร: ปุ่มแนบแบบฟอร์ม/file input (`L746`) ต่อ slot
- ปุ่ม submit (`L766-772`) disabled + tooltip “ยังไม่ได้เชื่อมการบันทึกจริง”; `handleSave` (`L342-345`)
- หมายเหตุ: `Plus` (`L7` import), `MapPin`, `Trash2`; ไม่มีไอคอนโลโก้ DNA OS ใน component นี้

### 5.7 Workspace Plugins `/workspace/plugins` (`PluginsScreen.tsx`, `connectionGuides.ts`)

| องค์ประกอบ | ไอคอน/โลโก้ | ปลายทาง/API | Source line |
|---|---|---|---|
| กลับหน้าจอหลัก | `Link` | `/workspace` | `PluginsScreen.tsx:249-250` |
| ค้นหาบริการ | `Search` | filter | L381-393 |
| ปุ่มตั้งค่า AI / OpenClaw | `BrandIcon` (inline SVG) | panels | L410, L421 |
| Guide panel | `BrandIcon` | external guide links | L585, L602-625 |
| Login CTA | — | `/login?next=...` | L637, L702 |
| Connection tile | `BrandIcon id={iconId}` | panel รายละเอียด | L531-569 |
| เชื่อม LINE (action) | `BrandIcon` | `GET /api/account/line` | L753 |
| เปิดหน้าจัดการ connectors | — | `/admin/connectors` | L803 |
| Permission setting | — | `/api/admin/plugins/permissions` | L832, L853 |
| BrandIcon | inline SVG per id (ไม่โหลดรูปภายนอก) | — | L1047+ |
| Guides constants | — | `https://dnaos.dev/developers`, `/developers/integrations`, `/developers/quickstart` | `connectionGuides.ts:13-14,90` |
| `CONNECTION_GUIDE_URL` | — | `https://dnaos.dev/developers/integrations` | `PluginsScreen.tsx:302` |

### 5.8 Account pages (untracked source ทั้งหมด)

| Route | Source | Auth / ลิงก์ / API | สถานะ |
|---|---|---|---|
| `/account/finance` | `app/account/finance/page.tsx` | `GET /api/account/finance` (L33) | source-only; prod 307 → login |
| `/account/line-oa` | `app/account/line-oa/page.tsx` | `requireAuthPage` L46; links `/account/settings` L203, `/workspace` L209 | source-only; prod 307 |
| `/account/change-password` | `page.tsx` | `requireAuthPage` L9; form `ChangePasswordForm.tsx` | source-only |
| `/account/create-document`, `/account/partners` | `page.tsx` | `requireAuthPage`; placeholder content | source-only |
| `/account/debt-tracking`, `/account/documents`, `/account/notifications`, `/account/roles` | `page.tsx` (7-8 บรรทัด) | ยังไม่มี auth/API/ลิงก์ในหน้า (stub) | UNVERIFIED/BROKEN สำหรับ production; prod 307 → login |

## 6) Gateway / Dispatcher / Webhook / Automation / Speech — และข้อเสนอ Unified Gateway (ใช้ของเดิม)

### 6.1 ของเดิมที่ต้องใช้ต่อ (ห้ามสร้างซ้ำ)

| ชั้น | ของเดิม | หน้าที่จริง | ช่องว่างที่พบ |
|---|---|---|---|
| Auth | `middleware.ts` + `core/auth/requireAuth.ts` + `requireAuthPage.ts` | session refresh + coarse gate; role checks | `/api/account/*` ไม่ได้อยู่ใน `PROTECTED_API_PREFIXES` แต่ route เรียก `requireAuth` เอง (production 401 ยืนยัน) |
| Scope | `core/authority/data-scope-context.ts` + `engines/authority/session-scope.ts` | DataScope ต่อ request, fail-closed | `/api/account/settings` ใช้ `resolveScope` ของตัวเอง (ไม่ใช้ DataScope กลาง) |
| Read commands | `engines/validation/dispatcher.ts` + `registry/command-registry.json` | validate + dispatch read command | command registry ไม่มี account settings |
| Write gateway | `gateway/actions.ts` (`dispatchAction`, `issueToken`, `consumeToken`) + `gateway/connectors.ts`, `gateway/domains.ts` | preview→token→execute; actor required; connectors/domains แยก | `dispatchAction` switch รองรับแค่ payment/document.create/debt.create; ไม่มี account settings action |
| Read DTO | `core/workspace/gateway/presentationGateway.ts` (+ presenterMap) | auth + DataScope → DTO | ต้อง ADMIN_TIER; ไม่ครอบคลุม account settings owner ทั่วไป |
| Inbound | observe routes + `connectors/webhook/[slug]` + `webhookGate.ts` + `event-bus/bus.ts` | signature fail-closed → publish observed/proposed event | observe/propose only; execute ยังไม่เปิด |
| Automation | `automationCommands.ts` + admin route + proposal decide | whitelist command key, owner verification สำหรับ proposal | ไม่ใช่ command gateway ทั่วไป; ผูกเฉพาะ admin TIER |
| AI | `/api/internal/ai/gateway` + `services/ai/gateway` | secret/origin check, server-owned provider | แยกจาก action gateway; AI ต้องไม่เขียน DB ตรง |
| Speech | Web Speech API + `components/admin/ttsSpeak.ts` | STT → draft; TTS | ไม่มี server speech engine; เป็น browser/Tauri layer |

### 6.2 Unified Gateway — แผนผังประตูรับคำสั่งจุดเดียว (ออกแบบจากของเดิม ไม่สร้างระบบใหม่)

```
                   ┌─────────────────────────────────────────────────────┐
                   │        Unified Command Ingress (existing app)       │
                   │  route handlers + middleware + auth/scope checks    │
                   └─────────────────────────────────────────────────────┘
       │ Web UI / Workspace      │ External API (/api/v1/*)   │ Webhooks / Providers
       │                         │                            │ (signature gate)
       ▼                         ▼                            ▼
 [1] AuthN: middleware / requireAuth        [webhookGate / observe adapters]
 [2] Verified identity + RBAC (permissions.json)
 [3] DataScope: resolveSessionDataScope / currentDataScope (fail-closed)
 [4] Audit/actor: server-resolved actor only; no client-supplied actor
 [5] Classify:
     ├─ session/refresh ──────────────► /login, Supabase Auth (OTP ไม่แก้)
     ├─ read query ───────────────────► validation dispatcher dispatch()
     │                                   └─ services/engines → DB (DataScope)
     ├─ read DTO for UI ──────────────► presentationGateway → DTO → presenters
     ├─ write / irreversible ─────────► gateway/actions.ts dispatchAction()
     │                                   preview → preview_token → execute (actor)
     │                                   (payment/document.create/debt.create เท่านั้น
     │                                    ที่มีใน switch; ส่วนอื่นเป็น gap)
     ├─ connector/domain actions ─────► gateway/connectors.ts / gateway/domains.ts
     │                                   (ทุก action ต้องมี auth+scope+audit ที่ caller)
     ├─ inbound event ────────────────► event-bus publish() → observe/propose only
     │                                   → proposal decide (owner verification)
     ├─ AI request ───────────────────► /api/internal/ai/gateway (secret+origin)
     │                                   → services/ai/gateway; ห้ามเขียน DB ตรง
     ├─ Automation ───────────────────► runAutomationCommand(key) เฉพาะ whitelist
     └─ Speech ───────────────────────► browser STT → composer → /api/chat
                                         TTS → speak() (Tauri/browser)
```

**สถาปัตยกรรมที่เสนอสำหรับ Account & Business Registration (ยังไม่ลงมือ):**

```
/account/settings (Server Component)
  → BusinessSettingsForm (client)
     → [existing] UI field allowlist + unsupported fields ซ่อน/แจ้งตามจริง
     → Unified Command Ingress (existing API boundary; auth + verified identity + DataScope)
        → operation "account.settings.preview" ─► gateway/actions.ts pattern
             └─ preview สร้าง preview_token + แสดงผลต่างที่อนุญาต
        → ผู้ใช้ยืนยัน
        → operation "account.settings.execute" (preview_token + actor จาก server)
             ├─ ตรวจ company อยู่ใน owner scope (owner_user_id = auth.id)
             ├─ เขียนเฉพาะ field ที่ map ตรงและผ่าน constraint
             │   companies / business_profiles / customer_sites / identities
             ├─ RPC register_business_identity_for_company ต้องมี migration/Production verification ก่อน
             ├─ เขียน audit log (actor, action, company_id, field diff, result)
             └─ result + evidence กลับ UI
```

**ข้อกำหนดบังคับของประตูหลัก (ตามที่เจ้าของกำหนด):**
- ตรวจ Authentication/Authorization ทุกครั้งก่อนเรียก capability; ห้าม UI/AI เขียน DB ตรง
- ตรวจสิทธิ์เจ้าของข้อมูล/tenant scope ทุกครั้ง (`owner_user_id`, `company_id` ใน owned scope, `customer_sites.customer_company_id`)
- Audit log ก่อน/หลัง execute; actor ต้องมาจาก server context เท่านั้น
- Write ต้อง preview→token→execute (Rule 72) และไม่มีการเดา field mapping
- OTP/Auth เดิม, เงินจริง, Secrets, สิทธิ์ข้ามบัญชี: ห้ามแตะ; webhook เดิมต้องคง signature verification fail-closed

**ช่องว่างที่ต้องแก้ก่อนใช้จริง (ยังไม่แก้):**
1. `BusinessSettingsForm` ไม่เรียก `/api/account/settings`; ปุ่ม disabled
2. Field contract ไม่ตรงกัน: `shopName`, `firstName`, `lastName`, `vatStatus`, `legalDocs`, `websites`, `docSlots`, multi-bank, `accountHolder`, `businessCategory → companies.type` enum, `businessType → RPC`
3. `/api/account/settings` bypass Data Gateway/DataScope กลาง; ไม่มี audit log
4. RPC `register_business_identity_for_company` ไม่พบ definition ใน repo migrations; production membership/schema ต้องยืนยัน
5. Avatar upload ไม่บันทึก `avatar_url` กลับ user metadata
6. `gateway/actions.ts` ยังไม่มี action สำหรับ account settings; ต้องออกแบบ part ของเดิม + การอนุมัติเจ้าของ ก่อนเพิ่ม

## 7) Findings Summary (VERIFIED / UNVERIFIED / BROKEN / CONFLICT)

| # | รายการ | สถานะ | หลักฐาน |
|---|---|---|---|
| 1 | Owner ยืนยัน `/account*` → `dnaos-core-runtime` | VERIFIED (owner-confirmed; ไม่ตรวจ CF ซ้ำ) | คำสั่งเจ้าของรอบนี้ |
| 2 | Current Deployment Version + Repository/Branch/Commit ของ `dnaos-core-runtime` | UNVERIFIED | `wrangler whoami` expired; ไม่มี token; ไม่มี deployment/version/source mapping |
| 3 | `/account/settings` ต้องล็อกอิน | VERIFIED (HTTP probe) | 307 → `/login?next=%2Faccount%2Fsettings` |
| 4 | `/api/account/settings` และ `/api/account/avatar` มี auth gate ใน Production | VERIFIED (HTTP probe) | 401 `{"ok":false,"error":"ต้อง login ก่อนใช้งาน"}` |
| 5 | ฟอร์มใหม่ `BusinessSettingsForm.tsx` เป็นไฟล์ untracked ไม่มีใน HEAD | VERIFIED (git) | `git cat-file -e HEAD:app/account/settings/BusinessSettingsForm.tsx` fail; `git status` |
| 6 | ปุ่มบันทึก disabled + `handleSave` ไม่เรียก API (Local source) | BROKEN (source) | `BusinessSettingsForm.tsx:342-345, 765-772`; ไม่มี fetch `/api/account/settings` |
| 7 | ปุ่มบันทึก disabled เกิดใน Production หรือไม่ | UNVERIFIED | หน้า settings ต้อง auth; ไม่มี CF deployment evidence; source ≠ prod (developers/v1-auth conflicts) |
| 8 | `page.tsx` render `BusinessSettingsForm` + initial data | VERIFIED (source) | `page.tsx:10-31, 57-65` |
| 9 | API settings GET/PATCH + owner scope + verified identity | VERIFIED (source); Production Worker mapping UNVERIFIED | `app/api/account/settings/route.ts:14-71, 73-239`; test `tests/account-isolation.test.ts` |
| 10 | API settings bypass Data Gateway/central DataScope/audit | CONFLICT (source) | route ใช้ `supabaseAdmin()` ตรง; `gateway/index.ts` ระบุ Data Gateway เป็นประตูเดียว; `dispatchAction` switch ไม่มี action นี้ |
| 11 | UI→API field mappings ไม่ตรง (shopName/name/type/legal docs/bank) | BROKEN/CONFLICT (source) | §2.2; `BusinessSettingsForm.tsx:103-153,395-755`; `route.ts:57-71, 100-135, 149-191, 202-218`; `migrations/20260619000000...:36,83` |
| 12 | Avatar upload ไม่ persist `avatar_url` กลับ metadata | BROKEN (source) | `BusinessSettingsForm.tsx:158,211-215,233`; ไม่มี `updateUser`/`/api/account/identity` call; `route.ts` avatar เก็บแค่ storage object |
| 13 | RPC `register_business_identity_for_company` definition | UNVERIFIED/CONFLICT | called `route.ts:207`, `workers/business-onboarding/index.ts:584`; ไม่พบ `CREATE FUNCTION` ใน `supabase/migrations` |
| 14 | Production `/developers` 200 vs source ไม่มี page | CONFLICT | HTTP probe vs `app/developers/` มีแต่ CSS |
| 15 | Production login inline JS `/v1/auth/*` vs source login Supabase direct | CONFLICT | Production HTML vs `app/login/page.tsx:115-171`; ไม่มี route `/v1/auth` |
| 16 | `/api/action` stale reference | CONFLICT (source) | ไม่มี `app/api/action/route.ts`; `middleware.ts:27`, `registry/permissions.json`, `registry/services.json action-api stale` |
| 17 | Gateway/Dispatcher/Webhook/Automation/Speech ของเดิม | VERIFIED (source) | §4.2/§6.1; file+line ตามตาราง |
| 18 | Unified Gateway ใช้ของเดิม (ออกแบบ) | DESIGN ONLY — UNVERIFIED (ยังไม่ implement) | §6.2 |
| 19 | ไม่มี CF credential/ยังไม่ได้ทดสอบ authenticated Local/Staging | UNVERIFIED/BLOCKED | ไม่มี token; `.env.local` ชี้ production Supabase ตามหลักฐานเอกสาร VR ก่อนหน้า — ห้ามใช้เป็น staging |
| 20 | ไม่มีการ Deploy/เปลี่ยน Cloudflare Route/แก้ Production | VERIFIED (ไม่มีการกระทำ) | รอบนี้มีเฉพาะ read-only probe + source/tests + docs/registry |

## 8) Tests, Changes, Deployment & Rollback Plan

### 8.1 Tests run (Local only; ไม่แตะ Production)
- `npx vitest run tests/account-isolation.test.ts tests/line-webhook-signature-gate.test.ts` → **2 test files passed, 15/15 tests passed, exit 0** (mock-based; ไม่มี DB/storage/auth/Production writes)
- `npx vitest run` ครอบคลุม API auth/owner-scope boundary ของ `/api/account/settings` และ webhook signature gate; ไม่ได้ทดสอบ authenticated UI, การบันทึกจริง, OTP, payment หรือ DB write ใด ๆ
- บันทึกผลในทะเบียนกลางเดิม: `registry/VALIDATION_RESULTS.json` entry `VR-003893` (result PARTIAL; findings 18 รายการ)

### 8.2 Changes made
- เพิ่มเอกสาร audit/system map นี้ (ไม่ใช่ registry คู่ขนาน)
- เพิ่มบันทึกผลใน `registry/VALIDATION_RESULTS.json` (ทะเบียนกลางเดิม) — append-only
- **ไม่แก้ source code**: ยังไม่มีจุดที่ทั้ง “มีหลักฐานยืนยัน” และ “ได้รับอนุญาต/มี contract ชัดเจน” พอจะแก้โดยไม่เดา; การต่อปุ่มบันทึกต้องรอการอนุมัติ field mapping, enum/RPC verification และ Gateway design
- **ไม่สร้าง Commit** ในรอบนี้ (ไฟล์ 문서/registry ยังเป็น working-tree changes ที่ยังไม่ commit; รอ Owner ตรวจรับก่อน)

### 8.3 Deployment Plan (ต้องขออนุมัติก่อนทุกขั้นที่เปลี่ยน Production)
1. ได้ Cloudflare read-only credential/`wrangler login` ใหม่ → ดึง Routes/Custom Domains (ยืนยัน `/account*` → `dnaos-core-runtime`), Deployments/Versions ปัจจุบัน, Source Mapping/Build Metadata/Commit
2. จับคู่ Commit → checkout/เทียบ source; ถ้า CF ไม่มี source mapping ให้คง UNVERIFIED ห้ามเดา
3. สร้าง Staging แยก (Supabase project/env แยกจาก production `xeytcavxejhyzxwevgto`; ห้ามใช้ `.env.local` เป็น staging)
4. Implement fix ใน branch แยก: field mapping allowlist, wire form → existing `/api/account/settings` ผ่าน Unified Gateway (auth + verified identity + owner scope + audit + preview→token→execute), persist avatar metadata อย่างปลอดภัย, จัดการ unsupported fields ตามจริง
5. รัน focused tests + typecheck/build ตาม gates; ทดสอบ authenticated flow ด้วย test account ใน Staging (ห้ามใช้บัญชีจริง/OTP จริง/เงินจริง)
6. ขออนุมัติ Owner ขั้นสุดท้าย → Deploy ผ่านช่องทางเดิม; ตรวจ `/account/settings`, `/api/account/settings`, `/workspace` และ OTP/Login/LINE OA/webhook ว่าทำงานต่อ
7. คง route เดิมไว้จนเส้นทางใหม่ผ่าน Staging ครบ; ห้ามตัด route เดิมก่อน

### 8.4 Rollback Plan
- ก่อน deploy: บันทึก 현재 Deployment/Version ID + Commit/Build metadata จาก Cloudflare (เมื่อมี credential) เพื่อ rollback ไป deployment เดิมได้
- Source rollback: revert commit ที่แก้เฉพาะ module (docs/registry/test แยกได้); ไม่แตะ migration/DB ถ้าไม่ได้อนุมัติ
- Runtime rollback: Cloudflare Workers rollback ไป version/deployment เดิม (ตามกลไก Cloudflare เดิม; ยังไม่ดำเนินการ)
- ไม่มีการเปลี่ยน Route/ไม่มีการ deploy ในรอบนี้ จึงไม่ต้อง rollback Production ตอนนี้

---

## Appendix A — All route pages source index (automated static scan, complement to §5)

> สแกนจาก `app/**/page.tsx` ทุกไฟล์ใน working tree (ไม่รวม comment); แสดงเฉพาะลิงก์/API/ไอคอน/ภาพที่พบตรงในไฟล์หน้า —
> หน้าที่เรียกผ่าน shared component ให้ดูตาราง component ใน §5. ตัวเลขบรรทัดเป็นของ working tree ปัจจุบัน ซึ่งยังพิสูจน์ไม่ได้ว่าเท่ากับ Production.

| # | Route | Source | Direct links (href/push) | Direct API/engine calls | Icon/Image |
|---|---|---|---|---|---|
| 1 | `/account/change-password` | `app/account/change-password/page.tsx` | — | — | — |
| 2 | `/account/create-document` | `app/account/create-document/page.tsx` | — | — | — |
| 3 | `/account/debt-tracking` | `app/account/debt-tracking/page.tsx` | — | — | — |
| 4 | `/account/documents` | `app/account/documents/page.tsx` | — | — | — |
| 5 | `/account/finance` | `app/account/finance/page.tsx` | — | `/api/account/finance (L33)` | — |
| 6 | `/account/line-oa` | `app/account/line-oa/page.tsx` | `/account/settings (L203)`<br>`/workspace (L209)` | — | — |
| 7 | `/account/notifications` | `app/account/notifications/page.tsx` | — | — | — |
| 8 | `/account/partners` | `app/account/partners/page.tsx` | — | — | — |
| 9 | `/account/roles` | `app/account/roles/page.tsx` | — | — | — |
| 10 | `/account/settings` | `app/account/settings/page.tsx` | `/workspace (L42)`<br>`/terms (L67)`<br>`/privacy (L68)` | — | ICONS: ArrowLeft |
| 11 | `/admin/api-tokens` | `app/admin/api-tokens/page.tsx` | — | `/api/v1/spec (L33)`<br>`/api/v1/query (L34)`<br>`/api/admin/api-tokens (L69)`<br>`/api/admin/api-tokens (L84)`<br>`/api/admin/api-tokens/* (L105)`<br>`/api/v1/query (L138)` | — |
| 12 | `/admin/connectors` | `app/admin/connectors/page.tsx` | `/api/connectors/oauth/authorize/${c.slug} (L721)` | `/api/admin/connectors (L158)`<br>`/api/admin/connectors/providers (L179)`<br>`/api/admin/connectors/providers/*/prepare (L198)`<br>`/api/admin/connectors/providers/*/approval-request (L243)`<br>`/api/gateway/proposals/*/decide (L263)`<br>`/api/admin/connectors (L320)`<br>`/api/admin/connectors/*/test (L349)`<br>`/api/admin/connectors/* (L358)` | — |
| 13 | `/admin/create-document` | `app/admin/create-document/page.tsx` | — | — | — |
| 14 | `/admin/dbd` | `app/admin/dbd/page.tsx` | `path (L903)` | `/api/dbd (L885)` | — |
| 15 | `/admin/debt-notice` | `app/admin/debt-notice/page.tsx` | — | — | — |
| 16 | `/admin/debt-tracking` | `app/admin/debt-tracking/page.tsx` | — | — | — |
| 17 | `/admin/delivery-order` | `app/admin/delivery-order/page.tsx` | — | — | — |
| 18 | `/admin/devices` | `app/admin/devices/page.tsx` | — | — | — |
| 19 | `/admin/dna` | `app/admin/dna/page.tsx` | — | `/api/self-description (L103)` | — |
| 20 | `/admin/documents` | `app/admin/documents/page.tsx` | `/api/admin/documents/${selected}/file?kind=pdf&source=auto (L249)`<br>`/api/admin/documents/${selected}/file?kind=png&source=auto (L250)`<br>`/api/admin/documents/${selected}/file?kind=pdf&source=auto&download=1 (L251)` | `/api/admin/documents?* (L83)`<br>`/api/admin/documents/*/file?kind=*&source=auto (L105)`<br>`/api/admin/documents/* (L114)`<br>`/api/chat (L142)` | — |
| 21 | `/admin/equipment` | `app/admin/equipment/page.tsx` | — | `/api/admin/equipment (L72)`<br>`/api/admin/line-profiles (L73)`<br>`/api/admin/equipment/maintenance-tickets (L74)`<br>`/api/admin/equipment/maintenance-tickets/*/close (L89)`<br>`/api/admin/equipment (L106)`<br>`/api/admin/equipment/toggle-permission (L139)`<br>`/api/admin/equipment (L254)`<br>`/api/admin/equipment (L255)` | — |
| 22 | `/admin/event-inbox` | `app/admin/event-inbox/page.tsx` | `/admin/partners/${ev.partner_id} (L116)`<br>`ev.partner_id ? '/admin/relationships/${ev.partner_id (L163)` | `/api/admin/event-inbox (L49)` | — |
| 23 | `/admin/finance` | `app/admin/finance/page.tsx` | — | — | — |
| 24 | `/admin/invoice` | `app/admin/invoice/page.tsx` | — | — | — |
| 25 | `/admin/jobs/[id]` | `app/admin/jobs/[id]/page.tsx` | `/admin/jobs (L147)`<br>`/admin/partners/${partner.id} (L205)`<br>`/admin/create-document?partnerId=${partner.id}&transactionId=${tx.id}&type=invoice (L211)`<br>`/admin/create-document?partnerId=${partner.id}&transactionId=${tx.id}&type=receipt (L217)`<br>`createUrl (L297)`<br>`${docRoute}?documentId=${d.id} (L317)`<br>`/admin/create-document?partnerId=${partner.id}&transactionId=${tx.id}&type=${item.type} (L359)` | `/api/admin/transactions/* (L82)`<br>`/api/admin/transactions/*/advance (L102)` | — |
| 26 | `/admin/jobs/create` | `app/admin/jobs/create/page.tsx` | `'/admin/jobs/${data.transaction.id}' (L146)`<br>`/admin/jobs (L157)`<br>`/admin/partners/${selectedPartner.id} (L266)` | `/api/admin/partners (L66)`<br>`/api/admin/sites?company_id=* (L74)`<br>`/api/admin/sites (L90)`<br>`/api/admin/transactions (L138)` | — |
| 27 | `/admin/jobs` | `app/admin/jobs/page.tsx` | `/admin/jobs/create (L93)`<br>`/admin/jobs/create (L125)`<br>`/admin/jobs/${job.id} (L138)` | `/api/admin/transactions (L57)` | — |
| 28 | `/admin/line-customers` | `app/admin/line-customers/page.tsx` | `/admin/partners/${activeContact.matched_company.id} (L684)`<br>`previewUrl("png", "preview", true) (L1088)`<br>`previewUrl("pdf", previewMeta?.original.status === "ORIGINAL" ? "original" : "preview", true) (L1092)`<br>`previewUrl("pdf", previewMeta?.original.status === "ORIGINAL" ? "original" : "preview") (L1099)`<br>`previewMeta.original.png_url (L1108)` | `/api/admin/line-customers/${activeId}/document-preview (L216)`<br>`/api/admin/line-customers (L221)`<br>`/api/admin/quotation-queue (L230)`<br>`/api/admin/line-customers/* (L248)`<br>`/api/admin/outbound-drafts/*/send (L325)`<br>`/api/admin/outbound-drafts/*/reject (L343)`<br>`/api/admin/line-customers/*/build-event (L356)`<br>`/api/admin/line-customers/*/reply (L378)` | — |
| 29 | `/admin/line-profiles` | `app/admin/line-profiles/page.tsx` | — | `/api/admin/line-profiles (L49)`<br>`/api/admin/line-profiles/* (L60)` | — |
| 30 | `/admin/links` | `app/admin/links/page.tsx` | `item.url (L28)` | — | — |
| 31 | `/admin/login` | `app/admin/login/page.tsx` | — | — | — |
| 32 | `/admin/notifications` | `app/admin/notifications/page.tsx` | — | `/api/admin/notifications/send (L25)` | ICONS: Send Loader2 CheckCircle XCircle |
| 33 | `/admin/operations` | `app/admin/operations/page.tsx` | — | — | — |
| 34 | `/admin` | `app/admin/page.tsx` | — | — | — |
| 35 | `/admin/partners/[id]` | `app/admin/partners/[id]/page.tsx` | `/admin/jobs/${tx.id} (L84)`<br>`${route}?documentId=${d.id} (L106)`<br>`/admin/partners (L174)`<br>`/admin/relationships/${partnerId} (L217)`<br>`/admin/jobs/create?partnerId=${partnerId} (L252)`<br>`/admin/jobs/create (L263)` | `/api/admin/partners/*/timeline (L152)`<br>`/api/admin/partners/*/chain (L153)`<br>`/api/admin/partners/*/credit (L154)`<br>`/api/admin/partners/*/line-messages (L155)` | — |
| 36 | `/admin/partners` | `app/admin/partners/page.tsx` | `/admin/partners/${p.id} (L60)`<br>`/admin/create-document?partnerId=${p.id} (L95)` | — | — |
| 37 | `/admin/payment-voucher` | `app/admin/payment-voucher/page.tsx` | — | — | — |
| 38 | `/admin/payouts` | `app/admin/payouts/page.tsx` | — | — | — |
| 39 | `/admin/pending` | `app/admin/pending/page.tsx` | — | — | — |
| 40 | `/admin/pits` | `app/admin/pits/page.tsx` | `/admin/quotation-queue (L280)` | `/api/admin/publications (L77)`<br>`/api/admin/publications (L96)`<br>`/api/admin/pits (L126)`<br>`/api/admin/pits/*/request-quote (L152)`<br>`/api/admin/pits/*/materials (L173)`<br>`/api/admin/pits/* (L192)` | — |
| 41 | `/admin/purchase-order` | `app/admin/purchase-order/page.tsx` | — | — | — |
| 42 | `/admin/quotation-queue` | `app/admin/quotation-queue/page.tsx` | `/admin/partners/${q.matched_company.id} (L70)` | `/api/admin/quotation-queue (L46)` | — |
| 43 | `/admin/reader` | `app/admin/reader/page.tsx` | `'/admin/reader?path=${encodeURIComponent(f.path (L179)`<br>`'/admin/reader?path=${encodeURIComponent(path (L254)`<br>`'/admin/reader?path=${encodeURIComponent(path (L278)` | `/api/reader?path=list (L123)`<br>`/api/reader?path=* (L132)` | — |
| 44 | `/admin/receipt` | `app/admin/receipt/page.tsx` | — | — | — |
| 45 | `/admin/receipts` | `app/admin/receipts/page.tsx` | — | `/api/admin/receipt-documents (L42)`<br>`/api/admin/receipt-documents/*/* (L54)`<br>`/api/admin/receipt-documents/*/company (L69)` | — |
| 46 | `/admin/relationships/[relationshipId]` | `app/admin/relationships/[relationshipId]/page.tsx` | — | — | — |
| 47 | `/admin/relationships` | `app/admin/relationships/page.tsx` | — | — | — |
| 48 | `/admin/roles` | `app/admin/roles/page.tsx` | — | `/api/admin/roles (L76)`<br>`/api/admin/roles (L125)`<br>`/api/admin/roles (L154)`<br>`/api/admin/roles (L172)`<br>`/api/admin/roles?id=* (L190)` | — |
| 49 | `/admin/rules` | `app/admin/rules/page.tsx` | — | `/api/admin/rules (L120)`<br>`/api/admin/roles (L121)`<br>`/api/admin/rules (L162)`<br>`/api/admin/rules (L193)`<br>`/api/admin/rules/run (L219)` | — |
| 50 | `/admin/transactions` | `app/admin/transactions/page.tsx` | — | — | — |
| 51 | `/admin/users` | `app/admin/users/page.tsx` | — | — | — |
| 52 | `/admin/workspace` | `app/admin/workspace/page.tsx` | — | `/api/admin/workspace (L6)` | — |
| 53 | `/ai-services` | `app/ai-services/page.tsx` | — | — | ICONS: CheckCircle |
| 54 | `/ai-shop` | `app/ai-shop/page.tsx` | — | — | — |
| 55 | `/app` | `app/app/page.tsx` | — | — | — |
| 56 | `/business` | `app/business/page.tsx` | — | — | ICONS: Bot CheckCircle XCircle GitBranch Layers Plug Puzzle Server Workflow |
| 57 | `/download` | `app/download/page.tsx` | — | — | ICONS: Terminal |
| 58 | `/install` | `app/install/page.tsx` | `/admin/devices (L94)`<br>`/login (L107)` | — | — |
| 59 | `/liff/add-friend` | `app/liff/add-friend/page.tsx` | — | — | — |
| 60 | `/login` | `app/login/page.tsx` | — | — | — |
| 61 | `/marketplace` | `app/marketplace/page.tsx` | — | — | ICONS: Cable ShieldCheck AlertOctagon |
| 62 | `/oauth/authorize` | `app/oauth/authorize/page.tsx` | — | `/api/oauth/authorize (L66)` | — |
| 63 | `/` | `app/page.tsx` | `/ (L97)`<br>`/ (L103)`<br>`/products/catalog?type=material (L104)`<br>`/products/catalog?type=transport (L105)`<br>`/workspace (L106)`<br>`/register (L107)`<br>`/solutions (L108)`<br>`#line-contact (L109)` | — | IMG: /brand/dna-os-mark-d.png (L99)<br>ICONS: Search |
| 64 | `/partner` | `app/partner/page.tsx` | — | — | ICONS: CheckCircle |
| 65 | `/plugins` | `app/plugins/page.tsx` | — | — | — |
| 66 | `/products/[slug]` | `app/products/[slug]/page.tsx` | `/products/catalog (L64)`<br>`/products/catalog (L88)` | — | — |
| 67 | `/products/catalog` | `app/products/catalog/page.tsx` | `/products/catalog (L154)`<br>`/products/${item.slug} (L170)` | — | — |
| 68 | `/products` | `app/products/page.tsx` | `p.route (L37)` | — | ICONS: ArrowRight |
| 69 | `/register` | `app/register/page.tsx` | `/login (L132)`<br>`/login (L163)` | — | — |
| 70 | `/report` | `app/report/page.tsx` | — | — | — |
| 71 | `/solutions` | `app/solutions/page.tsx` | — | — | ICONS: CheckCircle AlertTriangle XCircle |
| 72 | `/start` | `app/start/page.tsx` | `c.href (L154)`<br>`r.href (L207)` | `/api/v1/spec (L51)`<br>`/api/v1/spec (L70)`<br>`/api/v1/modules (L71)`<br>`/api/v1/workflows (L72)`<br>`/api/v1/constitution (L73)`<br>`/api/v1/capabilities (L74)`<br>`/api/v1/spec (L228)`<br>`/api/v1/query (L230)` | — |
| 73 | `/user` | `app/user/page.tsx` | — | — | — |
| 74 | `/workspace/account` | `app/workspace/account/page.tsx` | — | — | — |
| 75 | `/workspace/capability` | `app/workspace/capability/page.tsx` | — | `/api/admin/pits (L52)`<br>`/api/admin/pits (L86)` | — |
| 76 | `/workspace` | `app/workspace/page.tsx` | — | — | — |
| 77 | `/workspace/plugins` | `app/workspace/plugins/page.tsx` | — | — | — |
| 78 | `/workspace/usage` | `app/workspace/usage/page.tsx` | — | — | — |
