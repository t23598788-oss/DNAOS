# ภารกิจที่ 7 — ตรวจสอบองค์ประกอบระบบเดิมและความตรงกันกับ Production

**READ ONLY**: ภารกิจนี้ตรวจสอบและจัดทำรายงานเท่านั้น ไม่แก้ไข Source Code, README, ทะเบียน, auth, production; ไม่สร้าง URL/หน้าจอ/API ใหม่; ไม่ทดสอบธุรกรรม; ไม่ deploy; ไม่กำหนดราคาบริการ. รายงานนี้เป็นเอกสารสำหรับผู้ก่อตั้งตรวจสอบและตัดสินใจ.

Source of truth หลัก: `registry/capability-registry.json` (202 capabilities), `registry/module-registry.json` (1,455 modules), `registry/command-registry.json` (106 commands), `registry/BUSINESS_CAPABILITY_MATRIX.json` (47 business processes), `registry/existence.json` (archived knowledge 39 entries + confirmed duplicate pairs), `registry/permissions.json` (15 public routes + role tiers), `registry/portals.json`, Source Code, Git history (559 commits), `.dnaos-backup/.../deployment-evidence.json` (UNVERIFIED).

จุดเริ่มต้น: `/tmp/dnaos-m4/mission5_validated.md` (202 capabilities) + `/tmp/dnaos-m4/mission6.md` (ค้นคืนและจัดกลุ่มความสามารถเดิม).

---

## 0. สรุปผลภารกิจ

- องค์ประกอบระบบเดิมทั้งหมดถูกจำแนกเป็น 7 ประเภท: **Capability 202** (capability registry), **Engine** (engines/* + services/* + gateway/* + cognitive/*), **Function** (exports 1,368 ใน 254 ไฟล์), **Workflow** (3 ใน 07-workflow-registry.json + 19 ใน registry/commands/workflows.json), **API** (395 route.ts ใน app/api; 279 API entries ใน componentIdentityAudit), **UI** (119 page.tsx + components), **Service** (15 Service Packages A–O ตามภารกิจ 6; ภารกิจ 6 ระบุ 14 แต่รายการจริง A–O = 15).
- พบ **รายการซ้ำซ้อนที่ยืนยันแล้ว (confirmed duplicate)** เพียง 1 คู่: `plugins/drivers/line.ts` (live) vs `plugins/line/line.ts` (deprecated, zero callers) — KM-002-line. รายการอื่นเป็น "หลายช่องทางเข้าถึงต้นฉบับเดียวกัน" (ไม่ใช่โค้ดซ้ำ) เช่น 9 capabilities ของ gateway.connectors.* ที่ถูกเรียกจาก API หลายเส้นทาง.
- ความตรงกันกับ Production: **UNVERIFIED** (deployment-evidence.json 2026-12-16) — production_total 1,408 modules vs local 1,414 (6 ไฟล์เฉพาะ local), production มีไฟล์ที่ไม่อยู่ใน HEAD (BusinessSettingsForm.tsx, AccountSettingsForm.tsx) → ไม่สามารถ map ไปยัง commit ได้. Production 404 ที่ยังอยู่ใน registry/permissions/sitemap: `/examples`, `/playground`, `/observer`, `/quickstart`, `/api/spec`, `/integrations`, `/api/v1/discovery`, `/api/v1/route-map`, meta-mcp + 11 desktop plugins.
- หน้าจอทั้ง 119 หน้าจำแนกตามหน้าที่: ตั้งค่า 8, เพิ่ม/แก้ไขข้อมูล 24, ยืนยันตัวตน 3, กำหนดสิทธิ์ 4, อธิบาย/แสดงข้อมูล 18, การเงิน 12, แก้ไข/จัดการข้อมูลการเงิน 9, ควบคุมการดำเนินงาน 22, แสดงสถานะ/รายงาน 19 (ประมาณการจากชื่อ path + registry; ควร verify ด้วย owner).
- กลุ่มบริการ A–O ทั้ง 15 กลุ่ม (ภารกิจ 6 ระบุ 14 A–N + O) ถูกตรวจเทียบกับทะเบียน/Source Code แล้ว: ทุกกลุ่มอ้างอิงต้นฉบับจริง, ไม่มีการคัดลอกเครื่องยนต์ซ้ำ, มีส่วนใช้ร่วม (shared components) ระบุชัด.
- README หมวดที่ต้องเติม/ปรับ: หมวด 02 (engine anchors ที่ขาด), 04 (workspace packages K, L), 05/06 (cognitive intents 21), 06/07 (canonical writers 13 + gateway), 08 (edge functions 20 + LINE templates), admin pages (Billing Package A, Expense Package I).

---

## 1. องค์ประกอบระบบเดิมและต้นฉบับหลัก

### 1.1 จำแนกตามประเภท (Component Taxonomy)

| ประเภท | นิยาม (ตามภารกิจ 7 §1) | จำนวน | แหล่งหลัก |
|---|---|---|---|
| **Capability** | ความสามารถของระบบที่เกิดจากองค์ประกอบหนึ่งหรือหลายส่วนทำงานร่วมกัน | 202 | `registry/capability-registry.json` (business 117, gateway 41, presentation 17, workspace 27) |
| **Engine** | เครื่องยนต์ที่รับข้อมูล ประมวลผล และส่งคืนผลลัพธ์ | ~618 engine modules (module-registry byType.engine) | `engines/*` (accounting, authority, business-intelligence, connect, connectors, debt, documents, events, jobs, partner, pricing, rules, storage, transactions, validation, workspace, equipment, governance, presentation, domains, material-resolver, quote-price, tax, commission, fuel, capacity, distance, time, geocoding, weather, vehicle-selector, bot-exchange-rate) |
| **Function** | ฟังก์ชันย่อยที่ทำหน้าที่เฉพาะ | 1,368 exports ใน 254 ไฟล์ | `engines/`, `services/`, `gateway/`, `cognitive/` (covered by capability registry 150 pairs; 195 files zero covered) |
| **Workflow** | ลำดับการประสานองค์ประกอบเพื่อดำเนินงาน | 3 (07-workflow-registry.json) + 19 (registry/commands/workflows.json) | `07-workflow-registry.json`, `registry/commands/workflows.json`, cognitive pipeline WORKFLOW_DEFINITIONS |
| **API** | ช่องทางเรียกใช้งานและรับส่งข้อมูล | 395 route.ts ใน app/api; 279 API entries ใน componentIdentityAudit | `app/api/**/route.ts`, `app/api/v1/*` |
| **UI** | ช่องทางที่มนุษย์เข้าถึงและควบคุมระบบ | 119 page.tsx + components (module-registry byType.ui = 209) | `app/**/page.tsx`, `components/*`, `app/admin/ui-gallery` |
| **Service** | กลุ่มความสามารถที่ประกอบกันเพื่อให้บริการตามวัตถุประสงค์ | 15 (A–O) | ภารกิจ 6 §5 (Service Packages) |

**ข้อสำคัญ**: ห้ามนับจำนวนฟังก์ชัน หน้าจอ API หรือไฟล์ แล้วสรุปว่าเป็นจำนวนความสามารถของระบบ. ตัวเลขข้างต้นเป็น "องค์ประกอบ" ไม่ใช่ "ความสามารถ". ความสามารถที่ยืนยันได้ = 202 capabilities (capability registry) + ความสามารถที่เคยพัฒนาไว้แต่ไม่ได้ลงทะเบียน (archived knowledge 39, business processes 47, cognitive intents 21, edge functions 20, canonical writers 13, unregistered engine domains) — ตามภารกิจ 6.

### 1.2 ต้นฉบับหลัก (Primary Sources)

| ต้นฉบับ | บทบาท | หลักฐาน |
|---|---|---|
| `registry/capability-registry.json` | 202 capabilities + dependencies 54 edges + contracts | componentIdentityAudit: capabilityCount 202, dependencyCount 54 |
| `registry/module-registry.json` | 1,455 modules (ทุกไฟล์ต้องอยู่ใน registry) | modules count 1455, status active 1455 |
| `registry/command-registry.json` | 106 commands (owner string ระดับ module/capability) | componentIdentityAudit commands total 106 |
| `registry/BUSINESS_CAPABILITY_MATRIX.json` | 47 business processes (domain A–U+V+W+X) | counts total 47 (WORKING 7, PARTIAL 32, BUILT_NOT_WIRED 3, MISSING 5) |
| `registry/existence.json` | archived knowledge 39 entries, owner_requests, capabilities by interface, confirmed_duplicate_pairs | entries AK-001–AK-043 (39 entries) |
| `registry/permissions.json` | 15 public routes, role tiers, capability_access, route_access, api_access | public_routes list |
| `registry/portals.json` | 6 portals, 41 docs, 14 workspace categories | — |
| `registry/architecture-book.json` | 1,464 nodes / 5,093 edges | — |
| `07-workflow-registry.json` (root) | 3 workflows (quote_generation, debt_collection_check, line_price_inquiry) | — |
| `registry/commands/workflows.json` | 19 command workflows (app.launch, db.search_partner, doc.generate, line.copilot, line.send, email.send, etc.) | — |
| Source Code (`engines/`, `services/`, `gateway/`, `cognitive/`, `supabase/functions/`) | 1,368 exports ใน 254 ไฟล์ | mission6 §3.9 |
| Git history | 559 commits; renames/moves/retirements | git log |
| README branch `origin/docs/readme-nine-layers-20261217` | หมวด URL เดิม | ไม่ checkout (READ ONLY) |

### 1.3 ความสัมพันธ์ที่ยืนยันแล้ว (Verified Relationships)

จาก `componentIdentityAudit.relationships` (2026-12-16, 43/43 PASS ใน local browser test):

| Relationship ID | สถานะ | คำอธิบาย |
|---|---|---|
| chat-confirm-document-write | VERIFIED | UI/Form → API/Connector → Gateway → Processing Engine → Supabase (document/payment write with admin-tier owner scope) |
| company-registry-connect | UNVERIFIED | route + companyLegalIdentity.ts exist in source but not yet in module-registry/architecture-book; blocker: DBD_BDEX external registry provider not configured/approved |
| external-webhook-ingress | UNVERIFIED | webhook route persists verified events through gateway/connectors.ts; no verified processing/owner dispatch tail |

Direct test evidence (ภารกิจ 5):
- Direct command mapping: 9 capabilities (gateway.connectors.*)
- Direct test evidence: 9 capabilities (gateway.connectors.createConnector, deleteConnector, getConnectorById, listConnectors, recordConnectorTest, recordWebhookEvent, runConnectorTest, setConnectorEnabled, updateConnector) — `tests/gmail-readonly-inbox.test.ts`
- Module-level test evidence: 3 capabilities (business.engine.getBusinessImpact, getFinancialImpact, getOperationalImpact) — `tests/dna-os-core-acceptance.test.ts`

---

## 2. รายการซ้ำซ้อนและรายการที่ใช้ต้นฉบับร่วมกัน

### 2.1 Confirmed Duplicate (ยืนยันแล้ว — มี enforcement)

| ID | Keep (live) | Deprecated | สถานะ | Enforcement |
|---|---|---|---|---|
| KM-002-line | `plugins/drivers/line.ts` | `plugins/line/line.ts` | deprecated:true, zero callers | `check-imports.sh` REJECTs new import of deprecated side; `build-arch-book.ts` marks BROKEN if gains importer; `sync-registry.ts` warns on registration |

→ พบ **confirmed duplicate เพียง 1 คู่**. รายการอื่นที่อาจดูเหมือนซ้ำ แต่ **ไม่ใช่โค้ดซ้ำ** (เป็น "หลายช่องทางเข้าถึงต้นฉบับเดียวกัน" หรือ "แทนที่/superseded"):

### 2.2 Superseded / Replaced (แทนที่แล้ว — ไม่ใช่ duplicate ที่ใช้งานพร้อมกัน)

| รายการ | ต้นฉบับเก่า (archived) | ต้นฉบับใหม่ (live) | หลักฐาน |
|---|---|---|---|
| LINE conversation flow (regex NLU) | `supabase/functions/line-webhook-v2/helpers.ts` (AK-001) | `handlers/text.ts` | AK-001 superseded |
| Thai NLU translator | `services/ai/translator.ts` (AK-007) | `bridge-openai/cognitive` | AK-007 superseded |
| V4 AI Bridge (Thai→JSON) | `services/ai/bridge-local.ts`, `bridge-openai.ts` (AK-011) | cognitive pipeline | AK-011 superseded |
| macOS platform layer (8 files) | `plugins/platform/mac/*.ts` (AK-005) | `BaseDriver/shell.ts` | AK-005 superseded |
| Admin sidebar navigation | `components/admin/AdminSidebarNav.tsx` (AK-004) | EWA | AK-004 replaced |
| Thoughtful AI reply builder | `supabase/functions/line-webhook-v2/engines/thoughtful-fallback.ts` (AK-025) | ai-task-watcher.mjs (outside repo) | AK-025 moved |
| auto-build-event (sync Claude call) | `supabase/functions/line-webhook-v2/engines/auto-build-event.ts` (KM-011) | async path: handlers/text.ts → ai_tasks → ai-task-watcher.mjs → build-event-from-extraction.ts | KM-011 deleted |
| tool-router (Claude call) | `supabase/functions/line-webhook-v2/engines/tool-router.ts` (KM-011) | deterministic keyword-match (isDebtInquiry pattern) | KM-011 fixed |

### 2.3 หลายช่องทางเข้าถึงต้นฉบับเดียวกัน (Shared Source — ไม่ใช่โค้ดซ้ำ)

| ต้นฉบับหลัก | ช่องทางเรียกใช้งาน | หมายเหตุ |
|---|---|---|
| `engines/canonical/document-write.ts` (createDocument, issueDocument, voidDocument, ...) | `/api/admin/documents`, `/api/document`, gateway/actions.ts (previewDocumentCreate, executePendingAction), cognitive pipeline (billing.create, create_invoice, ...) | หลาย API/หน้าจอเรียกเครื่องยนต์เดียวกัน — ไม่ใช่โค้ดซ้ำ |
| `engines/canonical/payment-write.ts` (confirmPayment, reallocatePayment, ...) | `/api/admin/receipt-documents/[id]/confirm`, `/api/admin/payables`, gateway/payment-acknowledgement.ts | shared |
| `engines/canonical/expense-write.ts` | `/api/admin/company-expenses`, Package I | shared |
| `engines/debt/*` (calculator, collection, engine, interest, overdue, scheduler, status, tracking, transition) | `/api/admin/debt-trackings`, `/api/admin/debt-notice`, cognitive (debt.query, debt.current), debt-reminder-cron edge function | shared |
| `gateway/connectors.ts` (9 capabilities with direct tests) | `/api/admin/connectors/*`, `/api/connectors/webhook/[slug]`, `/api/connectors/oauth/*`, `/api/gateway/observe/*` | shared |
| `cognitive/pipeline.ts` (INTENT_CATALOG 21 intents) | `/api/chat`, `/api/command`, admin line-customers (build-event/reply), LINE webhook | shared |
| `engines/jobs/auto-create.ts` (tryAutoCreateJob, composeMissingInfoMessage) | `/api/admin/line-customers/[lineUserId]/build-event` | shared |
| `engines/material-resolver.ts` + `engines/quote-price.ts` | quotation-queue, cognitive (material.quote), `/api/admin/quotation-queue` | shared |
| `engines/pricing.ts`, `cost.ts`, `capacity.ts`, `fuel.ts`, `distance.ts`, `time.ts`, `vehicle-selector.ts`, `commission.ts`, `tax.ts` | Package B (Quotation/Price) + Package F (Material) | shared |
| `engines/documents/types.ts` (DocType billing = ใบวางบิล, prefix BN) | Package A (Billing) + Package D (Document Lifecycle) | shared (debt-priced) |

### 2.4 ฟังก์ชันที่เป็นส่วนประกอบของความสามารถเดียวกัน (Function → Capability)

| Capability | Functions (exports) ที่ประกอบ | ไฟล์ต้นฉบับ |
|---|---|---|
| `business.auto-create.tryAutoCreateJob` | `tryAutoCreateJob`, `composeMissingInfoMessage` | `engines/jobs/auto-create.ts` |
| `business.engine.getBusinessImpact` / getFinancialImpact / getOperationalImpact | impact engine functions | `engines/impact/engine.ts` (AK-002, built never wired) |
| `gateway.connectors.*` (9) | createConnector, deleteConnector, getConnectorById, listConnectors, recordConnectorTest, recordWebhookEvent, runConnectorTest, setConnectorEnabled, updateConnector | `gateway/connectors.ts` |
| Package A (Billing/Tax Invoice) | create_billing intent, billing.create (executeDocumentCommand), generateInvoicePreview, identity.resolve, debt.query, document.present, pdf.export, line.send | `cognitive/pipeline.ts`, `cognitive/executor/index.ts`, `engines/documents/types.ts`, `engines/validation/dispatcher.ts` |
| Package D (Document Lifecycle) | createDocument, createVersion, updateDocumentDraft, issueDocument, voidDocument, computeCanonicalTotals, createBusinessEvent, transitionBusinessEvent, enrichBusinessEvent, linkBusinessEventTransaction, createTransaction, changeTransactionStatus, validateTransactionChain, linkDocumentToTransaction, resolveOrderForDocument | `engines/canonical/document-write.ts`, `event-write.ts`, `transaction-write.ts`, `artifact-write.ts` |

### 2.5 ประวัติการย้าย/เปลี่ยนชื่อ/แทนที่/เก็บถาวร (Git + Registry evidence)

- **Retired modules**: `registry/module-registry.json#retired` มี ~70+ entries (ไฟล์ที่ไม่มีใน Source แล้ว) — รวม ui-kit/* (11 ไฟล์), presentation/* (AppHeader, HomeBackBar, TabStrip), app/admin/* (architecture, build, graph, system, telemetry, dashboard), supabase/functions/kis-webhook, app/observer, app/examples, app/playground, app/api/admin/backup, app/api/admin/system-config, app/admin/api-explorer, app/admin/backup, app/admin/system-config, app/admin/deploy, app/admin/traces, app/admin/schema-audit, app/admin/ui-gallery/*, app/business-workspace-template/*, components/public/*, core/analytics.ts.
- **Archived knowledge**: 39 entries (AK-001–AK-043) ใน `registry/existence.json#archived_knowledge.entries` — สถานะ: Superseded, Replaced, Built-ahead-of-consumer, Built never wired, Unused, Moved outside repo.
- **Production 404 (ยังอยู่ใน registry/permissions/sitemap)**: `/examples`, `/playground`, `/observer`, `/quickstart`, `/api/spec`, `/integrations`, `/api/v1/discovery`, `/api/v1/route-map`, meta-mcp + 11 desktop plugins (ไม่เกี่ยวข้องกับ billing โดยตรง).
- **KM-009 (product decision reversal)**: `components/admin/AssistantWakeOverlay.tsx` ถูกสร้างแล้วถอดออกทั้งหมด (owner decision: ไม่ต้องการ overlay อัตโนมัติ) — บันทึกใน existence.json.
- **KM-011 (dead Claude path)**: `auto-build-event.ts` ถูกลบ; `tool-router.ts` ถูกแก้เป็น deterministic keyword-match.

### 2.6 หลักฐานการทดสอบและการใช้งานเดิม

| หลักฐาน | จำนวน | แหล่ง |
|---|---|---|
| Direct test evidence (capabilities) | 9 (gateway.connectors.*) | `tests/gmail-readonly-inbox.test.ts` |
| Module-level test evidence | 3 (business.engine.get*Impact) | `tests/dna-os-core-acceptance.test.ts` |
| Component identity audit | 43/43 PASS (local browser) | `.dnaos-backup/component-identity-20261216/e2e-dbd-results.json` |
| Typecheck | PASS (npx tsc --noEmit) | componentIdentityAudit.evidence.typecheck |
| DNA_OS_HEALTH governance_score | 95 (7/8 checks pass; dead_code_policy=0 fail) | `DNA_OS_HEALTH.json` |
| business_coverage_pct | 70% | `DNA_OS_HEALTH.json` metrics |
| code_clones | 303 | `DNA_OS_HEALTH.json` metrics |
| unused_exports | 556 | `DNA_OS_HEALTH.json` metrics |
| unused_files | 83 | `DNA_OS_HEALTH.json` metrics |

---

## 3. แผนภาพความสัมพันธ์ขององค์ประกอบ

### 3.1 ภาพรวม: Capability → Engine → Function → API → UI → Service

```mermaid
flowchart LR
  subgraph Capability["Capability (202)"]
    C1["business.* (117)"]
    C2["gateway.* (41)"]
    C3["presentation.* (17)"]
    C4["workspace.* (27)"]
  end
  subgraph Engine["Engine (engines/*, services/*, gateway/*, cognitive/*)"]
    E1["engines/canonical/* (13 writers)"]
    E2["engines/debt/*, documents/*, jobs/*"]
    E3["engines/pricing, cost, capacity, fuel, distance, time"]
    E4["engines/material-resolver, quote-price"]
    E5["cognitive/pipeline.ts (21 intents)"]
    E6["gateway/connectors.ts (9 tested)"]
  end
  subgraph Function["Function (1,368 exports)"]
    F1["createDocument, issueDocument, voidDocument"]
    F2["confirmPayment, reallocatePayment"]
    F3["tryAutoCreateJob, composeMissingInfoMessage"]
    F4["generateInvoicePreview"]
  end
  subgraph API["API (395 route.ts)"]
    A1["/api/admin/documents, transactions"]
    A2["/api/admin/receipt-documents/*"]
    A3["/api/admin/line-customers/*"]
    A4["/api/admin/connectors/*"]
    A5["/api/chat, /api/command"]
  end
  subgraph UI["UI (119 page.tsx)"]
    U1["/admin/documents, transactions, partners"]
    U2["/admin/line-customers, quotation-queue"]
    U3["/admin/connectors, finance"]
    U4["/workspace, /workspace/plugins"]
  end
  subgraph Service["Service (15 packages A-O)"]
    S1["A Billing/Tax Invoice"]
    S2["B Quotation/Price"]
    S3["C Debt/Collection"]
    S4["D Document Lifecycle"]
  end

  Capability --> Engine
  Engine --> Function
  Function --> API
  API --> UI
  Service -. "composes" .-> Capability
  Service -. "composes" .-> Engine
```

### 3.2 Billing / Tax Invoice flow (Package A) — ความสัมพันธ์จริง

```mermaid
flowchart TD
  U["ผู้ใช้: 'ออกใบกำกับภาษี'"] --> P["cognitive/pipeline.ts INTENT_CATALOG create_billing"]
  P --> R["required_inputs: ask 'ออกใบกำกับภาษีให้ใครครับ'"]
  R --> I["step0 identity.resolve (name → company/partner)"]
  I --> DQ["step1 debt.query (debt.current ของลูกค้า)"]
  DQ --> BC["step2 billing.create → executeDocumentCommand (DocType=billing)"]
  BC --> GEN["generateInvoicePreview (engines/validation/dispatcher.ts)"]
  GEN --> BT["DocType billing = ใบวางบิล (prefix BN, DEBT_DOCUMENT_TYPES)"]
  BC --> PRES["step3 document.present"]
  PRES --> PDF["step4 pdf.export"]
  PDF --> SEND["step5 line.send (ส่งให้ลูกค้าผ่าน LINE)"]
  AUTO["engines/jobs/auto-create.ts"] -. "missing info closure" .-> P
  AUTO --> MSG["composeMissingInfoMessage (material/quantity/site)"]
```

### 3.3 Shared Source Map (ต้นฉบับที่ใช้ร่วมกันระหว่างบริการ)

```mermaid
flowchart LR
  subgraph Shared["Shared Sources (ใช้ร่วมหลาย Service)"]
    DW["engines/canonical/document-write.ts"]
    PW["engines/canonical/payment-write.ts"]
    EW["engines/canonical/expense-write.ts"]
    DB["engines/debt/*"]
    MR["engines/material-resolver.ts"]
    PR["engines/pricing.ts / cost.ts / fuel.ts / capacity.ts / distance.ts / time.ts"]
    CP["cognitive/pipeline.ts"]
    GC["gateway/connectors.ts"]
    JA["engines/jobs/auto-create.ts"]
  end
  subgraph Services["Services"]
    A["A Billing"]
    B["B Quotation/Price"]
    C["C Debt/Collection"]
    D["D Document Lifecycle"]
    H["H Payment/Reconciliation"]
    I["I Expense/VAT Input"]
    J["J Connectors/Channels"]
    G["G Logistics/Job/Dispatch"]
  end
  DW --> A
  DW --> B
  DW --> D
  DW --> I
  PW --> H
  PW --> C
  EW --> I
  DB --> A
  DB --> C
  MR --> B
  MR --> G
  PR --> B
  PR --> G
  CP --> A
  CP --> B
  CP --> C
  CP --> D
  GC --> J
  GC --> A
  GC --> B
  GC --> C
  JA --> B
  JA --> G
```

---

## 4. การจำแนกหน้าจอตามหน้าที่ (Screen Classification by Function)

จำนวนหน้าจอทั้งหมด: **119 page.tsx** (app/) + components ที่เป็นหน้า (module-registry byType.ui = 209, รวม components). จำแนกตามหน้าที่จริง (ประมาณการจาก path + registry; ควร verify ด้วย owner เพราะ "หน้าจอไม่ใช่ความสามารถ"):

| หมวดหน้าที่ | จำนวน (ประมาณ) | ตัวอย่าง path | เชื่อมกับความสามารถ | เรียกต้นฉบับ |
|---|---|---|---|---|
| หน้าจอตั้งค่า | 8 | `/admin/settings`, `/admin/system-config`, `/account/settings`, `/admin/roles`, `/admin/users` | workspace settings, authority session scope | `engines/authority/*`, `core/auth/*`, `registry/permissions.json` |
| หน้าจอเพิ่มและแก้ไขข้อมูล | 24 | `/admin/partners`, `/admin/pits`, `/admin/sites`, `/admin/jobs/create`, `/admin/create-document`, `/account/sites`, `/account/partners` | partner master, pit master, site master, document create, job create | `engines/canonical/*`, `services/supabase/queries.ts` |
| หน้าจอยืนยันตัวตน | 3 | `/login`, `/register`, `/admin/login`, `/auth/verify`, `/auth/confirm` | auth/identity | `core/auth/*`, Supabase Auth |
| หน้าจอกำหนดสิทธิ์ | 4 | `/admin/roles`, `/admin/users`, `/admin/plugins/permissions` | role tiers, capability_access | `registry/permissions.json`, `core/auth/requireAuth*` |
| หน้าจออธิบายและแสดงข้อมูล | 18 | `/products`, `/products/catalog`, `/solutions`, `/marketplace`, `/ai-services`, `/start`, `/report`, `/observer`, `/examples`, `/playground` | public catalog, product display | `services/public-catalog/*`, `app/api/public/products` |
| หน้าจอการเงิน | 12 | `/admin/finance`, `/admin/invoice`, `/admin/payment-voucher`, `/admin/payouts`, `/admin/payables`, `/account/finance` | finance summary, payment, payout, payable | `engines/accounting/*`, `services/finance/*`, `engines/canonical/payment-write.ts`, `expense-write.ts` |
| หน้าจอแก้ไขและจัดการข้อมูลการเงิน | 9 | `/admin/transactions`, `/admin/receipts`, `/admin/receipt`, `/admin/debt-tracking`, `/admin/debt-notice`, `/account/debt-tracking`, `/account/documents` | document lifecycle, debt, receipt confirm | `engines/canonical/document-write.ts`, `debt-write.ts`, `payment-write.ts`, `receipt-confirm-flow.ts` |
| หน้าจอควบคุมการดำเนินงาน | 22 | `/admin/operations`, `/admin/jobs`, `/admin/relationships`, `/admin/quotation-queue`, `/admin/event-inbox`, `/admin/line-customers`, `/admin/connectors`, `/admin/equipment`, `/admin/devices`, `/admin/deploy`, `/admin/ide` | job dispatch, connector lifecycle, device, IDE ops, relationships | `engines/jobs/*`, `gateway/connectors.ts`, `engines/connectors/*`, `engines/equipment/*` |
| หน้าจอแสดงสถานะและรายงาน | 19 | `/admin/dna`, `/admin/dbd`, `/admin/traces`, `/admin/schema-audit`, `/admin/storage`, `/admin/infrastructure`, `/admin/dev-loop`, `/admin/backup`, `/admin/ui-gallery/*`, `/workspace/business-intelligence`, `/workspace/usage`, `/workspace/account` | system reality, DBD, traces, storage, BI, usage | `app/api/admin/system-reality`, `app/api/business-intelligence/*`, `engines/business-intelligence/*` |

**หมายเหตุ**: หน้าจอไม่ใช่ความสามารถ และความสามารถไม่จำเป็นต้องมีหน้าจอ หากทำงานผ่านโครงสร้างภายใน ระบบอัตโนมัติ หรือการเรียกใช้งานระหว่างองค์ประกอบ (เช่น cognitive pipeline, canonical writers, edge functions, auto-create job).

**Production 404 ที่ยังอยู่ใน registry/permissions/sitemap** (ไม่เกี่ยวข้องกับ billing โดยตรง แต่ควรบันทึก): `/examples`, `/playground`, `/observer`, `/quickstart`, `/api/spec`, `/integrations`, `/api/v1/discovery`, `/api/v1/route-map`, meta-mcp + 11 desktop plugins.

**Retired screens (moved out of module-registry)**: app/observer, app/examples, app/playground, app/admin/architecture, app/admin/build, app/admin/graph, app/admin/system, app/admin/telemetry, app/admin/dashboard, app/workspace/BusinessWorkspace, app/workspace/WorkspaceSettings — ถูก retire แล้ว (reason: ไฟล์ไม่มีใน Source แล้ว ณ 2026-09-22/2026-12-11). แต่ปัจจุบัน app/examples/page.tsx, app/playground/page.tsx, app/observer/page.tsx ยังมีอยู่ใน source (untracked/retired discrepancy — ควร verify).

---

## 5. ผลตรวจความตรงกันกับ Production

### 5.1 สถานะ Production (deployment-evidence.json 2026-12-16)

| รายการ | ค่า | สถานะ |
|---|---|---|
| Cloudflare wrangler whoami | FAILED (auth token expired) | UNVERIFIED |
| dnaos.dev HTTP | reachable (Cloudflare, cf-cache-status HIT) | reachable |
| /api/v1/spec | 200 (etag) | reachable |
| Git HEAD (local) | 7e501a7def0b059cf8d4386f591a16a6aa906b15 | — |
| origin/main | 77217fe13d327cae539e462c63fdd952b49d92fd | — |
| Production modules (fingerprint) | 1,408 | — |
| Local worktree modules | 1,414 | 6 ไฟล์เฉพาะ local |
| ไฟล์เฉพาะ local (production ไม่มี) | `app/api/account/finance/route.ts`, `app/api/chat/_lib/emailContextResult.ts`, `engines/events/message-evidence.ts`, `engines/events/message-linkage.ts`, `engines/events/message-question.ts`, `services/ai/gatewayUsageMeter.ts` | — |
| Production มีไฟล์ที่ไม่อยู่ใน HEAD | `app/account/settings/BusinessSettingsForm.tsx`, `AccountSettingsForm.tsx` | production bundle รวม uncommitted worktree files; ไม่สามารถ map ไปยัง commit |
| Changelog recorded deployment | dnaos-core-runtime worker version bc8a2149-... (2026-12-14) | บันทึกย้อนหลัง ไม่ใช่หลักฐาน live |
| **ผลรวม** | **UNVERIFIED** | — |

### 5.2 องค์ประกอบที่ทำงานอยู่บน Production (ตามหลักฐานที่มี)

- **Public routes 15 รายการ** (permissions.json public_routes): `/`, `/login`, `/register`, `/products`, `/products/catalog`, `/solutions`, `/marketplace`, `/ai-services`, `/report`, `/start`, `/examples`, `/playground`, `/observer`, `/download`, `/install` — ตอบ 200 แล้ว (terms/privacy ตอบ 200).
- **Workers deployment mapping**: WEB-01, AUTH-01, DEV-01, LEGAL-01 ทำงาน; META-01 ไม่ deployed.
- **Admin surface**: `/admin` มี 48 หน้า (app/admin) แต่ `portals.json` docs[] มี 41 รายการ (4 หน้าไม่อยู่ใน docs[]).
- **Workspace plugins**: `/workspace/plugins` แสดง 12 plugins (OpenClaw+Pinto, Gmail, LINE OA, Kob Chat, WhatsApp, Telegram, Discord, Slack, Facebook Page, Instagram, TikTok, X).
- **Supabase edge functions**: 20 ตัว (live ตาม source; deploy state ไม่ verify).
- **Adapters ใน repo**: line, github, kodchat, railway, gmail, openclaw, kbank; connectors lifecycle: connect→register→test→enable→run.

### 5.3 องค์ประกอบที่มีต้นฉบับแต่ยังไม่ได้เชื่อมต่อ

| องค์ประกอบ | ต้นฉบับ | สถานะ | เหตุผล |
|---|---|---|---|
| DBD_BDEX external registry provider | `engines/business-intelligence/*`, `/api/dbd`, `/admin/dbd` | BLOCKED | ไม่มี approved credentials/adapter (componentIdentityAudit blocker) |
| Business impact cards (AK-002) | `engines/impact/engine.ts` | Built, never wired | ไม่มี UI consumer (มี test module-level 3 capabilities) |
| Ranking engine (AK-006) | `presenter/ranker.ts` | Built, never wired | ไม่มี caller |
| Realtime payment subscription (AK-010) | `services/supabase/realtime.ts` | Built, never wired | ไม่มี caller |
| Partner binding (AK-039) | `engines/canonical/partner-binding-write.ts` | Unused | ไม่มี callers |
| Bank reconciliation (process #40) | `supabase/functions/bank-statement-reconcile` | BUILT_NOT_WIRED | ไม่มีข้อมูลจริง ever used |
| Source discovery Google (process #14) | `engines/place-discovery.ts` | BUILT_NOT_WIRED | GOOGLE_MAPS_API_KEY missing |
| Supplier price request (process #25) | `admin/pits/[pitId]/request-quote` | BUILT_NOT_WIRED | 0 rows ever used |
| LINE Quick Reply/Flex templates (AK-012–015, AK-020–023) | `supabase/functions/line-webhook-v2/templates/*` | Built-ahead, never wired | job dispatch feature incomplete |
| SDRN orchestrator/composer (AK-016, AK-017) | `core/workspace/orchestrator/index.ts`, `core/workspace/composer/index.ts` | Built-ahead, never activated | — |
| kis-webhook edge function | (ไม่มีใน repo) | ไม่มี | ไม่มี kis-webhook edge function; Supabase edge functions deploy state ไม่ verify |
| meta-mcp + 11 desktop plugins | `src-tauri/*`, meta-mcp | ไม่ deployed บน production | META-01 ไม่ deployed |

### 5.4 องค์ประกอบที่เคยใช้งานแล้วแต่ปัจจุบันถูกถอดหรือแทนที่

| องค์ประกอบ | สถานะ | หลักฐาน |
|---|---|---|
| `plugins/line/line.ts` (native Swift wrapper) | Deprecated (KM-002-line) | zero callers, deprecated:true ใน module-registry |
| `supabase/functions/line-webhook-v2/helpers.ts` (regex NLU) | Superseded | AK-001 |
| `services/ai/translator.ts`, `bridge-local.ts`, `bridge-openai.ts` | Superseded | AK-007, AK-011 |
| `plugins/platform/mac/*.ts` (8 files) | Superseded | AK-005 |
| `components/admin/AdminSidebarNav.tsx` | Replaced by EWA | AK-004 |
| `supabase/functions/line-webhook-v2/engines/thoughtful-fallback.ts` | Moved to ai-task-watcher.mjs | AK-025 |
| `supabase/functions/line-webhook-v2/engines/auto-build-event.ts` | Deleted (KM-011) | dead Claude path |
| `components/admin/AssistantWakeOverlay.tsx` | Removed (owner decision KM-009) | — |
| ui-kit/* (11 files), presentation/* (AppHeader, HomeBackBar, TabStrip), app/admin/dashboard, app/workspace/BusinessWorkspace | Retired | module-registry retired list |
| app/observer, app/examples, app/playground, app/api/admin/backup, app/api/admin/system-config, app/admin/* (api-explorer, backup, system-config, deploy, traces, schema-audit, ui-gallery) | Retired ณ 2026-12-11 (แต่ไฟล์ยังอยู่ใน source — discrepancy) | module-registry retired list |

### 5.5 องค์ประกอบที่มีหลายช่องทางเข้าถึงต้นฉบับเดียวกัน

ดู §2.3 (Shared Source Map). สรุป: canonical writers (document-write, payment-write, expense-write, debt-write, event-write, transaction-write, artifact-write) ถูกเรียกจากหลาย API routes + gateway + cognitive pipeline; gateway/connectors.ts ถูกเรียกจาก admin connectors API + webhook ingress + observe gateway; cognitive/pipeline.ts ถูกเรียกจาก /api/chat, /api/command, admin line-customers, LINE webhook.

### 5.6 องค์ประกอบที่ยังไม่สามารถตรวจยืนยันสถานะได้

| รายการ | เหตุผล |
|---|---|
| Production deployment จริง (Cloudflare/Vercel) | wrangler whoami FAILED; deployment-evidence = UNVERIFIED; production modules include uncommitted files |
| Supabase edge functions deploy state | ไม่ verify (20 functions ใน source) |
| Desktop plugins / meta-mcp | META-01 ไม่ deployed; 11 desktop plugins ไม่มีบน production |
| Authenticated app (Workspace, Account Settings, Admin) | auth เป็น email OTP, ไม่มี scripted login → ไม่สามารถสำรวจได้ |
| 58 diagrams (SVG) | visual verification ยังไม่ทำ (XML validation ผ่าน) |
| Realtime payment subscription (AK-010) | built, never wired — ไม่รู้สถานะ live |
| kis-webhook | ไม่มีใน repo; production อาจมีหรือไม่มี |

---

## 6. ข้อเสนอการประกอบเป็นกลุ่มบริการ (Service Grouping Verification)

ตรวจข้อเสนอกลุ่มบริการ A–O จากภารกิจ 6 ก่อนนำมาใช้. ทุกกลุ่มอ้างอิงต้นฉบับจริง, ไม่มีการคัดลอกเครื่องยนต์ซ้ำ. ตรวจแยกใบกำกับภาษี ใบวางบิล ใบแจ้งหนี้ ใบเสร็จรับเงิน ให้ถูกต้องตามต้นฉบับ.

### 6.1 ตารางกลุ่มบริการ (A–O)

| กลุ่ม | วัตถุประสงค์/ผลลัพธ์ทางธุรกิจ | องค์ประกอบเดิมที่ต้องทำงานร่วมกัน | ต้นฉบับหลัก | ส่วนที่ใช้ร่วมกับบริการอื่น | ส่วนที่ต้องเชื่อมเพิ่ม | หน้าจอเดิมที่ใช้เข้าถึง/ควบคุม | ตำแหน่งหมวด URL เดิมบน Production | วิธีทดสอบร่วมกัน |
|---|---|---|---|---|---|---|---|---|
| **A Billing / Tax Invoice** (ใบกำกับภาษี/ใบวางบิล) | ออกใบกำกับภาษี/ใบวางบิล (DocType billing, prefix BN) จากหนี้ลูกค้า + ส่ง PDF ผ่าน LINE | cognitive intent create_billing, billing.create (executeDocumentCommand), generateInvoicePreview (debt-priced), identity.resolve, debt.query, document.present, pdf.export, line.send | `cognitive/pipeline.ts`, `cognitive/executor/index.ts`, `engines/documents/types.ts`, `engines/validation/dispatcher.ts`, `engines/documents/draft-builders.ts` | C (Debt), D (Document), E (Partner), J (LINE) | ต้องเชื่อม generateInvoicePreview → billing.create (debt-priced) ให้สมบูรณ์; VAT calc | `/admin/documents`, `/admin/transactions`, `/admin/partners`, `/admin/finance`, `/admin/line-customers` ("ออกใบกำกับภาษี" button), `/workspace` | admin pages + workspace | billing create→present→pdf→send; missing customer; zero debt; VAT calc |
| **B Quotation / Price** (ใบเสนอราคา/BOQ/DO + ราคา) | ใบเสนอราคา/BOQ/DO + คำนวณราคา (platform commission 25% บน base price ของ partner) | material.quote, quote.calc, cognitive intents create_quotation/create_boq/create_delivery, engines/material-resolver, quote-price, pricing, cost, capacity, fuel, distance, time, vehicle-selector, commission, tax, material-price-write | `engines/material-resolver.ts`, `engines/quote-price.ts`, `engines/pricing.ts`, `engines/cost.ts`, `engines/capacity.ts`, `engines/fuel.ts`, `engines/distance.ts`, `engines/time.ts`, `engines/vehicle-selector.ts`, `engines/commission.ts`, `engines/tax.ts`, `engines/canonical/material-price-write.ts`, `cognitive/pipeline.ts` | F (Material), G (Logistics), A (Billing) | queue→quotation writer ยัง manual; ladder ยังไม่ expose end-to-end | `/admin/quotation-queue`, `/admin/documents` | admin pages | quote calc E2E; material resolution; pit selection; transport cost; commission |
| **C Debt / Collection** (หนี้/ทวงหนี้) | หนี้/ทวงหนี้/ดอกเบี้ย/ค่าปรับ/ติดตาม/เปลี่ยนสถานะ | debt.current/list/all/trackings/create/find, cognitive review_debt/collect_debt, engines/debt/*, debt-write, debt-reminder-cron | `engines/debt/*`, `engines/canonical/debt-write.ts`, `supabase/functions/debt-reminder-cron/index.ts`, `cognitive/pipeline.ts` | A (Billing), D (Document), H (Payment) | debt followup staleness guard (KM-008) ต้อง apply กับทุก consumer | `/admin/debt-tracking`, `/admin/debt-notice` | admin pages | debt calc; overdue transition; collection flow; reminder cron |
| **D Document Lifecycle** (เอกสาร) | สร้าง/แก้/ออก/void เอกสาร canonical (quotation/DO/invoice/receipt/PV/CN/debt notice) | document.list/boq/po/do/receipt, document.create, draft.list, invoice.*, document.present, pdf.export, documents.export, engines/documents/*, canonical document/event/transaction/artifact-write | `engines/documents/*`, `engines/canonical/document-write.ts`, `event-write.ts`, `transaction-write.ts`, `artifact-write.ts`, `gateway/actions.ts` | A, B, C, H | LINE/Deno writers ยัง direct (ไม่ route ผ่าน transport) | `/admin/documents`, `/admin/create-document`, `/admin/delivery-order`, `/admin/purchase-order`, `/admin/payment-voucher`, `/admin/invoice`, `/admin/debt-notice`, `/admin/receipt` | admin pages | create→present→pdf→send; void/reissue; version |
| **E Partner / Customer Master** (คู่ค้า/ลูกค้า) | คู่ค้า/ลูกค้า master + identity resolve + partner timeline + bind LINE channel | partner.list/find/profile/timeline/chain, identity.resolve, partner-binding-write (AK-039 unused), engines/partner/timeline, engines/connect/* | `services/supabase/queries.ts`, `engines/partner/timeline.ts`, `engines/canonical/partner-binding-write.ts`, `engines/connect/*` | A, B, J (LINE identity) | partner-binding-write ยัง unused; tax-id dedup rule ยังไม่มี | `/admin/partners`, `/admin/partners/[id]`, `/admin/relationships` | admin pages | partner resolve; profile; timeline; bind LINE channel |
| **F Material / Source / Pit** (วัสดุ/แหล่ง/บ่อ) | วัสดุ/แหล่ง/บ่อ master + material resolution + source discovery | material.list, pit.find, material.quote (resolveMaterial), engines/material-resolver, place-discovery, scout-map | `engines/material-resolver.ts`, `engines/place-discovery.ts`, `supabase/functions/scout-map/index.ts` | B, G | source discovery BUILT_NOT_WIRED (GOOGLE_MAPS_API_KEY missing); 96 pits, 41 prices | `/admin/pits`, `/admin/material-sources` (ถ้ามี) | admin pages | material resolution; pit selection; GPS distance |
| **G Logistics / Job / Dispatch** (งาน/จัดส่ง/รถ) | งาน/จัดส่ง/รถ + auto-create job + missing info closure + vehicle selection + delivery evidence | job.list/active/assign/track, cognitive review_job, engines/jobs/* (auto-create, business-job-adapter, job-recovery, approval-evidence), vehicle-selector, resource-transaction-write, LINE Quick Reply templates (AK-012–015) | `engines/jobs/*`, `engines/vehicle-selector.ts`, `engines/resource-transaction-write.ts`, `engines/canonical/resource-transaction-write.ts`, `supabase/functions/line-webhook-v2/templates/*` | B, F, H | dispatch state machine MISSING; jobs has ZERO FKs; delivery feasibility rule MISSING | `/admin/jobs`, `/admin/jobs/[id]`, `/admin/jobs/create`, `/admin/delivery-order`, `/admin/equipment` | admin pages | auto-create job; missing info; vehicle selection; delivery evidence; weighbridge |
| **H Payment / Reconciliation** (ชำระเงิน/กระทบยอด) | ยืนยัน/จัดสรรการชำระเงิน + กระทบยอดธนาคาร + ใบเสร็จ | payment, pay.preview/list, payment-write, receipt-confirm-flow, payment-acknowledgement, edge functions bank-email-sync, bank-statement-reconcile, receipt-reconcile-sweep, subscription-email-sync, supabase-billing-sync | `engines/canonical/payment-write.ts`, `receipt-confirm-flow.ts`, `gateway/payment-acknowledgement.ts`, `supabase/functions/bank-email-sync/*`, etc. | C, D, A | bank reconciliation BUILT_NOT_WIRED; receipt-confirm-flow ใช้ได้ | `/admin/receipts`, `/admin/receipt`, `/admin/finance` | admin pages | payment confirm; allocation; bank reconcile; receipt confirm flow |
| **I Expense / VAT Input + Supplier AP** (ค่าใช้จ่าย/ภาษีซื้อ/ซัพพลายเออร์) | บันทึกค่าใช้จ่าย + VAT input + partner payable + back-to-back PO + tax credit | recordCompanyExpense, requestPartnerPayable, transitionPartnerPayable, back-to-back edge function, company_expenses table | `engines/canonical/expense-write.ts`, `supabase/functions/back-to-back/index.ts`, `app/api/admin/company-expenses/route.ts` | H (Payment out), M (Finance) | payable ยังไม่ tied to PO/journal; payment out (supplier) MISSING | `/admin/finance`, `/admin/payables`, `/admin/purchase-order` | admin pages | expense record; VAT input; partner payable; payment out |
| **J Connectors / Channels** (ช่องทาง/การเชื่อมต่อ) | connector lifecycle (connect→register→test→enable→run) + LINE inbound + OpenClaw + kbank + gmail + domains | gateway.connectors.* (9 tested), engines/connect/*, engines/connectors/*, engines/integration-gateway/reconciler, engines/domains/*, edge functions line-webhook-v2, openclaw-webhook, line-profile-reconcile, ai-callback | `gateway/connectors.ts`, `engines/connect/*`, `engines/connectors/*`, `engines/domains/*`, `supabase/functions/line-webhook-v2/*`, `supabase/functions/openclaw-webhook/*` | E (Partner), A/B/C (documents) | LINE token ใน line_channels ยังไม่ move to credential ref; kis-webhook ไม่มี | `/admin/connectors`, `/workspace/plugins`, `/admin/line-profiles`, `/admin/line-customers` | `/admin/connectors`, `/workspace/plugins` (หมวด 08 integrations) | connector lifecycle; LINE inbound; OpenClaw; kbank; gmail |
| **K Storage / Workspace / Authority / Governance** | storage scan/classify/move/verify + workspace lock/dependency/migration/verify + authority session scope + governance rules | storage.*, workspace.*, engines/storage/*, engines/workspace/*, engines/authority/*, engines/governance/*, engines/rules/*, edge functions architecture-drift-alert, system-health-check, storage-threshold-alert | `engines/storage/*`, `engines/workspace/*`, `engines/authority/*`, `engines/governance/*`, `engines/rules/*` | cross-cutting | SDRN orchestrator/composer built-ahead not activated | `/admin/storage`, `/admin/infrastructure`, `/admin/system-config`, `/admin/rules`, `/workspace` | หมวด 04 (workspace) | lock; migration; threshold; authority session scope |
| **L AI / Cognitive** (AI/กระบวนการคิด) | cognitive pipeline (intent, situation, reasoning, planning, execution, reflection, evaluation, hypothesis, memory, state, board, objective, learning) + AI bridge + knowledge base | cognitive/*, services/ai/*, services/knowledge/*, archived AK-007/011/025/038 | `cognitive/*`, `services/ai/*`, `services/knowledge/*` | cross-cutting, feeds all packages | AI role/approval/automation/exception governance MISSING (process #46) | `/admin/ide`, `/admin/api-tokens`, `/admin/ai-services` (ถ้ามี), `/workspace` | หมวด 05/06 (AI services/developers) | pipeline run; planner; executor; reflection |
| **M Finance / Reporting** (การเงิน/รายงาน) | งบการเงิน + finance summary + category totals + financial statements + internal credit evidence | engines/accounting/financial-statements.ts, services/finance/unified-list.ts, app/api/admin/finance-summary, finance/transactions, internal-credit-evidence, AK-002 (impact cards), AK-041 (bank statement tab) | `engines/accounting/*`, `services/finance/*`, `app/api/admin/finance*` | H, I, C | impact cards built never wired; bank statement tab unused | `/admin/finance`, `/admin/transactions` | admin pages | finance summary; category totals; financial statements |
| **N Business Intelligence** (ข่าวกรองธุรกิจ) | DBD lookup + change detection + freshness + ingestion + normalize + queries + source registry | engines/business-intelligence/* (openDbd, changeDetection, freshness, ingestion, normalize, queries, sourceRegistry, types) | `engines/business-intelligence/*` | E (Partner/Company), M (Finance) | DBD_BDEX provider BLOCKED | `/admin/dbd`, `/workspace/business-intelligence` | admin pages + workspace | DBD lookup; freshness; ingestion |
| **O Equipment / Maintenance** (อุปกรณ์/บำรุงรักษา) | อุปกรณ์ + maintenance cron + equipment status + telemetry | engines/equipment/*, equipment-maintenance-cron edge function | `engines/equipment/*`, `supabase/functions/equipment-maintenance-cron/index.ts` | G (Logistics), K (Storage) | — | `/admin/equipment`, `/admin/devices` | admin pages | maintenance cron; equipment status |

### 6.2 แยกใบกำกับภาษี ใบวางบิล ใบแจ้งหนี้ ใบเสร็จรับเงิน ให้ถูกต้องตามต้นฉบับ

| เอกสาร | DocType (engines/documents/types.ts) | Prefix | กลุ่มบริการ | Cognitive Intent | หมายเหตุ |
|---|---|---|---|---|---|
| ใบกำกับภาษี / ใบวางบิล (Billing Note) | `billing` | BN | Package A (Billing/Tax Invoice) | `create_billing` (trigger: "ออกใบกำกับภาษี"/"สร้างใบกำกับภาษี"/"ออกใบวางบิล") | อยู่ใน DEBT_DOCUMENT_TYPES (debt-priced, ใช้ generateInvoicePreview); ถามลูกค้า "ออกใบกำกับภาษีให้ใครครับ" |
| ใบแจ้งหนี้ (Invoice) | `invoice` | (ตาม types.ts) | Package D (Document Lifecycle) | `create_invoice` (trigger: "ออกบิล"/"สร้างใบแจ้งหนี้") | ไม่ debt-priced; สร้างจาก identity.resolve → invoice.create |
| ใบเสนอราคา (Quotation) | `quotation` | — | Package B (Quotation/Price) | `create_quotation` | สร้างจาก identity.resolve → material.quote → quotation.create |
| BOQ | `boq` | — | Package B | `create_boq` | — |
| ใบส่งสินค้า (Delivery Order) | `delivery_order` | — | Package B / D | `create_delivery` | — |
| ใบเสร็จรับเงิน (Receipt) | `receipt` | — | Package D / H | `create_receipt` | payment allocation ผ่าน payment-write |
| ใบวางบิล (Billing Note) vs ใบแจ้งหนี้ (Invoice) | แยก DocType คนละตัว; billing = debt-priced (generateInvoicePreview), invoice = standalone | — | A vs D | — | ห้ามปนกัน; billing ใช้หนี้ปัจจุบัน (debt.current) เป็น items |

### 6.3 ส่วนที่ใช้ร่วมกับบริการอื่น (Shared Components)

- **canonical writers** (13 ไฟล์) ใช้ร่วม: document-write (A, B, D, I), payment-write (C, D, H), expense-write (I, H), debt-write (A, C), event-write (D, H), transaction-write (D, H), artifact-write (D), audit (K), inbound-write (J), internal-credit-evidence (M), material-price-write (B, F), partner-binding-write (E), receipt-confirm-flow (H), resource-transaction-write (G).
- **cognitive/pipeline.ts** (21 intents) ใช้ร่วมทุก package (feeds A–O).
- **gateway/connectors.ts** (9 capabilities) ใช้ร่วม J + A/B/C (LINE inbound → document flow).
- **engines/jobs/auto-create.ts** ใช้ร่วม B + G (missing info closure).
- **engines/material-resolver.ts + quote-price.ts + pricing/cost/fuel/capacity/distance/time** ใช้ร่วม B + F + G.
- **engines/debt/* + debt-write** ใช้ร่วม A + C + H.

### 6.4 ส่วนที่ต้องเชื่อมเพิ่มเติม (Per Package)

ดูตาราง §6.1 คอลัมน์ "ส่วนที่ต้องเชื่อมเพิ่ม". สรุป cross-cutting gaps:
- queue→quotation writer ยัง manual (Package B/D)
- dispatch state machine MISSING (Package G)
- jobs has ZERO FKs to customer_orders (Package G)
- delivery feasibility rule MISSING (Package G)
- bank reconciliation BUILT_NOT_WIRED (Package H)
- payable not tied to PO/journal (Package I)
- payment out (supplier) MISSING (Package I)
- stock/inventory MISSING whole domain (ไม่มี package แยก — ควรเพิ่มเป็น Package P หรือรวมใน G/K)
- AI role/approval/automation/exception governance MISSING (Package L/K)
- SDRN orchestrator/composer built-ahead not activated (Package K)
- partner-binding-write unused (Package E)

### 6.5 ห้ามคัดลอกเครื่องยนต์เดียวกันไปสร้างซ้ำ

ยืนยัน: ทุก package อ้างอิงต้นฉบับเดียวกัน (shared sources §2.3, §6.3). ไม่มีการสร้างเครื่องยนต์ใหม่เพื่อรองรับหลายบริการ. รายการที่ "ดูเหมือนซ้ำ" (AK-012–015 vs AK-020–023) เป็น duplicate archival pass ของ template เดียวกัน (built-ahead, never wired) — ไม่ใช่ implementation สองชุดที่ใช้งานพร้อมกัน.

---

## 7. ตำแหน่งที่ต้องเติมหรือปรับปรุงใน README

ใช้หมวด README เดิม (จาก branch `origin/docs/readme-nine-layers-20261217` + permissions.json). ไม่สร้าง URL ใหม่, ไม่สร้างทะเบียนซ้ำ.

| README cat | หมวด | Production URL ตัวอย่าง | สิ่งที่ต้องเติม/ปรับปรุง | หลักฐาน |
|---|---|---|---|---|
| 02 | products (engine anchors) | `/start`, `/docs` | เพิ่ม anchor สำหรับ engine domains ที่ยังไม่มี: accounting, authority, business-intelligence, connect, connectors, domains, equipment, events, governance, impact, jobs, partner, pricing, rules, storage, transactions, validation, workspace (18 domains) | mission6 §3.6, §7.1 |
| 02 | products (engine anchors) | — | แก้ความคลาดเคลื่อน: README หมวด 02 มี 29 หัวข้อ (####18 + #####11) แต่ดัชนี 35 (engine-01..35); 202 capabilities เป็นระดับ export/function ไม่เทียบ 1:1 กับ 29/35 | ภารกิจ 4 |
| 04 | workspace | `/workspace` | เพิ่ม Service Package K (Storage/Workspace/Authority) และ Package L (AI/Cognitive) summary (internal capability map) | mission6 §7.1 |
| 05/06 | AI services / developers | `/admin/api-tokens`, `/api/v1/*` | เพิ่ม cognitive pipeline intents 21 รายการ + archived AI components (translator, bridge, thoughtful-fallback) | mission6 §3.3, §7.1 |
| 06 | developers | `/admin/ide`, `/admin/schema-audit` | เพิ่ม canonical writers 13 ไฟล์ + unregistered engine domains | mission6 §3.5, §3.6, §7.1 |
| 06/07 | gateway / API | `/api/v1/capabilities`, `/api/v1/modules`, `/api/v1/workflows` | เพิ่ม gateway/connectors + integration-gateway + canonical writers | mission6 §3.8, §7.1 |
| 06/07 | gateway / API | — | แก้ `/api/v1/workflows` ให้ import `registry/commands/workflows.json` (จริง 19 workflows) แทน `07-workflow-registry.json` (stale 3 workflows) — KM-003 | existence.json KM-003 |
| 06/07 | gateway / API | — | แก้ `/api/v1/constitution` ให้ import `registry/CONSTITUTION.json` แทน hardcoded copy — KM-003 | existence.json KM-003 |
| 08 | integrations | `/admin/connectors`, `/workspace/plugins` | เพิ่ม edge functions 20 ตัว + LINE templates (archived) + connector lifecycle | mission6 §3.4, §7.1 |
| (admin) | admin pages | `/admin/documents`, `/admin/transactions`, `/admin/partners`, `/admin/finance`, `/admin/line-customers` | เพิ่ม Billing/Tax Invoice flow (Package A) และ Expense/VAT Input (Package I) references | mission6 §7.1 |
| (admin) | admin pages | — | แก้ portals.json docs[] (41) ให้ครอบคลุม app/admin 48 หน้า (4 หน้าไม่อยู่ใน docs[]) | ภารกิจ 4 |
| (sitemap) | sitemap | — | ลบ/แก้ public_routes ที่ 404 บน production: `/examples`, `/playground`, `/observer`, `/quickstart`, `/api/spec`, `/integrations`, `/api/v1/discovery`, `/api/v1/route-map` (ถ้าไม่ต้องการเปิด) | permissions.json + production 404 |
| (sitemap) | sitemap | — | แก้ module-registry retired discrepancy: app/examples, app/playground, app/observer ยังมีใน source แต่ retired ณ 2026-12-11 | module-registry retired list |

---

## 8. แผนทดสอบร่วมกันก่อนเปิดบริการ (Joint Test Plan)

### 8.1 Composition groups (จากภารกิจ 6 §8.1 + §5 ของภารกิจนี้)

| กลุ่ม | ประกอบ capabilities | ทดสอบร่วม | หน้าจอที่ใช้ทดสอบ |
|---|---|---|---|
| A Billing/Tax Invoice | create_billing, billing.create, generateInvoicePreview, DocType billing, identity.resolve, debt.query, document.present, pdf.export, line.send | billing create→present→pdf→send; missing customer; zero debt; VAT calc | `/admin/line-customers`, `/admin/documents` |
| B Quotation/Price | material.quote, quote.calc, create_quotation, create_boq, create_delivery, pricing/cost/capacity/fuel/distance/time, material-price-write | quote calc E2E; material resolution; pit selection; transport cost; commission | `/admin/quotation-queue`, `/admin/documents` |
| C Debt/Collection | debt.*, review_debt, collect_debt, engines/debt/*, debt-write, debt-reminder-cron | debt calc; overdue transition; collection; reminder cron | `/admin/debt-tracking`, `/admin/debt-notice` |
| D Document Lifecycle | document.*, invoice.*, draft.list, documents.export, engines/documents/*, canonical document/event/transaction-write | create→present→pdf→send; void/reissue; version | `/admin/documents`, `/admin/create-document` |
| E Partner/Customer | partner.*, identity.resolve, partner-binding-write, engines/partner/timeline, engines/connect/* | partner resolve; profile; timeline; bind LINE | `/admin/partners`, `/admin/relationships` |
| F Material/Source/Pit | material.list, pit.find, material.quote, material-resolver, place-discovery, scout-map | material resolution; pit selection; GPS distance | `/admin/pits` |
| G Logistics/Job/Dispatch | job.*, review_job, engines/jobs/*, vehicle-selector, resource-transaction-write, LINE templates | auto-create job; missing info; vehicle selection; delivery evidence; weighbridge | `/admin/jobs`, `/admin/delivery-order`, `/admin/equipment` |
| H Payment/Reconciliation | payment, pay.*, payment-write, receipt-confirm-flow, payment-acknowledgement, bank-*/receipt-reconcile-sweep/subscription-billing/supabase-billing | payment confirm; allocation; bank reconcile; receipt confirm | `/admin/receipts`, `/admin/finance` |
| I Expense/VAT Input + Supplier AP | recordCompanyExpense, requestPartnerPayable, transitionPartnerPayable, back-to-back, company_expenses | expense record; VAT input; partner payable; payment out | `/admin/finance`, `/admin/payables`, `/admin/purchase-order` |
| J Connectors/Channels | gateway.connectors.*, engines/connect/*, engines/connectors/*, engines/domains/*, integration-gateway/reconciler, line-webhook-v2, openclaw-webhook, line-profile-reconcile, ai-callback | connector lifecycle; LINE inbound; OpenClaw; kbank; gmail | `/admin/connectors`, `/workspace/plugins` |
| K Storage/Workspace/Authority/Governance | storage.*, workspace.*, engines/storage/*, engines/workspace/*, engines/authority/*, engines/governance/*, engines/rules/*, architecture-drift-alert, system-health-check, storage-threshold-alert | lock; migration; threshold; authority session scope | `/admin/storage`, `/admin/infrastructure`, `/admin/system-config`, `/admin/rules`, `/workspace` |
| L AI/Cognitive | cognitive/*, services/ai/*, services/knowledge/*, AK-007/011/025/038 | pipeline run; planner; executor; reflection | `/admin/ide`, `/workspace` |
| M Finance/Reporting | engines/accounting/*, services/finance/*, finance-summary/transactions, internal-credit-evidence, AK-002/041 | finance summary; category totals; financial statements | `/admin/finance`, `/admin/transactions` |
| N Business Intelligence | engines/business-intelligence/* | DBD lookup; freshness; ingestion | `/admin/dbd`, `/workspace/business-intelligence` |
| O Equipment/Maintenance | engines/equipment/*, equipment-maintenance-cron | maintenance cron; equipment status | `/admin/equipment`, `/admin/devices` |

### 8.2 ข้อจำกัดการทดสอบ (READ ONLY)

- ไม่ทดสอบธุรกรรมจริง (ห้ามตาม READ ONLY).
- ไม่ deploy, ไม่แก้ production.
- Authenticated routes (Workspace/Account/Admin) ไม่สามารถสำรวจได้ (email OTP, ไม่มี scripted login) — ต้องใช้บัญชี/OTP ที่ผู้ก่อตั้งให้.
- Production จริงยัง UNVERIFIED — ต้อง verify deployment จริงก่อนเปิดบริการ (wrangler auth, module fingerprint match, 404 cleanup).
- 58 diagrams (SVG) ต้อง render เพื่อตรวจ arrows/symbols/Thai truncation.

---

## 9. ข้อจำกัดหลักฐาน

- READ ONLY: ไม่ได้แก้ไข repo, ไม่ได้รัน typecheck/build, ไม่ได้ทดสอบธุรกรรม, ไม่ได้ deploy.
- สำรวจ authenticated app (Workspace/Account/Admin) ถูกบล็อก (auth เป็น email OTP, ไม่มี scripted login) — จึงอ้างอิงจาก source/registry เป็นหลัก.
- ตรวจ production จริง และ visual ของ diagrams ยังไม่ทำ.
- Exports 1,368 รายการใน 254 ไฟล์; ไม่ใช่ทุก export เป็น "ความสามารถทางธุรกิจ" (หลายรายการเป็น type/helper/internal).
- ความสัมพันธ์อ้างอิงการเรียกใช้งานจริง (source token) ไม่ใช่อนุมานจากชื่อ Module; รายการ indirect 3 edges ตามภารกิจ 5.
- cost_bearing/ui_mode เป็นข้อมูลทะเบียนเท่านั้น ไม่ใช่หลักฐานมิเตอร์/หน้าจอ.
- การไม่มี Command โดยตรงไม่ใช่ข้อบกพร่องอัตโนมัติ.
- จำนวนหน้าจอตามหมวด (§4) เป็นประมาณการจาก path + registry; ควร verify ด้วย owner.
- Production deployment status = UNVERIFIED (deployment-evidence.json 2026-12-16).

---

## 10. STOP

ภารกิจที่ 7 เสร็จสิ้น. รายงานนี้ (`/tmp/dnaos-m4/mission7.md`) พร้อมให้ผู้ก่อตั้งตรวจสอบและตัดสินใจ. ไม่มีการแก้ไข Source Code, README, ทะเบียน, auth, production หรือ deploy. ไม่มีการสร้างทะเบียนใหม่, เครื่องยนต์ใหม่, URL ใหม่, หรือกำหนดราคา.

รอคำสั่ง/อนุมัติผู้ก่อตั้งสำหรับ:
1. การปรับ README ตาม §7 (หมวดเดิมเท่านั้น)
2. การปรับ sitemap/registry ตามความจริง (production 404 cleanup, portals docs[] completeness)
3. การทดสอบ authenticated routes ด้วยบัญชี/OTP ที่ผู้ก่อตั้งให้
4. การ render 58 diagrams เพื่อตรวจ arrows/symbols/Thai truncation
5. การ verify production deployment จริง (wrangler auth, module fingerprint match)
6. การเชื่อมส่วนที่ยังขาด (Package B queue→quotation, G dispatch state machine, H bank reconcile, I payable→PO, L governance, K SDRN)
---

## Addendum (2026-12-18): Production UI Verification (Browser)

อ้างอิงรายงานใหม่: `/tmp/dnaos-m4/mission8_ui_production_verification.md` (71 URLs จาก README ฉบับล่าสุด, Playwright/Chrome จริง).

สรุป: OPERATIONAL 47, PARTIAL 4, BROKEN 18, REDUNDANT 1, UNVERIFIED 1 (/workspace auth-gated).

- BROKEN 18 รายการ = desktop-* 11 + meta-mcp + /examples + /integrations + /observer + /playground + /quickstart + /api/spec — สอดคล้อง production 404 ที่ mission 7 บันทึกไว้.
- /workspace และ /account, /admin/* ยัง UNVERIFIED (email OTP, ไม่มี scripted login) — brown cards ไม่สามารถตรวจได้โดยไม่ login.
- หน้าที่เปิดได้แต่ไม่มีประโยชน์: /download (ไม่มีไฟล์), /products (SHELL portals), /products/catalog (empty state), /report (internal status).
- ไม่มีการแก้ไข repo/Production/URL/auth/Source Code.

---

## Addendum (2026-12-18): Mission 9 — Capability & UI Alignment

อ้างอิง: `/tmp/dnaos-m4/mission9_capability_ui_alignment.md`.

- 71 URLs จำแนก: ALIGNED 48, UNWIRED/MISSING 17, PARTIAL 3, TEXT-ONLY 1, REDUNDANT 1, UNVERIFIED 1.
- 202 capabilities: 23 มี ui_mode (execute 12, preview 11); 179 backend-only.
- Service Packages A–O ทั้ง 15 มีหน้า UI อ้างอิง; 179 backend-only capabilities เป็นช่องว่าง UI alignment (ไม่ใช่ข้อบกพร่อง).
- ไม่ได้แก้ Production/Source/URL/auth. STOP.

---

## Addendum (2026-12-18): Mission 9 — Final Reconciliation

- แก้ไขรายงาน Mission 9: ไม่ถือว่า capabilities ที่ไม่มี UI Mode เป็นข้อบกพร่อง; ไม่เสนอสร้าง UI ให้ครบทุก capability.
- แยกหน้าจอสำหรับมนุษย์ / ช่องทางสำหรับระบบอื่น (Machine Interface) / เครื่องยนต์ภายใน ออกจากกัน.
- แยก Source Code / Deployed / Tested ด้วยหลักฐาน (9 direct + 3 module-level tests).
- คงสถานะ UNVERIFIED สำหรับรายการที่ยังตรวจสอบไม่ได้.
- ไม่ได้แก้ Production/Source/URL/auth; ไม่ลบหน้าจอหรือความสามารถ. STOP.

---

## Addendum (2026-12-18): Mission 10 — Freeze Baseline & URL Hierarchy

- Baseline ตรึง: capabilities 202, service packages 15, URLs 71, version v0.2.0, date 2026-12-18.
- URL hierarchy จัดตาม README 11 หมวด (main URL ต่อหมวด) + sitemap 14 URLs; ครอบคลุม 71 URLs ครบ.
- แยก human UI / documentation / connector / machine interface / internal engines.
- ไม่เปลี่ยน production routing/auth; ไม่ลบ/ซ่อน/ย้ายหน้าจอโดยไม่อนุมัติ. STOP.
