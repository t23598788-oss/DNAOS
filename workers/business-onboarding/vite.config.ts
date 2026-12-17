{
  "version": 1,
  "policy": "ทุกไฟล์ต้องอยู่ใน registry — ไม่มี Shadow System",
  "modules": {
    "observatory/index.html": {
      "owner": "browser",
      "layer": "browser",
      "purpose": "Standalone HTML page (DNA OS Observatory) — a dark-themed pipeline debugger UI, not part of the Next.js app build.",
      "purpose_th": "หน้า HTML แยกต่างหาก (DNA OS Observatory) — UI สำหรับดีบั๊ก pipeline ธีมมืด ไม่ได้อยู่ใน build ของ Next.js app",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "app/api/command/route.ts": {
      "owner": "api",
      "layer": "api",
      "purpose": "Command API — delegate ไป cognitive pipeline + Supabase state cache",
      "purpose_th": "API สำหรับคำสั่ง — ส่งต่อไปยัง cognitive pipeline และใช้ state cache ของ Supabase",
      "exports": [
        "POST",
        "GET"
      ],
      "status": "active"
    },
    "app/api/chat/route.ts": {
      "owner": "api",
      "layer": "api",
      "purpose": "Chat API — cognitive pipeline endpoint หลัก",
      "purpose_th": "API สำหรับแชท — เป็น Endpoint หลักของ cognitive pipeline",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/chat/confirm/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Rule 72 confirm step for the chat secretary",
      "purpose_th": "จุดยืนยันเอกสารจากแชตเลขา (Rule 72)",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/document/route.ts": {
      "owner": "api",
      "layer": "api",
      "purpose": "Document API — generate เอกสาร HTML จาก DocData",
      "purpose_th": "API เอกสาร — สร้างเอกสารในรูปแบบ HTML จากข้อมูล DocData",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/explain/route.ts": {
      "owner": "api",
      "layer": "api",
      "purpose": "Explain API — V5 Explainable Calculator สำหรับ quote",
      "purpose_th": "API อธิบายผล — ใช้ V5 Explainable Calculator สำหรับใบเสนอราคา",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Root Domain UI Conversion: Server Component gate for \"/\" — calls requireAuthPage(ADMIN_TIER) then renders OperationalWorkspace.tsx. \"/\" is the Owner Control Center now, not a public landing page.",
      "purpose_th": "Root Domain UI Conversion: จุดตรวจสิทธิ์ (Server Component) ของ \"/\" — เรียก requireAuthPage(ADMIN_TIER) แล้ว render OperationalWorkspace.tsx เพราะ \"/\" กลายเป็น Owner Control Center แล้ว ไม่ใช่หน้าเว็บสาธารณะ",
      "exports": [
        "PublicHomePage",
        "metadata",
        "revalidate"
      ],
      "status": "active"
    },
    "app/layout.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Root Layout — ตั้งค่า font, metadata, HTML structure",
      "purpose_th": "โครงสร้างหลักของหน้าเว็บ — ตั้งค่าฟอนต์, metadata, และโครงสร้าง HTML",
      "exports": [
        "RootLayout",
        "metadata"
      ],
      "status": "active"
    },
    "next.config.ts": {
      "owner": "config",
      "layer": "config",
      "purpose": "Next.js configuration — turbopack settings",
      "purpose_th": "ไฟล์ตั้งค่า Next.js — การตั้งค่าสำหรับ Turbopack",
      "exports": [
        "default"
      ],
      "status": "active"
    },
    "scripts/hello.ts": {
      "owner": "system",
      "layer": "scripts",
      "purpose": "HELLO DNA OS — System Introduction Protocol (SDRN-P1). The first command an AI session should run before reading source code; merges existence.json/CURRENT_STATE.json/TASK_QUEUE.json/architecture-book.json/DNA_OS_HEALTH.json/GOVERNANCE_REGISTRY.json/CHANGELOG.json into one report, plus demonstrates the Document Engine's Self Description Interface.",
      "purpose_th": "โปรโตคอลแนะนำตัวระบบ (SDRN-P1) — คำสั่งแรกที่ AI ควรรันก่อนอ่าน source code รวมข้อมูลจาก registry หลักเป็นรายงานเดียว",
      "exports": [
        "get"
      ],
      "status": "active",
      "entry_point": true
    },
    "scripts/sync-owner-requests.ts": {
      "owner": "system",
      "layer": "scripts",
      "purpose": "Runtime Demand Synchronization (DNA-000042). Connects registry/existence.json#owner_requests to registry/TASK_QUEUE.json bidirectionally: creates a task for every open owner_request without one, and closes an owner_request whose linked task reaches a done status. Idempotent, never deletes.",
      "purpose_th": "ซิงค์ Owner Request กับ Task Queue สองทาง — สร้าง Task อัตโนมัติเมื่อมี Owner Request ใหม่ และปิด Owner Request เมื่อ Task ที่เชื่อมโยงเสร็จแล้ว",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "scripts/sync-registry.ts": {
      "owner": "system",
      "layer": "scripts",
      "purpose": "Script sync module-registry.json กับ source code จริง",
      "purpose_th": "Script sync module-registry.json กับ source code จริง",
      "exports": [
        "ModuleEntry",
        "RetiredEntry",
        "bar",
        "foo"
      ],
      "status": "active",
      "entry_point": true,
      "declared_callers": []
    },
    "scripts/build-arch-book.ts": {
      "owner": "system",
      "layer": "scripts",
      "purpose": "Script สร้าง architecture-book.json จาก registry + source",
      "purpose_th": "Script สร้าง architecture-book.json จาก registry + source",
      "exports": [
        "ArchEdge",
        "ArchImportSite",
        "ArchNode",
        "ArchSymbol",
        "ArchitectureBook",
        "ModuleRegistryEntry"
      ],
      "status": "active",
      "entry_point": true,
      "declared_callers": []
    },
    "scripts/build-system-control-graph.ts": {
      "owner": "system",
      "layer": "scripts",
      "purpose": "Generator for the Owner Architecture Control Surface — reads architecture-book.json + command/event/capability/infrastructure/driver/connector registries and cross-references them into registry/system-control-graph.json + system-control-summary.json for /admin/architecture",
      "purpose_th": "สร้าง system-control-graph.json/system-control-summary.json สำหรับหน้า /admin/architecture โดยอ้างอิงข้อมูลจริงจาก registry อื่นเท่านั้น ไม่มี hardcode",
      "exports": [],
      "status": "active",
      "entry_point": true,
      "declared_callers": []
    },
    "scripts/check-system-control-graph.ts": {
      "owner": "system",
      "layer": "scripts",
      "purpose": "CI-suitable wrapper: runs build-system-control-graph.ts then verifies the two output files parse and have the documented shape",
      "purpose_th": "รัน generator แล้วตรวจสอบผลลัพธ์ซ้ำอีกชั้นสำหรับ CI",
      "exports": [],
      "status": "active",
      "entry_point": true,
      "declared_callers": []
    },
    "app/api/admin/architecture/control-graph/route.ts": {
      "owner": "system",
      "layer": "app",
      "purpose": "Owner-only GET endpoint that reads registry/system-control-graph.json fresh off disk, for the Refresh button on /admin/architecture (does not regenerate — regeneration is build-time only)",
      "purpose_th": "endpoint อ่าน system-control-graph.json สดจากดิสก์ สำหรับปุ่ม Refresh ในหน้า /admin/architecture",
      "exports": [
        "GET"
      ],
      "status": "active",
      "entry_point": true,
      "declared_callers": []
    },
    "config/document-service-categories.ts": {
      "owner": "documents",
      "layer": "config",
      "purpose": "ประเภทบริการสำหรับเอกสาร — ห้าม hardcode ในไฟล์อื่น",
      "purpose_th": "ประเภทบริการสำหรับเอกสาร — ห้าม hardcode ในไฟล์อื่น",
      "exports": [
        "DEFAULT_DOCUMENT_SERVICE_CATEGORY",
        "DOCUMENT_SERVICE_CATEGORIES",
        "DocumentServiceCategory",
        "getServiceCategoryMeta"
      ],
      "status": "active",
      "declared_callers": [
        "lib/documents/template.ts"
      ]
    },
    "supabase/functions/line-webhook-v2/helpers.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Helper functions สำหรับ LINE webhook v2",
      "purpose_th": "Helper functions สำหรับ LINE webhook v2",
      "exports": [
        "ConversationState",
        "checkBusinessQualification",
        "executeBusinessValidation",
        "extractEntities",
        "extractStructuredEntitiesWithGemini",
        "getOrInitState",
        "resolveAddressToCoordinates",
        "saveEntitiesToRegistry",
        "updateConversationState"
      ],
      "status": "active",
      "archival_status": "ARCHIVED",
      "archived_knowledge_ref": "registry/existence.json#archived_knowledge.entries[AK-001]"
    },
    "supabase/functions/_shared/gmail-client.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Shared Gmail OAuth (read-only) connector — extracted 2026-08-03 out of bank-email-sync and supabase-billing-sync, which had grown identical copies of the token-fetch/HTML-decode/body-extraction logic (real KM-002 duplication caught while adding a third copy for subscription-email-sync). All 3 real Gmail-reading edge functions now import from here.",
      "purpose_th": "ตัวเชื่อม Gmail OAuth (read-only) ที่ใช้ร่วมกัน — แยกออกมา 2026-08-03 จาก bank-email-sync กับ supabase-billing-sync ที่มีโค้ดดึง token/แปลง HTML/ดึงเนื้อหาอีเมลซ้ำกันเป๊ะ (KM-002 จริง เจอตอนจะสร้างสำเนาที่ 3 ให้ subscription-email-sync) ตอนนี้ทั้ง 3 ฟังก์ชันที่อ่าน Gmail จริง import จากที่นี่ที่เดียว",
      "exports": [
        "GmailConnectorProvenance",
        "extractBodyText",
        "fetchGmailMessage",
        "getGmailAccessToken",
        "getGmailConnectorProvenance",
        "getSubjectHeader",
        "searchGmailMessageIds"
      ],
      "status": "active"
    },
    "supabase/functions/_shared/haversine.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "คำนวณระยะทาง Haversine สำหรับ Supabase functions",
      "purpose_th": "คำนวณระยะทาง Haversine สำหรับ Supabase functions",
      "exports": [
        "haversine"
      ],
      "status": "active"
    },
    "app/api/traces/route.ts": {
      "owner": "system",
      "layer": "api",
      "purpose": "API Traces — expose runtime trace store",
      "purpose_th": "API Traces — expose runtime trace store",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/self-description/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Self-description API route — serves the system's real self-description (module/selfDescriptionFactory data) for external introspection.",
      "purpose_th": "เส้นทาง API บอกคำอธิบายตนเอง — เสิร์ฟ self-description จริงของระบบ (ข้อมูลจาก module/selfDescriptionFactory) สำหรับการสำรวจจากภายนอก",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/reader/route.ts": {
      "owner": "system",
      "layer": "api",
      "purpose": "API อ่านไฟล์ source code — เปิด reader panel",
      "purpose_th": "API อ่านไฟล์ source code — เปิด reader panel",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/governance/route.ts": {
      "owner": "system",
      "layer": "api",
      "purpose": "API Governance — อ่าน architecture-book.json",
      "purpose_th": "API Governance — อ่าน architecture-book.json",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/routes/route.ts": {
      "owner": "system",
      "layer": "api",
      "purpose": "API สแกน route.ts ทั้งหมดในโปรเจกต์",
      "purpose_th": "API สแกน route.ts ทั้งหมดในโปรเจกต์",
      "exports": [
        "GET",
        "METHOD"
      ],
      "status": "active"
    },
    "app/api/manual-doc/route.ts": {
      "owner": "admin",
      "layer": "api",
      "purpose": "API สร้างเอกสารด้วยมือ",
      "purpose_th": "API สร้างเอกสารด้วยมือ",
      "exports": [
        "GET",
        "dynamic"
      ],
      "status": "active"
    },
    "app/api/deploy/route.ts": {
      "owner": "system",
      "layer": "api",
      "purpose": "API Deploy status — ตรวจสอบสถานะ deployment",
      "purpose_th": "API Deploy status — ตรวจสอบสถานะ deployment",
      "exports": [
        "GET",
        "POST"
      ],
      "status": "active"
    },
    "app/api/dbd/route.ts": {
      "owner": "system",
      "layer": "api",
      "purpose": "API DBD Center — รวมข้อมูล registry + runtime + governance",
      "purpose_th": "API DBD Center — รวมข้อมูล registry + runtime + governance",
      "exports": [
        "GET",
        "dynamic"
      ],
      "status": "active"
    },
    "app/api/build/route.ts": {
      "owner": "system",
      "layer": "api",
      "purpose": "API ตรวจสอบ Build status และ Architecture book",
      "purpose_th": "API ตรวจสอบ Build status และ Architecture book",
      "exports": [
        "GET",
        "POST"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/engines/response.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "สร้าง response สำหรับ LINE webhook v2",
      "purpose_th": "สร้าง response สำหรับ LINE webhook v2",
      "exports": [
        "ResponseGateway"
      ],
      "status": "active"
    },
    "app/api/admin/settings/route.ts": {
      "owner": "admin",
      "layer": "api",
      "purpose": "API ตั้งค่าระบบ",
      "purpose_th": "API ตั้งค่าระบบ",
      "exports": [
        "GET",
        "PUT"
      ],
      "status": "active"
    },
    "app/api/admin/partners/route.ts": {
      "owner": "admin",
      "layer": "api",
      "purpose": "API รายชื่อ partners ทั้งหมด",
      "purpose_th": "API รายชื่อ partners ทั้งหมด",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/admin/debt-trackings/route.ts": {
      "owner": "admin",
      "layer": "api",
      "purpose": "API รายการ debt tracking ทั้งหมด",
      "purpose_th": "API รายการ debt tracking ทั้งหมด",
      "exports": [
        "GET",
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/documents/route.ts": {
      "owner": "admin",
      "layer": "api",
      "purpose": "API รายการเอกสารทั้งหมด",
      "purpose_th": "API รายการเอกสารทั้งหมด",
      "exports": [
        "GET",
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/debt-trackings/[id]/route.ts": {
      "owner": "admin",
      "layer": "api",
      "purpose": "API อ่าน/อัปเดต debt tracking รายการ",
      "purpose_th": "API อ่าน/อัปเดต debt tracking รายการ",
      "exports": [
        "DELETE",
        "GET",
        "PATCH"
      ],
      "status": "active"
    },
    "app/api/admin/documents/[id]/route.ts": {
      "owner": "admin",
      "layer": "api",
      "purpose": "API อ่าน/แก้ไข/ลบเอกสารรายการ",
      "purpose_th": "API อ่าน/แก้ไข/ลบเอกสารรายการ",
      "exports": [
        "DELETE",
        "GET",
        "PATCH"
      ],
      "status": "active"
    },
    "app/api/admin/debt-trackings/[id]/draft/route.ts": {
      "owner": "admin",
      "layer": "api",
      "purpose": "API สร้าง draft สำหรับ debt tracking รายการ",
      "purpose_th": "API สร้าง draft สำหรับ debt tracking รายการ",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/admin/documents/[id]/confirm/route.ts": {
      "owner": "admin",
      "layer": "api",
      "purpose": "API ยืนยันเอกสาร",
      "purpose_th": "API ยืนยันเอกสาร",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/partners/[id]/timeline/route.ts": {
      "owner": "admin",
      "layer": "api",
      "purpose": "API ดึง Business Timeline ของคู่ค้า",
      "purpose_th": "ดึง summary + timeline entries ของ partner คนนั้นทั้งหมด",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/admin/partners/page.tsx": {
      "owner": "admin",
      "layer": "ui",
      "purpose": "หน้ารายชื่อคู่ค้าพร้อมสรุปยอดและกิจกรรมล่าสุด",
      "purpose_th": "หน้ารายชื่อคู่ค้า (ทดแทนมุมมองเอกสารเป็นศูนย์กลาง)",
      "exports": [
        "PartnersPage",
        "dynamic"
      ],
      "status": "active"
    },
    "app/admin/partners/[id]/page.tsx": {
      "owner": "admin",
      "layer": "ui",
      "purpose": "หน้า Business Timeline ของคู่ค้าคนนั้น เรียงเหตุการณ์ตามวันที่",
      "purpose_th": "แสดงประวัติเหตุการณ์และเอกสารทั้งหมดของคู่ค้า จากปัจจุบันย้อนหลังไปถึงเหตุการณ์แรก",
      "exports": [
        "PartnerTimelinePage"
      ],
      "status": "active"
    },
    "app/api/v1/spec/route.ts": {
      "owner": "system",
      "layer": "api",
      "purpose": "GET /api/v1/spec — Public tool spec (OpenAI function-calling format) สำหรับ AI ภายนอกดึง command list",
      "purpose_th": "API สาธารณะ: คืน tool spec ในรูปแบบ OpenAI function-calling ให้ AI ภายนอกรู้จัก DNA OS commands",
      "exports": [
        "GET"
      ],
      "access": "public",
      "status": "active"
    },
    "app/api/v1/query/route.ts": {
      "owner": "system",
      "layer": "api",
      "purpose": "POST /api/v1/query — Token-authenticated command executor, core of External AI Pipe",
      "purpose_th": "ท่อหลัก: รับ command + X-DNA-Token → ผ่าน Dispatcher → คืนผล; บล็อก write commands (Rule 72)",
      "exports": [
        "POST",
        "OPTIONS"
      ],
      "access": "token_auth",
      "status": "active"
    },
    "app/admin/api-tokens/page.tsx": {
      "owner": "admin",
      "layer": "ui",
      "purpose": "Token management UI — สร้าง/ดู/revoke API tokens สำหรับ External AI Pipe",
      "purpose_th": "หน้าจัดการ token สำหรับ AI ภายนอก: สร้าง token ใหม่ผูกกับอีเมล, ดูวันที่ใช้ล่าสุด, revoke",
      "exports": [
        "ApiTokensPage"
      ],
      "status": "active"
    },
    "app/api/admin/api-tokens/route.ts": {
      "owner": "admin",
      "layer": "api",
      "purpose": "GET/POST /api/admin/api-tokens — list + create tokens (owner-scoped by session email)",
      "purpose_th": "API สำหรับ token management UI: list tokens ของ user ปัจจุบัน + สร้าง token ใหม่",
      "exports": [
        "GET",
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/api-tokens/[id]/route.ts": {
      "owner": "admin",
      "layer": "api",
      "purpose": "DELETE /api/admin/api-tokens/[id] — revoke a token (owner-only guard)",
      "purpose_th": "Revoke token โดย id — guard: เจ้าของเท่านั้น (email ต้องตรงกัน)",
      "exports": [
        "DELETE"
      ],
      "status": "active"
    },
    "app/api/v1/modules/route.ts": {
      "owner": "system",
      "layer": "api",
      "purpose": "GET /api/v1/modules — returns module-registry.json",
      "purpose_th": "ส่ง module-registry.json ให้ AI ภายนอกรู้โครงสร้าง module ทั้งหมด",
      "exports": [
        "GET"
      ],
      "access": "public",
      "status": "active"
    },
    "app/api/v1/workflows/route.ts": {
      "owner": "system",
      "layer": "api",
      "purpose": "GET /api/v1/workflows — returns workflow-registry.json",
      "purpose_th": "ส่ง workflow-registry.json ให้ AI ภายนอกรู้ workflow ทั้งหมด",
      "exports": [
        "GET"
      ],
      "access": "public",
      "status": "active"
    },
    "app/api/v1/constitution/route.ts": {
      "owner": "system",
      "layer": "api",
      "purpose": "GET /api/v1/constitution — Iron Rules + design principles of DNA OS",
      "purpose_th": "ส่ง Constitution ให้ AI รู้กฎเหล็กทั้งหมดก่อนใช้งานระบบ",
      "exports": [
        "GET"
      ],
      "access": "public",
      "status": "active"
    },
    "app/api/v1/capabilities/route.ts": {
      "owner": "system",
      "layer": "api",
      "purpose": "GET /api/v1/capabilities — existence.json (what DNA OS can/cannot do)",
      "purpose_th": "ส่ง existence registry ให้รู้ว่า DNA OS ทำอะไรได้/ไม่ได้",
      "exports": [
        "GET"
      ],
      "access": "public",
      "status": "active"
    },
    "app/start/page.tsx": {
      "owner": "system",
      "layer": "ui",
      "purpose": "GET /start — Developer Portal: entry point for UI designers, developers, and external AI",
      "purpose_th": "หน้า Portal หลักสำหรับทุกคนที่ต้องการสร้างสิ่งใหม่บน DNA OS",
      "exports": [
        "StartPage",
        "metadata"
      ],
      "access": "public",
      "status": "active"
    },
    "middleware.ts": {
      "owner": "middleware.ts",
      "layer": "middleware.ts",
      "purpose": "TASK-001 SSO: refreshes the shared Supabase Auth session and gates /admin, /business, /user, /partner pages + /api/admin, /api/document, /api/action, /api/explain — redirects/401s to /login when unauthenticated. Role-level checks happen in core/auth, not here.",
      "purpose_th": "TASK-001 SSO: refresh session ของ Supabase Auth ที่ใช้ร่วมกันทุก Portal + ป้องกันหน้า/route ที่ต้อง login — ตรวจ role จริงทำที่ core/auth ไม่ใช่ที่นี่",
      "exports": [
        "config",
        "middleware"
      ],
      "status": "active"
    },
    "app/api/admin/transactions/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Lists transactions, optionally filtered by pending/partner/tx_type.",
      "purpose_th": "แสดงรายการ transaction ทั้งหมด กรองตามค้าง/partner/ประเภทงานได้",
      "exports": [
        "GET",
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/transactions/[id]/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Fetches one transaction with its business_events and linked documents.",
      "purpose_th": "ดึงข้อมูล transaction เดี่ยว พร้อม business_events และเอกสารที่ผูกอยู่",
      "exports": [
        "DELETE",
        "GET",
        "PATCH"
      ],
      "status": "active"
    },
    "app/api/admin/transactions/[id]/advance/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Advances a transaction to its next state via the transaction state machine.",
      "purpose_th": "สั่งให้ transaction เดินหน้าไป state ถัดไป ผ่าน transaction state machine",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/partners/[id]/chain/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Fetches a partner plus their full transaction/document/event chain for the partner detail page.",
      "purpose_th": "ดึงข้อมูล partner พร้อมสาย transaction/เอกสาร/event ทั้งหมด ใช้ในหน้ารายละเอียด partner",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "cognitive/board/index.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "Board Composer — รวมผลลัพธ์ทุกส่วนเป็น BoardResponse",
      "purpose_th": "ตัวประกอบบอร์ด — รวบรวมผลลัพธ์จากทุกส่วนเพื่อแสดงบนบอร์ด",
      "exports": [
        "BoardResponse",
        "composeBoard"
      ],
      "status": "active"
    },
    "cognitive/evaluation/engine.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "Evaluation Engine — success criteria matching",
      "purpose_th": "เครื่องมือวัดผล — ตรวจสอบว่าผลลัพธ์ตรงตามเกณฑ์ความสำเร็จหรือไม่",
      "exports": [
        "EvaluationGap",
        "EvaluationResult",
        "ExecutionOutput",
        "evaluate"
      ],
      "status": "active"
    },
    "cognitive/evaluation/index.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "Evaluation — วัดผลสำเร็จของ plan execution",
      "purpose_th": "ส่วนวัดผล — วัดความสำเร็จของการทำงานตามแผน",
      "exports": [
        "evaluate"
      ],
      "status": "active"
    },
    "cognitive/executor/index.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "Cognitive Executor — รัน plan steps ผ่าน V2/V3/V5/V6 modules",
      "purpose_th": "ส่วนปฏิบัติการ — ทำงานตามแผนที่วางไว้โดยเรียกใช้โมดูลต่างๆ",
      "exports": [
        "executePlan"
      ],
      "status": "active"
    },
    "cognitive/hypothesis/engine.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "Hypothesis Engine — generate hypotheses",
      "purpose_th": "เครื่องมือตั้งสมมติฐาน — สร้างสมมติฐานที่เป็นไปได้",
      "exports": [
        "Hypothesis",
        "generateHypotheses"
      ],
      "status": "active"
    },
    "cognitive/hypothesis/index.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "Hypothesis — สร้างสมมติฐานจาก world state",
      "purpose_th": "ส่วนตั้งสมมติฐาน — สร้างสมมติฐานจากสถานะของโลกรอบตัว",
      "exports": [
        "generateHypotheses"
      ],
      "status": "active"
    },
    "cognitive/integration.test.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "Cognitive Pipeline integration tests",
      "purpose_th": "ชุดทดสอบ Integration สำหรับกระบวนการคิดทั้งหมด",
      "exports": [],
      "status": "active"
    },
    "cognitive/intent/index.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "Intent — intent classification",
      "purpose_th": "ส่วนเจตนา — จำแนกประเภทของเจตนาผู้ใช้",
      "exports": [
        "/* Operating Intent + Intent Catalog จะอยู่ที่นี่ */"
      ],
      "status": "active",
      "declared_callers": [],
      "stub": true,
      "entry_point": true
    },
    "cognitive/knowledge/index.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "Knowledge — knowledge base interface",
      "purpose_th": "ส่วนความรู้ — ส่วนเชื่อมต่อกับฐานความรู้ของระบบ",
      "exports": [
        "/* Domain Knowledge จะอยู่ที่นี่ */"
      ],
      "status": "active",
      "declared_callers": [],
      "stub": true,
      "entry_point": true
    },
    "cognitive/learning/index.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "Learning — learn from reflection + evaluation",
      "purpose_th": "ส่วนการเรียนรู้ — เรียนรู้จากผลการประเมินและวัดผล",
      "exports": [
        "LearningOutput",
        "learn"
      ],
      "status": "active"
    },
    "cognitive/memory/context.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "Memory Context — context enrichment",
      "purpose_th": "บริบทความจำ — เพิ่มข้อมูลแวดล้อมเพื่อให้เข้าใจสถานการณ์ดีขึ้น",
      "exports": [
        "Context",
        "ExecutorResult",
        "GoalOutput",
        "clear",
        "get",
        "hasWho",
        "hasWhoId",
        "isSameSubject",
        "isStale",
        "updateFromExecutor",
        "updateFromGoal"
      ],
      "status": "active",
      "declared_callers": [
        "lib/cognitive/memory/index.ts"
      ]
    },
    "cognitive/memory/index.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "Memory — session memory management",
      "purpose_th": "ส่วนความจำ — จัดการหน่วยความจำสำหรับแต่ละ session",
      "exports": [
        "applyReflection",
        "cancelPending",
        "enrichWithMemory",
        "executePending",
        "getMemory",
        "getShownRefs",
        "newSession",
        "rememberShownRefs",
        "resetMemory",
        "whatChanged",
        "whatIsCurrentGoal",
        "whatIsPending",
        "whatWasCancelled"
      ],
      "status": "active"
    },
    "cognitive/memory/session.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "Session Memory — per-session state tracking",
      "purpose_th": "หน่วยความจำเซสชัน — ติดตามสถานะของแต่ละเซสชันการทำงาน",
      "exports": [
        "SessionMemory",
        "applyReflection",
        "cancelPending",
        "enrichWithMemory",
        "executePending",
        "getMemory",
        "getShownRefs",
        "isStale",
        "newSession",
        "rememberShownRefs",
        "resetMemory",
        "whatChanged",
        "whatIsCurrentGoal",
        "whatIsPending",
        "whatWasCancelled"
      ],
      "status": "active"
    },
    "cognitive/objective/contract.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "Objective Contract — type definitions",
      "purpose_th": "ชนิดข้อมูลเป้าหมาย — นิยามชนิดข้อมูลที่เกี่ยวกับเป้าหมาย",
      "exports": [
        "Objective",
        "SessionSnapshot",
        "createObjective"
      ],
      "status": "active"
    },
    "cognitive/objective/index.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "Objective — resolve objective จาก enriched input",
      "purpose_th": "ส่วนเป้าหมาย — กำหนดเป้าหมายจากข้อมูลอินพุตที่ผ่านการเสริม",
      "exports": [
        "createObjective",
        "resolveObjective"
      ],
      "status": "active"
    },
    "cognitive/objective/manager.test.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "Objective Manager unit tests",
      "purpose_th": "ชุดทดสอบสำหรับผู้จัดการเป้าหมาย",
      "exports": [],
      "status": "active"
    },
    "cognitive/objective/manager.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "Objective Manager — objective lifecycle management",
      "purpose_th": "ผู้จัดการเป้าหมาย — จัดการวงจรชีวิตของเป้าหมาย",
      "exports": [
        "EnrichedInput",
        "Session",
        "resolveObjective"
      ],
      "status": "active"
    },
    "cognitive/pipeline.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "Cognitive Pipeline กลาง — Intent → Plan → Execute → Reflect → Board",
      "purpose_th": "กระบวนการคิดหลักของระบบ — เจตนา → วางแผน → ปฏิบัติ → ประเมินผล → แสดงผล",
      "exports": [
        "ClientDirective",
        "answerAccountConnectionsQuestion",
        "answerAccountQuestion",
        "answerCapabilityQuestion",
        "answerCompanyInfoQuestion",
        "runCognitivePipeline"
      ],
      "status": "active"
    },
    "cognitive/planner/engine.test.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "Tests for the cognitive planner engine — verifies real planning behavior of the intent/plan pipeline.",
      "purpose_th": "ชุดทดสอบของ engine วางแผน (planner) ใน cognitive — ตรวจพฤติกรรมการวางแผนจริงของ pipeline intent/plan",
      "exports": [],
      "status": "active"
    },
    "cognitive/planner/engine.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "Planner Engine — workflow resolution logic",
      "purpose_th": "เครื่องมือวางแผน — ตรรกะหลักในการค้นหาและสร้างขั้นตอนการทำงาน",
      "exports": [
        "Decision",
        "ExecutionPlan",
        "RequiredInput",
        "RollbackStep",
        "ToolStepPlan",
        "WorkflowDefinition",
        "WorkflowStep",
        "plan"
      ],
      "status": "active"
    },
    "cognitive/planner/index.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "Planner — แปลง Decision → ExecutionPlan พร้อม workflow steps",
      "purpose_th": "ส่วนวางแผน — แปลงการตัดสินใจให้เป็นแผนการปฏิบัติงานพร้อมขั้นตอน",
      "exports": [
        "plan"
      ],
      "status": "active"
    },
    "cognitive/priority/index.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "Priority — prioritize actions and goals",
      "purpose_th": "ส่วนจัดลำดับความสำคัญ — จัดลำดับการกระทำและเป้าหมาย",
      "exports": [
        "/* Priority Engine จะอยู่ที่นี่ */"
      ],
      "status": "active",
      "declared_callers": [],
      "stub": true,
      "entry_point": true
    },
    "cognitive/reasoning/engine.test.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "Reasoning unit tests",
      "purpose_th": "ชุดทดสอบสำหรับส่วนหาเหตุผล",
      "exports": [],
      "status": "active"
    },
    "cognitive/reasoning/engine.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "Reasoning Engine — goal → decision + plan",
      "purpose_th": "เครื่องมือหาเหตุผล — แปลงเป้าหมายเป็นการตัดสินใจและแผนงาน",
      "exports": [
        "DomainKnowledge",
        "DomainObject",
        "Goal",
        "PlanStep",
        "ReasoningOutput",
        "Session",
        "reason"
      ],
      "status": "active"
    },
    "cognitive/reasoning/index.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "Reasoning — ตัดสินใจว่าต้องใช้ tool อะไรบ้าง",
      "purpose_th": "ส่วนหาเหตุผล — ตัดสินใจว่าจะต้องใช้เครื่องมืออะไรบ้างเพื่อบรรลุเป้าหมาย",
      "exports": [
        "reason"
      ],
      "status": "active"
    },
    "cognitive/reflection/engine.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "Reflection Engine — สร้าง insight จาก execution results",
      "purpose_th": "เครื่องมือประเมินผล — สร้างข้อมูลเชิงลึกจากผลลัพธ์การทำงาน",
      "exports": [
        "ExecutionResult",
        "MemoryUpdate",
        "ReflectionOutput",
        "StateTransition",
        "reflect"
      ],
      "status": "active"
    },
    "cognitive/reflection/index.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "Reflection — ประเมินผลลัพธ์ execution",
      "purpose_th": "ส่วนประเมินผล — ตรวจสอบและประเมินผลลัพธ์จากการปฏิบัติงาน",
      "exports": [
        "reflect"
      ],
      "status": "active"
    },
    "cognitive/situation/builder.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "Situation Builder — สร้าง WorldState จาก SituationInput",
      "purpose_th": "ตัวสร้างสถานการณ์ — สร้าง WorldState จากข้อมูลอินพุต",
      "exports": [
        "buildSituation"
      ],
      "status": "active"
    },
    "cognitive/situation/entity-extractor.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "Entity Extractor — ดึง entity จาก input",
      "purpose_th": "ตัวสกัดข้อมูล — ดึงข้อมูลสำคัญ (entity) จากอินพุต",
      "exports": [
        "extractEntities"
      ],
      "status": "active"
    },
    "cognitive/situation/event-extractor.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "Event Extractor — ดึง event จาก input",
      "purpose_th": "ตัวสกัดเหตุการณ์ — ดึงเหตุการณ์ (event) จากอินพุต",
      "exports": [
        "extractEvents"
      ],
      "status": "active"
    },
    "cognitive/situation/index.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "Situation — re-export situation modules",
      "purpose_th": "ส่วนสถานการณ์ — ส่งออกโมดูลที่เกี่ยวกับสถานการณ์",
      "exports": [
        "buildSituation",
        "extractEntities",
        "extractEvents"
      ],
      "status": "active"
    },
    "cognitive/state/constraint-engine.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "Constraint Engine — ตรวจ constraints ของ world state",
      "purpose_th": "เครื่องมือตรวจสอบข้อจำกัด — ตรวจสอบว่าสถานะปัจจุบันเป็นไปตามข้อจำกัดหรือไม่",
      "exports": [
        "checkConstraints"
      ],
      "status": "active"
    },
    "cognitive/state/index.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "State — re-export state modules",
      "purpose_th": "ส่วนสถานะ — ส่งออกโมดูลที่เกี่ยวกับสถานะทั้งหมด",
      "exports": [
        "buildResourceGraph",
        "buildTimeline",
        "buildWorldState",
        "checkConstraints"
      ],
      "status": "active"
    },
    "cognitive/state/resource-graph.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "Resource Graph — ความสัมพันธ์ระหว่าง resources",
      "purpose_th": "กราฟทรัพยากร — แสดงความสัมพันธ์ระหว่างทรัพยากรต่างๆ",
      "exports": [
        "buildResourceGraph"
      ],
      "status": "active"
    },
    "cognitive/state/timeline.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "Timeline — ลำดับเวลาของ events",
      "purpose_th": "เส้นเวลา — แสดงลำดับเวลาของเหตุการณ์ที่เกิดขึ้น",
      "exports": [
        "buildTimeline"
      ],
      "status": "active"
    },
    "cognitive/state/types.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "State Types — WorldState, SituationInput definitions",
      "purpose_th": "ชนิดข้อมูลสถานะ — นิยาม WorldState และ SituationInput",
      "exports": [
        "Constraint",
        "ConstraintType",
        "Entity",
        "EntityType",
        "EventType",
        "RelationType",
        "ResourceEdge",
        "ResourceGraph",
        "SituationEvent",
        "SituationInput",
        "Timeline",
        "WorldState"
      ],
      "status": "active"
    },
    "cognitive/state/world-state.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "World State — snapshot ของสถานะโลก ณ เวลานั้น",
      "purpose_th": "สถานะโลก — ภาพรวมของสถานะทั้งหมด ณ เวลานั้นๆ",
      "exports": [
        "buildWorldState"
      ],
      "status": "active"
    },
    "core/config/company-settings.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "ตั้งค่าบริษัท — ชื่อ, ที่อยู่, เลขภาษี โหลดจาก Supabase",
      "purpose_th": "ตั้งค่าบริษัท — ชื่อ, ที่อยู่, เลขภาษี โหลดจาก Supabase",
      "exports": [
        "CompanySettings",
        "loadCompanySettings",
        "saveCompanySettings"
      ],
      "status": "active"
    },
    "core/executor/audit.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Executor audit module — records real audit entries for command execution in the core executor.",
      "purpose_th": "โมดูล audit ของ executor — บันทึกรายการ audit จริงสำหรับการรันคำสั่งใน core executor",
      "exports": [
        "clear",
        "recent",
        "record"
      ],
      "status": "active"
    },
    "core/executor/engine.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Workflow Engine — โหลด JSON Registry แตก Steps ส่ง Driver",
      "purpose_th": "เครื่องมือ Workflow — โหลดทะเบียน JSON, แบ่งเป็นขั้นตอน, และส่งให้ Driver ทำงาน",
      "exports": [
        "execute",
        "getWorkflow",
        "listMacWindows",
        "listWorkflows"
      ],
      "declared_callers": [
        "lib/v6-executor/core/init.ts"
      ],
      "status": "active"
    },
    "core/executor/init.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Auto-register ทุก Driver เข้า Registry",
      "purpose_th": "ลงทะเบียนไดรเวอร์ทั้งหมดเข้าสู่ระบบโดยอัตโนมัติ",
      "exports": [],
      "status": "active"
    },
    "core/executor/registry.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Driver Registry — register/get/list/has driver สำหรับแอป macOS",
      "purpose_th": "ทะเบียนไดรเวอร์ — ลงทะเบียน, ค้นหา, และแสดงรายการไดรเวอร์สำหรับโปรแกรมบน macOS",
      "exports": [
        "register",
        "get",
        "list",
        "has"
      ],
      "status": "active"
    },
    "core/runtime/dbd.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "DBD AI Operator — answers free-text questions from real registry/infrastructure data only, never guesses.",
      "purpose_th": "ผู้ช่วย DBD — ตอบคำถามอิสระจากข้อมูลจริงใน registry/infrastructure เท่านั้น ห้ามเดา ใช้ทั้งจาก CLI (npm run dbd) และ API",
      "exports": [
        "answerQuestion"
      ],
      "status": "active",
      "entry_point": true
    },
    "core/runtime/engine.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Runtime Engine — โหลด Registry, resolve module, execute command, dispatch event",
      "purpose_th": "เครื่องยนต์ Runtime — โหลดทะเบียน, ค้นหาโมดูล, รันคำสั่ง, และกระจายเหตุการณ์",
      "exports": [
        "createResult",
        "dispatchEvent",
        "executeCommand",
        "getEventsByTrace",
        "getRecentEvents",
        "loadRegistry",
        "registerCommand",
        "resolveModule"
      ],
      "status": "active"
    },
    "core/runtime/existence-intelligence.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "วิเคราะห์ Existence Intelligence 16 ชั้น จาก existence.json",
      "purpose_th": "วิเคราะห์ Existence Intelligence 16 ชั้น จาก existence.json",
      "exports": [
        "runExistenceIntelligence"
      ],
      "status": "active",
      "declared_callers": [
        "lib/runtime/self-awareness.ts"
      ]
    },
    "core/runtime/self-awareness.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Self-Awareness — ระบบรู้จักตัวเอง อธิบาย DNA ของตัวเอง",
      "purpose_th": "Self-Awareness — ระบบรู้จักตัวเอง อธิบาย DNA ของตัวเอง",
      "exports": [
        "getDiagnosisJSON",
        "runDiagnosis",
        "runExistenceIntelligence"
      ],
      "status": "active"
    },
    "core/runtime/trace.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Request Trace — บันทึกทุกขั้นตอนของ request ที่ replay ได้",
      "purpose_th": "การติดตามคำขอ — บันทึกทุกขั้นตอนของคำขอเพื่อให้สามารถเล่นซ้ำได้",
      "exports": [
        "DataSource",
        "ExecutionEvent",
        "ExecutionEventInput",
        "ExecutionEventName",
        "ExecutionEventStatus",
        "RequestTrace",
        "TraceStep",
        "addStep",
        "completeTrace",
        "emitExecutionEvent",
        "getRecentTraces",
        "getTrace",
        "replayTrace",
        "setIntent",
        "startTrace",
        "traceLineage",
        "withExecutionContext"
      ],
      "status": "active"
    },
    "core/shared/types.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Single source of truth for all types in the system.",
      "purpose_th": "ศูนย์กลางชนิดข้อมูล (Types) สำหรับทั้งระบบ",
      "exports": [
        "AppDriver",
        "AppStatus",
        "AuditEntry",
        "AuditTrail",
        "BusinessEvent",
        "BusinessEventType",
        "Command",
        "CommandEntry",
        "CommandMatch",
        "CommandResult",
        "ConfidenceLevel",
        "ContextBudget",
        "DebtStatus",
        "DeltaContext",
        "DependencyDiscoveryReport",
        "DependencyEdge",
        "DependencyEvidenceItem",
        "DependencyGraphDiff",
        "DependencyImpact",
        "DependencyKind",
        "DependencyScannerName",
        "DestructiveAction",
        "DestructiveActionPreview",
        "DestructiveActionResult",
        "ExecutionPlan",
        "ExecutionReadiness",
        "FileDuplicateClass",
        "FileExistenceRecord",
        "FileGitState",
        "FileRecoverability",
        "FileRegistrationState",
        "FileSnapshotRecord",
        "LockAcquireResult",
        "MeasurementReport",
        "MigrationPlanStatus",
        "NegotiationFlowState",
        "NegotiationStage",
        "PartnerSummary",
        "PartnerTimelineEntry",
        "ResourceMigrationPlan",
        "RuntimeCommand",
        "RuntimeCompatibility",
        "RuntimeConnectionState",
        "RuntimeContract",
        "RuntimeEvent",
        "RuntimeInterface",
        "RuntimeRejection",
        "RuntimeResult",
        "RuntimeVersion",
        "SelfDescription",
        "SelfDescriptionStatus",
        "StepResult",
        "StorageClassificationResult",
        "StorageEventEnvelope",
        "StorageEvidenceItem",
        "StorageOperationError",
        "StorageReclaimPlan",
        "StorageResource",
        "StorageResourceClassification",
        "StorageResourceState",
        "TRASH_ELIGIBLE_CLASSIFICATIONS",
        "TimelineEntryKind",
        "Transaction",
        "TxState",
        "TxType",
        "UnknownDependency",
        "VerificationContract",
        "ViewMode",
        "WorkOrder",
        "WorkflowDef",
        "WorkflowResult",
        "WorkspaceLock",
        "WorkspaceResourceType",
        "buildMeasurementReport",
        "computeBriefing",
        "computeContextBudget",
        "computeDeltaContext",
        "computeExecutionReadiness",
        "computeNegotiationStage",
        "deriveExecutionPlan",
        "deriveVerificationContract",
        "deriveWorkOrder",
        "round"
      ],
      "status": "active"
    },
    "engines/business.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Business Engine — คำนวณราคา/หนี้/ภาษี + register เข้า Runtime",
      "purpose_th": "เครื่องยนต์ธุรกิจ — คำนวณราคา, หนี้, ภาษี และลงทะเบียนคำสั่งเข้าสู่ Runtime",
      "exports": [
        "loadBusinessRules",
        "calculatePrice",
        "calculateDebt",
        "calculateTax",
        "registerBusinessCommands"
      ],
      "declared_callers": [
        "lib/v3-engines/index.ts"
      ],
      "status": "active"
    },
    "engines/capacity.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "คำนวณจำนวนเที่ยวจากปริมาณและความจุรถ",
      "purpose_th": "คำนวณจำนวนเที่ยวที่ต้องวิ่งจากปริมาณสินค้าและความจุของรถ",
      "exports": [
        "CapacityInput",
        "CapacityResult",
        "calcCapacity"
      ],
      "status": "active"
    },
    "engines/cost.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "คำนวณต้นทุนรวม (วัสดุ + น้ำมัน + ค่าแรง)",
      "purpose_th": "คำนวณต้นทุนรวมทั้งหมด (ค่าวัสดุ, ค่าน้ำมัน, และค่าแรง)",
      "exports": [
        "CostInput",
        "CostResult",
        "calcCost"
      ],
      "status": "active"
    },
    "engines/debt/calculator.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "รวมยอดหนี้ทั้งหมด ณ วันที่กำหนด (เงินต้น+ค่าธรรมเนียม+ดอกเบี้ย+ค่าทวงถาม-ชำระแล้ว)",
      "purpose_th": "คำนวณยอดหนี้รวม ณ วันที่กำหนด (เงินต้น, ค่าธรรมเนียม, ดอกเบี้ย, ค่าทวงถาม, หักยอดชำระแล้ว)",
      "exports": [
        "DebtSummaryInput",
        "DebtSummary",
        "calcDebtSummary"
      ],
      "status": "active"
    },
    "engines/debt/collection.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "คำนวณค่าทวงถาม — capped ตามเพดานกฎหมาย",
      "purpose_th": "คำนวณค่าทวงถาม โดยมีเพดานสูงสุดตามที่กฎหมายกำหนด",
      "exports": [
        "CollectionFeeInput",
        "CollectionFeeResult",
        "calcCollectionFee"
      ],
      "status": "active"
    },
    "engines/debt/engine.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Debt Engine หลัก — รวมคำนวณ สถานะ+ดอกเบี้ย+ค่าทวงถาม+ยอดรวม",
      "purpose_th": "เครื่องยนต์จัดการหนี้หลัก — รวมการคำนวณสถานะ, ดอกเบี้ย, ค่าทวงถาม, และยอดรวม",
      "exports": [
        "DebtCalcInput",
        "DebtCalcResult",
        "applyTransition",
        "buildTransitionChain",
        "calcCollectionFee",
        "calcCompoundInterest",
        "calcDaysOverdue",
        "calcDebtFull",
        "calcDebtSummary",
        "canAccrueInterest",
        "canChargeCollectionFee",
        "checkBatch",
        "checkDebtSchedule",
        "checkOverdue",
        "isTerminal",
        "nextStatus"
      ],
      "status": "active"
    },
    "engines/debt/interest.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "คำนวณดอกเบี้ยทบต้น + จำนวนวันค้าง",
      "purpose_th": "คำนวณดอกเบี้ยแบบทบต้น และจำนวนวันที่ค้างชำระ",
      "exports": [
        "InterestInput",
        "InterestResult",
        "calcCompoundInterest",
        "calcDaysOverdue"
      ],
      "status": "active"
    },
    "engines/debt/overdue.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "ตรวจสอบครบกำหนด + เลย grace period",
      "purpose_th": "ตรวจสอบว่าหนี้ถึงกำหนดชำระแล้วหรือยัง และเลยช่วงผ่อนผันไปแล้วหรือไม่",
      "exports": [
        "OverdueCheck",
        "checkOverdue"
      ],
      "status": "active"
    },
    "engines/debt/scheduler.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "ตรวจครบกำหนดหนี้ + สร้าง TransitionEvent อัตโนมัติ (cron/realtime)",
      "purpose_th": "ระบบตั้งเวลาตรวจหนี้ — ตรวจสอบหนี้ที่ครบกำหนดและสร้าง Event เปลี่ยนสถานะอัตโนมัติ",
      "exports": [
        "DebtRecord",
        "SchedulerResult",
        "checkDebtSchedule",
        "checkBatch"
      ],
      "status": "active"
    },
    "engines/debt/status.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Debt State Machine — 7 สถานะ, event-driven transition",
      "purpose_th": "ระบบสถานะหนี้ — จัดการ 7 สถานะของหนี้และการเปลี่ยนสถานะตามเหตุการณ์",
      "exports": [
        "DebtStatus",
        "StatusTransition",
        "nextStatus",
        "isTerminal",
        "canAccrueInterest",
        "canChargeCollectionFee"
      ],
      "status": "active"
    },
    "engines/debt/tracking.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "คำนวณ tracking สถานะหนี้ — ดอกเบี้ย, งวด, ยอดค้าง",
      "purpose_th": "คำนวณ tracking สถานะหนี้ — ดอกเบี้ย, งวด, ยอดค้าง",
      "exports": [
        "CurrentDebt",
        "DEBT_TRACKING_GRACE_DAYS",
        "DEBT_TRACKING_INTEREST_RATE",
        "DEBT_TRACKING_PENALTY_PER_DAY",
        "DEBT_TYPE_DOCUMENT_TYPE",
        "calcDebtTrackingSummary",
        "deriveCollectionStatus",
        "deriveFreezeWindows",
        "getCurrentDebt",
        "sumManualAdjustments",
        "sumManualInterestAdjustments"
      ],
      "status": "active"
    },
    "engines/debt/transition.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "เปลี่ยนสถานะหนี้จาก Event + สร้าง transition chain",
      "purpose_th": "เปลี่ยนสถานะหนี้ตามเหตุการณ์ และสร้างประวัติการเปลี่ยนแปลงสถานะ",
      "exports": [
        "TransitionEvent",
        "TransitionResult",
        "applyTransition",
        "buildTransitionChain"
      ],
      "status": "active"
    },
    "engines/distance.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Distance calculation engine — real geo/distance computations consumed by business workflows.",
      "purpose_th": "engine คำนวณระยะทาง — คำนวณระยะทาง/ภูมิศาสตร์จริงที่ workflow ธุรกิจนำไปใช้",
      "exports": [
        "DistanceInput",
        "DistanceResult",
        "calcDistance",
        "findNearestPit",
        "haversine"
      ],
      "status": "active"
    },
    "engines/documents/debt-notice-draft.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "สร้าง draft หนังสือแจ้งหนี้จาก template",
      "purpose_th": "สร้าง draft หนังสือแจ้งหนี้จาก template",
      "exports": [
        "buildDebtNoticeDraft"
      ],
      "status": "active"
    },
    "engines/documents/document-editor.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Editor สำหรับแก้ไขเอกสาร",
      "purpose_th": "Editor สำหรับแก้ไขเอกสาร",
      "exports": [
        "DOCUMENT_TYPE_META",
        "DOCUMENT_TYPE_ORDER",
        "DOCUMENT_UNIT_OPTIONS",
        "DocumentCustomer",
        "DocumentDebtInfo",
        "DocumentDraftInput",
        "DocumentLineItem",
        "DocumentStatus",
        "DocumentTotals",
        "DocumentType",
        "DocumentTypeMeta",
        "VAT_RATE",
        "VatMode",
        "calculateDocumentTotals",
        "createEmptyDocumentDraft",
        "draftToDocData",
        "formatMoney",
        "mapPartnerToCustomer",
        "roundMoney",
        "toThaiDate"
      ],
      "status": "active"
    },
    "engines/documents/draft-builders.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Builds DocumentDraftInput by pre-filling from existing partner/document data — no re-entry.",
      "purpose_th": "สร้าง DocumentDraftInput จากข้อมูล partner/เอกสารที่มีอยู่แล้ว เพื่อ pre-fill ฟอร์มสร้างเอกสาร ไม่ต้องกรอกซ้ำ",
      "exports": [
        "NEXT_DOC_SUGGESTIONS",
        "buildDraftFromDocument",
        "buildDraftFromPartner"
      ],
      "status": "active",
      "declared_callers": [
        "app/admin/create-document/page.tsx"
      ]
    },
    "engines/documents/engine.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Document Engine — STRICT RENDER MODE, template เดียว เปลี่ยนแค่ document_type",
      "purpose_th": "เครื่องมือสร้างเอกสาร — โหมดการแสดงผลแบบเข้มงวด, ใช้ template เดียวสำหรับทุกประเภทเอกสาร",
      "exports": [
        "DocResult",
        "generateDoc"
      ],
      "status": "active"
    },
    "engines/documents/template.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Template engine สำหรับสร้างเอกสาร",
      "purpose_th": "Template engine สำหรับสร้างเอกสาร",
      "exports": [
        "RenderInput",
        "renderDocument"
      ],
      "status": "active"
    },
    "engines/fuel.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "คำนวณค่าน้ำมัน (ระยะทาง x อัตราสิ้นเปลือง x ราคา)",
      "purpose_th": "คำนวณต้นทุนค่าน้ำมัน (จากระยะทาง, อัตราสิ้นเปลือง, และราคาต่อลิตร)",
      "exports": [
        "FuelInput",
        "FuelResult",
        "calcFuel"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/engines/external-facts.ts": {
      "owner": "line-webhook-v2",
      "layer": "engines",
      "purpose": "Deno-side mirror of cognitive/pipeline.ts's answerExternalFact() (fuel price/weather/date) — both sides call the SAME real external APIs (Bangchak, Open-Meteo, system clock) directly since the two runtimes (Supabase cloud edge function vs the owner's own Mac) cannot reach each other over HTTP; kept in sync by hand.",
      "purpose_th": "เวอร์ชัน Deno ของ answerExternalFact() ฝั่งแอดมิน (ราคาน้ำมัน/อากาศ/วันที่) — ทั้งสองฝั่งเรียก API จริงแหล่งเดียวกันตรงๆ เพราะสองรันไทม์ (Supabase cloud กับเครื่อง Mac ของเฮีย) เชื่อมถึงกันไม่ได้จริง — sync มือให้ตรงกัน",
      "exports": [
        "isExternalFactQuestion",
        "answerExternalFact"
      ],
      "status": "active"
    },
    "cognitive/normalize.ts": {
      "owner": "cognitive",
      "layer": "cognitive",
      "purpose": "Thai colloquial/spoken-form normalization (มั้ย→ไหม, Thai day-of-month words→digits, etc.) run before any intent/fact pattern in cognitive/pipeline.ts — deterministic substitution only, never a guess.",
      "purpose_th": "แปลงภาษาพูด/สแลงไทยให้เป็นรูปแบบมาตรฐานก่อนเข้าสู่การจับคู่ pattern ใดๆ ใน cognitive/pipeline.ts — แทนที่ regex ตรงๆ ทีละคำ",
      "exports": [
        "normalizeThaiColloquial"
      ],
      "status": "active"
    },
    "engines/bot-exchange-rate.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Real-time THB exchange rates from Bank of Thailand's API portal (owner-registered app, portal.api.bot.or.th) — used to evaluate currency direction for partner credit terms and machinery/parts purchase decisions.",
      "purpose_th": "ดึงอัตราแลกเปลี่ยนเงินบาทจริงจาก API ธนาคารแห่งประเทศไทย (แอปที่เฮียลงทะเบียนเอง) — ใช้ประเมินทิศทางค่าเงินสำหรับวงเงินเครดิตคู่ค้าและการสั่งซื้อเครื่องจักร/อะไหล่",
      "exports": [
        "ExchangeRateRow",
        "getLatestExchangeRates",
        "getExchangeRateFor"
      ],
      "status": "active"
    },
    "engines/fuel-live.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Real-time full fuel-price list (all types) from Bangchak's public API — separate from fuel-price-sync's single-value diesel sync used by engines/fuel.ts's cost calc.",
      "purpose_th": "ดึงราคาน้ำมันทุกชนิดแบบ real-time จาก Bangchak — คนละจุดประสงค์กับ fuel-price-sync ที่ sync ค่าดีเซลค่าเดียวไว้ให้ engines/fuel.ts คำนวณต้นทุน",
      "exports": [
        "FuelPriceRow",
        "getAllBangchakFuelPrices"
      ],
      "status": "active"
    },
    "engines/weather.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Real-time Khon Kaen weather lookup (Open-Meteo, free, no API key) — rain forecast matters for ready-mix delivery timing/site access, not just small talk.",
      "purpose_th": "ดึงสภาพอากาศ/พยากรณ์ฝนจริงของ จ.ขอนแก่น (Open-Meteo ฟรี ไม่ต้องใช้ API key) — มีผลจริงต่อการจัดส่งงานคอนกรีต/เข้าหน้างาน ไม่ใช่แค่คุยเล่น",
      "exports": [
        "WeatherDay",
        "WeatherNow",
        "getKhonKaenWeatherForDay",
        "getKhonKaenWeatherNow"
      ],
      "status": "active"
    },
    "engines/impact/engine.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Computes real business impact cards (financial/operational) from debt_trackings and jobs — never hardcodes figures.",
      "purpose_th": "คำนวณการ์ดผลกระทบธุรกิจจริง (การเงิน/ปฏิบัติการ) จาก debt_trackings และ jobs เท่านั้น ห้าม hardcode ตัวเลข",
      "exports": [
        "ImpactCard",
        "getBusinessImpact",
        "getFinancialImpact",
        "getOperationalImpact"
      ],
      "status": "active",
      "archival_status": "ARCHIVED",
      "archived_knowledge_ref": "registry/existence.json#archived_knowledge.entries[AK-002]"
    },
    "engines/index.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Re-export รวมทุก engine + calcFullQuote pipeline",
      "purpose_th": "ส่งออก Engine ทั้งหมดอีกครั้ง และรวมกระบวนการคำนวณใบเสนอราคาเต็มรูปแบบ",
      "exports": [
        "FILE_COMMANDS_REGISTERED",
        "QuoteInput",
        "QuoteResult",
        "STALENESS_HOURS",
        "STORAGE_WORKSPACE_COMMANDS_REGISTERED",
        "assertAllKnown",
        "assertNotStale",
        "calcCapacity",
        "calcCompoundInterest",
        "calcCost",
        "calcDaysOverdue",
        "calcDebtFull",
        "calcDistance",
        "calcFuel",
        "calcFullQuote",
        "calcPricing",
        "calcTax",
        "calcTime",
        "calculateDebt",
        "calculatePrice",
        "checkOverdue",
        "effectiveCapacity",
        "findNearestPit",
        "getConfigUpdatedAt",
        "loadBusinessRules",
        "loadConfigs",
        "nextStatus",
        "selectVehicle"
      ],
      "status": "active",
      "declared_callers": [],
      "entry_point": true
    },
    "engines/partner/timeline.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Partner Timeline Engine — รวม documents + business_events เป็น timeline เรียงตามวันที่",
      "purpose_th": "รวมข้อมูลเอกสารและ business events ของคู่ค้าให้เป็น timeline เรียงตามวันที่",
      "exports": [
        "buildPartnerTimeline",
        "buildPartnerSummary"
      ],
      "status": "active"
    },
    "engines/presentation/template-resolver.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Presentation Template Resolver — single source of truth for mapping runtime feed sources to one selected timeline presentation template",
      "purpose_th": "ตัว resolve template การแสดงผลกลาง — แปลง source runtime ให้เหลือ presentation template เดียวต่อ timeline card",
      "exports": [
        "PresentationTemplateId",
        "PresentationTemplate",
        "resolvePresentationTemplate",
        "uniqueResolvedTemplates"
      ],
      "status": "active"
    },
    "engines/pricing.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "คำนวณราคาขาย (ต้นทุน + markup + system fee + urgent fee)",
      "purpose_th": "คำนวณราคาขาย (จากต้นทุน, ส่วนเพิ่ม, ค่าธรรมเนียมระบบ, และค่างานด่วน)",
      "exports": [
        "PricingInput",
        "PricingResult",
        "calcPricing"
      ],
      "status": "active"
    },
    "engines/tax.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "คำนวณภาษี VAT + หัก ณ ที่จ่าย",
      "purpose_th": "คำนวณภาษีมูลค่าเพิ่ม (VAT) และภาษีหัก ณ ที่จ่าย",
      "exports": [
        "TaxInput",
        "TaxResult",
        "calcTax"
      ],
      "status": "active"
    },
    "engines/time.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "คำนวณเวลาขนส่ง (ไป-กลับ + ขึ้นลงของ)",
      "purpose_th": "คำนวณเวลาที่ใช้ในการขนส่ง (รวมเวลาเดินทางไป-กลับ และเวลาขึ้นลงของ)",
      "exports": [
        "TimeInput",
        "TimeResult",
        "calcTime"
      ],
      "status": "active"
    },
    "engines/transactions/document-link.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Decides tx_type + transaction state advancement when a document is created.",
      "purpose_th": "ตัดสินว่าเอกสารที่สร้างใหม่ควรผูกกับ tx_type ไหน และควร advance state ของ transaction ไปถึงขั้นไหน",
      "exports": [
        "DOC_LINK_RULES",
        "DocLinkRule",
        "PaymentDocumentLinkInput",
        "PaymentDocumentLinkResult",
        "buildAutoTitle",
        "getLinkRule",
        "resolvePaymentDocumentLink",
        "shouldAdvance"
      ],
      "status": "active"
    },
    "engines/transactions/state-machine.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Thin wrapper over the workflow registry — resolves next state for a transaction event.",
      "purpose_th": "ตัวห่อบางๆ เหนือ Workflow Registry — ใช้หา state ถัดไปของ transaction เมื่อเกิด event",
      "exports": [
        "getAvailableActions",
        "getWorkflow",
        "isFinalEvent",
        "isPendingEvent",
        "resolveTransition",
        "type ExpectedDoc",
        "type TxEvent",
        "type TxType",
        "type TxWorkflow",
        "type WorkflowStep"
      ],
      "status": "active"
    },
    "engines/transactions/workflows.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Per-tx_type workflow step registry — single source of truth for transaction step order.",
      "purpose_th": "ทะเบียน workflow ของแต่ละประเภทธุรกรรม (tx_type) — ลำดับขั้นตอนอ่านจากที่นี่ที่เดียว ไม่ hardcode ใน UI",
      "exports": [
        "ExpectedDoc",
        "TX_TYPE_LABELS",
        "TX_TYPE_ORDER",
        "TxEvent",
        "TxType",
        "TxWorkflow",
        "WORKFLOWS",
        "WorkflowStep",
        "getNextStep",
        "getStepIndex",
        "getWorkflow",
        "isFinalEvent",
        "isPendingEvent"
      ],
      "status": "active"
    },
    "engines/validation/dispatcher.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Command Dispatcher — ผู้บังคับใช้กฎ อ่าน registry บังคับ filter/confirmation/input validation",
      "purpose_th": "ผู้จ่ายงาน — ผู้บังคับใช้กฎ อ่านทะเบียนและบังคับใช้ filter, การยืนยัน, และการตรวจสอบข้อมูล",
      "exports": [
        "DispatchResult",
        "dispatch",
        "getCommandDef",
        "isRegistered",
        "listCommands",
        "validateInput"
      ],
      "status": "active"
    },
    "gateway/actions.ts": {
      "owner": "gateway",
      "layer": "gateway",
      "purpose": "Action API — preview/execute pattern สำหรับ payment, document.create, debt.create พร้อม token guard",
      "purpose_th": "API สำหรับ Action — จัดการรูปแบบ preview/execute สำหรับการชำระเงิน, สร้างเอกสาร, สร้างหนี้ พร้อมการป้องกันด้วย token",
      "exports": [
        "ActionRequest",
        "ActionResponse",
        "PaymentInput",
        "__setTokenDbForTest",
        "consumeToken",
        "dispatchAction",
        "executeDebtCreate",
        "executeDocumentCreate",
        "executePayment",
        "issueToken",
        "previewDebtCreate",
        "previewDocumentCreate",
        "previewPayment",
        "sendInvoiceToLine"
      ],
      "status": "active"
    },
    "gateway/index.ts": {
      "owner": "gateway",
      "layer": "gateway",
      "purpose": "Data Gateway — ประตูเดียวสำหรับเขียน DB (Rule 71) re-export จาก v2-rules/actions",
      "purpose_th": "ประตูข้อมูล — เป็นประตูเดียวสำหรับเขียนข้อมูลลง DB (ตามกฎข้อ 71) โดยเรียกใช้จาก v2-rules/actions",
      "exports": [
        "dispatchAction",
        "executeDebtCreate",
        "executeDocumentCreate",
        "executePayment",
        "previewDebtCreate",
        "previewDocumentCreate",
        "previewPayment",
        "sendInvoiceToLine",
        "type ActionRequest",
        "type ActionResponse"
      ],
      "status": "active",
      "declared_callers": [],
      "deprecated": true
    },
    "plugins/capabilities.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "Capability Registry — เครื่องมือภายนอกที่เชื่อมต่อได้ (LINE/Maps/Drive/AI/GitHub...)",
      "purpose_th": "ทะเบียนความสามารถ — ลงทะเบียนเครื่องมือภายนอกที่เชื่อมต่อได้ (เช่น LINE, Maps, Drive)",
      "exports": [
        "CapabilityType",
        "ToolStatus",
        "Tool",
        "CAPABILITIES",
        "TOOLS",
        "getToolsByCapability",
        "getConnectedTools",
        "findTool",
        "getStatusColor",
        "getStatusLabel"
      ],
      "status": "active"
    },
    "plugins/capability-manager.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "Capability Orchestrator — ผูกกับความสามารถไม่ใช่ยี่ห้อ มี fallback อัตโนมัติ",
      "purpose_th": "ผู้จัดการความสามารถ — จัดการการเรียกใช้ความสามารถโดยไม่ขึ้นกับยี่ห้อ และมีระบบสำรองอัตโนมัติ",
      "exports": [
        "CapabilityAction",
        "CapabilityCatalogEntry",
        "CapabilityResult",
        "executeCapability",
        "getCapabilityInfo",
        "listAllCapabilities",
        "listCapabilityCatalog",
        "listReadCapabilities",
        "listWriteCapabilities"
      ],
      "status": "active"
    },
    "plugins/drivers/base.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "Base Driver — launch/focus/close/status มาตรฐาน สำหรับทุกแอป macOS",
      "purpose_th": "ไดรเวอร์พื้นฐาน — กำหนดมาตรฐานการ เปิด/โฟกัส/ปิด/ตรวจสอบสถานะ สำหรับทุกโปรแกรมบน macOS",
      "exports": [
        "BaseDriver",
        "ok",
        "fail"
      ],
      "status": "active"
    },
    "plugins/drivers/calendar.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "Calendar Driver — ควบคุม Apple Calendar ผ่าน AppleScript",
      "purpose_th": "ไดรเวอร์ Calendar — ควบคุมโปรแกรม Apple Calendar ผ่าน AppleScript",
      "exports": [
        "default"
      ],
      "status": "active"
    },
    "plugins/drivers/chrome.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "Chrome Driver — ควบคุม Google Chrome ผ่าน AppleScript",
      "purpose_th": "ไดรเวอร์ Chrome — ควบคุมโปรแกรม Google Chrome ผ่าน AppleScript",
      "exports": [
        "default"
      ],
      "status": "active"
    },
    "plugins/drivers/earth.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "Earth runtime driver — ตัวขับภายในระบบ",
      "purpose_th": "ไดรเวอร์ Google Earth — ตัวขับภายในระบบ (runtime driver)",
      "exports": [
        "default"
      ],
      "status": "active"
    },
    "plugins/drivers/finder.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "Finder Driver — ควบคุม macOS Finder ผ่าน AppleScript",
      "purpose_th": "ไดรเวอร์ Finder — ควบคุมโปรแกรม Finder ของ macOS ผ่าน AppleScript",
      "exports": [
        "default"
      ],
      "status": "active"
    },
    "plugins/drivers/github.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "GitHub runtime driver — ตัวขับภายในระบบ",
      "purpose_th": "ไดรเวอร์ GitHub Desktop — ตัวขับภายในระบบ (runtime driver)",
      "exports": [
        "default"
      ],
      "status": "active"
    },
    "plugins/drivers/line.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "LINE Driver — ตัวขับภายในระบบ (runtime driver)",
      "purpose_th": "ไดรเวอร์ LINE — ควบคุมโปรแกรม LINE บน Desktop ผ่าน AppleScript",
      "exports": [
        "default"
      ],
      "status": "active"
    },
    "plugins/drivers/mail.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "Mail Driver — ควบคุม Apple Mail ผ่าน AppleScript",
      "purpose_th": "ไดรเวอร์ Mail — ควบคุมโปรแกรม Apple Mail ผ่าน AppleScript",
      "exports": [
        "default"
      ],
      "status": "active"
    },
    "plugins/drivers/maps.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "Google Maps Driver — เปิด/ค้นหาแผนที่ผ่าน URL",
      "purpose_th": "ไดรเวอร์ Google Maps — เปิดและค้นหาแผนที่ผ่าน URL",
      "exports": [
        "default"
      ],
      "status": "active"
    },
    "plugins/drivers/pdf.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "PDF Viewer Driver — ควบคุม Preview ผ่าน AppleScript",
      "purpose_th": "ไดรเวอร์ PDF — ควบคุมโปรแกรม Preview สำหรับดู PDF ผ่าน AppleScript",
      "exports": [
        "default"
      ],
      "status": "active"
    },
    "plugins/drivers/terminal.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "Terminal Driver — ควบคุม macOS Terminal ผ่าน AppleScript",
      "purpose_th": "ไดรเวอร์ Terminal — ควบคุมโปรแกรม Terminal ของ macOS ผ่าน AppleScript",
      "exports": [
        "default"
      ],
      "status": "active"
    },
    "plugins/drivers/vscode.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "VS Code Driver — ควบคุม Visual Studio Code ผ่าน AppleScript + CLI",
      "purpose_th": "ไดรเวอร์ VS Code — ควบคุมโปรแกรม Visual Studio Code ผ่าน AppleScript และ CLI",
      "exports": [
        "default"
      ],
      "status": "active"
    },
    "plugins/registerAllDrivers.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "Auto-register every real driver (line, chrome, vscode, finder, terminal, maps, earth, mail, calendar, pdf, github) into core/executor/registry.ts. Real, live, imported by core/executor/init.ts, plugins/executor.ts, plugins/capability-manager.ts — found unregistered by scripts/check-drift.sh's module-count check (Autonomous Runtime Evolution pass, DNA-000044): zero top-level exports (side-effect-only, register().forEach pattern), same class as scripts/hello.ts, so scripts/sync-registry.ts's auto-detection never picked it up.",
      "purpose_th": "ลงทะเบียน Driver ทั้งหมดเข้า core/executor/registry.ts อัตโนมัติ — ไม่มี export ตรง ๆ จึงไม่เคยถูก sync-registry.ts ตรวจพบ",
      "exports": [],
      "status": "active"
    },
    "plugins/executor.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "V6 Executor — ชั้นเดียวที่เขียน DB ได้ (Supabase/URL Scheme/API)",
      "purpose_th": "ส่วนปฏิบัติการ V6 — เป็น Layer เดียวที่ได้รับอนุญาตให้เขียนข้อมูลลงฐานข้อมูลได้",
      "exports": [
        "ExecuteRequest",
        "ExecuteResult",
        "execute"
      ],
      "status": "active"
    },
    "plugins/index.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "Re-export รวมทุก V6 module (execute, capabilities, capability-manager)",
      "purpose_th": "ส่งออกโมดูล V6 ทั้งหมดอีกครั้ง (ส่วนปฏิบัติการ, ความสามารถ, และผู้จัดการความสามารถ)",
      "exports": [
        "CAPABILITIES",
        "TOOLS",
        "execute",
        "executeCapability",
        "findTool",
        "getCapabilityInfo",
        "getConnectedTools",
        "getStatusColor",
        "getStatusLabel",
        "getToolsByCapability",
        "listAllCapabilities",
        "listCapabilityCatalog",
        "listReadCapabilities",
        "listWriteCapabilities"
      ],
      "status": "active",
      "entry_point": true
    },
    "plugins/line/line.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "LINE Driver (Node.js wrapper) — เรียก binary line-driver",
      "purpose_th": "ไดรเวอร์ LINE (Node.js) — เป็นตัวกลางสำหรับเรียกใช้ binary ของ line-driver",
      "exports": [
        "default"
      ],
      "declared_callers": [],
      "entry_point": false,
      "deprecated": true,
      "status": "active"
    },
    "plugins/platform/mac/accessibility.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "Accessibility Executor — CLICK / TYPE_TEXT / PRESS_KEY / SCROLL / READ_WINDOW",
      "purpose_th": "ส่วนปฏิบัติการ Accessibility — จัดการการ คลิก/พิมพ์/กดปุ่ม/เลื่อน/อ่านหน้าจอ",
      "exports": [
        "click",
        "typeText",
        "pressKey",
        "scroll",
        "readWindow"
      ],
      "status": "active"
    },
    "plugins/platform/mac/app-executor.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "App Executor — OPEN_APP / CLOSE_APP / isRunning / waitReady",
      "purpose_th": "ส่วนปฏิบัติการโปรแกรม — จัดการการ เปิด/ปิด/ตรวจสอบสถานะ/รอ โปรแกรม",
      "exports": [
        "open",
        "close",
        "isRunning",
        "waitReady"
      ],
      "status": "active"
    },
    "plugins/platform/mac/applescript.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "AppleScript Runner — จุดเดียวที่เรียก child_process สำหรับ macOS",
      "purpose_th": "ตัวรัน AppleScript — เป็นจุดเดียวที่เรียกใช้ child_process สำหรับคำสั่งบน macOS",
      "exports": [
        "MacResult",
        "runScript",
        "runShell",
        "esc"
      ],
      "status": "active"
    },
    "plugins/platform/mac/mac-platform.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "macOS Platform Layer Entry Point — route action ไป executor ที่เหมาะสม",
      "purpose_th": "จุดเริ่มต้นของ Platform Layer (macOS) — ส่ง action ไปยังส่วนปฏิบัติการที่ถูกต้อง",
      "exports": [
        "ActionInfo",
        "ActionName",
        "checkPermission",
        "executeAction",
        "executeActions",
        "getActionInfo",
        "isLocalMac",
        "listActions",
        "openSettings"
      ],
      "declared_callers": [],
      "status": "active",
      "entry_point": true
    },
    "plugins/platform/mac/permissions.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "macOS Permission Checker — ตรวจสิทธิ์ accessibility/automation/screen recording",
      "purpose_th": "ตัวตรวจสอบสิทธิ์บน macOS — ตรวจสอบสิทธิ์การเข้าถึง, automation, และการบันทึกหน้าจอ",
      "exports": [
        "PermissionName",
        "checkPermission",
        "openSettings"
      ],
      "declared_callers": [
        "lib/platform/mac/mac-platform.ts"
      ],
      "status": "active"
    },
    "plugins/platform/mac/shortcuts.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "Shortcuts Executor — RUN_SHORTCUT ผ่าน macOS Shortcuts CLI",
      "purpose_th": "ส่วนปฏิบัติการ Shortcuts — สั่งรัน Shortcut ผ่าน CLI ของ macOS",
      "exports": [
        "run",
        "list"
      ],
      "status": "active"
    },
    "plugins/platform/mac/url-schemes.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "URL Scheme Executor — เปิดแอปผ่าน URL scheme (line://, vscode://, maps://...)",
      "purpose_th": "ส่วนปฏิบัติการ URL Scheme — เปิดโปรแกรมผ่าน URL scheme (เช่น line://, vscode://)",
      "exports": [
        "open",
        "openByScheme"
      ],
      "status": "active"
    },
    "plugins/platform/mac/window-executor.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "Window Executor — FOCUS / LIST / CAPTURE / OCR (Vision framework)",
      "purpose_th": "ส่วนปฏิบัติการหน้าต่าง — จัดการการ โฟกัส/แสดงรายการ/จับภาพ/ทำ OCR",
      "exports": [
        "focus",
        "list",
        "capture",
        "captureWindow",
        "ocr"
      ],
      "status": "active"
    },
    "plugins/runtime/platform.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "Platform Detection — ตรวจว่ารันบน macOS หรือไม่ (Browser Safe)",
      "purpose_th": "การตรวจจับแพลตฟอร์ม — ตรวจสอบว่ากำลังทำงานบน macOS หรือไม่ (ปลอดภัยสำหรับเบราว์เซอร์)",
      "exports": [
        "isLocalMac"
      ],
      "declared_callers": [
        "lib/platform/mac/mac-platform.ts"
      ],
      "status": "active"
    },
    "plugins/runtime/shell.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "Shell/AppleScript Runner — จุดเดียวที่เรียก child_process",
      "purpose_th": "ตัวรัน Shell/AppleScript — เป็นจุดเดียวที่เรียกใช้ child_process",
      "exports": [
        "shell",
        "osascript",
        "openApp",
        "openUrl",
        "isProcessRunning",
        "waitUntilRunning",
        "esc"
      ],
      "status": "active"
    },
    "presenter/enricher.ts": {
      "owner": "presenter",
      "layer": "presenter",
      "purpose": "Enrich ข้อมูลดิบ — เพิ่มวัสดุ/ราคา/ระยะทางจาก DB",
      "purpose_th": "เสริมข้อมูลดิบ — เพิ่มข้อมูลวัสดุ, ราคา, หรือระยะทางจากฐานข้อมูล",
      "exports": [
        "EnrichedRecord",
        "enrichPitResults",
        "enrichPartnerResults"
      ],
      "status": "active"
    },
    "presenter/explainer.ts": {
      "owner": "presenter",
      "layer": "presenter",
      "purpose": "Explainable Calculator — ทุกตัวเลขตอบ 3 คำถาม: มาจากไหน, คำนวณอย่างไร, อัปเดตเมื่อไร",
      "purpose_th": "เครื่องคำนวณที่อธิบายได้ — ทุกตัวเลขสามารถตอบได้ว่า มาจากไหน, คำนวณอย่างไร, และอัปเดตเมื่อไหร่",
      "exports": [
        "TracedValue",
        "ExplainedQuote",
        "explainQuote"
      ],
      "status": "active"
    },
    "presenter/formatter.ts": {
      "owner": "presenter",
      "layer": "presenter",
      "purpose": "Presentation formatter — converts engine results into display-ready strings for the UI (layer V5).",
      "purpose_th": "ตัวจัดรูปแบบการนำเสนอ — แปลงผลลัพธ์จาก engines เป็นข้อความพร้อมแสดงสำหรับ UI (layer V5)",
      "exports": [
        "FormattedItem",
        "FormattedResult",
        "formatDebtResults",
        "formatDocumentCreateResult",
        "formatPartnerResults",
        "formatPitResults"
      ],
      "status": "active"
    },
    "presenter/index.ts": {
      "owner": "presenter",
      "layer": "presenter",
      "purpose": "Re-export รวมทุก presenter module",
      "purpose_th": "ส่งออกโมดูลสำหรับจัดรูปแบบการแสดงผลทั้งหมดอีกครั้ง",
      "exports": [],
      "declared_callers": [],
      "entry_point": true,
      "status": "active"
    },
    "presenter/ranker.ts": {
      "owner": "presenter",
      "layer": "presenter",
      "purpose": "จัดอันดับผลลัพธ์ตาม context (ระยะทาง/ราคา/วัสดุ/ชื่อ)",
      "purpose_th": "จัดอันดับผลลัพธ์ตามบริบท เช่น เรียงตามระยะทาง, ราคา, หรือชื่อ",
      "exports": [
        "RankPolicy",
        "RankContext",
        "detectRankContext",
        "rankResults"
      ],
      "status": "active"
    },
    "services/ai/bridge-local.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "AI Bridge แบบ local — แปลภาษาไทยเป็น JSON command ด้วย keyword matching",
      "purpose_th": "สะพานเชื่อม AI (Local) — แปลภาษาไทยเป็นคำสั่ง JSON ด้วยการจับคู่คีย์เวิร์ด",
      "exports": [
        "BridgeCommand",
        "BridgeResult",
        "translate"
      ],
      "status": "active"
    },
    "services/ai/translator.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "Entity extractor (product/quantity/customer/document_type) via regex intent-matching. Wired in 2026-07-30 (owner: found unused, wired in) as an enrichment pass in cognitive/pipeline.ts's enrichWithTranslator() — fills gaps operatingIntent() leaves null, never overrides/gates it. extractProduct() now recognizes fuel (น้ำมัน/ดีเซล/เบนซิน) alongside construction materials, same owner correction — one shared product-recognition list instead of fuel being invisible to it.",
      "purpose_th": "ตัวแยกข้อมูล (สินค้า/จำนวน/ลูกค้า/ประเภทเอกสาร) ด้วย regex — เสียบเข้าเป็นชั้นเสริมข้อมูลใน cognitive/pipeline.ts's enrichWithTranslator() เติมข้อมูลที่ operatingIntent() ปล่อยว่างไว้เท่านั้น ไม่แทนที่/ไม่กั้นหน้า extractProduct() รู้จักน้ำมันแล้วเหมือนวัสดุก่อสร้าง",
      "exports": [
        "Entity",
        "Intent",
        "TranslationResult",
        "translate"
      ],
      "status": "active",
      "declared_callers": [
        "cognitive/pipeline.ts"
      ],
      "entry_point": false
    },
    "services/middleware/sanitize.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "Input sanitization — ป้องกัน XSS และ injection",
      "purpose_th": "Middleware กรองข้อมูล — ป้องกันการโจมตีแบบ XSS และ SQL injection",
      "exports": [
        "sanitizeText",
        "sanitizeHtml"
      ],
      "status": "active"
    },
    "services/supabase/api-tokens.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "API Token CRUD — ใช้ service role key, validate/list/create/revoke tokens สำหรับ External AI Pipe",
      "purpose_th": "จัดการ token สำหรับ AI ภายนอก: validate, list, สร้างใหม่, revoke — ผ่าน service role key เท่านั้น",
      "exports": [
        "ALLOWED_API_TOKEN_SCOPES",
        "ApiToken",
        "ApiTokenScope",
        "MACHINE_STATUS_COMMANDS",
        "MissingServiceRoleKeyError",
        "TokenCallerAuthorization",
        "createApiToken",
        "getApiTokenCallerProfile",
        "getApiTokenCallerRole",
        "isMachineControlCommand",
        "listTokensForEmail",
        "requiredScopeForCommand",
        "resolveApiTokenCallerAuthorization",
        "revokeApiToken",
        "serviceClient",
        "tokenHasScope",
        "validateApiToken",
        "validateApiTokenScopes"
      ],
      "status": "active"
    },
    "services/supabase/realtime.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "Supabase Realtime subscription สำหรับ payments/debts/documents",
      "purpose_th": "ส่วนจัดการ Realtime Subscription ของ Supabase สำหรับตาราง payments, debts, documents",
      "exports": [
        "subscribePayments"
      ],
      "declared_callers": [],
      "entry_point": true,
      "status": "active"
    },
    "services/supabase/state-cache.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "Supabase state cache — caches real central state reads to reduce repeated Supabase queries.",
      "purpose_th": "แคชสถานะของ Supabase — แคชการอ่านสถานะกลางจริงเพื่อลดการ query Supabase ซ้ำๆ",
      "exports": [
        "DisplayState",
        "getDisplayState",
        "setDisplayState"
      ],
      "status": "active"
    },
    "engines/vehicle-selector.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Vehicle selection law: recommends a truck type (รถหกล้อ/สิบล้อ/พ่วง) from trip distance alone (<=30km / 31-100km / >100km), plus effectiveCapacity() to convert a spec + material density into real usable payload volume.",
      "purpose_th": "กฎเลือกรถบรรทุกตามระยะทาง (หกล้อ/สิบล้อ/พ่วง) ตามช่วง <=30 / 31-100 / >100 กม. และ effectiveCapacity() แปลง spec รถ + ความหนาแน่นวัสดุ เป็นปริมาณบรรทุกจริงที่ใช้ได้",
      "exports": [
        "VehicleSelectorInput",
        "VehicleSelectorResult",
        "VehicleSpec",
        "effectiveCapacity",
        "selectVehicle"
      ],
      "status": "active",
      "note": "2026-07-10: exports are real and match the source file; not yet imported by any page/route (only re-exported via engines/index.ts) — genuinely unused today, not a registry error. Marking active (registered correctly) rather than inventing a fake caller."
    },
    "core/config-loader.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "โหลด Business Rules จาก app_configs table พร้อม cache 60 วินาที",
      "purpose_th": "โหลดกฎธุรกิจจากตาราง app_configs พร้อมระบบแคช 60 วินาที",
      "exports": [
        "AuditTrail",
        "RulesConfig",
        "STALENESS_HOURS",
        "SourceTag",
        "VerifiedValue",
        "assertAllKnown",
        "assertNotStale",
        "audit",
        "clearConfigCache",
        "getConfigCachedValue",
        "getConfigUpdatedAt",
        "getNum",
        "getStr",
        "loadConfigs"
      ],
      "status": "active"
    },
    "config/system-links.ts": {
      "owner": "config",
      "layer": "config",
      "purpose": "Builds deep-link URLs into the Supabase dashboard SQL editor per real table (SUPABASE_TABLES list grepped from .from() calls across the codebase) for quick manual inspection.",
      "purpose_th": "สร้างลิงก์ตรงเข้า Supabase dashboard SQL editor สำหรับแต่ละตารางจริงที่ระบบใช้ (รายชื่อตารางมาจากการ grep .from() ทั้งโค้ด) เพื่อตรวจสอบข้อมูลเร็ว ๆ",
      "exports": [
        "SUPABASE_TABLES",
        "SYSTEM_LINKS",
        "SystemLinkGroup",
        "SystemLinkItem",
        "appBaseUrl"
      ],
      "status": "active"
    },
    "services/supabase/queries.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "Supabase client + query functions สำหรับทุก table",
      "purpose_th": "ส่วนเชื่อมต่อ Supabase และฟังก์ชันสำหรับดึงข้อมูลจากทุกตาราง",
      "exports": [
        "accountOwnsPartner",
        "canonicalDocumentType",
        "createDebtTracking",
        "deleteDebtTracking",
        "documentTypeVariants",
        "getAllDebts",
        "getBusinessEventsByPartner",
        "getCustomerGps",
        "getDebtTrackingById",
        "getDebtTrackings",
        "getDebtorPartners",
        "getDebtsByCustomerName",
        "getDocumentTypeCounts",
        "getDocuments",
        "getDocumentsByPartner",
        "getFirstInvoiceForPartner",
        "getJobs",
        "getLatestInvoice",
        "getMaterialTypes",
        "getOpenDebts",
        "getPartnerById",
        "getPartnerByName",
        "getPartnerLocations",
        "getPartners",
        "getPartnersWithDocumentSummary",
        "getPendingDrafts",
        "getReceipts",
        "getTransactionById",
        "getTransactions",
        "getVisibleCompanyIds",
        "supabase",
        "supabaseAdmin",
        "supabaseServiceRole",
        "updateDebtTracking"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/middleware/signature.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Verifies a LINE webhook request's HMAC-SHA256 signature against the channel secret per LINE's official signing spec.",
      "purpose_th": "ตรวจสอบลายเซ็น HMAC-SHA256 ของ LINE webhook request เทียบกับ channel secret ตามสเปกของ LINE",
      "exports": [
        "SignatureGateResult",
        "signatureGate",
        "verifyLineSignature"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/handlers/unfollow.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "LINE webhook handler for the 'unfollow' event — saves the event via saveEvent(), no reply sent.",
      "purpose_th": "handler ของ LINE webhook สำหรับ event 'unfollow' — บันทึก event ผ่าน saveEvent() ไม่มีการตอบกลับ",
      "exports": [
        "handleUnfollow"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/handlers/text.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "LINE webhook handler for text messages — saves the event, dedupes redelivered webhooks, then routes to tool-router/event-followup/auto-build-event/debt-followup engines to decide the reply.",
      "purpose_th": "handler ของ LINE webhook สำหรับข้อความ text — บันทึก event, กันการตอบซ้ำเมื่อ LINE ส่ง webhook ซ้ำ แล้วส่งต่อให้ engine ต่าง ๆ (tool-router, event-followup, auto-build-event, debt-followup) ตัดสินใจตอบกลับ",
      "exports": [
        "handleText"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/handlers/postback.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "LINE webhook handler for postback events (quick-reply/button taps) — saves event, dedupes retries, and routes CONFIRM_JOB/CANCEL_JOB actions to change real job state.",
      "purpose_th": "handler ของ LINE webhook สำหรับ postback event (การกดปุ่ม quick-reply) — บันทึก event, กันการทำซ้ำเมื่อ LINE re-deliver แล้วสั่ง CONFIRM_JOB/CANCEL_JOB ให้เปลี่ยนสถานะงานจริง",
      "exports": [
        "handlePostback"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/handlers/location.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Parses LINE's own shared-location message (already geocoded to a Thai address string) directly into a real customer_sites row — no Google Maps call needed for this case",
      "purpose_th": "แปลงข้อความแชร์ตำแหน่งของ LINE (ที่ geocode เป็นที่อยู่ไทยมาให้แล้ว) เป็นแถว customer_sites จริงทันที — ไม่ต้องเรียก Google Maps สำหรับกรณีนี้",
      "exports": [
        "handleLocation",
        "parseThaiAddress"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/handlers/image.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "LINE webhook handler for image messages — saves the event with status 'new'; actual OCR/scan processing is queued for an async worker (not implemented here).",
      "purpose_th": "handler ของ LINE webhook สำหรับข้อความรูปภาพ — บันทึก event สถานะ 'new' ส่วนการประมวลผลจริง (OCR/สแกน) รอ worker แบบ async (ยังไม่ implement ในไฟล์นี้)",
      "exports": [
        "bytesToBase64",
        "guessMediaType",
        "handleImage"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/handlers/group.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "LINE webhook handler for group chat messages — stores the event only, deliberately no auto-reply to avoid business risk in group contexts.",
      "purpose_th": "handler ของ LINE webhook สำหรับข้อความในกลุ่ม — บันทึก event เท่านั้น ตั้งใจไม่ตอบกลับอัตโนมัติเพื่อลดความเสี่ยงทางธุรกิจ",
      "exports": [
        "handleGroup"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/handlers/follow.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "LINE webhook handler for the 'follow' event — saves the event and pushes a Thai welcome message explaining how to request materials.",
      "purpose_th": "handler ของ LINE webhook สำหรับ event 'follow' — บันทึก event และส่งข้อความต้อนรับภาษาไทยอธิบายวิธีสั่งวัสดุ",
      "exports": [
        "handleFollow"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/handlers/fallback.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Catch-all LINE webhook handler for unrecognized event types — stores for audit only, no reply.",
      "purpose_th": "handler สำรองของ LINE webhook สำหรับ event type ที่ไม่รู้จัก — บันทึกไว้เพื่อตรวจสอบภายหลังเท่านั้น ไม่ตอบกลับ",
      "exports": [
        "handleFallback"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/events/types.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "TypeScript interfaces for every LINE webhook event/message sub-type (text, postback, source, base event) used across all handlers.",
      "purpose_th": "นิยาม TypeScript interface สำหรับ event/message ทุกชนิดของ LINE webhook (text, postback, source, base event) ใช้ร่วมกันทุก handler",
      "exports": [
        "HandlerContext",
        "LineBaseEvent",
        "LineEvent",
        "LineFollowEvent",
        "LineImageMessage",
        "LineLocationMessage",
        "LineMessage",
        "LineMessageEvent",
        "LinePostbackEvent",
        "LineSource",
        "LineTextMessage",
        "LineUnfollowEvent",
        "LineWebhookPayload"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/events/store.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Single save point for every LINE handler — saveEvent() writes to line_events, dedupes redelivered webhookEventIds, and fetches the LINE profile via engines/profile.ts.",
      "purpose_th": "จุดบันทึกเดียวที่ทุก handler ของ LINE ต้องเรียก — saveEvent() เขียนลง line_events, กันการบันทึกซ้ำเมื่อ webhookEventId ถูกส่งซ้ำ และดึงโปรไฟล์ LINE ผ่าน engines/profile.ts",
      "exports": [
        "SaveEventInput",
        "SavedEvent",
        "markEventError",
        "markEventProcessed",
        "saveEvent"
      ],
      "status": "active"
    },
    "app/api/admin/pulse/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET /api/admin/pulse — fetches invoices, orders, and standalone documents in one round-trip for the admin dashboard's overall business-status pulse.",
      "purpose_th": "GET /api/admin/pulse — ดึงข้อมูลใบแจ้งหนี้, ออเดอร์, เอกสารเดี่ยว ในครั้งเดียวสำหรับหน้า dashboard ไม่ต้องยิงหลายรอบ",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/admin/screen-vision/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Screen Vision, read-only (owner, 2026-07-30) — reads a screenshot file (captured on-demand by src-tauri's capture_screen Tauri command, macOS's own `screencapture` CLI, never a background watcher) and sends it to the local Ollama vision model (qwen2.5vl:7b, already used for real document OCR elsewhere — Rule 103 reuse) to transcribe/describe what's on screen. Never clicks or types anything — a deliberate, explained scope limit (full Accessibility-based autonomous input control was explicitly declined the same conversation, a separate risk axis).",
      "purpose_th": "อ่านหน้าจอแบบอ่านอย่างเดียว (owner, 2026-07-30) — อ่านไฟล์ภาพหน้าจอ (ถ่ายตามคำสั่งเท่านั้นผ่าน Tauri command capture_screen ใน src-tauri ใช้ screencapture ของ macOS เอง ไม่ใช่ตัวคอยแอบดูตลอด) ส่งให้โมเดล vision ในเครื่อง (qwen2.5vl:7b เดิมที่ใช้อ่านเอกสารจริงอยู่แล้ว) อ่าน/บรรยายสิ่งที่เห็น ไม่กด/พิมพ์แทนเด็ดขาด (ตั้งใจจำกัดขอบเขต — ส่วนควบคุมอัตโนมัติเต็มรูปแบบถูกปฏิเสธไปแล้วในบทสนทนาเดียวกัน คนละความเสี่ยง)",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/templates/quick-reply/vehicle-select.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Builds the LINE Quick Reply payload letting the customer pick a vehicle type (รถพ่วง/รถสิบล้อ/รถหกล้อ) or send a location pin.",
      "purpose_th": "สร้าง payload Quick Reply ของ LINE ให้ลูกค้าเลือกประเภทรถ (รถพ่วง/รถสิบล้อ/รถหกล้อ) หรือส่งพิกัด",
      "exports": [
        "vehicleSelectQuickReply"
      ],
      "status": "active",
      "archival_status": "ARCHIVED",
      "archived_knowledge_ref": "[AK-020] registry/existence.json#archived_knowledge"
    },
    "supabase/functions/line-webhook-v2/templates/quick-reply/confirm-job.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Builds the LINE Quick Reply yes/no payload (CONFIRM_JOB/CANCEL_JOB postback) for confirming a job/quote.",
      "purpose_th": "สร้าง payload Quick Reply ยืนยัน/ยกเลิกงาน (CONFIRM_JOB/CANCEL_JOB) สำหรับยืนยันใบเสนอราคา/งาน",
      "exports": [
        "confirmJobQuickReply"
      ],
      "status": "active",
      "archival_status": "ARCHIVED",
      "archived_knowledge_ref": "[AK-021] registry/existence.json#archived_knowledge"
    },
    "supabase/functions/line-webhook-v2/templates/flex/location-received.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Builds a LINE Flex Message bubble confirming a location pin (address/lat/lng) was received.",
      "purpose_th": "สร้าง LINE Flex Message แจ้งยืนยันว่าได้รับพิกัด (address/lat/lng) แล้ว",
      "exports": [
        "locationReceivedFlex"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/templates/flex/job-status-card.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Builds a LINE Flex Message card summarizing job status (ASSIGNED/IN_TRANSIT/DELIVERED/etc.) sent to driver or customer, with per-status color coding.",
      "purpose_th": "สร้าง LINE Flex Message การ์ดสรุปสถานะงาน (ASSIGNED/IN_TRANSIT/DELIVERED ฯลฯ) ส่งให้คนขับหรือลูกค้า พร้อมสีตามสถานะ",
      "exports": [
        "jobStatusCardFlex"
      ],
      "status": "active",
      "archival_status": "ARCHIVED",
      "archived_knowledge_ref": "[AK-022] registry/existence.json#archived_knowledge"
    },
    "supabase/functions/line-webhook-v2/templates/flex/boq-card.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Builds a LINE Flex Message card showing a BOQ (Bill of Quantities) draft — material, quantity, unit price, line items, total — for customer confirmation before the job is confirmed.",
      "purpose_th": "สร้าง LINE Flex Message การ์ดแสดง BOQ (ใบประมาณราคา) ฉบับร่าง — วัสดุ, ปริมาณ, ราคาต่อหน่วย, รายการ, ยอดรวม — ให้ลูกค้ายืนยันก่อนปิดงาน",
      "exports": [
        "boqCardFlex"
      ],
      "status": "active",
      "archival_status": "ARCHIVED",
      "archived_knowledge_ref": "[AK-023] registry/existence.json#archived_knowledge"
    },
    "app/api/admin/partners/[id]/credit/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET /api/admin/partners/[id]/credit — aggregates a partner's invoices, debt snapshots, and customer orders (transactions) into a credit/receivables summary.",
      "purpose_th": "GET /api/admin/partners/[id]/credit — รวมข้อมูลใบแจ้งหนี้, ยอดหนี้คงค้าง, ออเดอร์ของพาร์ทเนอร์รายหนึ่งเป็นสรุปเครดิต/ยอดค้างรับ",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "registry/index.ts": {
      "owner": "registry",
      "layer": "registry",
      "purpose": "Registry กลาง — resolve module/driver/event/schema/service สำหรับ Runtime",
      "purpose_th": "ทะเบียนกลาง — ค้นหาและเข้าถึงส่วนประกอบต่างๆ ของระบบสำหรับ Runtime (V1)",
      "exports": [
        "getActiveChannels",
        "getCommunicationCapabilities",
        "getCommunicationChannel",
        "getCommunicationIndex",
        "getCommunicationLifecycle",
        "getCommunicationRegistry",
        "getCommunicationTopology",
        "getDriver",
        "getEvent",
        "getInterface",
        "getLINEAPIs",
        "getLINEChannel",
        "getLINECleanupList",
        "getLINELifecycle",
        "getLINEOAFeatures",
        "getLINERegistry",
        "getLINETopology",
        "getLayer",
        "getModule",
        "getSchema",
        "getService",
        "isFeatureEnabled",
        "isLINEFeatureEnabled",
        "isPolicyAllowed",
        "isRegistered",
        "listCommunicationChannels",
        "listDrivers",
        "listEvents",
        "listInterfaces",
        "listLayers",
        "listModules",
        "listSchemas",
        "listServices",
        "loadAllCommunicationChannels",
        "loadCommunicationChannel",
        "resolveCapability",
        "resolveCommunication",
        "resolveDependencies",
        "resolveHealth",
        "resolveLifecycle",
        "resolvePipeline",
        "resolvePolicy",
        "resolveSecurityContract",
        "resolveTopology",
        "validateAllCommunicationRegistries",
        "validateCommunicationRegistry"
      ],
      "status": "active"
    },
    "registry/trace/_validator.ts": {
      "owner": "registry",
      "layer": "registry",
      "purpose": "Validates trace registry objects against their schema contract.",
      "purpose_th": "ตรวจสอบความถูกต้องของข้อมูล registry โดเมนการตรวจสอบย้อนรอย (Trace) เทียบกับ schema",
      "exports": [
        "validateTraceRegistry"
      ],
      "status": "active"
    },
    "registry/trace/_schema.ts": {
      "owner": "registry",
      "layer": "registry",
      "purpose": "TypeScript contract (schema interfaces) for the trace registry domain.",
      "purpose_th": "สัญญาชนิดข้อมูล (schema) ของ registry โดเมนการตรวจสอบย้อนรอย (Trace)",
      "exports": [
        "MetricDefinition",
        "MetricType",
        "SpanDefinition",
        "SpanStatus",
        "TraceManifest",
        "TraceSchema",
        "ValidationResult"
      ],
      "status": "active"
    },
    "registry/trace/_resolver.ts": {
      "owner": "registry",
      "layer": "registry",
      "purpose": "Public resolution API for trace registry — consumers must go through this, never read JSON directly.",
      "purpose_th": "API สำหรับดึงข้อมูล registry โดเมนการตรวจสอบย้อนรอย (Trace) — ผู้ใช้ต้องเรียกผ่านนี้เท่านั้น ห้ามอ่านไฟล์ JSON ตรง",
      "exports": [
        "isTraceEnabled",
        "resolveAllMetrics",
        "resolveAllSpans",
        "resolveMetric",
        "resolveSpan",
        "resolveTraceSchema",
        "resolveTraceStorageTable"
      ],
      "status": "active"
    },
    "registry/trace/_loader.ts": {
      "owner": "registry",
      "layer": "registry",
      "purpose": "Static loader for trace registry JSON files — build-time import, works on Edge/SSR/SSG.",
      "purpose_th": "ตัวโหลดไฟล์ JSON ของ registry โดเมนการตรวจสอบย้อนรอย (Trace) แบบ static import ใช้ได้ทุก environment ของ Next.js",
      "exports": [
        "getTraceManifest",
        "listMetrics",
        "listSpans",
        "loadMetric",
        "loadSpan",
        "loadTraceSchema",
        "validateAllTrace"
      ],
      "status": "active"
    },
    "registry/communication/_validator.ts": {
      "owner": "registry",
      "layer": "registry",
      "purpose": "Validates communication registry objects against their schema contract.",
      "purpose_th": "ตรวจสอบความถูกต้องของข้อมูล registry โดเมนการสื่อสาร (Communication) เทียบกับ schema",
      "exports": [
        "validateRegistry"
      ],
      "status": "active"
    },
    "registry/communication/_schema.ts": {
      "owner": "registry",
      "layer": "registry",
      "purpose": "TypeScript contract (schema interfaces) for the communication registry domain.",
      "purpose_th": "สัญญาชนิดข้อมูล (schema) ของ registry โดเมนการสื่อสาร (Communication)",
      "exports": [
        "AuthoritySource",
        "CommunicationCapabilities",
        "CommunicationCapability",
        "CommunicationManifest",
        "CommunicationRegistry",
        "DependencyGraph",
        "HealthStatus",
        "LifecycleValue",
        "MonitoringConfig",
        "RuntimePolicy",
        "SecurityContract",
        "Topology",
        "TopologyNode",
        "ValidationError",
        "ValidationResult",
        "ValidationWarning"
      ],
      "status": "active"
    },
    "registry/communication/_resolver.ts": {
      "owner": "registry",
      "layer": "registry",
      "purpose": "Public resolution API for communication registry — consumers must go through this, never read JSON directly.",
      "purpose_th": "API สำหรับดึงข้อมูล registry โดเมนการสื่อสาร (Communication) — ผู้ใช้ต้องเรียกผ่านนี้เท่านั้น ห้ามอ่านไฟล์ JSON ตรง",
      "exports": [
        "getCommunicationCapabilities",
        "getCommunicationChannel",
        "getCommunicationLifecycle",
        "getCommunicationRegistry",
        "getCommunicationTopology",
        "isFeatureEnabled",
        "isPolicyAllowed",
        "resolveCapability",
        "resolveCommunication",
        "resolveDependencies",
        "resolveHealth",
        "resolveLifecycle",
        "resolvePipeline",
        "resolvePolicy",
        "resolveSecurityContract",
        "resolveTopology"
      ],
      "status": "active"
    },
    "registry/communication/_loader.ts": {
      "owner": "registry",
      "layer": "registry",
      "purpose": "Static loader for communication registry JSON files — build-time import, works on Edge/SSR/SSG.",
      "purpose_th": "ตัวโหลดไฟล์ JSON ของ registry โดเมนการสื่อสาร (Communication) แบบ static import ใช้ได้ทุก environment ของ Next.js",
      "exports": [
        "getManifest",
        "listChannels",
        "load",
        "loadAll",
        "validateAll"
      ],
      "status": "active"
    },
    "registry/execution/_validator.ts": {
      "owner": "registry",
      "layer": "registry",
      "purpose": "Validates execution registry objects against their schema contract.",
      "purpose_th": "ตรวจสอบความถูกต้องของข้อมูล registry โดเมนการรันงาน (Execution) เทียบกับ schema",
      "exports": [
        "validateExecutionRegistry"
      ],
      "status": "active"
    },
    "registry/execution/_schema.ts": {
      "owner": "registry",
      "layer": "registry",
      "purpose": "TypeScript contract (schema interfaces) for the execution registry domain.",
      "purpose_th": "สัญญาชนิดข้อมูล (schema) ของ registry โดเมนการรันงาน (Execution)",
      "exports": [
        "EngineDefinition",
        "EngineType",
        "ExecutionManifest",
        "ExecutionStatus",
        "PipelineDefinition",
        "PipelineStep",
        "StageDefinition",
        "StageStatus",
        "TraceConfig",
        "ValidationResult"
      ],
      "status": "active"
    },
    "registry/execution/_resolver.ts": {
      "owner": "registry",
      "layer": "registry",
      "purpose": "Public resolution API for execution registry — consumers must go through this, never read JSON directly.",
      "purpose_th": "API สำหรับดึงข้อมูล registry โดเมนการรันงาน (Execution) — ผู้ใช้ต้องเรียกผ่านนี้เท่านั้น ห้ามอ่านไฟล์ JSON ตรง",
      "exports": [
        "getEngineForStep",
        "isEngineActive",
        "isPipelineActive",
        "resolveActivePipelines",
        "resolveDefaultPipeline",
        "resolveEngine",
        "resolveNextStages",
        "resolvePipelineSteps",
        "resolveStage",
        "resolveTraceConfig"
      ],
      "status": "active"
    },
    "registry/execution/_loader.ts": {
      "owner": "registry",
      "layer": "registry",
      "purpose": "Static loader for execution registry JSON files — build-time import, works on Edge/SSR/SSG.",
      "purpose_th": "ตัวโหลดไฟล์ JSON ของ registry โดเมนการรันงาน (Execution) แบบ static import ใช้ได้ทุก environment ของ Next.js",
      "exports": [
        "getExecutionManifest",
        "listEngines",
        "listPipelines",
        "listStages",
        "loadEngine",
        "loadPipeline",
        "loadStage",
        "loadTraceConfig",
        "validateAllExecution"
      ],
      "status": "active"
    },
    "registry/conversation/_validator.ts": {
      "owner": "registry",
      "layer": "registry",
      "purpose": "Validates conversation registry objects against their schema contract.",
      "purpose_th": "ตรวจสอบความถูกต้องของข้อมูล registry โดเมนบทสนทนา (Conversation) เทียบกับ schema",
      "exports": [
        "validateConversationRegistry"
      ],
      "status": "active"
    },
    "registry/conversation/_schema.ts": {
      "owner": "registry",
      "layer": "registry",
      "purpose": "TypeScript contract (schema interfaces) for the conversation registry domain.",
      "purpose_th": "สัญญาชนิดข้อมูล (schema) ของ registry โดเมนบทสนทนา (Conversation)",
      "exports": [
        "ConversationManifest",
        "EntityDefinition",
        "EntityId",
        "IntentDefinition",
        "IntentId",
        "MemoryConfig",
        "MemoryScope",
        "StateDefinition",
        "StateId",
        "TransitionDefinition",
        "ValidationResult"
      ],
      "status": "active"
    },
    "registry/conversation/_resolver.ts": {
      "owner": "registry",
      "layer": "registry",
      "purpose": "Public resolution API for conversation registry — consumers must go through this, never read JSON directly.",
      "purpose_th": "API สำหรับดึงข้อมูล registry โดเมนบทสนทนา (Conversation) — ผู้ใช้ต้องเรียกผ่านนี้เท่านั้น ห้ามอ่านไฟล์ JSON ตรง",
      "exports": [
        "isConversationStateActive",
        "isEntityActive",
        "isIntentActive",
        "isTerminalState",
        "resolveConversationState",
        "resolveEntity",
        "resolveInitialState",
        "resolveIntent",
        "resolveRequiredEntities",
        "resolveTerminalStates",
        "resolveTransitionsFrom"
      ],
      "status": "active"
    },
    "registry/conversation/_loader.ts": {
      "owner": "registry",
      "layer": "registry",
      "purpose": "Static loader for conversation registry JSON files — build-time import, works on Edge/SSR/SSG.",
      "purpose_th": "ตัวโหลดไฟล์ JSON ของ registry โดเมนบทสนทนา (Conversation) แบบ static import ใช้ได้ทุก environment ของ Next.js",
      "exports": [
        "getConversationManifest",
        "listConversationStates",
        "listEntities",
        "listIntents",
        "loadConversationState",
        "loadEntity",
        "loadIntent",
        "loadMemoryConfig",
        "loadTransitions",
        "validateAllConversation"
      ],
      "status": "active"
    },
    "gateway/connectors.ts": {
      "owner": "gateway",
      "layer": "gateway",
      "purpose": "Single write gateway for the connectors table — every create/update/delete/test-result write goes through here, never direct @supabase/supabase-js from the Connectors UI or its API routes",
      "purpose_th": "ประตูเดียวสำหรับเขียนตาราง connectors — ทุก create/update/delete/บันทึกผล test ต้องผ่านที่นี่ หน้า Connectors และ API routes ห้ามคุย @supabase/supabase-js ตรง",
      "exports": [
        "CreateConnectorInput",
        "createConnector",
        "deleteConnector",
        "findConnectorIdByProvider",
        "getConnectorById",
        "listConnectors",
        "recordConnectorTest",
        "recordWebhookEvent",
        "redactConnector",
        "redactConnectors",
        "runConnectorTest",
        "setConnectorEnabled",
        "updateConnector"
      ],
      "status": "active"
    },
    "core/connector-loader.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Dynamic Connector Registry — reads connectors live from the database (unlike static registry/*.json), so adding/editing/deleting a Connector from the Connectors page takes effect immediately, no redeploy; enforces the Connect→Register→Test→Enable→Run lifecycle",
      "purpose_th": "Dynamic Registry ของ Connector — อ่านจากฐานข้อมูลสด (ต่างจาก registry/*.json ที่ static) เพิ่ม/แก้/ลบ Connector จากหน้า Connectors ใช้งานได้ทันทีไม่ต้อง deploy ใหม่ — บังคับ lifecycle Connect→Register→Test→Enable→Run",
      "exports": [
        "ConnectorAuthType",
        "ConnectorLifecycleAction",
        "ConnectorRecord",
        "ConnectorRejectedError",
        "ConnectorStatus",
        "clearConnectorCache",
        "getConnectedConnector",
        "getConnector",
        "getConnectorByProvider",
        "listConnectorsByAuthType",
        "loadConnectors",
        "logConnectorLifecycleEvent",
        "requireConnector",
        "requireProviderConnector"
      ],
      "status": "active"
    },
    "engines/connectors/tester.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Connector Tester — fires a real request (no mocks) against an external service based on its auth_type, returning ok/error used to set the connector's status in the DB.",
      "purpose_th": "Connector Tester — ยิง request จริงไปหาบริการภายนอกตาม auth_type ไม่มี mock ผลลัพธ์ใช้ตัดสิน status ที่บันทึกกลับตาราง connectors",
      "exports": [
        "TestResult",
        "testConnector"
      ],
      "status": "active"
    },
    "app/api/admin/connectors/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET/POST /api/admin/connectors — lists all registered Connectors, and registers a new one (auto-runs a connection test on create).",
      "purpose_th": "GET/POST /api/admin/connectors — แสดงรายการ Connector ทั้งหมด และลงทะเบียน Connector ใหม่ (ทดสอบการเชื่อมต่อทันทีตอนสร้าง)",
      "exports": [
        "GET",
        "POST"
      ],
      "status": "active"
    },
    "app/api/connectors/webhook/[slug]/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "POST /api/connectors/webhook/[slug] — generic inbound webhook endpoint any external service can be pointed at, verified via HMAC signature, without code changes or redeploys.",
      "purpose_th": "POST /api/connectors/webhook/[slug] — endpoint รับ event ขาเข้าจากบริการภายนอกใด ๆ ตรวจสอบด้วย HMAC signature โดยไม่ต้องแก้โค้ดหรือ deploy ใหม่",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/connectors/[id]/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET/PATCH/DELETE /api/admin/connectors/[id] — read, update (name/config/secret), or remove one Connector.",
      "purpose_th": "GET/PATCH/DELETE /api/admin/connectors/[id] — ดู, แก้ไข (ชื่อ/config/secret), หรือลบ Connector หนึ่งตัว",
      "exports": [
        "DELETE",
        "GET",
        "PATCH"
      ],
      "status": "active"
    },
    "app/api/connectors/oauth/callback/[slug]/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET /api/connectors/oauth/callback/[slug] — receives the OAuth redirect from an external service, exchanges the code for a real access token at token_url, and saves it to the connector.",
      "purpose_th": "GET /api/connectors/oauth/callback/[slug] — รับ redirect กลับจาก OAuth ของบริการภายนอก แลก code เป็น access token จริงที่ token_url แล้วบันทึกกลับ connector",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/connectors/oauth/authorize/[slug]/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET /api/connectors/oauth/authorize/[slug] — the 'Connect' button target for an OAuth Connector; builds the authorize_url from stored config and redirects out to the external service.",
      "purpose_th": "GET /api/connectors/oauth/authorize/[slug] — ปลายทางของปุ่ม 'Connect' สำหรับ OAuth Connector สร้าง authorize_url จาก config ที่กรอกไว้แล้ว redirect ออกไปหาบริการภายนอก",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/admin/connectors/[id]/test/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "POST /api/admin/connectors/[id]/test — re-runs the real connection test for one Connector on demand.",
      "purpose_th": "POST /api/admin/connectors/[id]/test — สั่งทดสอบการเชื่อมต่อ Connector ตัวหนึ่งใหม่อีกครั้งตามต้องการ",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/login/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "The ONE login page for the whole system (TASK-001 SSO) — real Supabase Auth sign in/sign up, redirects by role after login.",
      "purpose_th": "หน้า login เดียวของทั้งระบบ — Supabase Auth จริง, redirect ตาม role หลัง login",
      "exports": [
        "LoginPage"
      ],
      "status": "active"
    },
    "app/admin/login/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Compat redirect to /login for old /admin/login bookmarks — not a second login form.",
      "purpose_th": "redirect ไป /login สำหรับลิงก์เก่าที่ยังชี้มาที่ /admin/login — ไม่ใช่ฟอร์ม login ที่สอง",
      "exports": [
        "AdminLoginRedirect"
      ],
      "status": "active"
    },
    "app/api/auth/logout/route.ts": {
      "owner": "app",
      "layer": "api",
      "purpose": "TASK-001: real server-side Supabase Auth signOut — invalidates the session everywhere, not just clears a client cookie.",
      "purpose_th": "logout จริงฝั่ง server ผ่าน Supabase Auth signOut — ตัด session ทุก Portal พร้อมกัน",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "services/supabase/server.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "TASK-001: cookie-bound Supabase server client (@supabase/ssr) — the one session every Server Component/API route reads.",
      "purpose_th": "Supabase client ฝั่ง server ที่ผูกกับ cookie จริง — session เดียวที่ทุก Server Component/API route อ่าน",
      "exports": [
        "createServerSupabase"
      ],
      "status": "active"
    },
    "services/supabase/browser.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "TASK-001: cookie-persisted Supabase browser client (@supabase/ssr) used by app/login and LogoutButton.",
      "purpose_th": "Supabase client ฝั่ง browser ที่เก็บ session เป็น cookie — ใช้ใน app/login และ LogoutButton",
      "exports": [
        "SESSION_COOKIE_MAX_AGE",
        "createBrowserSupabase"
      ],
      "status": "active"
    },
    "core/auth/session.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "TASK-001: single source of truth for resolving the authed user + role from the shared Supabase session; defines AppRole and the role tiers read from registry/permissions.json.",
      "purpose_th": "จุดเดียวที่ resolve user + role จริงจาก session — นิยาม AppRole และ role tier จาก registry/permissions.json",
      "exports": [
        "ADMIN_TIER",
        "ANY_AUTHENTICATED",
        "AppRole",
        "AuthedUser",
        "SUPER_ADMIN_ONLY",
        "getAccessToken",
        "getAuthedUser",
        "resolveActorProfileId"
      ],
      "status": "active"
    },
    "core/auth/requireAuth.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "TASK-001: canonical API-route auth+role guard — every /api/admin/* etc. route calls this instead of a copy-pasted local check.",
      "purpose_th": "guard กลางสำหรับ API route — ทุก /api/admin/* เรียกอันนี้แทนการ copy-paste เช็คเอง",
      "exports": [
        "requireAuth"
      ],
      "status": "active"
    },
    "core/auth/requireAuthPage.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "TASK-001: canonical Server Component/layout auth+role guard — redirects to /login instead of returning JSON.",
      "purpose_th": "guard กลางสำหรับหน้า/layout — redirect ไป /login แทนการตอบ JSON",
      "exports": [
        "requireAuthPage"
      ],
      "status": "active"
    },
    "core/auth/index.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Barrel export for core/auth.",
      "purpose_th": "รวม export ของ core/auth",
      "exports": [
        "ADMIN_TIER",
        "ANY_AUTHENTICATED",
        "SUPER_ADMIN_ONLY",
        "getAccessToken",
        "getAuthedUser",
        "requireAuth",
        "requireAuthPage",
        "type AppRole",
        "type AuthedUser"
      ],
      "status": "active",
      "archival_status": "ARCHIVED",
      "archived_knowledge_ref": "registry/existence.json#archived_knowledge.entries[AK-003]"
    },
    "app/admin/users/page.tsx": {
      "owner": "admin",
      "layer": "ui",
      "purpose": "TASK-001 Role management UI — super_admin assigns roles to real users.",
      "purpose_th": "หน้าจัดการ Role — super_admin กำหนด role ให้ user จริง",
      "exports": [
        "AdminUsersPage"
      ],
      "status": "active"
    },
    "app/api/admin/users/route.ts": {
      "owner": "admin",
      "layer": "api",
      "purpose": "GET /api/admin/users — list every user + role (super_admin only).",
      "purpose_th": "API list user + role ทั้งหมด (super_admin เท่านั้น)",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/admin/users/[id]/role/route.ts": {
      "owner": "admin",
      "layer": "api",
      "purpose": "PATCH /api/admin/users/[id]/role — assign a role (super_admin only).",
      "purpose_th": "API เปลี่ยน role ของ user รายคน (super_admin เท่านั้น)",
      "exports": [
        "PATCH"
      ],
      "status": "active"
    },
    "components/admin/AdminSidebarNav.tsx": {
      "owner": "admin",
      "layer": "ui",
      "purpose": "Client nav for app/admin/layout.tsx, split out so the layout itself can be a Server Component doing the TASK-001 role check.",
      "purpose_th": "nav ฝั่ง client ของ admin layout — แยกออกมาเพื่อให้ layout เป็น Server Component เช็ค role ได้",
      "exports": [
        "AdminSidebarNav"
      ],
      "status": "active",
      "archival_status": "ARCHIVED",
      "archived_knowledge_ref": "registry/existence.json#archived_knowledge.entries[AK-004]"
    },
    "components/admin/UsersRoleTable.tsx": {
      "owner": "admin",
      "layer": "ui",
      "purpose": "TASK-001: client table for app/admin/users/page.tsx — lists users, changes role via PATCH /api/admin/users/[id]/role.",
      "purpose_th": "ตาราง client สำหรับหน้า Users & Roles — list user + เปลี่ยน role ผ่าน API",
      "exports": [
        "UsersRoleTable"
      ],
      "status": "active"
    },
    "components/admin/SystemConfigCenter.tsx": {
      "owner": "admin",
      "layer": "ui",
      "purpose": "Client UI for app/admin/system-config/page.tsx — fixed-shell (100vh, no page scroll) sidebar-category/scrollable-workspace layout; renders AI Models, Plugins & Connections, Runtime & Automation, Infrastructure, Business, Domains, Security & Users from /api/admin/system-config + /api/admin/connectors, reusing the existing Connector test/enable and Automation run actions.",
      "purpose_th": "UI สำหรับ System Configuration Center — เลย์เอาต์คงที่ ไม่เลื่อนทั้งหน้า แบ่งหมวดตั้งค่าจริงของระบบ",
      "exports": [
        "SystemConfigCenter"
      ],
      "status": "active"
    },
    "app/api/admin/upload/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET/POST/DELETE /api/admin/upload — the single authenticated door to the private 'attachments' Supabase Storage bucket (upload, get signed URL, delete); client never talks to Storage directly.",
      "purpose_th": "GET/POST/DELETE /api/admin/upload — ประตูเดียวที่ยืนยันตัวตนแล้วเข้าถึง Supabase Storage bucket 'attachments' ที่เป็น private (อัปโหลด, ขอ signed URL, ลบ) client ไม่คุยกับ Storage ตรง ๆ",
      "exports": [
        "DELETE",
        "GET",
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/notifications/send/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "POST /api/admin/notifications/send — sends a real LINE push message to a LINE userId, reusing the same Messaging API/credential as the LINE webhook edge function; requires explicit human confirmation, not auto-send.",
      "purpose_th": "POST /api/admin/notifications/send — ส่งข้อความ LINE push จริงถึง userId ใช้ Messaging API/credential เดียวกับ edge function ของ LINE webhook ต้องมีการกดยืนยันจากคน ไม่ส่งอัตโนมัติ",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/connectors/[id]/enable/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "POST /api/admin/connectors/[id]/enable — stage 4 of the Connect→Register→Test→Enable connector lifecycle; must always be manually clicked, never auto-enabled even after a passing test.",
      "purpose_th": "POST /api/admin/connectors/[id]/enable — ขั้นที่ 4 ของ lifecycle Connect→Register→Test→Enable ต้องกดเองเสมอ ไม่ auto-enable แม้ทดสอบผ่านแล้ว",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/admin/invoice/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Thin wrapper — renders DocumentBuilder preset to type='invoice'. Deep-linked from Partners/Jobs detail pages; no longer in the main sidebar nav (consolidated into 'ออกเอกสาร' 2026-07-09).",
      "purpose_th": "หน้าย่อยสร้างใบแจ้งหนี้ — เรียก DocumentBuilder ตั้ง type ไว้ล่วงหน้า ไม่อยู่ในเมนูหลักแล้ว (รวมเข้า 'ออกเอกสาร')",
      "exports": [
        "InvoicePage"
      ],
      "status": "active"
    },
    "app/admin/purchase-order/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Thin wrapper — renders DocumentBuilder preset to type='purchase_order'. Deep-linked from Partners/Jobs detail pages; no longer in the main sidebar nav (consolidated into 'ออกเอกสาร' 2026-07-09).",
      "purpose_th": "หน้าย่อยสร้างใบสั่งซื้อ — เรียก DocumentBuilder ตั้ง type ไว้ล่วงหน้า ไม่อยู่ในเมนูหลักแล้ว (รวมเข้า 'ออกเอกสาร')",
      "exports": [
        "PurchaseOrderPage"
      ],
      "status": "active"
    },
    "app/admin/delivery-order/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Thin wrapper — renders DocumentBuilder preset to type='delivery_order'. Deep-linked from Partners/Jobs detail pages; no longer in the main sidebar nav (consolidated into 'ออกเอกสาร' 2026-07-09).",
      "purpose_th": "หน้าย่อยสร้างใบส่งของ — เรียก DocumentBuilder ตั้ง type ไว้ล่วงหน้า ไม่อยู่ในเมนูหลักแล้ว (รวมเข้า 'ออกเอกสาร')",
      "exports": [
        "DeliveryOrderPage"
      ],
      "status": "active"
    },
    "app/admin/payment-voucher/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Thin wrapper — renders DocumentBuilder preset to type='payment_voucher'. Deep-linked from Partners/Jobs detail pages; no longer in the main sidebar nav (consolidated into 'ออกเอกสาร' 2026-07-09).",
      "purpose_th": "หน้าย่อยสร้างใบสำคัญจ่าย — เรียก DocumentBuilder ตั้ง type ไว้ล่วงหน้า ไม่อยู่ในเมนูหลักแล้ว (รวมเข้า 'ออกเอกสาร')",
      "exports": [
        "PaymentVoucherPage"
      ],
      "status": "active"
    },
    "app/admin/receipt/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Thin wrapper — renders DocumentBuilder preset to type='receipt'. Deep-linked from Partners/Jobs detail pages; no longer in the main sidebar nav (consolidated into 'ออกเอกสาร' 2026-07-09).",
      "purpose_th": "หน้าย่อยสร้างใบเสร็จ — เรียก DocumentBuilder ตั้ง type ไว้ล่วงหน้า ไม่อยู่ในเมนูหลักแล้ว (รวมเข้า 'ออกเอกสาร')",
      "exports": [
        "ReceiptPage"
      ],
      "status": "active"
    },
    "app/admin/debt-notice/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Thin wrapper — renders DocumentBuilder preset to type='debt_notice'. Deep-linked from Partners/Jobs detail pages; no longer in the main sidebar nav (consolidated into 'ออกเอกสาร' 2026-07-09).",
      "purpose_th": "หน้าย่อยสร้างหนังสือทวงหนี้ — เรียก DocumentBuilder ตั้ง type ไว้ล่วงหน้า ไม่อยู่ในเมนูหลักแล้ว (รวมเข้า 'ออกเอกสาร')",
      "exports": [
        "DebtNoticePage"
      ],
      "status": "active"
    },
    "app/admin/connectors/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Form + list UI for the Connectors feature (Connect→Register→Test→Enable→Run 5-stage lifecycle) — registers external service credentials (n8n, GitHub, etc). Dev/admin setup tool, not a daily-use page.",
      "purpose_th": "ฟอร์ม+รายการ Connector ภายนอก (5 ขั้นตอน) — เครื่องมือตั้งค่าเทคนิค ไม่ใช่หน้าใช้งานประจำวัน",
      "exports": [
        "ConnectorsPage"
      ],
      "status": "active"
    },
    "app/admin/dbd/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Renders runtime health + Constitution/decision/rule/business coverage percentages as one 'digital DNA' report — dev/self-description tool.",
      "purpose_th": "หน้ารายงานสุขภาพระบบรวม (Constitution/Business/Rule coverage) — เครื่องมือนักพัฒนา",
      "exports": [
        "DBDPage"
      ],
      "status": "active"
    },
    "app/admin/dna/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Renders self-awareness.ts's 'Digital DNA' snapshot (age, rule/workflow/module counts) — dev/self-description tool.",
      "purpose_th": "หน้าสรุป 'ดีเอ็นเอ' ของระบบ (อายุ, จำนวนกฎ/workflow/module) — เครื่องมือนักพัฒนา",
      "exports": [
        "DnaPage"
      ],
      "status": "active"
    },
    "app/admin/jobs/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real jobs/transactions list (tx_type, state, project, amount) with links to detail pages.",
      "purpose_th": "หน้ารายการงาน/ธุรกรรมจริง",
      "exports": [
        "JobsPage"
      ],
      "status": "active"
    },
    "app/admin/jobs/[id]/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Job detail — shows workflow step position and links to create each document type (invoice/PO/DO/etc.) for that job.",
      "purpose_th": "หน้ารายละเอียดงาน — โชว์ขั้นตอน workflow และลิงก์ออกเอกสารแต่ละประเภทของงานนั้น",
      "exports": [
        "JobDetailPage"
      ],
      "status": "active"
    },
    "app/admin/jobs/create/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Form to create a new job/transaction, picking a partner and tx_type.",
      "purpose_th": "ฟอร์มสร้างงาน/ธุรกรรมใหม่ เลือกพาร์ทเนอร์และประเภทธุรกรรม",
      "exports": [
        "JobCreatePage"
      ],
      "status": "active"
    },
    "app/admin/layout.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Shared layout for every /admin/* route — renders AdminSidebarNav from portals.docs (now split business/dev groups, 2026-07-09) and enforces admin auth via requireAuthPage.",
      "purpose_th": "Layout ร่วมของทุกหน้า /admin — render sidebar จาก portals.docs (แยกกลุ่มธุรกิจ/นักพัฒนาแล้ว) และเช็คสิทธิ์ admin",
      "exports": [
        "AdminLayout"
      ],
      "status": "active"
    },
    "app/admin/links/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Static list of real system links (from config/system-links.ts) users click through to each connected external service.",
      "purpose_th": "หน้ารายการลิงก์ระบบจริงทั้งหมด (จาก config/system-links.ts)",
      "exports": [
        "SystemLinksPage"
      ],
      "status": "active"
    },
    "app/admin/notifications/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Manual LINE push-notification sender — calls /api/admin/notifications/send, requires explicit confirm click (Rule 72), never auto-sends.",
      "purpose_th": "หน้าส่ง LINE notification ด้วยมือ ต้องกดยืนยันทุกครั้ง (Rule 72) ไม่ส่งอัตโนมัติ",
      "exports": [
        "NotificationsPage"
      ],
      "status": "active"
    },
    "app/admin/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Bare redirect to /admin/dashboard.",
      "purpose_th": "redirect ไปหน้า /admin/dashboard เฉยๆ",
      "exports": [
        "AdminPage"
      ],
      "status": "active"
    },
    "app/admin/pending/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Thin wrapper — renders TransactionPanel filtered to pendingOnly=true.",
      "purpose_th": "หน้าย่อย เรียก TransactionPanel กรองเฉพาะรายการค้าง",
      "exports": [
        "PendingPage"
      ],
      "status": "active"
    },
    "app/admin/reader/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Interactive file/dependency browser (file tree + dep graph) — dev tool.",
      "purpose_th": "หน้าไล่ดูไฟล์และ dependency graph แบบโต้ตอบ — เครื่องมือนักพัฒนา",
      "exports": [
        "ReaderPage"
      ],
      "status": "active"
    },
    "app/admin/transactions/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Thin wrapper — renders TransactionPanel in create mode, pendingOnly=false (all transactions).",
      "purpose_th": "หน้าย่อย เรียก TransactionPanel โหมดสร้าง แสดงธุรกรรมทั้งหมด",
      "exports": [
        "TransactionsPage"
      ],
      "status": "active"
    },
    "app/ai-services/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Public capability page listing AI_REGISTRY.json agents + AI_SESSIONS.json live session statuses.",
      "purpose_th": "หน้าสาธารณะแสดงรายชื่อ AI agent และสถานะ session จริง",
      "exports": [
        "AIServicesPage",
        "metadata"
      ],
      "status": "active"
    },
    "app/ai-services/loading.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Loading skeleton for the AI Services page (CapabilitySkeleton, 4 cards).",
      "purpose_th": "skeleton ระหว่างโหลดหน้า AI Services",
      "exports": [
        "Loading"
      ],
      "status": "active"
    },
    "app/business/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "CEO Dashboard — real stats from module-registry.json + architecture-book.json (module counts, health).",
      "purpose_th": "แดชบอร์ด CEO — สถิติจริงจาก module-registry/architecture-book",
      "exports": [
        "CeoDashboardPage"
      ],
      "status": "active"
    },
    "app/business/layout.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Layout for the Business Portal — sidebar from permissions.json's role_access for /business, enforces auth.",
      "purpose_th": "Layout ของ Business Portal — sidebar ตามสิทธิ์ /business เช็ค auth",
      "exports": [
        "BusinessLayout"
      ],
      "status": "active"
    },
    "app/business/loading.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Loading skeleton shaped like the CEO Dashboard grid (7 stat cards + health list).",
      "purpose_th": "skeleton ระหว่างโหลด CEO Dashboard",
      "exports": [
        "Loading"
      ],
      "status": "active"
    },
    "app/download/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Download Center portal page — honestly shows there's no downloadable package yet, lists real CLI commands from CONSTITUTION.json instead.",
      "purpose_th": "หน้า Download Center — บอกตรงๆ ว่ายังไม่มีไฟล์ดาวน์โหลด โชว์ชุดคำสั่ง CLI จริงแทน",
      "exports": [
        "DownloadCenterPage",
        "metadata"
      ],
      "status": "active"
    },
    "app/download/loading.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Loading skeleton for the Download Center page.",
      "purpose_th": "skeleton ระหว่างโหลดหน้า Download Center",
      "exports": [
        "Loading"
      ],
      "status": "active"
    },
    "app/liff/add-friend/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "LINE LIFF page — checks/prompts LINE friend-add status via the LIFF SDK.",
      "purpose_th": "หน้า LINE LIFF เช็ค/ชวนเพิ่มเพื่อน LINE ผ่าน LIFF SDK",
      "exports": [
        "AddFriendLIFF"
      ],
      "status": "active"
    },
    "app/liff/layout.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Bare passthrough layout for /liff/* routes.",
      "purpose_th": "Layout เปล่าสำหรับหน้า /liff/*",
      "exports": [
        "LIFFLayout"
      ],
      "status": "active"
    },
    "app/marketplace/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Public capability page — connector lifecycle stages + supported auth types from registry.",
      "purpose_th": "หน้าสาธารณะแสดงขั้นตอน connector lifecycle และ auth type ที่รองรับ",
      "exports": [
        "MarketplacePage",
        "metadata"
      ],
      "status": "active"
    },
    "app/marketplace/loading.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Loading skeleton for the Marketplace page.",
      "purpose_th": "skeleton ระหว่างโหลดหน้า Marketplace",
      "exports": [
        "Loading"
      ],
      "status": "active"
    },
    "app/partner/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Partner portal page — real partner-facing workspace surface.",
      "purpose_th": "หน้าพอร์ทัลสำหรับพาร์ทเนอร์ — พื้นที่ทำงานจริงฝั่งพาร์ทเนอร์",
      "exports": [
        "PartnerPortalPage"
      ],
      "status": "active"
    },
    "app/partner/loading.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Loading skeleton for the Partner Portal.",
      "purpose_th": "skeleton ระหว่างโหลด Partner Portal",
      "exports": [
        "Loading"
      ],
      "status": "active"
    },
    "app/products/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Public capability page listing real Portals from portals.json.",
      "purpose_th": "หน้าสาธารณะแสดงรายชื่อ Portal จริงจาก portals.json",
      "exports": [
        "ProductsPage",
        "metadata"
      ],
      "status": "active"
    },
    "app/report/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Public capability page — existence/business/decision/rule coverage stats as report cards.",
      "purpose_th": "หน้าสาธารณะแสดงสถิติ coverage ต่างๆ เป็นการ์ดรายงาน",
      "exports": [
        "ReportPage",
        "metadata"
      ],
      "status": "active"
    },
    "app/report/loading.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Loading skeleton for the Report page.",
      "purpose_th": "skeleton ระหว่างโหลดหน้า Report",
      "exports": [
        "Loading"
      ],
      "status": "active"
    },
    "app/solutions/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Public capability page — business-coverage.json domains with covered/partial/missing pills.",
      "purpose_th": "หน้าสาธารณะแสดงโดเมนธุรกิจพร้อมสถานะ covered/partial/missing",
      "exports": [
        "SolutionsPage",
        "metadata"
      ],
      "status": "active"
    },
    "app/solutions/loading.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Loading skeleton for the Solutions page.",
      "purpose_th": "skeleton ระหว่างโหลดหน้า Solutions",
      "exports": [
        "Loading"
      ],
      "status": "active"
    },
    "app/user/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "User Portal — real 16-capability list from existence.json with per-capability availability, auth-gated by role.",
      "purpose_th": "User Portal — รายการ 16 ความสามารถจริงจาก existence.json เช็คสิทธิ์",
      "exports": [
        "UserPortalPage"
      ],
      "status": "active"
    },
    "app/user/loading.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Loading skeleton for the User Portal.",
      "purpose_th": "skeleton ระหว่างโหลด User Portal",
      "exports": [
        "Loading"
      ],
      "status": "active"
    },
    "components/auth/LogoutButton.tsx": {
      "owner": "components",
      "layer": "components",
      "purpose": "Client button — POSTs /api/auth/logout then redirects to /login.",
      "purpose_th": "ปุ่ม logout — เรียก /api/auth/logout แล้ว redirect ไป /login",
      "exports": [
        "LogoutButton"
      ],
      "status": "active"
    },
    "components/documents/DebtTrackingManager.tsx": {
      "owner": "components",
      "layer": "components",
      "purpose": "The 'ธุรกิจการเงิน' hub (renamed 2026-07-09) — grand-total banner, recent financial documents panel, and a collapsed 3-column debt table that expands per-row into full interest/fee/penalty breakdown on click. Reads/writes via /api/admin/debt-trackings (backed by debt_snapshots+companies).",
      "purpose_th": "หน้า 'ธุรกิจการเงิน' — แบนเนอร์ยอดรวม, เอกสารล่าสุด, ตารางลูกหนี้แบบ 3 คอลัมน์ที่กดขยายดูรายละเอียดได้",
      "exports": [
        "DebtTrackingManager"
      ],
      "status": "active"
    },
    "components/documents/DocumentBuilder.tsx": {
      "owner": "components",
      "layer": "components",
      "purpose": "The one real document-creation UI (996 lines) — every document type page (invoice/PO/DO/receipt/payment-voucher/debt-notice/create-document) is a thin wrapper around this single component, preset by the `type` prop.",
      "purpose_th": "คอมโพเนนต์สร้างเอกสารตัวจริงตัวเดียว — ทุกหน้าประเภทเอกสารเป็นแค่ wrapper บาง ๆ ห่อตัวนี้",
      "exports": [
        "DocumentBuilder"
      ],
      "status": "active"
    },
    "components/documents/DocumentPreview.tsx": {
      "owner": "components",
      "layer": "components",
      "purpose": "Renders a live document preview inside an iframe using the same template.ts as the real generated document (Single Template Policy — no separate preview markup to drift).",
      "purpose_th": "พรีวิวเอกสารผ่าน iframe ใช้ template เดียวกับตัวจริง (Single Template Policy)",
      "exports": [
        "DocumentPreview"
      ],
      "status": "active"
    },
    "components/settings/SettingsDrawer.tsx": {
      "owner": "components",
      "layer": "components",
      "purpose": "Slide-over settings panel for editing CompanySettings (name, tax ID, bank info, VAT/terms/footer, debt-reminder automation) without navigating away. 2026-07-11: added optional onSettingsLoaded callback + a mount-time fetch so the Unified Workspace's automation-status pill can show state without opening this drawer.",
      "purpose_th": "แผงตั้งค่าบริษัทแบบ slide-over ไม่ต้องเปลี่ยนหน้า — เพิ่ม onSettingsLoaded callback ให้ป้ายสถานะอัตโนมัติในหน้า workspace แสดงผลได้โดยไม่ต้องเปิดแผงนี้ก่อน",
      "exports": [
        "SettingsDrawer"
      ],
      "status": "active"
    },
    "components/transactions/TransactionPanel.tsx": {
      "owner": "components",
      "layer": "components",
      "purpose": "Shared transaction list+workflow-step UI — powers both /admin/transactions (all) and /admin/pending (pendingOnly filter) via mode/pendingOnly props.",
      "purpose_th": "คอมโพเนนต์รายการธุรกรรม+ขั้นตอน workflow ใช้ร่วมกันทั้งหน้า Transactions และ Pending",
      "exports": [
        "TransactionPanel"
      ],
      "status": "active"
    },
    "core/runtime/cockpit.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "CLI 'Cockpit' — DNA OS command center script (why/status/next/cost/risk self-description commands), reads/writes a local .dna-session.json.",
      "purpose_th": "สคริปต์ CLI ศูนย์บัญชาการ — คำสั่ง why/status/next/cost/risk ให้ระบบอธิบายตัวเอง",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "app/admin/create-document/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "The real, general-purpose document creation entry point (renamed 'ออกเอกสาร' in nav 2026-07-09) — renders DocumentBuilder, supports fromDebtTracking/partnerId/type/fromDocId/transactionId query params to pre-fill from existing context via draft-builders.ts.",
      "purpose_th": "หน้า 'ออกเอกสาร' ตัวจริง — เรียก DocumentBuilder รับ query param เพื่อ pre-fill จากบริบทเดิม",
      "exports": [
        "CreateDocumentPage"
      ],
      "status": "active"
    },
    "app/admin/debt-tracking/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Admin debt-tracking page — real debt/interest tracking dashboard built on the debt engines.",
      "purpose_th": "หน้าติดตามหนี้ของผู้ดูแล — แดชบอร์ดติดตามหนี้/ดอกเบี้ยจริง สร้างบน engines ด้านหนี้",
      "exports": [
        "DebtTrackingPage"
      ],
      "status": "active"
    },
    "engines/material-resolver.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Resolves free-text material names from LINE chat against real material_types — never guesses between ambiguous matches, flags them for human choice instead",
      "purpose_th": "จับคู่ชื่อวัสดุที่พิมพ์มาจากแชท LINE กับข้อมูลจริงในตาราง material_types — ไม่เดาเวลาชื่อกำกวม ให้มนุษย์เลือกเอง",
      "exports": [
        "MaterialMatch",
        "MaterialTypeRow",
        "resolveMaterial",
        "resolveMaterialText",
        "splitMaterialText"
      ],
      "status": "active"
    },
    "engines/events/event-builder.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Event Builder — bridges message-centric LINE data to event-centric business data by synthesizing a cluster of raw LINE messages into one structured business event via Claude (swapped from OpenAI, owner instruction 2026-07-25), translation only (no DB writes, no decisions).",
      "purpose_th": "Event Builder — สะพานเชื่อมข้อมูลแบบข้อความ (LINE) ไปสู่ข้อมูลแบบ event ทางธุรกิจ โดยสังเคราะห์กลุ่มข้อความ LINE ดิบเป็น business event เดียวผ่าน Claude (สลับจาก OpenAI ตาม owner สั่ง 2026-07-25) แปลอย่างเดียว ไม่เขียน DB ไม่ตัดสินใจ",
      "exports": [
        "EventBuilderContext",
        "ExtractedEvent",
        "RawMessage",
        "buildEventFromMessages",
        "generateEventCode"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/engines/relationship-qa.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Answers real customer questions (e.g. debt inquiry) looked up by person via company_line_links; zero-debt answers reply directly, real amounts go to line_outbound_drafts for human approval (Rule 72)",
      "purpose_th": "ตอบคำถามลูกค้าจริง (เช่น ถามยอดหนี้) โดยค้นจากตัวบุคคลผ่าน company_line_links — ถ้าไม่มีหนี้ตอบได้ทันที ถ้ามียอดจริงต้องผ่านการอนุมัติก่อนส่ง",
      "exports": [
        "answerDebtInquiry",
        "getCanonicalDebtForCompany",
        "isDebtInquiry"
      ],
      "status": "active"
    },
    "app/api/admin/finance-alerts/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real notification-count source for the finance icon badge (owner, 2026-07-31) — counts real partner_payable_requests still awaiting the owner's action (pending/owner_acknowledged), which now includes real auto-detected Supabase billing invoices (supabase-billing-sync edge function) alongside the existing partner-material-purchase payable cascade.",
      "purpose_th": "แหล่งข้อมูลจำนวนแจ้งเตือนจริงสำหรับไอคอนการเงิน (owner, 2026-07-31) — นับ partner_payable_requests ที่ยังรอเฮียดำเนินการจริง (pending/owner_acknowledged) รวมบิล Supabase ที่ตรวจจับอัตโนมัติด้วย",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/admin/quotation-queue/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real quotation requests from LINE chat (business_events, status=quotation_pending) with material names resolved against real material_types — pricing not computed here, blocked on destination geocoding",
      "purpose_th": "คำขอราคาจริงจากแชท LINE ที่ยังไม่มีเอกสารตอบกลับ พร้อมจับคู่ชื่อวัสดุกับข้อมูลจริง — ยังคำนวณราคาไม่ได้ รอเชื่อม geocoding ปลายทาง",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/admin/outbound-drafts/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "List outbound LINE messages awaiting human approval before sending (Rule 72)",
      "purpose_th": "แสดงรายการข้อความ LINE ที่รอเฮียตรวจสอบก่อนส่งจริง (Rule 72)",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/admin/event-inbox/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET /api/admin/event-inbox — flat chronological feed of every business_events row across all contacts, the system's event-centric center per owner's 2026-07-10 direction.",
      "purpose_th": "GET /api/admin/event-inbox — feed แสดง business_events ทั้งหมดตามเวลาแบบเรียงตรง เป็นศูนย์กลางแบบ event-centric ตามที่เจ้าของระบบสั่งไว้ 2026-07-10",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/admin/partners/[id]/line-messages/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "This partner's full LINE conversation aggregated across every linked LINE account (company_line_links) — powers the unified Partner Detail view",
      "purpose_th": "ดึงประวัติแชท LINE ทั้งหมดของคู่ค้ารายนี้ รวมทุกบัญชี LINE ที่เชื่อมไว้ — ใช้ในหน้ารายละเอียดคู่ค้าแบบรวมศูนย์",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/admin/outbound-drafts/[id]/send/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Human-confirmation send action for an outbound draft — pushes the (optionally edited) message via LINE Messaging API",
      "purpose_th": "ปุ่มยืนยันส่งจริงของข้อความร่าง — ส่งข้อความ (แก้ไขได้ก่อนส่ง) ผ่าน LINE Messaging API",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/outbound-drafts/[id]/reject/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Marks a pending outbound draft as rejected — never sent",
      "purpose_th": "ทำเครื่องหมายยกเลิกข้อความร่างที่รออนุมัติ — ไม่ส่ง",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/line-customers/[lineUserId]/build-event/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "POST route that turns a LINE contact's un-eventized messages into one business_events row via event-builder, then tries to auto-open a real Job, merging into an existing 'awaiting_info' event if one is pending answer.",
      "purpose_th": "route POST ที่แปลงข้อความ LINE ของ contact ที่ยังไม่ถูกทำเป็น event ให้เป็น business_events แถวเดียวผ่าน event-builder แล้วพยายามเปิดงาน (Job) จริงอัตโนมัติ รวมเข้ากับ event ที่รอคำตอบ (awaiting_info) เดิมถ้ามี",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "supabase/functions/line-profile-reconcile/index.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Cron-triggered Edge Function — retries LINE profile fetch for any contact still missing name/picture after the webhook's own inline retries",
      "purpose_th": "Edge Function ที่รันตาม cron ไล่ดึงชื่อ/รูปโปรไฟล์ LINE ซ้ำให้ผู้ติดต่อที่ยังไม่สำเร็จ",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "app/admin/quotation-queue/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Admin quotation-queue page — real quotation review queue built on the quotation/quote-price engines.",
      "purpose_th": "หน้าคิวใบเสนอราคาของผู้ดูแล — คิวตรวจใบเสนอราคาจริง สร้างบน engines ใบเสนอราคา/คำนวณราคา",
      "exports": [
        "QuotationQueuePage"
      ],
      "status": "active"
    },
    "app/admin/event-inbox/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Flat chronological feed of every business_events row across all contacts — 'events flowing in from outside', not raw messages",
      "purpose_th": "หน้าเหตุการณ์เข้า — รายการ business_events ทั้งหมดเรียงตามเวลา นับเป็นเหตุการณ์ธุรกิจ ไม่ใช่ข้อความดิบ",
      "exports": [
        "EventInboxPage"
      ],
      "status": "active"
    },
    "app/api/admin/sites/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "CRUD for customer_sites (real delivery addresses) — the missing piece that blocked Job creation entirely since customer_orders requires a customer_site_id",
      "purpose_th": "จัดการที่อยู่จัดส่งจริงของลูกค้า (customer_sites) — จุดที่ขาดทำให้เปิดงานไม่ได้เลย เพราะ customer_orders ต้องมี customer_site_id",
      "exports": [
        "GET",
        "POST"
      ],
      "status": "active"
    },
    "engines/jobs/auto-create.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Auto-opens a real Job (Site→Project→DocumentGroup→Order) from a business_event with no admin form-filling — reports exactly what real data is missing (material/quantity/site) instead of guessing, so the caller can ask the customer",
      "purpose_th": "เปิดงานจริงอัตโนมัติจาก business_event โดยไม่ต้องให้แอดมินกรอกฟอร์ม — ถ้าข้อมูลจริงไม่ครบ (วัสดุ/จำนวน/ที่อยู่) จะบอกว่าขาดอะไรแทนการเดา เพื่อให้ถามลูกค้าได้ถูกจุด",
      "exports": [
        "AutoCreateEventInput",
        "AutoCreateResult",
        "MissingField",
        "composeMissingInfoMessage",
        "tryAutoCreateJob"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/engines/event-followup.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Closes the ask-then-answer loop — if a contact has an event awaiting a reply, uses the new message to fill the gap and either opens the Job for real or asks the next missing piece, instead of a generic echo",
      "purpose_th": "ปิดวงจรถาม-ตอบ — ถ้ามี event ที่รอคำตอบจากลูกค้าอยู่ เอาข้อความใหม่มาเติมข้อมูลที่ขาด แล้วเปิดงานจริงหรือถามสิ่งที่ยังขาดต่อ แทนการ echo ข้อความเฉยๆ",
      "exports": [
        "FollowupReply",
        "completeAfterMaterialResolved",
        "extractEventDeterministically",
        "tryCompleteAwaitingEvent"
      ],
      "status": "active"
    },
    "app/api/admin/pits/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real pit/quarry inventory the pricing engines (engines/cost.ts, engines/distance.ts) actually read from — powers the control-room pit view",
      "purpose_th": "ข้อมูลบ่อวัสดุจริงที่สูตรคำนวณราคาใช้จริง แสดงในห้องควบคุมหลัก",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/admin/pits/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Control-room page listing all pits with province/GPS/price coverage, connected live to the real database",
      "purpose_th": "หน้าห้องควบคุมแสดงบ่อวัสดุทั้งหมด พร้อมจังหวัด/พิกัด/สถานะราคา ดึงจากฐานข้อมูลจริงสด",
      "exports": [
        "PitsPage"
      ],
      "status": "active"
    },
    "supabase/functions/trigger-auto-build/index.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "One-off manual trigger for tryAutoBuildEvent — catches up contacts whose messages arrived before the automatic version existed",
      "purpose_th": "ทริกเกอร์แบบครั้งเดียวสำหรับไล่ประมวลผลข้อความเก่าที่มาก่อนระบบอัตโนมัติจะมีผล",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "supabase/functions/line-webhook-v2/engines/quote-price.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "The missing 'close the queue with a real price and reply' step — resolves nearest pit selling the material via real GPS + haversine distance, replies with real material price × quantity. Material price only, no vehicle/trip/transport calc (separate piece per owner instruction)",
      "purpose_th": "ปิดคิวด้วยราคาจริงส่งกลับ LINE — หาบ่อที่ใกล้ที่สุดที่ขายวัสดุนั้นจริงด้วย GPS+ระยะทางจริง ตอบราคาวัสดุ×จำนวน เฉพาะราคาวัสดุ ไม่รวมรถ/ขนส่ง",
      "exports": [
        "QuoteResult",
        "tryQuoteMaterialPrice"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/engines/order-status.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Answers 'สถานะงาน' with real customer_orders status for the LINE contact's linked company",
      "purpose_th": "ตอบสถานะงานจริงจาก customer_orders ของบริษัทที่ผูกกับ LINE contact นั้น",
      "exports": [
        "tryOrderStatus"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/engines/purchase-history.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Answers purchase history from business_events (customer_orders has no material columns)",
      "purpose_th": "ตอบประวัติวัสดุที่เคยสั่งซื้อจาก business_events",
      "exports": [
        "tryPurchaseHistory"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/engines/tool-router.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Claude tool-use tool-selection router for the LINE bot read-only tools (swapped from OpenAI function-calling, owner instruction 2026-07-25)",
      "purpose_th": "ให้บอทเลือกเครื่องมือเอง (หนี้/สถานะงาน/ประวัติซื้อ) ผ่าน Claude tool-use (สลับจาก OpenAI function-calling ตาม owner สั่ง 2026-07-25)",
      "exports": [
        "tryRouteToTool"
      ],
      "status": "active"
    },
    "supabase/functions/trigger-complete/index.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "One-off manual re-trigger of tryCompleteAwaitingEvent for backlog catch-up",
      "purpose_th": "ทริกเกอร์แบบครั้งเดียวสำหรับไล่ประมวลผล event ที่ค้างอยู่ซ้ำ",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "app/api/admin/line-customers/[lineUserId]/reply/route.ts": {
      "owner": "admin",
      "layer": "api",
      "purpose": "Direct reply to a LINE customer from the admin screen — pushes a real LINE message and logs it (direction:out) so it shows in the real thread immediately",
      "purpose_th": "ตอบลูกค้าตรงๆ จากหน้าแอดมิน — ส่ง LINE จริง + บันทึกเข้า line_events (direction:out)",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/line-customers/[lineUserId]/ask/route.ts": {
      "owner": "admin",
      "layer": "api",
      "purpose": "Deterministic router for the admin ask-AI box — checks if the question names a real material first (real pricing engine + this contacts real GPS), else falls through to the generic cognitive pipeline",
      "purpose_th": "จุดตัดสินคำถามแบบไม่เดา — ถ้าถามราคาวัสดุ ตอบด้วย engine ราคาจริง ถ้าไม่ใช่ ส่งต่อ cognitive pipeline เดิม",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "engines/quote-price.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Next.js-side material price lookup (nearest pit + real pit_materials price) reusing engines/distance.ts and engines/material-resolver.ts — mirrors the Deno LINE-bot version but for the admin ask-AI box",
      "purpose_th": "คำนวณราคาวัสดุจริงฝั่ง Next.js (บ่อใกล้สุด+ราคาจริง) สำหรับกล่องถาม AI ในหน้าแอดมิน คู่กับตัว Deno ที่บอทใช้",
      "exports": [
        "QuoteResult",
        "tryQuoteMaterialPrice"
      ],
      "status": "active"
    },
    "app/api/admin/pits/[pitId]/materials/route.ts": {
      "owner": "admin",
      "layer": "api",
      "purpose": "Write path for pit_materials pricing — /admin/pits was read-only before, this is the missing entry point to actually set a real price per pit+material",
      "purpose_th": "จุดเขียนราคาให้บ่อวัสดุจริง — เดิม /admin/pits ดูได้อย่างเดียว อันนี้คือช่องกรอกราคาที่ขาดไป",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/pits/[pitId]/route.ts": {
      "owner": "admin",
      "layer": "api",
      "purpose": "Write path for pit_profiles GPS — fills in coordinates for pits missing them",
      "purpose_th": "จุดแก้ไขพิกัด GPS ของบ่อวัสดุที่ยังไม่มี",
      "exports": [
        "PATCH"
      ],
      "status": "active"
    },
    "engines/documents/flex-template.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "LINE Flex Message card builder for real documents (quotation/invoice/delivery/receipt) — modeled on the real LINE receipt template shown in the Flex Simulator, adapted from the previously-unused boq-card.ts. 2026-07-11: added CardBranding (real company name/tax ID/terms/footer note from core/config/company-settings.ts) rendered as a footer section on every card",
      "purpose_th": "สร้างการ์ด LINE Flex Message จากเอกสารจริง (ใบเสนอราคา/ใบแจ้งหนี้/ใบส่งของ/ใบเสร็จ) ตามแบบ Flex Simulator ของ LINE เอง ต่อยอดจาก boq-card.ts เดิมที่ไม่เคยถูกเรียกใช้ — เพิ่มส่วนท้ายการ์ดแสดงชื่อบริษัท/เลขภาษี/ข้อตกลง/หมายเหตุจริง",
      "exports": [
        "CardBranding",
        "DebtReminderFlexProps",
        "DocumentFlexProps",
        "debtReminderFlex",
        "documentFlex"
      ],
      "status": "active"
    },
    "supabase/functions/debt-reminder-cron/index.ts": {
      "owner": "admin",
      "layer": "services",
      "purpose": "pg_cron-triggered Edge Function, runs every 10 min, sends the debt-reminder Flex card automatically once/day at the hour configured in app_configs (debt-reminder-auto-enabled/debt-reminder-hour, set via SettingsDrawer). Duplicates send-debt/route.ts + flex-template.ts's debtReminderFlex since Deno can't import the Node engine — see migration 20260711000003",
      "purpose_th": "Edge Function ที่ pg_cron เรียกทุก 10 นาที ส่งการ์ดแจ้งยอดค้างชำระอัตโนมัติวันละ 1 รอบตามชั่วโมงที่ตั้งไว้ใน SettingsDrawer — ก็อปปี้ตรรกะจาก send-debt/route.ts มาฝั่ง Deno เพราะ import ข้าม runtime ไม่ได้",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "supabase/functions/equipment-maintenance-cron/index.ts": {
      "owner": "admin",
      "layer": "services",
      "purpose": "Equipment GPS/Relay — Maintenance Ticket + Auto-Lock cron (owner spec 2026-07-24, implemented 2026-08-04). pg_cron-triggered every 10 min (see migration 20260804000009): (1) opens a maintenance_tickets row per 250h boundary crossed, (2) fires a real lock command via the internal bridge when an open ticket is >=50h overdue (system-initiated safety lock, not admin-gated per Rule 72's action-vs-default-safe-state reasoning), (3) locks every unlocked asset at 17:00 Bangkok time (no override/exception mechanism exists in driver_equipment_permissions today — flagged in the report as a possible gap). Not yet scheduled live — needs `supabase functions deploy` + real secrets, same pending-owner-go-ahead state as receipt-reconcile-sweep",
      "purpose_th": "Cron ใบงานซ่อมบำรุง+ล็อกอัตโนมัติของเครื่องจักร (owner สั่ง 2026-07-24, ทำจริง 2026-08-04) pg_cron ทุก 10 นาที: (1) เปิดใบงานทุกครบ 250 ชม. (2) สั่งล็อกจริงเมื่อใบงานเปิดค้างเกิน 50 ชม. (ล็อกเพื่อความปลอดภัยที่ระบบสั่งเอง ไม่ต้องรอแอดมินตาม Rule 72) (3) ล็อกทุกเครื่องที่ยังไม่ล็อกตอน 17:00 เวลาไทย (ยังไม่มีกลไกยกเว้นใน driver_equipment_permissions — ระบุไว้ในรายงานว่าอาจเป็นช่องโหว่จริง) ยังไม่ได้ deploy/schedule จริง รอ owner อนุมัติเหมือน receipt-reconcile-sweep",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "supabase/functions/receipt-reconcile-sweep/index.ts": {
      "owner": "admin",
      "layer": "services",
      "purpose": "Self-healing sweep (owner request, 2026-07-24: \"ทำไมไม่ทำให้มันอัปเดตตัวเองแบบ real-time\"), pg_cron-triggered every 5 min: finds receipt_documents still Pending Review with complete OCR evidence (amount+sender_name+transaction_datetime), backfills company-matching if that's the only thing missing, then reuses tryAutoConfirmPayment (auto-confirm-payment.ts) — same reconciliation engine as the event-driven inline path, not a second implementation. Not yet deployed/scheduled — needs `supabase functions deploy` + a dedicated RECEIPT_RECONCILE_CRON_SECRET + the real cron.schedule call, all pending owner go-ahead (see migration 20260724000003)",
      "purpose_th": "Sweep ตัวเอง (owner ขอ 2026-07-24: \"ทำไมไม่ทำให้มันอัปเดตตัวเองแบบ real-time\") pg_cron เรียกทุก 5 นาที หาสลิปที่ยังค้าง Pending Review แต่ข้อมูลครบ (ยอด+ชื่อผู้โอน+เวลา) จับคู่บริษัทย้อนหลังถ้าขาดแค่นั้น แล้วเรียก tryAutoConfirmPayment ตัวเดียวกับเส้นทางอัตโนมัติตอนรับสลิปใหม่ ไม่ใช่ implementation ที่สอง — ยังไม่ได้ deploy/schedule จริง รอ owner อนุมัติ (ดู migration 20260724000003)",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "supabase/functions/fuel-price-sync/index.ts": {
      "owner": "admin",
      "layer": "services",
      "purpose": "Fuel Price Auto-Sync (owner, 2026-07-24: \"เฮียจะเอา ai มาทำหน้าที่ดึงเว็บจากปั๊มน้ำมันจริงๆ...โดยที่มนุษย์ไม่ต้องมานั่งระบุ\"). pg_cron-triggered daily at 06:00: fetches Bangchak's real public retail oil price API (no key required, verified live), logs every fetch to fuel_price_log, upserts app_configs['fuel-price'] with the real DIESEL B20 price so engines/fuel.ts's calcFuel() never runs on a human-guessed number. Deployed + scheduled (migration 20260724000005/000006). Scope note: national/zone reference price, not per-partner-gas-station — that needs a separate gas-station registry + extending ocr-classify.ts's fuel_bill extraction (currently only extracts a total amount, not liters/price-per-liter), flagged as a real next phase, not built here",
      "purpose_th": "ระบบดึงราคาน้ำมันอัตโนมัติ (owner 2026-07-24) pg_cron เรียกทุกวัน 06:00 ดึงราคาน้ำมันดีเซล B20 จริงจาก API สาธารณะของบางจาก (ไม่ต้องใช้ key ยืนยันแล้วว่าใช้งานได้จริง) บันทึกทุกครั้งที่ดึงลง fuel_price_log แล้วอัปเดต app_configs['fuel-price'] ให้ engines/fuel.ts คำนวณจากราคาจริงเสมอ ไม่ใช่ตัวเลขที่มนุษย์เดา deploy และตั้ง cron จริงแล้ว (ดู migration 20260724000005/000006) ยังเป็นราคาระดับประเทศ/โซน ไม่ใช่ราคาต่อปั๊มพันธมิตรแต่ละแห่ง — ส่วนนั้นต้องมี registry ปั๊มพันธมิตร + ขยาย OCR ให้อ่านลิตร/ราคาต่อลิตรจากใบเสร็จจริง (วันนี้ดึงได้แค่ยอดรวม) เป็นเฟสถัดไปที่ยังไม่ได้สร้าง",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "app/api/admin/line-customers/[lineUserId]/send-debt/route.ts": {
      "owner": "admin",
      "layer": "api",
      "purpose": "Send a real debt reminder Flex card to a LINE customer, re-reading debt_snapshots fresh server-side rather than trusting client-cached figures. 2026-07-11: takes body {mode:'preview'|'execute'} (default preview) — preview builds and returns the real card without sending, execute actually pushes + logs, matching the Rule-72 preview-then-confirm pattern",
      "purpose_th": "ส่งการ์ดแจ้งยอดค้างชำระจริงหาลูกค้า อ่านยอดหนี้จริงจาก DB ฝั่ง server ใหม่ทุกครั้งก่อนส่ง — รับ body {mode} เพื่อพรีวิวการ์ดก่อนค่อยยืนยันส่งจริง",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/line-customers/[lineUserId]/send-document/route.ts": {
      "owner": "admin",
      "layer": "api",
      "purpose": "One-click send of an existing invoice/standalone_document as a real LINE Flex card, not just newly-created ones",
      "purpose_th": "ส่งเอกสารที่มีอยู่แล้ว (ไม่ใช่แค่เอกสารที่เพิ่งสร้าง) เป็นการ์ด LINE Flex จริงด้วยคลิกเดียว",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/engines/debt-followup.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Handles replies after a debt-reminder card is sent: plain acknowledgment (asks for a payment date), a real date reply (records verbatim to business_events.schedule_text), or ambiguous text with no date signal (State-Specific Guard Rail, 2026-07-24 — asks again instead of silently recording confusion as a committed payment date, real incident found)",
      "purpose_th": "แยกการตอบกลับหลังส่งการ์ดแจ้งหนี้ — รับทราบเฉยๆ ถามวันที่ต่อ / ตอบวันที่จริงมา บันทึกจริง / ข้อความกำกวมไม่มีสัญญาณวันที่ (State-Specific Guard Rail, 2026-07-24 — ถามซ้ำแทนที่จะบันทึกความสับสนของลูกค้าเป็นวันที่นัดชำระ เจอเหตุการณ์จริง)",
      "exports": [
        "tryFollowUpDebtAck"
      ],
      "status": "active"
    },
    "app/admin/relationships/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Relationship list entry route — thin wrapper rendering RelationshipWorkspacePage with no relationship pre-selected.",
      "purpose_th": "หน้ารายการลูกค้า (Relationship) — thin wrapper เรียก RelationshipWorkspacePage แบบไม่เลือกลูกค้าใดไว้ล่วงหน้า",
      "exports": [
        "RelationshipsPage"
      ],
      "status": "active"
    },
    "app/admin/relationships/[relationshipId]/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Deep-linkable single-relationship workspace route — reads relationship_id (companies.id) from the URL, never line_user_id.",
      "purpose_th": "หน้า Workspace ของลูกค้ารายเดียว เปิดตรงผ่าน URL — ใช้ relationship_id (companies.id) ไม่ใช่ line_user_id",
      "exports": [
        "RelationshipWorkspaceRoute"
      ],
      "status": "active"
    },
    "app/admin/relationships/workspace.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "The Relationship Workspace (Architecture Migration Phase 1, 2026-07-13) — relocated and re-keyed from app/admin/line-customers/page.tsx. Workspace identity is relationship_id (companies.id); LINE is one communication channel a relationship may have zero, one, or several accounts of. Renders the merged Timeline feed (feed.ts) inside AppShell/WorkspaceProvider.",
      "purpose_th": "Relationship Workspace (ย้าย/re-key จาก line-customers/page.tsx) — identity คือ relationship_id (companies.id) ไม่ใช่ line_user_id, LINE เป็นแค่ช่องทางสื่อสารหนึ่งที่ความสัมพันธ์หนึ่งอาจมีหลายบัญชี",
      "exports": [
        "RelationshipWorkspacePage"
      ],
      "status": "active"
    },
    "app/admin/relationships/feed.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Merges messages + AI/action-log + business_events + documents into one sorted Timeline feed for one relationship. Relocated/re-keyed from app/admin/line-customers/feed.ts.",
      "purpose_th": "รวม message + AI/action-log + business_events + เอกสาร เป็น Timeline เดียวของลูกค้าหนึ่งราย ย้ายมาจาก line-customers/feed.ts",
      "exports": [
        "ActionLogEntry",
        "BizEvent",
        "DOCUMENT_TYPE_LABEL",
        "DocRow",
        "Draft",
        "FeedItem",
        "Message",
        "RUNTIME_OWNERSHIP",
        "Receipt",
        "Relationship",
        "RelationshipDetail",
        "RuntimeOwnershipMap",
        "buildFeed",
        "buildInspectorFields"
      ],
      "status": "active"
    },
    "app/admin/relationships/workspace-state.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Shared React Context + useReducer for the Relationship Workspace (pendingPreview/selection/automation). Relocated unchanged from app/admin/line-customers/workspace-state.tsx.",
      "purpose_th": "shared state (Context + useReducer) ของ Relationship Workspace — ย้ายมาจาก line-customers/workspace-state.tsx โดยไม่เปลี่ยนโครงสร้าง",
      "exports": [
        "WorkspaceProvider",
        "useWorkspace",
        "PendingPreview",
        "Selection",
        "AutomationStatus"
      ],
      "status": "active"
    },
    "app/api/admin/relationships/route.ts": {
      "owner": "api",
      "layer": "app",
      "purpose": "Relationship list API — rooted at companies table (not line_events history), so every real company has a workspace regardless of LINE history. Aggregates linked LINE threads, debt, and pending-draft status per relationship.",
      "purpose_th": "API รายการลูกค้า (Relationship) — เริ่มจากตาราง companies ไม่ใช่ประวัติ LINE ทำให้ทุกบริษัทมี Workspace แม้ไม่เคยแชท LINE เลย",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/admin/relationships/[relationshipId]/route.ts": {
      "owner": "api",
      "layer": "app",
      "purpose": "Relationship detail API — keyed by companies.id. Aggregates messages/events across all linked LINE accounts for that relationship (union+dedupe of business_events matched by partner_id and by source_line_user_id).",
      "purpose_th": "API รายละเอียดลูกค้า — key ด้วย companies.id รวมข้อความ/เหตุการณ์จากทุกบัญชี LINE ที่ผูกกับลูกค้ารายนี้",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "engines/presentation/timeline-engine.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Shared timeline-merge primitive (Architecture Governance, 2026-07-13) — links documents to their originating business_event via business_event_id, else marks them standalone. The one duplicate piece of logic app/admin/relationships/feed.ts's buildFeed() and engines/partner/timeline.ts's buildPartnerTimeline() each independently re-implemented; both now call this instead of their own copy. Output shapes of both callers are unchanged (PartnerTimelineEntry[]'s external API contract preserved).",
      "purpose_th": "ตัวช่วยรวม Timeline ที่ใช้ร่วมกัน — ผูกเอกสารเข้ากับ business_event ต้นทางผ่าน business_event_id ที่เหลือถือเป็นเอกสารเดี่ยว เป็น logic ซ้ำจุดเดียวที่ buildFeed และ buildPartnerTimeline เคยเขียนแยกกัน ตอนนี้เรียกใช้จุดเดียวกัน โดย output shape ของทั้งคู่ไม่เปลี่ยน",
      "exports": [
        "linkDocumentsToEvents"
      ],
      "status": "active"
    },
    "engines/presentation/event-style.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Canonical owner of event_type -> icon/style mappings (Architecture Governance, 2026-07-13). Relocates EVENT_STYLE (from app/admin/partners/[id]/page.tsx) and EVENT_ICONS (from app/admin/jobs/[id]/page.tsx) verbatim -- byte-identical values, single ownership. Not merged into one mapping: the two already render different icons for the same event_type today (e.g. quotation_sent), so unifying values would change existing UI output.",
      "purpose_th": "เจ้าของ mapping event_type -> icon/สี ที่เดียว รวม EVENT_STYLE (จาก partners/[id]) และ EVENT_ICONS (จาก jobs/[id]) มาไว้ที่เดียวแบบค่าเดิมเป๊ะ ไม่รวมเป็น mapping เดียวเพราะทั้งสองแสดงไอคอนต่างกันสำหรับ event_type เดียวกันอยู่แล้ววันนี้",
      "exports": [
        "EVENT_STYLE",
        "EVENT_ICONS"
      ],
      "status": "active"
    },
    "gateway/domains.ts": {
      "owner": "gateway",
      "layer": "gateway",
      "purpose": "Domains Gateway — the one door for irreversible domain actions (register, DNS mutation, nameserver change), mirroring gateway/actions.ts's preview→token→execute Rule-72 pattern; read-only domain ops bypass this gateway entirely.",
      "purpose_th": "Domains Gateway — ประตูเดียวสำหรับการกระทำที่ย้อนกลับไม่ได้เกี่ยวกับโดเมน (จดทะเบียน, แก้ DNS, เปลี่ยน nameserver) ใช้รูปแบบ preview→token→execute ตาม Rule 72 เหมือน gateway/actions.ts ส่วนงาน read-only ไม่ต้องผ่าน gateway นี้",
      "exports": [
        "DomainAction",
        "DomainActionResponse",
        "executeDnsRecordCreate",
        "executeDnsRecordDelete",
        "executeDnsRecordUpdate",
        "executeDomainRegister",
        "executeNameserverSet",
        "executeRailwayDomainAdd",
        "executeRailwayDomainRemove",
        "executeVercelDomainAdd",
        "executeVercelDomainRemove",
        "executeZoneCreate",
        "previewDnsRecordCreate",
        "previewDnsRecordDelete",
        "previewDnsRecordUpdate",
        "previewDomainRegister",
        "previewNameserverSet",
        "previewRailwayDomainAdd",
        "previewRailwayDomainRemove",
        "previewVercelDomainAdd",
        "previewVercelDomainRemove",
        "previewZoneCreate"
      ],
      "status": "active"
    },
    "engines/domains/vercel-binding.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Vercel API client for attaching/verifying/removing a custom domain on this project, using the real, already-linked projectId/orgId and VERCEL_TOKEN from env (treated as core infra, not a pluggable Connector).",
      "purpose_th": "client เรียก Vercel API สำหรับผูก/ยืนยัน/ถอดโดเมนกำหนดเองของโปรเจกต์นี้ ใช้ projectId/orgId จริงที่ผูกไว้แล้วและ VERCEL_TOKEN จาก env (ถือเป็น infra หลัก ไม่ใช่ Connector ปลั๊กอิน)",
      "exports": [
        "VercelDomainBinding",
        "addDomainToProject",
        "removeDomainFromProject",
        "verifyDomain"
      ],
      "status": "active"
    },
    "engines/domains/types.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Shared TypeScript types for the domain infrastructure engines (availability, suggestions, registration request/result) — an owner-authorized exception to Plan Lock (2026-07-13).",
      "purpose_th": "นิยาม type ที่ engines ด้านโดเมนใช้ร่วมกัน (availability, suggestions, registration request/result) — ข้อยกเว้นที่เจ้าของระบบอนุมัติจาก Plan Lock (2026-07-13)",
      "exports": [
        "ConnectorNotReadyError",
        "DnsRecord",
        "DnsRecordType",
        "DomainAvailability",
        "DomainRegistrationRequest",
        "DomainRegistrationResult",
        "DomainSuggestion",
        "Nameservers",
        "WhoisRecord",
        "connectorNotReady"
      ],
      "status": "active"
    },
    "engines/domains/hostinger.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Hostinger API client for domain search/registration/nameservers/WHOIS — endpoints are explicitly flagged UNVERIFIED (docs site unreachable via automated fetch), so every path is overridable per-connector to avoid a silently wrong hardcoded default.",
      "purpose_th": "client เรียก Hostinger API สำหรับค้นหา/จดทะเบียน/ตั้งค่า nameserver/WHOIS ของโดเมน — ระบุชัดว่า endpoint ยัง 'ไม่ยืนยัน' (เข้าเว็บเอกสารอัตโนมัติไม่ได้) ทุก path จึงตั้งค่าทับได้ต่อ connector เพื่อไม่ให้ default ที่เดาไว้ผิดเงียบ ๆ",
      "exports": [
        "checkAvailability",
        "getNameservers",
        "getWhois",
        "registerDomain",
        "setNameservers",
        "suggestDomains"
      ],
      "status": "active"
    },
    "engines/domains/cloudflare.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Cloudflare API client for DNS/zone management, verified against live Cloudflare API docs; requires a real, Tested, Enabled 'cloudflare' Connector or returns a connectorNotReady error (no mock fallback).",
      "purpose_th": "client เรียก Cloudflare API สำหรับจัดการ DNS/zone ตรวจสอบกับเอกสาร Cloudflare จริงแล้ว ต้องมี Connector 'cloudflare' ที่ Test และ Enable แล้วจริง ไม่งั้นคืน error connectorNotReady ไม่มี mock",
      "exports": [
        "CloudflareZone",
        "createDnsRecord",
        "createZone",
        "deleteDnsRecord",
        "findZoneByDomain",
        "listDnsRecords",
        "updateDnsRecord"
      ],
      "status": "active"
    },
    "core/navigation/resolveNavItems.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "The single place deciding which workspaces a role can switch between via the shared IconRail — an explicit allow-list of real workspaces (Enterprise Workspace Architecture Phase 2/3), excluding developer/architecture pages by construction.",
      "purpose_th": "จุดเดียวที่ตัดสินว่า role หนึ่งสลับไปยัง workspace ไหนได้บ้างผ่าน IconRail — เป็น allow-list ของ workspace จริง (Enterprise Workspace Architecture Phase 2/3) ไม่รวมหน้า developer/architecture โดยการออกแบบ",
      "exports": [
        "WorkspaceNavItem",
        "resolveNavItems"
      ],
      "status": "active"
    },
    "core/auth/resolveDestination.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "The single place deciding where a role lands after login; validates the ?next= redirect param against an open-redirect guard (AUTH-P3 fix 2026-07-14) before trusting it over the role's default landing page.",
      "purpose_th": "จุดเดียวที่ตัดสินว่า role หนึ่งควรไปหน้าไหนหลัง login ตรวจสอบพารามิเตอร์ ?next= กันโจมตีแบบ open-redirect (แก้ไข AUTH-P3 2026-07-14) ก่อนเชื่อถือมันแทนหน้า default ของ role",
      "exports": [
        "isSafeInternalPath",
        "resolveDestination"
      ],
      "status": "active"
    },
    "app/api/admin/domains/whois/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET /api/admin/domains/whois — read-only WHOIS lookup for a domain via engines/domains/hostinger.ts.",
      "purpose_th": "GET /api/admin/domains/whois — ดูข้อมูล WHOIS ของโดเมนแบบ read-only ผ่าน engines/domains/hostinger.ts",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/admin/domains/register/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "POST /api/admin/domains/register — real-money, irreversible domain registration; goes through gateway/domains.ts's preview→execute-with-token flow (Rule 72), never a single-call registration.",
      "purpose_th": "POST /api/admin/domains/register — จดทะเบียนโดเมนที่เสียเงินจริงและย้อนกลับไม่ได้ ผ่าน gateway/domains.ts แบบ preview→execute ด้วย token (Rule 72) ไม่จดทะเบียนในคำสั่งเดียว",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/domains/suggestions/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET /api/admin/domains/suggestions — read-only domain name suggestions for a keyword via engines/domains/hostinger.ts.",
      "purpose_th": "GET /api/admin/domains/suggestions — แนะนำชื่อโดเมนจาก keyword แบบ read-only ผ่าน engines/domains/hostinger.ts",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/admin/domains/availability/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET /api/admin/domains/availability — read-only domain availability check, no Rule-72 gateway needed since it changes nothing.",
      "purpose_th": "GET /api/admin/domains/availability — ตรวจสอบว่าโดเมนว่างไหมแบบ read-only ไม่ต้องผ่าน gateway Rule-72 เพราะไม่เปลี่ยนแปลงอะไร",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "core/workspace/workspaceTemplate.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Generates a real Canvas Workspace from an ApplicationDefinition's real panel list",
      "purpose_th": "สร้าง Canvas Workspace จริงจากรายการ panel จริงของ ApplicationDefinition",
      "exports": [
        "createWorkspaceFromApplication"
      ],
      "status": "active"
    },
    "core/workspace/workspaceState.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Single-writer render snapshot store, written only by screenController.ts",
      "purpose_th": "ที่เก็บ snapshot การแสดงผล เขียนได้จาก screenController.ts เท่านั้น",
      "exports": [
        "WorkspaceState",
        "workspaceState"
      ],
      "status": "active"
    },
    "core/workspace/workspaceLayout.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Workspace JSON persistence (save/load/list/clone) — localStorage, not database",
      "purpose_th": "การบันทึก Workspace JSON (save/load/list/clone) — ใช้ localStorage ไม่ใช่ฐานข้อมูล",
      "exports": [
        "WorkspaceLayoutStore",
        "workspaceLayoutStore"
      ],
      "status": "active"
    },
    "core/workspace/types.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Shared contracts for the Runtime/Attachment/Screen Controller layer",
      "purpose_th": "สัญญาข้อมูลร่วมของชั้น Runtime/Attachment/Screen Controller",
      "exports": [
        "AttachmentEntry",
        "DockPosition",
        "Listener",
        "PanelDefinition",
        "PanelId",
        "Presenter",
        "RuntimeHandle",
        "RuntimeId",
        "RuntimeStatus",
        "Unsubscribe",
        "Visibility",
        "WorkspaceSnapshot"
      ],
      "status": "active"
    },
    "core/workspace/screenController.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "The single authority controlling attach/detach/show/hide/dock/float/fullscreen",
      "purpose_th": "จุดเดียวที่ควบคุมการ attach/detach/show/hide/dock/float/fullscreen",
      "exports": [
        "ScreenController",
        "screenController"
      ],
      "status": "active"
    },
    "core/workspace/runtimeRegistry.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Module-singleton registry of running systems, independent of page lifecycle",
      "purpose_th": "รีจิสทรีของระบบที่กำลังทำงาน แยกจาก lifecycle ของหน้าเว็บ",
      "exports": [
        "RuntimeRegistry",
        "runtimeRegistry"
      ],
      "status": "active"
    },
    "core/workspace/renderModel.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "The only shape data may take crossing from Presenter into a Board — no business fields",
      "purpose_th": "รูปแบบข้อมูลเดียวที่ส่งจาก Presenter ไปยัง Board — ไม่มีฟิลด์ธุรกิจ",
      "exports": [
        "ActionModel",
        "CardModel",
        "ChartModel",
        "EMPTY_RENDER_MODEL",
        "PanelModel",
        "RenderModel",
        "TableModel",
        "WidgetModel"
      ],
      "status": "active"
    },
    "core/workspace/presenterRegistry.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Separated Presentation bridge — converts runtime data to view-models",
      "purpose_th": "สะพาน Separated Presentation — แปลงข้อมูล runtime เป็น view-model",
      "exports": [
        "PresenterRegistry",
        "presenterRegistry"
      ],
      "status": "active"
    },
    "core/workspace/presenter.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Composition point: CanvasNode.moduleId -> Presenter -> RenderModel, honest fallback when no Presenter registered",
      "purpose_th": "จุดประกอบ: CanvasNode.moduleId -> Presenter -> RenderModel มี fallback ที่ไม่ปลอมข้อมูลเมื่อยังไม่มี Presenter จริง",
      "exports": [
        "presentModuleInstance"
      ],
      "status": "active"
    },
    "core/workspace/permissionComposer.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Visibility layer only — reads existing AppRole, creates no new auth logic",
      "purpose_th": "ชั้นการมองเห็นเท่านั้น — อ่าน AppRole ที่มีอยู่ ไม่สร้าง auth logic ใหม่",
      "exports": [
        "isApplicationVisible",
        "isBoardVisible",
        "isWidgetVisible"
      ],
      "status": "active"
    },
    "core/workspace/panelRegistry.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Registry of content units Screen Controller may attach",
      "purpose_th": "รีจิสทรีของหน่วยเนื้อหาที่ Screen Controller อนุญาตให้ attach ได้",
      "exports": [
        "PanelRegistry",
        "panelRegistry"
      ],
      "status": "active"
    },
    "core/workspace/moduleRegistry.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Generates Node metadata automatically from registry/module-registry.json + dependency-graph.json",
      "purpose_th": "สร้างข้อมูล Node อัตโนมัติจาก module-registry.json และ dependency-graph.json",
      "exports": [
        "ModuleNode",
        "ModuleRegistry",
        "generateModuleNodes",
        "moduleRegistry"
      ],
      "status": "active"
    },
    "core/workspace/index.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Barrel export for core/workspace/ (Application-layer files deliberately excluded — see file comment)",
      "purpose_th": "จุดรวม export ของ core/workspace/ (ไม่รวมชั้น Application โดยตั้งใจ)",
      "exports": [
        "EMPTY_RENDER_MODEL",
        "attachmentRegistry",
        "generateModuleNodes",
        "moduleRegistry",
        "panelRegistry",
        "presentModuleInstance",
        "presenterRegistry",
        "resolveBoard",
        "runtimeRegistry",
        "screenController",
        "workspaceState"
      ],
      "status": "active"
    },
    "core/workspace/dockManager.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Dock Manager contract (interface only) — implemented by screenController.ts",
      "purpose_th": "สัญญา Dock Manager (interface เท่านั้น) — ถูก implement โดย screenController.ts",
      "exports": [
        "DockManager"
      ],
      "status": "active"
    },
    "core/workspace/boardRouter.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Maps BoardType to its React component, structurally isolated from Business Engine/DB",
      "purpose_th": "แมป BoardType ไปยัง React component แยกขาดจาก Business Engine/ฐานข้อมูลโดยโครงสร้าง",
      "exports": [
        "resolveBoard"
      ],
      "status": "active"
    },
    "core/workspace/board.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Board Framework contract (initialize/mount/render/update/destroy)",
      "purpose_th": "สัญญา Board Framework (initialize/mount/render/update/destroy)",
      "exports": [
        "Board",
        "BoardType"
      ],
      "status": "active"
    },
    "core/workspace/attachmentRegistry.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Tracks which runtimes are attached/visible/positioned, decoupled from execution",
      "purpose_th": "ติดตามว่า runtime ใดถูก attach/มองเห็น/อยู่ตำแหน่งไหน แยกจากการทำงานจริง",
      "exports": [
        "AttachmentRegistry",
        "attachmentRegistry"
      ],
      "status": "active"
    },
    "core/workspace/applicationWorkspace.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Namespaces a saved Workspace by Application id, reuses workspaceLayoutStore unchanged",
      "purpose_th": "ตั้งชื่อ Workspace ที่บันทึกไว้ตาม Application id ใช้ workspaceLayoutStore เดิมไม่แก้ไข",
      "exports": [
        "loadOrCreateApplicationWorkspace"
      ],
      "status": "active"
    },
    "core/workspace/applicationRouter.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Application Registry lookup + permission check, never calls Gateway/Presenter itself",
      "purpose_th": "ค้นหา Application Registry พร้อมตรวจสิทธิ์ ไม่เรียก Gateway/Presenter เอง",
      "exports": [
        "listVisibleApplications",
        "resolveApplication"
      ],
      "status": "active"
    },
    "core/workspace/applicationRegistry.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "4 real ApplicationDefinitions (Dashboard/Business/Partner/Finance) composed from existing Presenters/Roles",
      "purpose_th": "ApplicationDefinition จริง 4 รายการ ประกอบจาก Presenter/Role ที่มีอยู่แล้ว",
      "exports": [
        "APPLICATIONS"
      ],
      "status": "active"
    },
    "core/workspace/application.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Application Composition types — pure data, no I/O",
      "purpose_th": "ชนิดข้อมูลสำหรับ Application Composition — ข้อมูลล้วน ๆ ไม่มี I/O",
      "exports": [
        "ApplicationDefinition",
        "ApplicationPanel",
        "PresenterId"
      ],
      "status": "active"
    },
    "core/workspace/presenters/workflowPresenter.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Pure transform: WorkflowSummaryDTO -> RenderModel, composes real order status + engines/transactions/state-machine.ts",
      "purpose_th": "แปลงข้อมูล WorkflowSummaryDTO -> RenderModel ประกอบจากสถานะคำสั่งซื้อจริงและ state-machine.ts",
      "exports": [
        "WorkflowSummaryDTO",
        "toRenderModel"
      ],
      "status": "active"
    },
    "core/workspace/presenters/transportPresenter.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Pure transform with explicit availability state — no real transport table exists in production",
      "purpose_th": "แปลงข้อมูลพร้อมสถานะ available ชัดเจน — ยังไม่มีตารางขนส่งจริงในฐานข้อมูล production",
      "exports": [
        "TransportSummaryDTO",
        "toRenderModel"
      ],
      "status": "active"
    },
    "core/workspace/presenters/partnerPresenter.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Pure transform: PartnerSummaryDTO -> RenderModel, zero I/O",
      "purpose_th": "แปลงข้อมูลล้วน ๆ: PartnerSummaryDTO -> RenderModel ไม่มี I/O",
      "exports": [
        "PartnerSummaryDTO",
        "toRenderModel"
      ],
      "status": "active"
    },
    "core/workspace/presenters/orderPresenter.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Pure transform: OrderSummaryDTO -> RenderModel, zero I/O",
      "purpose_th": "แปลงข้อมูลล้วน ๆ: OrderSummaryDTO -> RenderModel ไม่มี I/O",
      "exports": [
        "OrderSummaryDTO",
        "toRenderModel"
      ],
      "status": "active"
    },
    "core/workspace/presenters/materialPresenter.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Pure transform: MaterialSummaryDTO -> RenderModel, zero I/O",
      "purpose_th": "แปลงข้อมูลล้วน ๆ: MaterialSummaryDTO -> RenderModel ไม่มี I/O",
      "exports": [
        "MaterialSummaryDTO",
        "toRenderModel"
      ],
      "status": "active"
    },
    "core/workspace/presenters/invoicePresenter.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Pure transform: InvoiceSummaryDTO -> RenderModel, zero I/O",
      "purpose_th": "แปลงข้อมูลล้วน ๆ: InvoiceSummaryDTO -> RenderModel ไม่มี I/O",
      "exports": [
        "InvoiceSummaryDTO",
        "toRenderModel"
      ],
      "status": "active"
    },
    "core/workspace/presenters/documentPresenter.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Pure transform: DocumentSummaryDTO -> RenderModel, zero I/O",
      "purpose_th": "แปลงข้อมูลล้วน ๆ: DocumentSummaryDTO -> RenderModel ไม่มี I/O",
      "exports": [
        "DocumentSummaryDTO",
        "toRenderModel"
      ],
      "status": "active"
    },
    "core/workspace/presenters/debtPresenter.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Pure transform: DebtSummaryDTO -> RenderModel, zero I/O",
      "purpose_th": "แปลงข้อมูลล้วน ๆ: DebtSummaryDTO -> RenderModel ไม่มี I/O",
      "exports": [
        "DebtSummaryDTO",
        "toRenderModel"
      ],
      "status": "active"
    },
    "core/workspace/gateway/presenterMap.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Server-only map from PresenterId to real Gateway+Presenter composition",
      "purpose_th": "แผนที่ฝั่ง server จาก PresenterId ไปยังการประกอบ Gateway+Presenter จริง",
      "exports": [
        "resolvePanelRenderModel"
      ],
      "status": "active"
    },
    "core/workspace/gateway/presentationGateway.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Presentation Gateway — sole server boundary for auth + real Supabase reads, returns DTOs never raw rows",
      "purpose_th": "Presentation Gateway — จุดเดียวฝั่ง server ที่ตรวจสิทธิ์และอ่านข้อมูลจริงจาก Supabase คืนค่าเป็น DTO ไม่ใช่แถวข้อมูลดิบ",
      "exports": [
        "PresentationGatewayDeps",
        "WorkflowShape",
        "WorkflowStepShape",
        "createPresentationGateway"
      ],
      "status": "active"
    },
    "components/workspace/canvas/useCanvasState.ts": {
      "owner": "components",
      "layer": "components",
      "purpose": "Canvas interaction state (placement/selection/viewport/screens), bridges to screenController on attach/dock/visibility changes",
      "purpose_th": "สถานะการโต้ตอบของ Canvas เชื่อมกับ screenController เมื่อมีการ attach/dock/visibility เปลี่ยน",
      "exports": [
        "useCanvasState"
      ],
      "status": "active"
    },
    "components/workspace/canvas/types.ts": {
      "owner": "components",
      "layer": "components",
      "purpose": "Visual Canvas types: CanvasNode/Connection/Screen/WorkspaceLayout",
      "purpose_th": "ชนิดข้อมูลของ Visual Canvas: CanvasNode/Connection/Screen/WorkspaceLayout",
      "exports": [
        "CanvasConnection",
        "CanvasNode",
        "Screen",
        "Viewport",
        "WorkspaceLayout"
      ],
      "status": "active"
    },
    "components/workspace/canvas/index.ts": {
      "owner": "components",
      "layer": "components",
      "purpose": "Barrel export for the Visual Canvas editor components",
      "purpose_th": "จุดรวม export ของ component แก้ไข Visual Canvas",
      "exports": [
        "Canvas",
        "ConnectionLayer",
        "ModuleInspector",
        "ModulePalette",
        "NodeRenderer",
        "PropertyInspector",
        "useCanvasState"
      ],
      "status": "active",
      "entry_point": true
    },
    "components/workspace/canvas/Canvas.tsx": {
      "owner": "components",
      "layer": "components",
      "purpose": "Visual Workspace editor — composes Palette, pan/zoom surface, Dock System, Inspectors, Screen/Workspace management",
      "purpose_th": "ตัวแก้ไข Visual Workspace — รวม Palette, พื้นที่ pan/zoom, Dock System, Inspector, การจัดการ Screen/Workspace",
      "exports": [
        "Canvas"
      ],
      "status": "active"
    },
    "components/workspace/canvas/ConnectionLayer.tsx": {
      "owner": "components",
      "layer": "components",
      "purpose": "SVG rendering of recorded node connections — drawing a line never executes anything",
      "purpose_th": "วาดเส้นเชื่อม node ด้วย SVG — การวาดไม่ทำให้เกิดการทำงานใด ๆ",
      "exports": [
        "ConnectionLayer"
      ],
      "status": "active"
    },
    "components/workspace/canvas/ModuleInspector.tsx": {
      "owner": "components",
      "layer": "components",
      "purpose": "Read-only view of a selected Panel's Module Registry metadata + connected modules",
      "purpose_th": "แสดงข้อมูล metadata ของ Panel ที่เลือกจาก Module Registry และโมดูลที่เชื่อมต่อ แบบอ่านอย่างเดียว",
      "exports": [
        "ModuleInspector"
      ],
      "status": "active"
    },
    "components/workspace/canvas/ModulePalette.tsx": {
      "owner": "components",
      "layer": "components",
      "purpose": "Lists moduleRegistry.list() only — never hardcodes a module node",
      "purpose_th": "แสดงรายการจาก moduleRegistry.list() เท่านั้น — ไม่ hardcode module node",
      "exports": [
        "ModulePalette"
      ],
      "status": "active"
    },
    "components/workspace/canvas/NodeRenderer.tsx": {
      "owner": "components",
      "layer": "components",
      "purpose": "Renders one placed module instance — floating (draggable) or docked (static) mode",
      "purpose_th": "แสดงผล module instance ที่วางไว้หนึ่งตัว — โหมด floating (ลากได้) หรือ docked (นิ่ง)",
      "exports": [
        "NodeRenderer"
      ],
      "status": "active"
    },
    "components/workspace/canvas/PropertyInspector.tsx": {
      "owner": "components",
      "layer": "components",
      "purpose": "Edits a Panel's position/size/color/visibility/dock position — routes through screenController",
      "purpose_th": "แก้ไขตำแหน่ง/ขนาด/สี/การมองเห็น/ตำแหน่ง dock ของ Panel — ผ่าน screenController เท่านั้น",
      "exports": [
        "PropertyInspector"
      ],
      "status": "active"
    },
    "components/workspace/WorkspaceContext.tsx": {
      "owner": "components",
      "layer": "components",
      "purpose": "Identity context + read-only Screen Controller snapshot subscription (not mounted anywhere yet)",
      "purpose_th": "Context ระบุตัวตน + subscribe อ่าน snapshot ของ Screen Controller (ยังไม่ได้ mount ที่ไหน)",
      "exports": [
        "WorkspaceIdentity",
        "WorkspaceProvider",
        "useWorkspaceIdentity",
        "useWorkspaceState"
      ],
      "status": "active",
      "deprecated": true
    },
    "core/workspace/planner/types.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Execution Plan Generator (Phase 7.6) pure types — ExecutionPlan describes the order/staging capabilities could run in, purely descriptive data derived from a validated CompositionPlan; never runs anything.",
      "purpose_th": "type ล้วน ๆ ของ Execution Plan Generator (Phase 7.6) — ExecutionPlan อธิบายลำดับ/สเตจที่ capability จะรันได้ เป็นข้อมูลบรรยายจาก CompositionPlan ที่ validate แล้ว ไม่รันอะไรจริง",
      "exports": [
        "ExecutionPlan",
        "ExecutionValidationIssue",
        "ExecutionValidationIssueType",
        "ExecutionValidationResult"
      ],
      "status": "active"
    },
    "core/workspace/planner/index.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Barrel export for core/workspace/planner — re-exports executionPlanner, validateExecutionPlan, isPlanFrozen and their types.",
      "purpose_th": "ไฟล์ barrel export ของ core/workspace/planner — re-export executionPlanner, validateExecutionPlan, isPlanFrozen และ type ที่เกี่ยวข้อง",
      "exports": [
        "executionPlanner",
        "isPlanFrozen",
        "validateExecutionPlan"
      ],
      "status": "active"
    },
    "core/workspace/planner/executionPlanner.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Execution Planner (Phase 7.6) — converts a CompositionPlan into an ExecutionPlan by grouping capabilities into dependency-free stages, purely descriptive, guarded against infinite loops on an undetected cycle.",
      "purpose_th": "Execution Planner (Phase 7.6) — แปลง CompositionPlan เป็น ExecutionPlan โดยจัดกลุ่ม capability เป็นสเตจที่ไม่มี dependency ค้าง เป็นการบรรยายอย่างเดียว มีการ์ดกันลูปไม่รู้จบถ้ามี cycle หลุดมา",
      "exports": [
        "executionPlanner"
      ],
      "status": "active"
    },
    "core/workspace/planner/executionPlanValidator.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Execution Plan Validator (Phase 7.6) — pure checks (duplicate stage, missing capability, unresolved dependency, duplicate execution) over already-computed stage data; frozen-check kept separate to avoid a chicken-and-egg self-reference.",
      "purpose_th": "Execution Plan Validator (Phase 7.6) — ตรวจสอบข้อมูลสเตจที่คำนวณแล้ว (สเตจซ้ำ, capability หาย, dependency ไม่ครบ, รันซ้ำ) แยกการเช็ค frozen ออกต่างหากกันปัญหา self-reference",
      "exports": [
        "isPlanFrozen",
        "validateExecutionPlan"
      ],
      "status": "active"
    },
    "core/workspace/orchestrator/types.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Types for the Runtime Orchestrator (ExecutionStatus, ExecutionProgress, ExecutionSession, ExecutionRetryPolicy, etc.) that tracks a running ExecutionPlan through its lifecycle.",
      "purpose_th": "นิยาม type ของ Runtime Orchestrator (ExecutionStatus, ExecutionProgress, ExecutionSession, ExecutionRetryPolicy ฯลฯ) สำหรับติดตาม ExecutionPlan ที่กำลังรันตลอด lifecycle",
      "exports": [
        "ExecutionLifecycleIssue",
        "ExecutionLifecycleIssueType",
        "ExecutionLifecycleValidationResult",
        "ExecutionProgress",
        "ExecutionRetryPolicy",
        "ExecutionSchedule",
        "ExecutionSession",
        "ExecutionSessionMetadata",
        "ExecutionStatus",
        "OrchestratorStartOptions",
        "RuntimeOrchestrator",
        "ScheduledStage"
      ],
      "status": "active"
    },
    "core/workspace/orchestrator/runtimeOrchestrator.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Runtime Orchestrator — drives an ExecutionPlan through its session lifecycle (start/complete/fail capabilities), composing the state machine, scheduler, progress tracker, and lifecycle validator; asserts the plan is valid before starting.",
      "purpose_th": "Runtime Orchestrator — ขับเคลื่อน ExecutionPlan ผ่านวงจรชีวิตของ session (เริ่ม/จบ/fail capability) ประกอบ state machine, scheduler, progress tracker, lifecycle validator เข้าด้วยกัน ตรวจว่า plan valid ก่อนเริ่มเสมอ",
      "exports": [
        "runtimeOrchestrator"
      ],
      "status": "active"
    },
    "core/workspace/orchestrator/index.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Barrel export for core/workspace/orchestrator — re-exports runtimeOrchestrator, executionStateMachine, executionScheduler, executionProgressTracker, executionLifecycleValidator and their types.",
      "purpose_th": "ไฟล์ barrel export ของ core/workspace/orchestrator — re-export runtimeOrchestrator, executionStateMachine, executionScheduler, executionProgressTracker, executionLifecycleValidator และ type ที่เกี่ยวข้อง",
      "exports": [
        "executionLifecycleValidator",
        "executionProgressTracker",
        "executionScheduler",
        "executionStateMachine",
        "runtimeOrchestrator"
      ],
      "status": "active",
      "known_gap_ref": "TASK-038"
    },
    "core/workspace/orchestrator/executionStateMachine.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Defines allowed ExecutionStatus transitions (Created→Queued→Preparing→Running→...) and checks whether a given transition is legal; includes a deliberate Running→Running self-transition for multi-stage plans.",
      "purpose_th": "นิยาม transition ที่อนุญาตของ ExecutionStatus (Created→Queued→Preparing→Running→...) และตรวจว่า transition หนึ่งถูกต้องไหม รวม self-transition Running→Running ที่จำเป็นสำหรับ plan หลายสเตจ",
      "exports": [
        "executionStateMachine"
      ],
      "status": "active"
    },
    "core/workspace/orchestrator/executionScheduler.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Turns an ExecutionPlan's stages into an ExecutionSchedule with cloned ScheduledStage objects and a flat list of pending capabilityIds.",
      "purpose_th": "แปลงสเตจของ ExecutionPlan เป็น ExecutionSchedule พร้อม ScheduledStage ที่ clone แล้ว และรายการ capabilityId ที่รอดำเนินการแบบเรียงตรง",
      "exports": [
        "executionScheduler"
      ],
      "status": "active"
    },
    "core/workspace/orchestrator/executionProgressTracker.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Tracks and computes per-capability and per-stage progress (0-1 clamped) and overall progress for a running ExecutionPlan.",
      "purpose_th": "ติดตามและคำนวณ progress ต่อ capability และต่อสเตจ (จำกัดค่า 0-1) รวมถึง progress รวมของ ExecutionPlan ที่กำลังรัน",
      "exports": [
        "executionProgressTracker"
      ],
      "status": "active"
    },
    "core/workspace/orchestrator/executionLifecycleValidator.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Validates ExecutionStatus transitions against executionStateMachine and checks for structural issues (e.g. duplicates) in an ExecutionSession.",
      "purpose_th": "ตรวจสอบ transition ของ ExecutionStatus ตาม executionStateMachine และตรวจปัญหาโครงสร้าง (เช่นข้อมูลซ้ำ) ใน ExecutionSession",
      "exports": [
        "executionLifecycleValidator"
      ],
      "status": "active"
    },
    "core/workspace/composer/types.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Capability Composer Foundation (Phase 7.5) pure planning types — zero runtime dependency; deliberately a separate CapabilityId-based system from the existing PresenterId-based ApplicationDefinition.",
      "purpose_th": "type ล้วน ๆ ของ Capability Composer Foundation (Phase 7.5) — ไม่มี runtime dependency ตั้งใจแยกจากระบบ ApplicationDefinition แบบ PresenterId ที่มีอยู่แล้ว เพราะใช้ CapabilityId คนละแบบ",
      "exports": [
        "CompositionPlan",
        "CompositionRequest",
        "ValidationIssue",
        "ValidationIssueType",
        "ValidationResult"
      ],
      "status": "active"
    },
    "core/workspace/composer/index.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Barrel export for core/workspace/composer — re-exports capabilityComposer, composerResolver, validateComposition, capabilityRegistryAccess and their types.",
      "purpose_th": "ไฟล์ barrel export ของ core/workspace/composer — re-export capabilityComposer, composerResolver, validateComposition, capabilityRegistryAccess และ type ที่เกี่ยวข้อง",
      "exports": [
        "capabilityComposer",
        "capabilityRegistryAccess",
        "composerResolver",
        "validateComposition"
      ],
      "status": "active",
      "known_gap_ref": "TASK-038"
    },
    "core/workspace/composer/composerValidator.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Composer Validator (Phase 7.5) — checks a resolved capability set against registry/capability-registry.json only (missing/duplicate capability, circular/missing dependency); never executes anything.",
      "purpose_th": "Composer Validator (Phase 7.5) — ตรวจ capability set ที่ resolve แล้วกับ registry/capability-registry.json เท่านั้น (capability หาย/ซ้ำ, dependency วนลูป/หาย) ไม่รันอะไรจริง",
      "exports": [
        "validateComposition"
      ],
      "status": "active"
    },
    "core/workspace/composer/composerResolver.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Composer Resolver (Phase 7.5) — the named entry point converting an ApplicationDefinition into a CompositionPlan, delegating entirely to capabilityComposer; not yet wired to anything real.",
      "purpose_th": "Composer Resolver (Phase 7.5) — จุดเข้าที่แปลง ApplicationDefinition เป็น CompositionPlan โดยส่งต่อให้ capabilityComposer ทั้งหมด ยังไม่ได้เชื่อมกับของจริง",
      "exports": [
        "ComposerApplicationDefinition",
        "composerResolver"
      ],
      "status": "active"
    },
    "core/workspace/composer/capabilityRegistryAccess.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Read-only accessor over registry/capability-registry.json — the only data source anything under core/workspace/composer/ may touch (no Runtime/Engine/Gateway/Presenter/Supabase import allowed, verified by grep).",
      "purpose_th": "accessor แบบ read-only เข้าถึง registry/capability-registry.json — เป็นแหล่งข้อมูลเดียวที่ core/workspace/composer/ แตะได้ (ห้าม import Runtime/Engine/Gateway/Presenter/Supabase ตรวจด้วย grep แล้ว)",
      "exports": [
        "CapabilityEntry",
        "capabilityRegistryAccess"
      ],
      "status": "active"
    },
    "core/workspace/composer/capabilityComposer.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Capability Composer (Phase 7.5) — planning only; resolves requested CapabilityIds against the registry, expands transitive dependencies, topologically orders them, validates, and returns an immutable CompositionPlan.",
      "purpose_th": "Capability Composer (Phase 7.5) — เฉพาะการวางแผน resolve CapabilityId ที่ขอมากับ registry ขยาย dependency ที่เชื่อมต่อกันเป็นทอด ๆ เรียงลำดับแบบ topological ตรวจสอบแล้วคืน CompositionPlan ที่แก้ไขไม่ได้",
      "exports": [
        "capabilityComposer"
      ],
      "status": "active"
    },
    "app/auth/confirm/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET /auth/confirm — handles magic-link/OTP sign-in via verifyOtp (backup login path added 2026-07-14), with a per-IP sliding-window rate limiter against token_hash brute-forcing.",
      "purpose_th": "GET /auth/confirm — จัดการ login แบบ magic-link/OTP ผ่าน verifyOtp (ช่องทาง login สำรอง เพิ่มมา 2026-07-14) มี rate limiter ต่อ IP กัน brute-force ที่ token_hash",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/admin/line-customers/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET /api/admin/line-customers — read-only cross-reference: every distinct LINE contact plus, where the LINE name matches a real company, that company's debt status; built from line_events + companies + debt_snapshots.",
      "purpose_th": "GET /api/admin/line-customers — มุมมอง read-only ของ contact LINE ทุกคน และถ้าชื่อ LINE ตรงกับบริษัทจริง จะแสดงสถานะหนี้ด้วย สร้างจาก line_events + companies + debt_snapshots",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/admin/line-customers/[lineUserId]/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET /api/admin/line-customers/[lineUserId] — full message timeline for one LINE contact plus their matched company's real documents, read-only.",
      "purpose_th": "GET /api/admin/line-customers/[lineUserId] — ไทม์ไลน์ข้อความทั้งหมดของ contact LINE คนหนึ่ง พร้อมเอกสารจริงของบริษัทที่จับคู่ได้ แบบ read-only",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "components/workspace/WorkspaceShell.tsx": {
      "owner": "components",
      "layer": "components",
      "purpose": "Shared shell (Enterprise Workspace Architecture Phase 2/3) for Admin/Business/Partner/User Workspace, reusing components/ui-kit/IconRail; resolves icon components client-side from string names passed by the server layout.",
      "purpose_th": "shell ที่ Admin/Business/Partner/User Workspace ใช้ร่วมกัน (Enterprise Workspace Architecture Phase 2/3) ใช้ components/ui-kit/IconRail ซ้ำ resolve icon component ฝั่ง client จากชื่อ string ที่ server layout ส่งมา",
      "exports": [
        "WorkspaceShell"
      ],
      "status": "active"
    },
    "app/workspace/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Single workspace entry point — thin redirect to the authed user's real workspace via resolveDestination(), or to /login if anonymous.",
      "purpose_th": "จุดเข้า workspace เดียว — redirect บาง ๆ ไปหน้า workspace จริงของ user ที่ login แล้วผ่าน resolveDestination() หรือไป /login ถ้ายังไม่ login",
      "exports": [
        "WorkspacePage"
      ],
      "status": "active"
    },
    "app/user/layout.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Server layout for /user — enforces auth+role (Enterprise Workspace Architecture Phase 2), resolves nav items, and renders WorkspaceShell around page content.",
      "purpose_th": "server layout ของ /user — บังคับตรวจสอบสิทธิ์+role (Enterprise Workspace Architecture Phase 2) resolve nav items แล้วห่อ content ด้วย WorkspaceShell",
      "exports": [
        "UserLayout"
      ],
      "status": "active"
    },
    "app/partner/layout.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Server layout for /partner — same pattern as app/user/layout.tsx: enforces auth+role, resolves nav items, renders WorkspaceShell.",
      "purpose_th": "server layout ของ /partner — รูปแบบเดียวกับ app/user/layout.tsx: บังคับตรวจสอบสิทธิ์+role, resolve nav items, ห่อด้วย WorkspaceShell",
      "exports": [
        "PartnerLayout"
      ],
      "status": "active"
    },
    "app/admin/line-customers/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Client page for the admin LINE-customers view — lists LINE contacts with message count, matched company, debt info, and pending drafts, using the AppShell/ActionBar/MapView UI-kit components.",
      "purpose_th": "หน้า client ของ admin แสดงรายชื่อ contact LINE พร้อมจำนวนข้อความ, บริษัทที่จับคู่ได้, ข้อมูลหนี้, และร่างที่รอดำเนินการ ใช้ AppShell/ActionBar/MapView จาก ui-kit",
      "exports": [
        "LineCustomersPage"
      ],
      "status": "active"
    },
    "app/account/change-password/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Server page reached after the backup magic-link login flow (2026-07-14) where the user sets a real password; open to any authenticated user, not just magic-link arrivals.",
      "purpose_th": "หน้า server ที่ผู้ใช้เข้าถึงหลัง login ด้วย magic link สำรอง (2026-07-14) เพื่อตั้งรหัสผ่านจริง เปิดให้ผู้ใช้ที่ login แล้วทุกคน ไม่จำกัดเฉพาะคนที่มาจาก magic link",
      "exports": [
        "ChangePasswordPage"
      ],
      "status": "active"
    },
    "app/account/change-password/ChangePasswordForm.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Change-password form for the account area — posts real credential updates through the existing auth flow.",
      "purpose_th": "ฟอร์มเปลี่ยนรหัสผ่านในพื้นที่บัญชี — ส่งการเปลี่ยนรหัสผ่านจริงผ่าน flow การยืนยันตัวตนเดิม",
      "exports": [
        "ChangePasswordForm"
      ],
      "status": "active"
    },
    "engines/documents/selfDescription.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "SDRN-P1 Self-Description Interface for the Document Engine — the one module this phase wires end-to-end per explicit owner scoping; kept in its own file since engine.ts is imported client-side and this does Node-only fs reads",
      "purpose_th": "SDRN-P1 Self-Description ของ Document Engine — โมดูลเดียวที่ phase นี้ต่อครบจริงตามที่ owner scope ไว้ แยกไฟล์จาก engine.ts เพราะไฟล์นั้นถูก import ฝั่ง client แต่ตัวนี้อ่านไฟล์ผ่าน Node fs",
      "exports": [
        "createDocumentEngineRuntimeInterface",
        "describeDocumentEngine",
        "getDocumentEngineContextBudget",
        "getDocumentEngineDeltaContext",
        "getDocumentEngineExecutionReadiness",
        "getDocumentEngineRuntimeContract",
        "getDocumentEngineWorkOrder"
      ],
      "status": "active"
    },
    "app/api/admin/runtime/document-engine/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET /api/admin/runtime/document-engine — serves engines/documents/selfDescription.ts's computed Self Description over HTTP (bridging its Node-fs-only code to the browser), plus exposes individual Runtime Interface methods via ?method=.",
      "purpose_th": "GET /api/admin/runtime/document-engine — เป็นสะพานให้ Self Description ของ engines/documents/selfDescription.ts (ที่อ่านไฟล์ผ่าน Node fs อย่างเดียว) เข้าถึงได้ผ่าน HTTP รวมถึงเรียกเมธอดของ Runtime Interface แต่ละตัวผ่าน ?method=",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "scripts/record-validation.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Validation Result Ledger recorder (DNA-000050) — CLI, appends every real validator run (module/command/validator/result/root_cause/evidence/suggested_fix/fixed_by/verification_result) to registry/VALIDATION_RESULTS.json, and links it to Runtime Trace (registers a validation_result span in registry/trace/trace.registry.json), Event Timeline (registers validation.result_recorded in registry/events.json), CHANGELOG (verifies --fixed-by against real change_id), and Knowledge Engine (cross-checks FAIL root causes against existence.json known_mistakes). Zero top-level exports (CLI entry point, same shape as plugins/registerAllDrivers.ts) — invisible to sync-registry.ts auto-detection, registered manually here for the same reason DNA-000044 registered registerAllDrivers.ts by hand.",
      "purpose_th": "ตัวบันทึกผล Validation (DNA-000050)",
      "exports": [],
      "entry_point": true,
      "status": "active"
    },
    "scripts/deploy-gate.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Deploy Gate (DNA-000053, Rule 106 step 5) — npm run deploy-gate. Runs the real scripts/governance.sh, then for every real FAIL renders a human-readable block (Reason/Location/Root Cause/Required Action/Status) sourced from the latest matching registry/VALIDATION_RESULTS.json entry and cross-referenced against existence.json known_mistakes, instead of a bare exit code. Exits 1 (NOT READY) on any FAIL, 0 (READY) only when governance.sh reports all checks passing. Zero top-level exports (CLI entry point) — registered manually, same reason as scripts/record-validation.ts.",
      "purpose_th": "Deploy Gate (DNA-000053) — บล็อก deploy พร้อมคำอธิบายภาษาคน",
      "exports": [],
      "entry_point": true,
      "status": "active"
    },
    "plugins/drivers/line.selfDescription.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "SDRN-P6 full RuntimeContract for the LINE Driver (plugins/drivers/line.ts) — the second of exactly 2 modules wired this phase, chosen because this codebase already has a verified root-cause history for it (KM-002-line)",
      "purpose_th": "SDRN-P6 RuntimeContract เต็มรูปแบบของ LINE Driver (plugins/drivers/line.ts) — โมดูลที่ 2 จาก 2 ที่ phase นี้ต่อครบ เลือกเพราะมีประวัติ root-cause ที่ยืนยันแล้วอยู่แล้ว (KM-002-line)",
      "exports": [
        "getLineDriverContextBudget",
        "getLineDriverDeltaContext",
        "getLineDriverExecutionReadiness",
        "getLineDriverRuntimeContract",
        "getLineDriverWorkOrder"
      ],
      "status": "active"
    },
    "core/runtime/contextBroker.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "SDRN-P8 Runtime Context Broker — computes each module's RuntimeContract once, caches it, and serves all derived views (WorkOrder/ExecutionReadiness/etc.) from that same cached instance instead of recomputing per view",
      "purpose_th": "SDRN-P8 Runtime Context Broker — คำนวณ RuntimeContract ของแต่ละโมดูลครั้งเดียวแล้ว cache ไว้ ให้ view ที่ derive ออกมา (WorkOrder/ExecutionReadiness ฯลฯ) ใช้ข้อมูล cache เดียวกัน ไม่คำนวณซ้ำทุกครั้ง",
      "exports": [
        "ArchitectureInfo",
        "ContractProvider",
        "ExecutionReport",
        "RuntimeMeasurement",
        "RuntimePacket",
        "generateExecutionReport",
        "getRuntimePacket",
        "measureCurrentWindow",
        "readCounter",
        "registerProvider",
        "resetBroker"
      ],
      "status": "active"
    },
    "gateway/auth.ts": {
      "owner": "gateway",
      "layer": "gateway",
      "purpose": "Thin Gateway wrapper (TASK-033) around createServerSupabase so core/auth/session.ts can resolve the live Supabase Auth session without core importing services/ directly, which the dependency graph disallows; read-only, no writes.",
      "purpose_th": "wrapper บาง ๆ ของ Gateway (TASK-033) ครอบ createServerSupabase ให้ core/auth/session.ts เรียก session จริงของ Supabase Auth ได้โดยไม่ต้อง import services/ ตรง ๆ ซึ่ง dependency graph ไม่อนุญาต เป็น read-only ไม่มีการเขียนข้อมูล",
      "exports": [
        "getServerSupabaseClient"
      ],
      "status": "active"
    },
    "plugins/drivers/chrome.selfDescription.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "Runtime Self-Describing Contract for the Chrome Driver (plugins/drivers/chrome.ts), SDRN-P11 — every field computed from real files at call time, no hardcoded values that could go stale.",
      "purpose_th": "Runtime Self-Describing Contract ของ Chrome Driver (plugins/drivers/chrome.ts) ตาม SDRN-P11 — ทุกฟิลด์คำนวณจากไฟล์จริงตอนเรียกใช้ ไม่มีค่า hardcode ที่จะล้าสมัย",
      "exports": [
        "getChromeDriverContextBudget",
        "getChromeDriverDeltaContext",
        "getChromeDriverExecutionReadiness",
        "getChromeDriverRuntimeContract",
        "getChromeDriverWorkOrder"
      ],
      "status": "active"
    },
    "plugins/drivers/vscode.selfDescription.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "Self-description descriptor for the VS Code driver — declares its real search/click/type/read responsibilities (Quick Open, integrated terminal toggle, keystrokes, window title) and builds its RuntimeContract via selfDescriptionFactory.",
      "purpose_th": "descriptor อธิบายตัวเองของ VS Code driver — ระบุพฤติกรรมจริงของ search/click/type/read (Quick Open, สลับ terminal, ส่งคีย์, อ่านชื่อหน้าต่าง) และสร้าง RuntimeContract ผ่าน selfDescriptionFactory",
      "exports": [
        "getVscodeDriverContextBudget",
        "getVscodeDriverDeltaContext",
        "getVscodeDriverExecutionReadiness",
        "getVscodeDriverRuntimeContract",
        "getVscodeDriverWorkOrder"
      ],
      "status": "active"
    },
    "plugins/drivers/terminal.selfDescription.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "Self-description descriptor for the Terminal driver — declares real search (find shell command), click, type (runs shell command), read (last 500 chars of tab) responsibilities via selfDescriptionFactory.",
      "purpose_th": "descriptor อธิบายตัวเองของ Terminal driver — ระบุพฤติกรรมจริงของ search (คำสั่ง find), click, type (รันคำสั่ง shell), read (500 ตัวอักษรล่าสุดของแท็บ) ผ่าน selfDescriptionFactory",
      "exports": [
        "getTerminalDriverContextBudget",
        "getTerminalDriverDeltaContext",
        "getTerminalDriverExecutionReadiness",
        "getTerminalDriverRuntimeContract",
        "getTerminalDriverWorkOrder"
      ],
      "status": "active"
    },
    "plugins/drivers/selfDescriptionFactory.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "Shared RuntimeContract factory (TASK-037, SDRN-P12) computing the common self-description logic once for all 11 drivers, replacing duplicated ~140-line copies; each driver supplies only its own real descriptor.",
      "purpose_th": "factory สร้าง RuntimeContract ที่ใช้ร่วมกัน (TASK-037, SDRN-P12) คำนวณ logic ที่เหมือนกันของ driver ทั้ง 11 ตัวครั้งเดียว แทนการก็อปโค้ด ~140 บรรทัดซ้ำ ๆ แต่ละ driver ส่งแค่ descriptor จริงของตัวเอง",
      "exports": [
        "DriverDescriptor",
        "createDriverContextBudget",
        "createDriverDeltaContext",
        "createDriverExecutionReadiness",
        "createDriverRuntimeContract",
        "createDriverWorkOrder"
      ],
      "status": "active"
    },
    "plugins/drivers/pdf.selfDescription.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "Self-description descriptor for the PDF Viewer (Preview.app) driver — declares real search/print/export/keystroke/read-title responsibilities via selfDescriptionFactory.",
      "purpose_th": "descriptor อธิบายตัวเองของ PDF Viewer driver (Preview.app) — ระบุพฤติกรรมจริง search/print/export/ส่งคีย์/อ่านชื่อหน้าต่าง ผ่าน selfDescriptionFactory",
      "exports": [
        "getPdfDriverContextBudget",
        "getPdfDriverDeltaContext",
        "getPdfDriverExecutionReadiness",
        "getPdfDriverRuntimeContract",
        "getPdfDriverWorkOrder"
      ],
      "status": "active"
    },
    "plugins/drivers/maps.selfDescription.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "Self-description descriptor for the Google Maps driver — declares it runs inside Chrome, real search-URL open, click(url:), keystroke, and read (active Chrome tab URL) responsibilities via selfDescriptionFactory.",
      "purpose_th": "descriptor อธิบายตัวเองของ Google Maps driver — ระบุว่าทำงานอยู่ใน Chrome, เปิด URL ค้นหาจริง, click(url:), ส่งคีย์, อ่าน URL แท็บ Chrome ที่ใช้งานอยู่ ผ่าน selfDescriptionFactory",
      "exports": [
        "getMapsDriverContextBudget",
        "getMapsDriverDeltaContext",
        "getMapsDriverExecutionReadiness",
        "getMapsDriverRuntimeContract",
        "getMapsDriverWorkOrder"
      ],
      "status": "active"
    },
    "plugins/drivers/mail.selfDescription.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "Self-description descriptor for the Mail driver — declares real search shortcut, compose/subject/body click targets, keystrokes, and real inbox count read via AppleScript, via selfDescriptionFactory.",
      "purpose_th": "descriptor อธิบายตัวเองของ Mail driver — ระบุ shortcut ค้นหาจริง, click สำหรับ compose/subject/body, ส่งคีย์, อ่านจำนวนอีเมลในกล่องขาเข้าจริงผ่าน AppleScript ผ่าน selfDescriptionFactory",
      "exports": [
        "getMailDriverContextBudget",
        "getMailDriverDeltaContext",
        "getMailDriverExecutionReadiness",
        "getMailDriverRuntimeContract",
        "getMailDriverWorkOrder"
      ],
      "status": "active"
    },
    "plugins/drivers/github.selfDescription.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "Self-description descriptor for GitHub runtime driver (internal).",
      "purpose_th": "descriptor อธิบายตัวเองของ GitHub runtime driver ภายในระบบ",
      "exports": [
        "getGithubDriverContextBudget",
        "getGithubDriverDeltaContext",
        "getGithubDriverExecutionReadiness",
        "getGithubDriverRuntimeContract",
        "getGithubDriverWorkOrder"
      ],
      "status": "active"
    },
    "plugins/drivers/finder.selfDescription.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "Self-description descriptor for the Finder driver — declares real POSIX-path search/open, new-folder click, keystrokes, selected-file read, and a REAL OVERRIDE close() (unlike other drivers which inherit BaseDriver's default).",
      "purpose_th": "descriptor อธิบายตัวเองของ Finder driver — ระบุ search/เปิด path จริง, click สร้างโฟลเดอร์ใหม่, ส่งคีย์, อ่านไฟล์ที่เลือก และ close() ที่ override จริง (ต่างจาก driver อื่นที่ใช้ default ของ BaseDriver)",
      "exports": [
        "getFinderDriverContextBudget",
        "getFinderDriverDeltaContext",
        "getFinderDriverExecutionReadiness",
        "getFinderDriverRuntimeContract",
        "getFinderDriverWorkOrder"
      ],
      "status": "active"
    },
    "plugins/drivers/earth.selfDescription.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "Self-description descriptor for the Google Earth driver — declares real native AppleScript SearchLocation for search, but click() is a confirmed real no-op stub (verified by reading the file directly).",
      "purpose_th": "descriptor อธิบายตัวเองของ Google Earth driver — ระบุ search จริงผ่าน AppleScript SearchLocation แต่ click() เป็น no-op จริง ๆ (ตรวจสอบจากการอ่านไฟล์โดยตรงแล้ว)",
      "exports": [
        "getEarthDriverContextBudget",
        "getEarthDriverDeltaContext",
        "getEarthDriverExecutionReadiness",
        "getEarthDriverRuntimeContract",
        "getEarthDriverWorkOrder"
      ],
      "status": "active"
    },
    "plugins/drivers/calendar.selfDescription.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "Self-description descriptor for the Calendar driver — declares real search (Cmd+F), new-event/submit click targets, keystrokes, and window-title read via selfDescriptionFactory.",
      "purpose_th": "descriptor อธิบายตัวเองของ Calendar driver — ระบุ search จริง (Cmd+F), click สำหรับสร้าง event ใหม่/submit, ส่งคีย์, อ่านชื่อหน้าต่าง ผ่าน selfDescriptionFactory",
      "exports": [
        "getCalendarDriverContextBudget",
        "getCalendarDriverDeltaContext",
        "getCalendarDriverExecutionReadiness",
        "getCalendarDriverRuntimeContract",
        "getCalendarDriverWorkOrder"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/engines/media.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Human Reality Timeline (2026-07-16/17): fetches the real original binary content of a LINE message (images first) via LINE's Content API and stores it in the private 'attachments' Storage bucket under line-media/, returning a storage path (not a URL, since the bucket is private and URLs must be signed fresh per read).",
      "purpose_th": "Human Reality Timeline (16-17 ก.ค. 2026): ดึงเนื้อหาต้นฉบับจริง (เริ่มจากรูปภาพ) ของข้อความ LINE ผ่าน LINE Content API แล้วเก็บลง Storage bucket ส่วนตัว 'attachments' ใต้ path line-media/ คืนค่าเป็น storage path (ไม่ใช่ URL เพราะ bucket เป็น private ต้อง sign URL ใหม่ทุกครั้งที่อ่าน)",
      "exports": [
        "fetchAndStoreLineMedia"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/handlers/file.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Handles LINE file-type messages (PDFs and other document attachments) — stores the original, then runs the same Claude classify + processClassifiedImage pipeline as handlers/image.ts (Claude vision now supports PDF via a document content block), with the same local-Ollama ai_tasks fallback on failure.",
      "purpose_th": "จัดการข้อความประเภทไฟล์จาก LINE (PDF และเอกสารแนบอื่นๆ) — เก็บต้นฉบับแล้วส่งเข้า pipeline จำแนกเอกสารด้วย Claude + processClassifiedImage เดียวกับ handlers/image.ts (Claude vision รองรับ PDF แล้วผ่าน document content block) พร้อม fallback ไปคิว ai_tasks/Ollama ในเครื่องถ้า Claude ล้มเหลว เหมือนรูปภาพ",
      "exports": [
        "handleFile"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/handlers/audio.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "TASK-001 Restore Original Human Data (2026-07-17): handles LINE 'audio' (voice) messages — saves the event then fetches and stores the real original audio file so it can be played back as-is later.",
      "purpose_th": "TASK-001 Restore Original Human Data (17 ก.ค. 2026): จัดการข้อความเสียง (voice) ของ LINE — บันทึก event แล้วดึง+เก็บไฟล์เสียงต้นฉบับจริงเพื่อให้เล่นย้อนหลังได้",
      "exports": [
        "handleAudio"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/engines/ocr-classify.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Auto document classification (2026-07-17, swapped from OpenAI to Claude vision 2026-07-25): sends a stored receipt/bill image URL to Claude vision (via claude-client.ts), classifies it into one of 7 real document types (receipt/tax_invoice/invoice/fuel_bill/transfer_slip/weight_slip/other) and extracts vendor/amount/date/OCR text as JSON, using the same text-in-JSON-out pattern auto-build-event.ts already uses.",
      "purpose_th": "จำแนกเอกสารอัตโนมัติ (17 ก.ค. 2026, สลับจาก OpenAI เป็น Claude vision 25 ก.ค. 2026): ส่ง URL รูปเอกสาร/บิลที่เก็บไว้ไปให้ Claude vision (ผ่าน claude-client.ts) จำแนกเป็น 1 ใน 7 ประเภทจริง (receipt/tax_invoice/invoice/fuel_bill/transfer_slip/weight_slip/other) และดึงชื่อร้าน/ยอดเงิน/วันที่/ข้อความ OCR ออกมาเป็น JSON ใช้รูปแบบเดียวกับ auto-build-event.ts",
      "exports": [
        "ClassifiedReceipt",
        "DOCUMENT_TYPE_PROFILE",
        "DocumentProfile",
        "classifyReceiptImage"
      ],
      "status": "active"
    },
    "registry/contact-settings-categories.ts": {
      "owner": "registry",
      "layer": "registry",
      "purpose": "Declarative category/field tree for the Contact Settings popup — adding a new module's contact settings means adding one entry here, never touching ContactSettingsModal.tsx's JSX",
      "purpose_th": "ทะเบียนหมวดหมู่/ฟิลด์แบบ declarative สำหรับ popup ตั้งค่าผู้ติดต่อ — เพิ่มการตั้งค่าของโมดูลใหม่แค่เพิ่ม entry ที่นี่ ไม่ต้องแก้ JSX ของ ContactSettingsModal.tsx",
      "exports": [
        "CONTACT_SETTINGS_CATEGORIES",
        "CategoryNode",
        "FieldDef",
        "FieldType",
        "childrenOf",
        "findCategory"
      ],
      "status": "active"
    },
    "gateway/document-artifact-storage.ts": {
      "owner": "gateway",
      "layer": "gateway",
      "purpose": "Document artifact storage behind the gateway — stores real document artifacts with internal-secret gated access (DOCUMENT_ARTIFACT_INTERNAL_SECRET pattern).",
      "purpose_th": "ที่เก็บ artifact เอกสารหลัง gateway — เก็บ artifact เอกสารจริงพร้อมการเข้าถึงแบบ internal secret (รูปแบบ DOCUMENT_ARTIFACT_INTERNAL_SECRET)",
      "exports": [
        "StoreArtifactOptions",
        "StoredDocumentArtifacts",
        "lineDocumentMessages",
        "storeDocumentArtifacts"
      ],
      "status": "active"
    },
    "services/knowledge/client.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "Knowledge service client — real client for the knowledge base behind the services I/O boundary.",
      "purpose_th": "client ของบริการความรู้ — client จริงสำหรับคลังความรู้ อยู่หลังขอบเขต I/O ของ services",
      "exports": [
        "KnowledgeConfidence",
        "KnowledgeDomain",
        "KnowledgeEntryType",
        "KnowledgeSource",
        "RecordKnowledgeEntryInput",
        "RecordKnowledgeEntryResult",
        "recordKnowledgeEntry",
        "recordKnowledgeLink"
      ],
      "status": "active"
    },
    "engines/documents/artifact.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Canonical document artifact generator — one DocData produces a printable PDF (pdfkit) and a LINE-expandable preview image (sharp), no channel-specific templates",
      "purpose_th": "ตัวสร้างไฟล์เอกสารมาตรฐาน — DocData หนึ่งชุดสร้าง PDF (pdfkit) และรูปพรีวิวสำหรับ LINE (sharp) ไม่มี template แยกตามช่องทาง",
      "exports": [
        "DocumentArtifacts",
        "createDocumentArtifacts",
        "documentSvg",
        "wrapSvgText"
      ],
      "status": "active"
    },
    "components/line/ContactSettingsModal.tsx": {
      "owner": "components",
      "layer": "components",
      "purpose": "Generic tree-renderer for the Contact Settings popup — reads registry/contact-settings-categories.ts and renders whatever categories are declared there, never hardcodes module-specific JSX. One deliberate special case (2026-07-24): the \"equipment\" category renders EquipmentPermissionList instead of the generic FieldDef form, since the equipment list is real dynamic data (grows at /admin/equipment), not a fixed field set — reuses the same driver_equipment_permissions API /admin/equipment already calls, a second entry point on one real permission system, not a parallel one",
      "purpose_th": "Popup ตั้งค่าผู้ติดต่อ — เป็น generic tree-renderer อ่านจาก registry/contact-settings-categories.ts แล้ว render ตามที่ประกาศไว้ ไม่ hardcode JSX เฉพาะโมดูล มีข้อยกเว้นเดียวที่ตั้งใจ (2026-07-24): หมวด \"equipment\" render EquipmentPermissionList แทนฟอร์ม FieldDef ทั่วไป เพราะรายการเครื่องจักรเป็นข้อมูลจริงที่เพิ่มได้เรื่อยๆ (ที่ /admin/equipment) ไม่ใช่ field ตายตัว ใช้ API driver_equipment_permissions ตัวเดียวกับที่ /admin/equipment เรียกอยู่แล้ว",
      "exports": [
        "ContactSettingsModal"
      ],
      "status": "active"
    },
    "app/admin/line-profiles/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Admin page listing every distinct LINE contact with whatever role/trust profile and matched company is set — read/manage view for LINE Profile business-evidence context",
      "purpose_th": "หน้าแอดมินแสดงผู้ติดต่อ LINE ทุกรายพร้อม role/trust profile และบริษัทที่จับคู่ (ถ้ามี) — สำหรับดู/จัดการ LINE Profile Business Evidence",
      "exports": [
        "LineProfilesPage"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/engines/payment-instructions.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Detects a customer asking for our bank account details (e.g. \"ส่งเลขบัญชีมาด้วย\") and replies with the real bank info — must run BEFORE debt-followup.ts's payment-date-answer check so this request isn't misfiled as a promise-to-pay date",
      "purpose_th": "จับข้อความลูกค้าที่ขอเลขบัญชี (เช่น \"ส่งเลขบัญชีมาด้วย\") แล้วตอบข้อมูลธนาคารจริง — ต้องรันก่อน debt-followup.ts's ตัวเช็ควันที่นัดชำระ ไม่งั้นจะถูกบันทึกผิดเป็นวันที่นัดชำระ",
      "exports": [
        "isPaymentInfoRequest",
        "tryBuildPaymentInstructionsReply"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/engines/payment-claim.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Payment Verification Level 1 — records a customer's bare text claim (\"โอนแล้วครับ\", no slip yet) as a receipt_documents row with status waiting_bank_confirmation, since the claim itself is evidence worth keeping even before OCR/bank confirmation exists",
      "purpose_th": "Payment Verification ระดับ 1 — บันทึกคำอ้างของลูกค้า (\"โอนแล้วครับ\" ไม่มีสลิป) เป็นแถว receipt_documents สถานะ waiting_bank_confirmation เพราะคำอ้างเองก็เป็นหลักฐานที่ควรเก็บไว้แม้ยังไม่มี OCR/แบงค์ยืนยัน",
      "exports": [
        "isPaymentClaim",
        "tryRecordPaymentClaim"
      ],
      "status": "active"
    },
    "app/api/admin/line-profiles/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET — read-only list of every LINE contact cross-referenced with their line_profiles role/trust and matched company, feeding the /admin/line-profiles page",
      "purpose_th": "GET — รายชื่อผู้ติดต่อ LINE ทุกรายพร้อม role/trust จาก line_profiles และบริษัทที่จับคู่ ใช้เลี้ยงหน้า /admin/line-profiles",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/internal/line/document-artifact/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Edge-cron bridge — Supabase Edge Functions can't import the Node PDF/image artifact renderer, so this narrowly-scoped, secret-gated server route generates and pushes the artifact on their behalf",
      "purpose_th": "สะพานเชื่อม Edge-cron — Supabase Edge Function เรียก Node artifact renderer ตรงไม่ได้ เลยเรียก route นี้ (มี secret คุ้มกัน) ให้สร้างและส่งไฟล์เอกสารแทน",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/line-profiles/[lineUserId]/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Single-contact GET/PATCH for the Contact Settings popup — GET falls back to defaults for a contact with no line_profiles row yet, PATCH validates role/trust_level against fixed enums before writing",
      "purpose_th": "GET/PATCH ผู้ติดต่อรายเดียว สำหรับ popup ตั้งค่าผู้ติดต่อ — GET คืนค่า default ถ้ายังไม่มีแถว line_profiles, PATCH ตรวจ role/trust_level กับ enum ที่กำหนดก่อนเขียน",
      "exports": [
        "GET",
        "PATCH"
      ],
      "status": "active"
    },
    "app/api/admin/relationships/[relationshipId]/match/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "\"New customers never disappear\" — the one intentional, admin-triggered write path that promotes an unmatched LINE contact into a real relationship by creating a company_line_link, either to an existing company or a newly-created one",
      "purpose_th": "\"ลูกค้าใหม่ต้องไม่หายไป\" — จุดเขียนเดียวที่ตั้งใจไว้ (ต้องกดโดยแอดมิน) สำหรับจับคู่ผู้ติดต่อ LINE ที่ยังไม่ได้จับคู่เข้ากับบริษัทจริง (เดิมหรือสร้างใหม่) ผ่าน company_line_link",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/receipt-documents/[id]/reject/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Rejected/Mismatch path for a pending slip — marks receipt_documents status rejected, never deletes the row (Rule 104), keeping it in the audit trail",
      "purpose_th": "เส้นทางปฏิเสธสลิปที่ยอด/ชื่อไม่ตรงหรือน่าสงสัย — เปลี่ยนสถานะ receipt_documents เป็น rejected ไม่ลบแถวทิ้ง (Rule 104) เก็บไว้เป็นหลักฐาน",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/receipt-documents/[id]/confirm/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "The only place a LINE-slip classification (receipt_documents, status ai_read) becomes a real receipt_received debt_event — reads outstanding before mutating it, classifies full vs. partial via resolvePaymentDocumentLink(), then updates debt_snapshots; human confirmation IS the Rule 72 evidence today, since Level 3/4 auto-verification isn't built yet",
      "purpose_th": "จุดเดียวที่การจำแนกสลิป LINE (receipt_documents สถานะ ai_read) กลายเป็น debt_event รับเงินจริง — อ่านยอดคงเหลือก่อนแก้ จำแนกเต็ม/บางส่วนด้วย resolvePaymentDocumentLink() แล้วอัปเดต debt_snapshots มนุษย์ยืนยันคือหลักฐานตาม Rule 72 ของวันนี้ เพราะ Level 3/4 (แบงค์ยืนยันอัตโนมัติ) ยังไม่มีจริง",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/invoices/[invoiceId]/send/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Retry Send — re-invokes sendInvoiceToLine() (gateway/actions.ts) directly on an already-confirmed invoice; safe to call repeatedly since that function itself refuses to re-push an invoice already SENT",
      "purpose_th": "ปุ่มส่งซ้ำ — เรียก sendInvoiceToLine() (gateway/actions.ts) ตรงกับ invoice ที่ยืนยันแล้ว เรียกซ้ำได้ปลอดภัยเพราะฟังก์ชันนั้นเองปฏิเสธการส่งซ้ำถ้าสถานะเป็น SENT แล้ว",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/debt-trackings/[id]/events/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Manual debt-tracking control actions (pause/resume/adjust_fee/adjust_interest/close) — each writes a real debt_events row of the matching event_type, admin-triggered only",
      "purpose_th": "คำสั่งจัดการ debt tracking แบบมนุษย์กด (พัก/ต่อ/ปรับค่าธรรมเนียม/ปรับดอกเบี้ย/ปิด) — แต่ละคำสั่งเขียนแถว debt_events จริงตาม event_type แอดมินกดเท่านั้น",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "registry/communication.ts": {
      "owner": "registry",
      "layer": "registry",
      "purpose": "Single outbound gateway for all LINE Messaging API push calls — every Next.js caller (chat/confirm, line-customers actions, notifications, gateway/actions.ts's invoice send, etc.) routes through sendLineMessage() here, not a direct fetch (owner, 2026-07-24 consolidation)",
      "purpose_th": "ประตูเดียวสำหรับส่ง LINE Messaging API push ทุกจุดฝั่ง Next.js (chat/confirm, การ์ดต่างๆใน line-customers, notifications, invoice send ใน gateway/actions.ts ฯลฯ) เรียกผ่าน sendLineMessage() ตัวนี้ ไม่ fetch ตรงอีกต่อไป (รวมจุดยิงเมื่อ 2026-07-24)",
      "exports": [
        "SendLineMessageOptions",
        "SendMessageResponse",
        "sendLineMessage"
      ],
      "status": "active"
    },
    "engines/debt/tracking-calculator.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Shared pure debt formula (principal/interest/penalty/freeze-window) usable from both Node (engines/debt/tracking.ts) and Supabase Edge (debt-reminder-cron, relationship-qa) — one calculation, not reimplemented per runtime",
      "purpose_th": "สูตรคำนวณหนี้ล้วน (principal/ดอกเบี้ย/ค่าปรับ/ช่วง freeze) ใช้ได้ทั้งฝั่ง Node (engines/debt/tracking.ts) และ Supabase Edge (debt-reminder-cron, relationship-qa) — คำนวณสูตรเดียว ไม่เขียนซ้ำแยกตาม runtime",
      "exports": [
        "DEBT_TRACKING_GRACE_DAYS",
        "DEBT_TRACKING_INTEREST_RATE",
        "DEBT_TRACKING_PENALTY_PER_DAY",
        "DebtEventRow",
        "DebtTrackingInput",
        "DebtTrackingSummary",
        "FreezeWindow",
        "calcDebtTrackingSummary",
        "deriveFreezeWindows"
      ],
      "status": "active"
    },
    "app/admin/receipts/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Payment Verification Queue — lists OCR-classified transfer_slip receipt_documents rows awaiting human confirmation, with a full/partial-payment preview from resolvePaymentDocumentLink() before Confirm/Reject",
      "purpose_th": "หน้าตรวจสอบสลิปโอนเงินที่ AI อ่านค่าแล้ว รอมนุษย์ยืนยัน — แสดงพรีวิวใบรับเงินเต็มจำนวน/บางส่วนจาก resolvePaymentDocumentLink() ก่อนกดยืนยันหรือปฏิเสธ",
      "exports": [
        "ReceiptsQueuePage"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/engines/human-takeover.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Detects conflict/distrust language (\"ไม่ใช่ยอด\", \"ขอคุยกับคน\", \"หลอกลวง\", etc.) and flips a LINE conversation's line_conversation_controls.mode to human_takeover, pausing the AI reply pipeline for that contact until a human resolves it",
      "purpose_th": "ตรวจข้อความที่สื่อความขัดแย้ง/ไม่เชื่อใจ (\"ไม่ใช่ยอด\", \"ขอคุยกับคน\", \"หลอกลวง\" ฯลฯ) แล้วเปลี่ยน line_conversation_controls.mode ของแชทนั้นเป็น human_takeover หยุดให้ AI ตอบอัตโนมัติจนกว่ามนุษย์จะจัดการ",
      "exports": [
        "activateHumanTakeover",
        "getConversationMode",
        "isHumanTakeoverMessage"
      ],
      "status": "active"
    },
    "app/api/admin/receipt-documents/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET — lists pending transfer_slip receipt_documents (status ai_read) joined with partner name and live debt_snapshots.total_outstanding, classified via resolvePaymentDocumentLink() so the same full/partial decision the confirm route will execute is previewed here first",
      "purpose_th": "GET — ดึงรายการสลิปโอนเงินที่รอตรวจสอบ (status ai_read) พร้อมชื่อคู่ค้าและยอดหนี้คงเหลือจริง จำแนกด้วย resolvePaymentDocumentLink() ตัวเดียวกับที่ confirm route จะใช้จริง ไม่ใช่การเดาแยกกัน",
      "exports": [
        "GET",
        "POST"
      ],
      "status": "active"
    },
    "engines/geocoding.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Longdo Map Search API geocoding — converts a customer's typed Thai address into lat/lng when they don't share a live LINE location pin. Gated cleanly on missing LONGDO_MAP_API_KEY (same pattern as LINE_CHANNEL_ACCESS_TOKEN/TASK-017), never guesses",
      "purpose_th": "แปลงที่อยู่ข้อความไทยเป็น lat/lng ผ่าน Longdo Map Search API — ใช้เมื่อลูกค้าไม่ได้แชร์ location pin สดจาก LINE gate สะอาดถ้ายังไม่มี LONGDO_MAP_API_KEY (pattern เดียวกับ LINE_CHANNEL_ACCESS_TOKEN/TASK-017) ไม่เดา",
      "exports": [
        "GeocodeResult",
        "geocodeThaiAddress"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/engines/supplier-quote-reply.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Outbound Supplier RFQ reply parser — the only place a pit/plant's LINE reply becomes a real pit_materials price update. Narrow match only: known pit's line_user_id + a real pending pit_price_requests row + a parseable number, else returns null and falls through",
      "purpose_th": "ตัวอ่านคำตอบราคาจากบ่อ/แพล้นท์ผ่าน LINE — จุดเดียวที่คำตอบกลายเป็นการอัปเดต pit_materials จริง จับคู่เฉพาะเมื่อรู้ว่าเป็น line_user_id ของบ่อจริง + มี pit_price_requests ค้างอยู่จริง + อ่านตัวเลขได้ชัดเจน ไม่งั้นคืน null ให้ไหลผ่านไป",
      "exports": [
        "extractPrice",
        "trySupplierQuoteReply"
      ],
      "status": "active"
    },
    "app/api/admin/pits/[pitId]/request-quote/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Admin-confirmed outbound RFQ send — the one send path asking a pit's real LINE contact for their current material price, creating a pending pit_price_requests row the LINE webhook's reply parser matches against. Admin-triggered only, never auto-sent",
      "purpose_th": "จุดส่งขอราคาที่แอดมินต้องกดยืนยันเอง — ยิงข้อความ LINE จริงถามราคาไปหาคู่ค้า (บ่อ/แพล้นท์) แล้วสร้างแถว pit_price_requests รอคำตอบให้ webhook LINE จับคู่ ไม่ส่งอัตโนมัติเด็ดขาด",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/engines/auto-confirm-payment.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Autonomous Payment Confirmation (owner decision, 2026-07-24) — auto-applies the same ledger mutation as the manual confirm route (debt_events + debt_snapshots.total_outstanding + receipt_documents), but ONLY when OCR evidence is fully legible (amount + sender_name + transaction_datetime + matched company). Also messages the customer the new balance and pushes a real receipt document via the internal document-artifact bridge. A deliberate, owner-authorized narrowing of Rule 115's human-confirm requirement, not a general bypass",
      "purpose_th": "ยืนยันรับเงินอัตโนมัติ (owner ตัดสินใจ 2026-07-24) — ทำ mutation เดียวกับ confirm route แบบ manual (debt_events + debt_snapshots.total_outstanding + receipt_documents) แต่เฉพาะเมื่อหลักฐาน OCR ครบถ้วนชัดเจน (ยอด+ชื่อผู้โอน+เวลา+จับคู่บริษัทแล้ว) พร้อมแจ้งยอดคงเหลือกลับลูกค้าและส่งใบเสร็จจริงผ่าน internal bridge เป็นการลดขอบเขต Rule 115 ที่ owner อนุมัติเอง ไม่ใช่การข้ามกฎทั่วไป",
      "exports": [
        "AutoConfirmInput",
        "AutoConfirmOutcome",
        "tryAutoConfirmPayment"
      ],
      "status": "active"
    },
    "registry/line-richmenu.ts": {
      "owner": "registry",
      "layer": "registry",
      "purpose": "Equipment GPS/Relay Permission System (owner spec, 2026-07-24) — links/unlinks a per-user LINE Rich Menu so a driver's start button appears only while permission is active. Only links an EXISTING Rich Menu (creating one needs a real uploaded image, not done here); gates cleanly on missing LINE_RICHMENU_START_ID",
      "purpose_th": "ระบบสิทธิ์ GPS Relay ของเครื่องจักร (owner สั่ง 2026-07-24) — ผูก/ถอด Rich Menu รายบุคคลบน LINE ให้ปุ่มสตาร์ตขึ้นเฉพาะตอนมีสิทธิ์ ผูกได้เฉพาะ Rich Menu ที่มีอยู่แล้ว (การสร้างต้องมีรูปจริงอัปโหลดก่อน ไม่ได้ทำในไฟล์นี้) gate สะอาดถ้ายังไม่มี LINE_RICHMENU_START_ID",
      "exports": [
        "RichMenuResult",
        "setDriverStartButtonRichMenu"
      ],
      "status": "active"
    },
    "engines/equipment/relay-command.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Equipment GPS/Relay Permission System (owner spec, 2026-07-24) — builds the SMS relay command and sends it via an SMS gateway. Both the command syntax (buildRelayCommandText) and the gateway (sendRelayCommand) are honestly marked placeholder/gated — no real GPSDD GDD070 command manual or SMS provider chosen yet as of this pass",
      "purpose_th": "ระบบสิทธิ์ GPS Relay ของเครื่องจักร (owner สั่ง 2026-07-24) — สร้างคำสั่ง SMS relay และส่งผ่าน SMS gateway ทั้งรูปแบบคำสั่ง (buildRelayCommandText) และตัวส่ง (sendRelayCommand) ทำเครื่องหมายไว้ตรงๆ ว่าเป็น placeholder/gate — ยังไม่มีคู่มือคำสั่งจริงของกล่อง GPSDD GDD070 หรือเลือกผู้ให้บริการ SMS ตอนนี้",
      "exports": [
        "RelayAction",
        "RelayCommandResult",
        "buildRelayCommandText",
        "sendRelayCommand"
      ],
      "status": "active"
    },
    "app/admin/equipment/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Equipment GPS/Relay Permission System (owner spec, 2026-07-24) — admin page to create equipment units and toggle a driver's start permission per unit. Dedicated page (like /admin/pits), not folded into Contact Settings — a driver↔equipment relationship is many-to-many, which the generic per-contact settings jsonb doesn't model",
      "purpose_th": "ระบบสิทธิ์ GPS Relay ของเครื่องจักร (owner สั่ง 2026-07-24) — หน้าแอดมินสร้างเครื่องจักรและเปิด/ปิดสิทธิ์คนขับต่อเครื่อง เป็นหน้าเฉพาะ (เหมือน /admin/pits) ไม่รวมเข้า Contact Settings เพราะความสัมพันธ์คนขับ↔เครื่องจักรเป็น many-to-many ที่ jsonb ต่อผู้ติดต่อธรรมดาโมเดลไม่ได้",
      "exports": [
        "EquipmentPage"
      ],
      "status": "active"
    },
    "app/api/admin/equipment/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Equipment GPS/Relay Permission System (owner spec, 2026-07-24) — GET lists equipment + their permissions, POST creates a new equipment unit. Real auth (requireAuth), unlike the original spec's route which had none",
      "purpose_th": "ระบบสิทธิ์ GPS Relay ของเครื่องจักร (owner สั่ง 2026-07-24) — GET รายการเครื่องจักร+สิทธิ์, POST สร้างเครื่องจักรใหม่ มี auth จริง (requireAuth) ต่างจากสเปกต้นฉบับที่ไม่มี auth เลย",
      "exports": [
        "GET",
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/equipment/trigger-start/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Equipment GPS/Relay Permission System (owner spec, 2026-07-24) — the real hardware-unlock trigger. Deliberately admin-confirmed (requireAuth), not auto-fired from an unattended LINE message as the original spec proposed — starting real heavy machinery carries a higher risk class than a financial confirmation, so Rule 72's confirm-before-act is applied more conservatively here than the payment auto-confirm case",
      "purpose_th": "ระบบสิทธิ์ GPS Relay ของเครื่องจักร (owner สั่ง 2026-07-24) — จุดสั่งปลดล็อกเครื่องจักรจริง ตั้งใจให้ต้องมีแอดมินยืนยัน (requireAuth) ไม่ยิงอัตโนมัติจากข้อความ LINE แบบสเปกต้นฉบับ เพราะสตาร์ตเครื่องจักรหนักจริงมีความเสี่ยงสูงกว่าการยืนยันเรื่องเงิน จึงใช้หลัก Rule 72 (ยืนยันก่อนทำ) เข้มกว่ากรณี auto-confirm การชำระเงิน",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/equipment/toggle-permission/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Equipment GPS/Relay Permission System (owner spec, 2026-07-24; extended 2026-08-04) — the admin toggle ('ไม้กายสิทธิ์'): sets a driver's permission for one equipment unit and updates their LINE Rich Menu to match. Extended 2026-08-04: when a permission is revoked and zero other active permissions remain for that equipment, automatically sends a real hardware lock command (assumed business rule — see file comment — flagged for owner confirmation)",
      "purpose_th": "ระบบสิทธิ์ GPS Relay ของเครื่องจักร (owner สั่ง 2026-07-24; ต่อยอด 2026-08-04) — ปุ่มไม้กายสิทธิ์ของแอดมิน ตั้งสิทธิ์คนขับต่อเครื่องจักรแล้วอัปเดต Rich Menu ให้ตรงกัน ต่อยอด 2026-08-04: เมื่อตัดสิทธิ์แล้วไม่มีใครมีสิทธิ์เหลือเลย จะสั่งล็อกฮาร์ดแวร์อัตโนมัติ (สมมติฐาน business rule — ดูคอมเมนต์ในไฟล์ — รอ owner ยืนยัน)",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "engines/equipment/engine-hours.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Equipment GPS/Relay — Engine-Hours Accumulator (owner spec 2026-07-24, implemented 2026-08-04). Computes real accumulated engine-running hours from a stream of telemetry pings (time-delta between consecutive engine-running pings, capped at MAX_GAP_HOURS=0.5h so a dropped-connection gap can't be miscounted as running time). Writes to equipment_assets.total_engine_hours",
      "purpose_th": "ตัวสะสมชั่วโมงเครื่องจักร (owner สั่ง 2026-07-24, ทำจริง 2026-08-04) — คำนวณชั่วโมงเครื่องยนต์ทำงานจริงจากลำดับ telemetry ping (ผลต่างเวลาระหว่าง ping ที่เครื่องยังทำงานติดกัน จำกัดเพดานไว้ที่ 0.5 ชม. กัน gap การเชื่อมต่อขาดหายถูกนับเป็นเวลาทำงาน) เขียนลง equipment_assets.total_engine_hours",
      "exports": [
        "MAX_GAP_HOURS",
        "TelemetryPing",
        "EngineHoursDelta",
        "computeEngineHoursDelta",
        "AccumulateResult",
        "accumulateEngineHours"
      ],
      "status": "active"
    },
    "app/api/internal/equipment/telemetry/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Equipment GPS/Relay — Telemetry Ingestion (owner spec 2026-07-24, implemented 2026-08-04). Provider-agnostic inbound endpoint (bearer secret EQUIPMENT_TELEMETRY_SECRET) accepting {imei, vccVoltage, recordedAt}, derives engine-running from VCC>=13.5V, stores the ping, and calls engines/equipment/engine-hours.ts to accumulate hours. No hardware/SMS-gateway provider chosen yet — provider-specific payload parsing is a stated TODO in the file, not fabricated",
      "purpose_th": "จุดรับ telemetry เครื่องจักร (owner สั่ง 2026-07-24, ทำจริง 2026-08-04) — endpoint กลาง ไม่ผูกยี่ห้อฮาร์ดแวร์ (secret EQUIPMENT_TELEMETRY_SECRET) รับ {imei, vccVoltage, recordedAt} แปลงเป็นสถานะเครื่องทำงาน (VCC>=13.5V) บันทึก ping แล้วเรียก engine-hours.ts สะสมชั่วโมง ยังไม่มีผู้ให้บริการ GPS/SMS gateway จริง — parser เฉพาะยี่ห้อทำเป็น TODO ไว้ตรงๆ ในไฟล์",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/internal/equipment/lock-command/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Equipment GPS/Relay — internal Edge-cron -> Next.js lock bridge (implemented 2026-08-04), same pattern as app/api/internal/line/document-artifact/route.ts. Lets supabase/functions/equipment-maintenance-cron (Deno) fire the real engines/equipment/relay-command.ts lock path without duplicating the SMS command logic. Used for automatic (non-admin-confirmed) safety locks only — +50h-overdue and 17:00 shift-end",
      "purpose_th": "สะพานเชื่อม Edge-cron -> Next.js สำหรับสั่งล็อกฮาร์ดแวร์ (ทำจริง 2026-08-04) รูปแบบเดียวกับ document-artifact bridge ให้ Deno cron เรียกใช้ relay-command.ts จริงได้โดยไม่ก็อปปี้ตรรกะคำสั่ง SMS ใช้เฉพาะการล็อกอัตโนมัติที่ไม่ต้องมีแอดมินยืนยัน (เกิน 50 ชม. และล็อกเลิกงาน 17:00)",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/equipment/maintenance-tickets/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Equipment GPS/Relay — Maintenance Tickets list (implemented 2026-08-04). Extends /admin/equipment's data surface rather than a new page (Rule 101/103)",
      "purpose_th": "รายการใบงานซ่อมบำรุงเครื่องจักร (ทำจริง 2026-08-04) — ต่อยอดหน้า /admin/equipment เดิม ไม่สร้างหน้าใหม่",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/admin/equipment/maintenance-tickets/[id]/close/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Equipment GPS/Relay — Close Maintenance Ticket (implemented 2026-08-04). Human-confirmed (requireAuth, Rule 72): resets total_engine_hours/last_ticket_trigger_hours to 0 and sends a real unlock command if the asset was overdue-locked, per the doc's literal business-event chain (\"Mechanic closes ticket -> Reset hour counter, send RELAY unlock\")",
      "purpose_th": "ปิดใบงานซ่อมบำรุง (ทำจริง 2026-08-04) — ต้องมีแอดมินยืนยัน (Rule 72) รีเซ็ตชั่วโมงเครื่องเป็น 0 และปลดล็อกจริงถ้าเครื่องถูกล็อกจากการเกินกำหนด ตามลำดับเหตุการณ์ในเอกสารต้นฉบับ",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "services/ai/bridge-claude.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "DNA OS V4 — AI Bridge (Claude). Translates Thai natural language into a JSON command, always mode='preview', never writes/executes/decides. Replaces services/ai/bridge-openai.ts (owner instruction 2026-07-25: remove OpenAI/ChatGPT permanently). Gated cleanly on ANTHROPIC_API_KEY, not yet set",
      "purpose_th": "สะพานเชื่อม AI (Claude) — แปลภาษาไทยเป็นคำสั่ง JSON, mode='preview' เสมอ, ไม่เขียน/ไม่ execute/ไม่ตัดสินใจ แทนที่ services/ai/bridge-openai.ts (owner สั่ง 2026-07-25: ตัด OpenAI/ChatGPT ออกถาวร) ยังไม่มี ANTHROPIC_API_KEY จริง รอ owner ใส่",
      "exports": [
        "translateWithAI"
      ],
      "declared_callers": [],
      "entry_point": true,
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/engines/claude-client.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Shared Claude (Anthropic Messages API) caller for the LINE webhook (owner instruction 2026-07-25: remove OpenAI/ChatGPT permanently, swap to Claude). One real fetch helper (text/vision/tool-use) reused by auto-build-event.ts, ocr-classify.ts, tool-router.ts instead of each duplicating the same HTTP call — Rule 103",
      "purpose_th": "ตัวเรียก Claude (Anthropic Messages API) ที่ใช้ร่วมกันใน LINE webhook (owner สั่ง 2026-07-25: ตัด OpenAI/ChatGPT ออกถาวร สลับเป็น Claude) เป็น fetch helper จริงตัวเดียว (text/vision/tool-use) ให้ auto-build-event.ts, ocr-classify.ts, tool-router.ts เรียกใช้ร่วมกัน แทนที่จะก็อปปี้ HTTP call ซ้ำ 3 ที่ — Rule 103",
      "exports": [
        "ClaudeTool",
        "callClaudeText",
        "callClaudeTool",
        "callClaudeVision"
      ],
      "entry_point": true,
      "status": "active"
    },
    "engines/distance.selfDescription.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Runtime Self-Describing Contract for engines/distance.ts (SDRN-P6 pattern, 13th module wired into contextBroker — owner directive 2026-07-25 to expand model/system capability). Real RuntimeContract computed live from module-registry.json/architecture-book.json/dependency-graph.json/existence.json/CHANGELOG.json — cites this session's real live RLS-fix bug (anon client silently returned zero rows from pit_profiles/pit_materials) as a known_problem, not fabricated",
      "purpose_th": "สัญญาอธิบายตัวเอง (Runtime Self-Describing Contract) ของ engines/distance.ts (รูปแบบ SDRN-P6 โมดูลที่ 13 ที่ต่อเข้า contextBroker — owner สั่ง 2026-07-25 ให้ขยายความสามารถระบบ) คำนวณจริงจาก registry จริงหลายไฟล์ อ้างอิงบั๊ก RLS จริงที่แก้ไปแล้วในเซสชันนี้เป็น known_problem ไม่ได้กุขึ้น",
      "exports": [
        "getDistanceEngineContextBudget",
        "getDistanceEngineDeltaContext",
        "getDistanceEngineExecutionReadiness",
        "getDistanceEngineRuntimeContract",
        "getDistanceEngineWorkOrder"
      ],
      "status": "active"
    },
    "app/admin/finance/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Finance Summary page (owner request 2026-07-25: \"ยังไม่เห็นกำไรและงบดุลบริษัทเลย\"). Real cash-flow charts (bar graphs, no new chart dependency) from real documents already in the system — revenue, verified payments received, fuel bills, outstanding debt, plus a surfaced real gap (12 unverified transfer slips, ฿136,020). Reached via a small sidebar rail icon, not a new prominent destination, per explicit owner instruction. Honestly NOT a formal balance sheet — no fixed-asset/capital data exists to build one without fabricating numbers, stated plainly on the page itself",
      "purpose_th": "หน้าสรุปการเงิน (owner ขอ 2026-07-25: \"ยังไม่เห็นกำไรและงบดุลบริษัทเลย\") กราฟแท่งจริงจากเอกสารจริงในระบบ — รายได้, เงินเข้าที่ยืนยันแล้ว, ค่าน้ำมัน, หนี้ค้างชำระ พร้อมเจอช่องว่างจริง (สลิปโอนเงิน 12 ใบ ฿136,020 ที่ยังไม่ยืนยัน) เข้าถึงผ่านไอคอนเล็กในแถบซ้าย ไม่ใช่หน้าใหม่เด่นๆ ตามที่ owner สั่งชัดเจน ไม่ใช่งบดุลทางบัญชีจริง — ยังไม่มีข้อมูลสินทรัพย์/ทุน จึงบอกตรงๆ ในหน้าเว็บเองว่าสร้างงบดุลจริงไม่ได้",
      "exports": [
        "FinancePage"
      ],
      "status": "active"
    },
    "app/api/admin/finance-summary/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real cash-flow aggregation API for app/admin/finance/page.tsx — sums real invoices/standalone_documents (revenue), receipt_documents (verified transfer_slip payments + fuel_bill costs), debt_snapshots (outstanding debt), grouped by real document_date. Admin-only (requireAuth)",
      "purpose_th": "API รวมข้อมูลกระแสเงินสดจริงสำหรับหน้า app/admin/finance/page.tsx — รวมยอดจากใบแจ้งหนี้/เอกสารอื่นจริง (รายได้), สลิปโอนเงินที่ยืนยันแล้ว+บิลน้ำมันจริง, หนี้ค้างชำระ จัดกลุ่มตามวันที่จริง ต้องล็อกอินแอดมิน",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/admin/subscriptions/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET route serving subscription_services (populated by supabase/functions/subscription-email-sync) to the admin infrastructure dashboard, ADMIN_TIER-gated.",
      "purpose_th": "GET route ส่งข้อมูล subscription_services (จาก subscription-email-sync) ให้หน้าแดชบอร์ดค่าใช้จ่าย ผ่าน requireAuth(ADMIN_TIER)",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "components/admin/useAiTaskPulse.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Realtime ai_tasks pulse-overlay hook, extracted out of the old app/admin/telemetry/page.tsx so /admin/system can reuse the same subscription instead of a second copy.",
      "purpose_th": "hook สำหรับ realtime pulse overlay แยกออกจาก telemetry เดิม",
      "exports": [
        "useAiTaskPulse"
      ],
      "status": "active",
      "entry_point": true,
      "note": "Real code, currently unused-by-import because its only caller (app/admin/system/page.tsx) is deferred to a separate commit (GraphView.tsx props gap, unresolved pending owner decision) — see registry/CHANGELOG.json 2026-08-04 auth-token audit session."
    },
    "supabase/functions/line-webhook-v2/engines/thoughtful-fallback.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Local-AI conversational fallback prompt builder — the text sent to Ollama (thawatchai) on the owner's Mac when no deterministic handler matched, kept in sync by hand with ai-task-watcher.mjs's own copy of this prompt.",
      "purpose_th": "สร้าง prompt สำหรับ Local AI (thawatchai/Ollama) ตอบคำถามทั่วไปที่ไม่มี handler จับได้ — ต้องซิงค์มือกับสำเนา prompt เดียวกันใน ai-task-watcher.mjs",
      "exports": [
        "buildThoughtfulReply"
      ],
      "status": "active",
      "archival_status": "ARCHIVED",
      "archived_knowledge_ref": "[AK-025]"
    },
    "supabase/functions/line-webhook-v2/engines/process-classified-image.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Real business logic for a document photo once ai-task-watcher.mjs's local Ollama classification comes back via ai-callback — receipt_documents insert, print-job creation/payment matching, and the real payment-before-dispatch gate (business_events awaiting_payment -> payment_confirmed).",
      "purpose_th": "ตรรกะธุรกิจจริงหลังรูปเอกสารถูกจำแนกโดย local AI แล้วส่งกลับผ่าน ai-callback — บันทึก receipt_documents, สร้าง/จับคู่ print_jobs, และ payment gate จริงก่อนสั่งรถ (awaiting_payment -> payment_confirmed)",
      "exports": [
        "processClassifiedImage"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/engines/print-jobs.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Photocopy-shop-via-LINE real business logic — creates print_jobs from a classified government_document photo, matches an incoming payment slip to a pending print job by line_user_id+amount.",
      "purpose_th": "ตรรกะร้านถ่ายเอกสารผ่าน LINE จริง — สร้าง print_jobs จากรูปเอกสารราชการที่จำแนกแล้ว จับคู่สลิปโอนเงินจริงกับงานพิมพ์ที่ค้างอยู่ด้วย line_user_id+ยอดเงิน",
      "exports": [
        "handlePrintCopiesSelected",
        "handlePrintPaymentMethodSelected",
        "matchPaymentToPrintJob",
        "maybeCreatePrintJob"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/engines/material-density.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Real คิว(m3)<->ตัน density conversion — cbmToTon/tonToCbm using material_types.density_ton_per_cbm (owner's real engineering reference table, never a single hardcoded factor), validateDensity() sanity-checks bounds.",
      "purpose_th": "แปลงคิว(m3)<->ตัน ด้วยความหนาแน่นจริงต่อวัสดุจาก material_types.density_ton_per_cbm (ตารางอ้างอิงวิศวกรรมจริงจากเฮีย ไม่ใช้ตัวเลขคงที่ตัวเดียว) validateDensity() ตรวจค่าที่ผิดปกติ",
      "exports": [
        "cbmToTon",
        "tonToCbm",
        "validateDensity"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/engines/customer-memory.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Real per-customer behavioral memory (line_customer_memory) — read/update helpers used by the local-AI text fallback to keep tone/history consistent across sessions, updated by the Mac's Ollama pass, not this file's own AI call.",
      "purpose_th": "หน่วยความจำพฤติกรรมลูกค้าจริงต่อราย (line_customer_memory) — ฟังก์ชันอ่าน/อัปเดตที่ local AI (Ollama บนเครื่อง Mac) ใช้รักษาน้ำเสียง/ประวัติการคุยให้ต่อเนื่อง ไม่ได้เรียก AI เองในไฟล์นี้",
      "exports": [
        "getCustomerMemory",
        "updateCustomerMemory"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/engines/build-event-from-extraction.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Builds a real business_events row from local-AI-extracted order fields (material/quantity/destination/contact) once ai-task-watcher.mjs resolves them — the ai_tasks-queue-era counterpart to the older auto-build-event.ts (still calls the dead Claude path, known gap).",
      "purpose_th": "สร้างแถว business_events จริงจากข้อมูลที่ local AI สกัดได้ (วัสดุ/จำนวน/ที่อยู่/ผู้ติดต่อ) หลัง ai-task-watcher.mjs ประมวลผลเสร็จ — เป็นคู่ขนานยุค ai_tasks ของ auto-build-event.ts เดิม (ตัวเก่ายังเรียก Claude ที่ตายแล้วอยู่ เป็น known gap)",
      "exports": [
        "ExtractedEvent",
        "buildEventFromExtraction"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/engines/authorization-check.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Cross-company 'team without a LINE group' fraud-prevention primitive — checkSiteOwnership()/requestAuthorization() push a real yes/no postback to a company's first-linked company_line_links contact. Built as reusable infrastructure but not yet wired to a live trigger point (owner-acknowledged open item).",
      "purpose_th": "โครงสร้างป้องกันการแอบอ้ามข้ามบริษัทแบบไม่ต้องตั้งกลุ่ม LINE — checkSiteOwnership()/requestAuthorization() ส่ง postback ใช่/ไม่ใช่จริงไปหาผู้ติดต่อคนแรกที่ผูกบริษัทไว้ (company_line_links) สร้างเป็นโครงสร้างใช้ซ้ำได้แล้วแต่ยังไม่ต่อสายเข้าจุดใช้งานจริง (ค้างไว้ตามที่เฮียรับทราบ)",
      "exports": [
        "SiteOwnershipCheck",
        "checkSiteOwnership",
        "requestAuthorization"
      ],
      "status": "active",
      "known_gap_ref": "TASK-040"
    },
    "supabase/functions/line-webhook-v2/engines/owner-dispatcher.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Owner Dispatcher / Exception Router (owner, 2026-07-27) — the one real place that answers \"is this the owner's own LINE chat?\" (line_profiles.role='owner') and routes the two Owner Surface signals requested: Anomaly Detection alerts (reused/stale slip, previously only recorded silently in receipt_documents.error_th) and the Partner-Payable cascade (notify owner a partner needs paying -> owner acknowledges -> owner's own slip is the real Trigger for stage 2, matched here against open partner_payable_requests, with bank_notifications as Consensus since the owner is genuinely the transfer initiator here, unlike incoming customer payments)",
      "purpose_th": "ตัวจัดการ Owner Surface / Exception Router (owner, 2026-07-27) — จุดเดียวที่ตอบว่า \"นี่คือแชทของเฮียเองหรือเปล่า\" (line_profiles.role='owner') แล้ว route 2 สัญญาณที่ขอ: แจ้งเตือน Anomaly (สลิปซ้ำ/วันที่ผิดปกติ เดิมบันทึกเงียบๆใน error_th เท่านั้น) และ Partner-Payable cascade (แจ้งเฮียว่ามีบิลต้องจ่ายออก -> เฮียกดรับทราบ -> สลิปที่เฮียส่งเองคือ Trigger จริงของสเตจ 2 จับคู่กับ partner_payable_requests ที่ยังเปิดอยู่ ใช้ bank_notifications เป็น Consensus เพราะกรณีนี้เฮียเป็นผู้โอนจริง ต่างจากเงินลูกค้าเข้าที่อีเมลยืนยันไม่ได้)",
      "exports": [
        "alertOwnerAnomaly",
        "getOwnerLineUserId",
        "isOwnerSurface",
        "matchOwnerSlipToPartnerPayable",
        "requestPartnerPayableApproval"
      ],
      "status": "active"
    },
    "app/api/cron/supabase-project-status/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Supabase Project Health Monitor (owner, 2026-07-29) — real incident: the dna-os-deadboard Supabase project was suspended by a failed Pro-plan invoice on 2026-07-15, and nobody knew until the owner clicked into /admin two weeks later and hit a 504. Runs on Vercel Cron (vercel.json, every 6h), deliberately NOT hosted on Supabase itself (an unhealthy Supabase project can't check its own health) — calls the Supabase Management API (SUPABASE_MANAGEMENT_API_TOKEN, account-level) to check every project across every organization this account has, and alerts the owner's real LINE chat directly via registry/communication.ts if any project isn't ACTIVE_HEALTHY. Uses OWNER_LINE_USER_ID (a plain env var, not a line_profiles DB lookup) specifically so the alert still fires even if the unhealthy project IS the one line_profiles normally lives in",
      "purpose_th": "ตัวเฝ้าดูสุขภาพโปรเจกต์ Supabase (owner, 2026-07-29) — เหตุการณ์จริง: โปรเจกต์ dna-os-deadboard ถูกพักเพราะใบแจ้งหนี้ Pro plan จ่ายไม่ผ่านตั้งแต่ 15 ก.ค. 69 ไม่มีใครรู้จนเฮียเปิด /admin เอง 2 สัปดาห์ต่อมาแล้วเจอ 504 รันบน Vercel Cron (vercel.json ทุก 6 ชม.) ตั้งใจไม่ให้รันบน Supabase เอง (โปรเจกต์ที่ป่วยเช็คสุขภาพตัวเองไม่ได้) เรียก Supabase Management API (SUPABASE_MANAGEMENT_API_TOKEN ระดับบัญชี) เช็คทุกโปรเจกต์ทุกองค์กรของบัญชีนี้ แจ้งเข้า LINE เฮียโดยตรงผ่าน registry/communication.ts ถ้าเจอโปรเจกต์ไหนไม่ ACTIVE_HEALTHY ใช้ OWNER_LINE_USER_ID (env var ธรรมดา ไม่ query จาก DB) เพื่อให้แจ้งเตือนทำงานได้แม้โปรเจกต์ที่ป่วยจะเป็นตัวที่ line_profiles อยู่ก็ตาม",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/engines/local-event-buffer.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Local Event Buffer (owner, 2026-07-30) — real gap found live: events/store.ts's saveEvent() silently returned null on any DB error, and every handler just gave up entirely (no reply, nothing recorded, the customer's message gone). File-based (not in-memory-only, so a Deno edge-runtime restart can't lose it) — on insert failure, the event is appended to a local JSONL file instead of dropped. flushBufferedEvents() drains it back into the real table, called opportunistically at the start of every new saveEvent() plus removes the buffer file entirely once fully drained, per the owner's own instruction ('ลบ Cache/Buffer ชั่วคราวออกทันที เพื่อคืน Memory'). See roadmap #19 — the save step itself is now non-blocking, but downstream handlers assuming a real row id still need individual hardening.",
      "purpose_th": "ที่พักข้อมูล Event ในเครื่อง (owner, 2026-07-30) — พบช่องว่างจริง: saveEvent() เดิม คืนค่า null เงียบๆ เมื่อ DB error ทำให้ทุก handler ล้มเลิกไปเลย (ไม่ตอบกลับ ไม่บันทึกอะไร ข้อความลูกค้าหายไป) ใช้ไฟล์เก็บ (ไม่ใช่แค่ในหน่วยความจำ เพราะ Deno edge-runtime รีสตาร์ทได้ทุกเมื่อ) — ถ้า insert ไม่ผ่าน จะเก็บ event ไว้ในไฟล์ JSONL แทนการทิ้ง flushBufferedEvents() ดึงกลับเข้าตารางจริงอัตโนมัติทุกครั้งที่มี saveEvent() ใหม่ และลบไฟล์ทิ้งทันทีเมื่อดึงหมดแล้ว ตามคำสั่งเฮียเป๊ะ ('ลบ Cache/Buffer ชั่วคราวออกทันที เพื่อคืน Memory') ดู roadmap #19 — ตอนนี้ครอบคลุมแค่ขั้นตอนบันทึก ส่วน handler ปลายทางที่คาดว่าจะได้ id จริงยังต้องปรับแก้เพิ่มทีละจุด",
      "exports": [
        "BufferedEventRecord",
        "bufferEvent",
        "flushBufferedEvents"
      ],
      "status": "active"
    },
    "components/admin/openExternal.ts": {
      "owner": "components",
      "layer": "components",
      "purpose": "Open a URL in the OS's real default browser (owner, 2026-08-03) — sidebar RunPod/Cloud GPU shortcut. Calls the open_url Tauri command inside the desktop app (a plain <a target=\"_blank\"> only opens a second in-app WKWebView window, not Safari/Chrome), falls back to window.open in a plain browser tab.",
      "purpose_th": "เปิด URL ผ่านเบราว์เซอร์ default จริงของเครื่อง (owner, 2026-08-03) — ใช้กับปุ่ม RunPod/Cloud GPU บน sidebar เรียก Tauri command open_url ภายในแอปเดสก์ท็อป (a target=\"_blank\" ธรรมดาเปิดแค่ WKWebView อีกหน้าต่างในแอป ไม่ใช่ Safari/Chrome จริง) ถ้าไม่ใช่ Tauri ใช้ window.open แทน",
      "exports": [
        "openExternal"
      ],
      "status": "active"
    },
    "components/admin/ttsSpeak.ts": {
      "owner": "components",
      "layer": "components",
      "purpose": "Text-to-speech helper (owner, 2026-07-30) — extracted out of SecretaryChat.tsx so VoiceStandbyWidget.tsx can reuse the exact same speak() function instead of a second copy (Rule 101/103). Wraps the browser's built-in speechSynthesis (Web Speech API), macOS's real Thai voice.",
      "purpose_th": "ฟังก์ชันแปลงข้อความเป็นเสียงพูด (owner, 2026-07-30) — แยกออกมาจาก SecretaryChat.tsx เพื่อให้ VoiceStandbyWidget.tsx เรียกใช้ฟังก์ชัน speak() ตัวเดียวกันได้ ไม่ต้องสร้างซ้ำ ใช้ speechSynthesis ในตัวเบราว์เซอร์ เสียงไทยจริงจาก macOS",
      "exports": [
        "speak"
      ],
      "status": "active"
    },
    "components/admin/VoiceStandbyWidget.tsx": {
      "owner": "components",
      "layer": "components",
      "purpose": "Global Background Voice Listener, UI half (owner, 2026-07-30) — subscribes to real Supabase Realtime INSERT events on voice_wake_events (migration 20260730000003), written exclusively by ~/dna-os-ollama/voice-wake-watcher.mjs (a macOS launchd daemon running continuously, independent of this app/window, real local Whisper transcription). On a real event: speaks 'ครับเฮีย' aloud (ttsSpeak.ts) and shows a small ambient waveform widget, no text overlay, staying visible until the owner manually closes it. Never touches a microphone or runs speech recognition itself — this component is pure UI, per the owner's explicit architecture correction ('แอปมีหน้าที่แค่หน้าต่าง UI...แยก Layer ของแอปออกจาก Background Service และ Supabase'). Not a revival of the earlier, deleted components/admin/AssistantWakeOverlay.tsx (see KM-009, registry/existence.json) — different signal source entirely (real independent daemon + DB event, not client-side text pattern matching).",
      "purpose_th": "ตัวรับสัญญาณดักฟังเสียงเบื้องหลัง ฝั่ง UI (owner, 2026-07-30) — subscribe Realtime INSERT จริงบนตาราง voice_wake_events ที่เขียนโดย ~/dna-os-ollama/voice-wake-watcher.mjs (macOS launchd daemon รันตลอด แยกจากแอปนี้ ใช้ Whisper local จริง) พอมี event จริง พูด 'ครับเฮีย' ออกเสียง แสดงคลื่นเสียงเล็กๆ ไม่มีข้อความบัง ค้างอยู่จนกว่าเฮียจะปิดเอง ไม่แตะไมโครโฟน/ไม่รันเสียงจดจำเองเลย เป็น UI ล้วนๆ ตามคำสั่งแยกชั้นของเฮีย ไม่ใช่การรื้อฟื้น AssistantWakeOverlay.tsx เดิม (ดู KM-009)",
      "exports": [
        "VoiceStandbyWidget"
      ],
      "status": "active"
    },
    "app/api/auth/auto-login/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Auto-login for the native desktop wrap (owner, 2026-07-30) — single-owner system (see feedback_single_owner_dev_phase_auth memory), running as a native app on the owner's own machine, so there's no real reason to re-type a password every launch. Reads ADMIN_EMAIL/ADMIN_PASSWORD (server-side only, never sent to the client — were already sitting unused in .env.local since the earlier signup-flow removal), signs in via a real server-side Supabase client, writes the session cookies the same way middleware.ts does. Only ever called by app/login/page.tsx when it detects window.__TAURI_INTERNALS__ (only present inside the Tauri webview) — a normal browser tab still shows the real login form untouched.",
      "purpose_th": "เข้าสู่ระบบอัตโนมัติสำหรับแอปเดสก์ท็อป (owner, 2026-07-30) — ระบบเจ้าของคนเดียว (ดู feedback_single_owner_dev_phase_auth) รันเป็นแอปในเครื่องเฮียเอง ไม่มีเหตุผลต้องพิมพ์รหัสผ่านใหม่ทุกครั้งที่เปิด อ่าน ADMIN_EMAIL/ADMIN_PASSWORD (server-side เท่านั้น ไม่เคยส่งไปฝั่ง client — ค้างอยู่เฉยๆ ใน .env.local ตั้งแต่ตัดระบบสมัครสมาชิกออก) ล็อกอินจริงผ่าน Supabase server-side client เขียน session cookie แบบเดียวกับที่ middleware.ts ทำ เรียกใช้เฉพาะตอน app/login/page.tsx ตรวจพบ window.__TAURI_INTERNALS__ (มีแค่ใน Tauri webview เท่านั้น) — เบราว์เซอร์ปกติยังเห็นฟอร์ม login จริงเหมือนเดิม",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "supabase/functions/openclaw-webhook/middleware/signature.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Verifies an OpenClaw/Pinto webhook request signature (HMAC-SHA256 of the raw body) against the shared OPENCLAW_WEBHOOK_SECRET, same scheme as the LINE webhook.",
      "purpose_th": "ตรวจสอบลายเซ็น HMAC-SHA256 ของ OpenClaw/Pinto webhook request เทียบกับ OPENCLAW_WEBHOOK_SECRET ที่ตั้งไว้ร่วมกัน รูปแบบเดียวกับ LINE webhook",
      "exports": [
        "verifyOpenClawSignature"
      ],
      "status": "active"
    },
    "app/api/internal/openclaw/command/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Edge-function bridge for the OpenClaw + Pinto mobile channel — Supabase Edge Functions (Deno) cannot import the Node cognitive pipeline directly, so the openclaw-webhook edge function calls this narrowly-scoped, secret-gated server route instead, same bridge pattern as app/api/internal/line/document-artifact.",
      "purpose_th": "สะพานเชื่อมสำหรับช่องทางมือถือ OpenClaw + Pinto — Supabase Edge Function (Deno) เรียก cognitive pipeline ของ Node ตรงไม่ได้ เลยเรียก route นี้ (มี secret คุ้มกัน) แทน รูปแบบเดียวกับ app/api/internal/line/document-artifact",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/internal/line/command/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Edge-function bridge for the owner's own LINE chat as a remote control for the admin dashboard — routes the owner's LINE commands through cognitive/pipeline.ts (same brain as SecretaryChat) and writes to live_commands so any open dashboard tab reacts live via Realtime.",
      "purpose_th": "สะพานเชื่อมสำหรับแชท LINE ของเจ้าของระบบเอง ให้เป็นรีโมทควบคุมแดชบอร์ด — ส่งคำสั่งผ่าน cognitive/pipeline.ts (สมองเดียวกับ SecretaryChat) แล้วเขียนลง live_commands ให้แท็บแดชบอร์ดที่เปิดอยู่ขยับตามผ่าน Realtime",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "local-runtime/runpod-controller.mjs": {
      "owner": "local-runtime",
      "layer": "scripts",
      "purpose": "The one place DNA OS talks to RunPod directly — ensurePodRunning()/stopPod()/getPodStatus(), with a real GPU-fallback chain since RunPod's advertised availability doesn't reliably predict create-pod success. Plumbing for the Smart Dynamic Trigger (spin up Cloud GPU only on real work, sleep otherwise) discussed 2026-08-04; not yet wired into ai-task-watcher.mjs's poll loop, and blocked from a real successful pod creation pending the owner's RunPod account verification.",
      "purpose_th": "จุดเดียวที่ DNA OS คุยกับ RunPod ตรงๆ — ensurePodRunning()/stopPod()/getPodStatus() พร้อมลำดับ GPU สำรองจริง เพราะตัวเลข availability ของ RunPod ทำนายผลตอนสร้างจริงไม่แม่น เป็นฐานของ Smart Dynamic Trigger (ปลุก Cloud GPU เฉพาะตอนมีงานจริง ปิดเองตอนว่าง) ที่คุยกันไว้ 2026-08-04 — ยังไม่ได้ต่อเข้ากับ ai-task-watcher.mjs และยังสร้าง Pod จริงไม่สำเร็จเพราะบัญชี RunPod ของเจ้าของรออนุมัติยืนยันตัวตนอยู่",
      "exports": [
        "ensurePodRunning",
        "stopPod",
        "getPodStatus"
      ],
      "status": "active",
      "entry_point": true
    },
    "local-runtime/ai-task-watcher.mjs": {
      "owner": "local-runtime",
      "layer": "scripts",
      "purpose": "Persistent local-AI worker (LaunchAgent, polls every 20s) — classifies LINE documents via Ollama, drafts conversational replies, and now self-heals its own backlog of never-processed documents each cycle.",
      "purpose_th": "Worker AI ในเครื่อง (รันผ่าน LaunchAgent ทุก 20 วิ) — จำแนกเอกสารจาก LINE ผ่าน Ollama, ร่างคำตอบแชท, และสแกนหาเอกสารตกหล่นของตัวเองทุกรอบเพื่อเข้าคิวใหม่อัตโนมัติ",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "local-runtime/backfill-slips.mjs": {
      "owner": "local-runtime",
      "layer": "scripts",
      "purpose": "One-time/manual backfill tool for historical payment slips — real script, run by hand when needed.",
      "purpose_th": "สคริปต์ backfill สลิปเก่าย้อนหลัง — รันมือเมื่อจำเป็น",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "local-runtime/backfill-slips-test.mjs": {
      "owner": "local-runtime",
      "layer": "scripts",
      "purpose": "Test/dry-run variant of backfill-slips.mjs.",
      "purpose_th": "เวอร์ชันทดสอบของ backfill-slips.mjs",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "local-runtime/print-watcher.mjs": {
      "owner": "local-runtime",
      "layer": "scripts",
      "purpose": "LaunchAgent worker — watches for print jobs and sends them to the physical printer.",
      "purpose_th": "Worker เฝ้าคิวงานพิมพ์แล้วสั่งพิมพ์จริงไปเครื่องพิมพ์",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "local-runtime/voice-wake-watcher.mjs": {
      "owner": "local-runtime",
      "layer": "scripts",
      "purpose": "Voice wake-word watcher (Node half of the voice pipeline).",
      "purpose_th": "ตัวเฝ้าฟังคำปลุก (wake word) ฝั่ง Node",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "local-runtime/voice-wake-watcher.sh": {
      "owner": "local-runtime",
      "layer": "scripts",
      "purpose": "Shell entrypoint for the voice wake-word LaunchAgent.",
      "purpose_th": "สคริปต์ shell ตั้งต้นของ voice wake watcher (LaunchAgent)",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "local-runtime/watch-drive.mjs": {
      "owner": "local-runtime",
      "layer": "scripts",
      "purpose": "LaunchAgent worker — watches a Google Drive folder for new files to ingest.",
      "purpose_th": "Worker เฝ้าโฟลเดอร์ Google Drive หาไฟล์ใหม่มาดึงเข้าระบบ",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "local-runtime/report-wake.mjs": {
      "owner": "local-runtime",
      "layer": "scripts",
      "purpose": "Reports voice wake-word events back to the system.",
      "purpose_th": "ส่งรายงานเหตุการณ์ wake word กลับเข้าระบบ",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "local-runtime/voice-print.mjs": {
      "owner": "local-runtime",
      "layer": "scripts",
      "purpose": "Voice-triggered printing helper.",
      "purpose_th": "ตัวช่วยสั่งพิมพ์ด้วยเสียง",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "local-runtime/ask.sh": {
      "owner": "local-runtime",
      "layer": "scripts",
      "purpose": "CLI helper script for local Ollama queries.",
      "purpose_th": "สคริปต์ CLI ช่วยถาม Ollama ในเครื่อง",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "local-runtime/print-screen.sh": {
      "owner": "local-runtime",
      "layer": "scripts",
      "purpose": "Shell helper to capture the screen for screen-vision.",
      "purpose_th": "สคริปต์ shell ช่วยจับภาพหน้าจอสำหรับ screen-vision",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "local-runtime/Modelfile": {
      "owner": "local-runtime",
      "layer": "scripts",
      "purpose": "Ollama Modelfile defining the thawatchai custom model (base qwen3:8b).",
      "purpose_th": "ไฟล์ Modelfile ของ Ollama กำหนดโมเดล thawatchai (ต่อยอดจาก qwen3:8b)",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "local-runtime/package.json": {
      "owner": "local-runtime",
      "layer": "scripts",
      "purpose": "package.json for local-runtime scripts (symlinks node_modules to the main project).",
      "purpose_th": "package.json ของ local-runtime (symlink node_modules ไปโปรเจคหลัก)",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "local-runtime/launchagents/com.dnaos.ai-task-watcher.plist": {
      "owner": "local-runtime",
      "layer": "scripts",
      "purpose": "macOS LaunchAgent config for ai-task-watcher.mjs — runs it every 20s forever.",
      "purpose_th": "ตั้งค่า LaunchAgent ของ macOS ให้รัน ai-task-watcher.mjs ทุก 20 วิตลอดไป",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "local-runtime/launchagents/com.dnaos.drive-watcher.plist": {
      "owner": "local-runtime",
      "layer": "scripts",
      "purpose": "macOS LaunchAgent config for watch-drive.mjs.",
      "purpose_th": "ตั้งค่า LaunchAgent ของ macOS สำหรับ watch-drive.mjs",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "local-runtime/launchagents/com.dnaos.print-watcher.plist": {
      "owner": "local-runtime",
      "layer": "scripts",
      "purpose": "macOS LaunchAgent config for print-watcher.mjs.",
      "purpose_th": "ตั้งค่า LaunchAgent ของ macOS สำหรับ print-watcher.mjs",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "local-runtime/launchagents/com.dnaos.voice-wake-watcher.plist": {
      "owner": "local-runtime",
      "layer": "scripts",
      "purpose": "macOS LaunchAgent config for voice-wake-watcher.sh.",
      "purpose_th": "ตั้งค่า LaunchAgent ของ macOS สำหรับ voice-wake-watcher.sh",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "app/api/v1/mcp/manifest/route.ts": {
      "owner": "api",
      "layer": "app",
      "purpose": "GET returns the same tool-name to endpoint mapping as registry/mcp-planned-manifest.json, for MCP client discovery. Does not exist until Phase 1.",
      "purpose_th": "endpoint สำหรับ MCP discovery ตาม manifest",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/v1/mcp/architecture/summary/route.ts": {
      "owner": "api",
      "layer": "app",
      "purpose": "GET returns layer stack + canonical principles + authority model, read from registry/CONSTITUTION.json and registry/dependency-graph.json. Backs architecture.system_summary.",
      "purpose_th": "endpoint สรุปสถาปัตยกรรมระบบ",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/v1/mcp/registry/commands/route.ts": {
      "owner": "api",
      "layer": "app",
      "purpose": "GET returns filtered contents of registry/command-registry.json (active commands only). Backs registry.list_commands. Distinct from the existing public /api/v1/spec (which returns OpenAI/Claude tool-schema-shaped output for external LLM tool-use, not raw registry listing).",
      "purpose_th": "endpoint รายการคำสั่งจาก command-registry.json แยกจาก /api/v1/spec เดิม",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/v1/mcp/architecture/dependency-graph/route.ts": {
      "owner": "api",
      "layer": "app",
      "purpose": "GET returns registry/dependency-graph.json's allowed_imports and notes verbatim. Backs architecture.get_dependency_graph.",
      "purpose_th": "endpoint กราฟการ import",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/v1/mcp/_lib/envelope.ts": {
      "owner": "mcp-adapter",
      "layer": "app",
      "purpose": "Shared response envelope (trace_id/source_files/registry_version/confidence/generated_at/read_only) for every /api/v1/mcp/* route. Pure formatting, no business logic, no DB access.",
      "purpose_th": "helper สร้าง response envelope กลางสำหรับทุก route ใต้ /api/v1/mcp",
      "exports": [
        "McpEnvelopeMeta",
        "mcpCorsHeaders",
        "mcpEnvelope"
      ],
      "status": "active"
    },
    "dna-os-mcp-server/src/stdio.ts": {
      "owner": "mcp",
      "layer": "mcp",
      "purpose": "stdio transport entrypoint — the only file in this package that knows the transport is stdio.",
      "purpose_th": "จุดเริ่มต้น transport แบบ stdio เท่านั้น",
      "exports": [
        "startStdioServer"
      ],
      "status": "active",
      "entry_point": true,
      "note": "entry_point:true here means 'outside the main app's import-graph scan root', not 'a process entrypoint' — dna-os-mcp-server is a standalone npm package (own tsconfig/node_modules), so scripts/build-arch-book.ts's import scanner cannot see its internal relative imports across files. Real internal caller graph: see this package's own src/server.ts (registers all 5 tools + 1 resource) and src/stdio.ts / src/http.ts (the two real transport entrypoints). Same pattern already used for local-runtime/package.json in this registry."
    },
    "dna-os-mcp-server/src/server.ts": {
      "owner": "mcp",
      "layer": "mcp",
      "purpose": "Transport-agnostic MCP tool/resource registration (tools/list, resources/list, call handlers) for the 5 read tools + 1 resource. Knows nothing about stdio or any other transport — a future remote transport connects to the same createDnaOsMcpServer() without changing this file.",
      "purpose_th": "ลงทะเบียน MCP tool/resource ทั้งหมด ไม่ผูกกับ transport",
      "exports": [
        "createDnaOsMcpServer"
      ],
      "status": "active",
      "entry_point": true,
      "note": "entry_point:true here means 'outside the main app's import-graph scan root', not 'a process entrypoint' — dna-os-mcp-server is a standalone npm package (own tsconfig/node_modules), so scripts/build-arch-book.ts's import scanner cannot see its internal relative imports across files. Real internal caller graph: see this package's own src/server.ts (registers all 5 tools + 1 resource) and src/stdio.ts / src/http.ts (the two real transport entrypoints). Same pattern already used for local-runtime/package.json in this registry."
    },
    "dna-os-mcp-server/src/normalize.ts": {
      "owner": "mcp",
      "layer": "mcp",
      "purpose": "Guarantees trace_id/source_files/registry_version/confidence/generated_at/read_only on every tool result, whether the backing endpoint already returns that envelope (/api/v1/mcp/*) or predates it (/api/v1/modules, /api/v1/constitution). Never recomputes or alters the underlying data; when registry_version/source_files can't be honestly derived from a legacy endpoint's response, confidence drops to \"medium\" with a stated confidence_reason instead of fabricating the missing value.",
      "purpose_th": "รับประกัน envelope fields ครบทุก response โดยไม่แตะเนื้อหาข้อมูลจริง",
      "exports": [
        "NormalizedResult",
        "normalizeEnvelopedResponse",
        "normalizeLegacyResponse"
      ],
      "status": "active",
      "entry_point": true,
      "note": "entry_point:true here means 'outside the main app's import-graph scan root', not 'a process entrypoint' — dna-os-mcp-server is a standalone npm package (own tsconfig/node_modules), so scripts/build-arch-book.ts's import scanner cannot see its internal relative imports across files. Real internal caller graph: see this package's own src/server.ts (registers all 5 tools + 1 resource) and src/stdio.ts / src/http.ts (the two real transport entrypoints). Same pattern already used for local-runtime/package.json in this registry."
    },
    "dna-os-mcp-server/src/manifestClient.ts": {
      "owner": "mcp",
      "layer": "mcp",
      "purpose": "Fetches GET /api/v1/mcp/manifest (the live rendering of registry/mcp-planned-manifest.json + mcp-resource-registry.json) once per process, and is the ONLY place tool/resource names are mapped to endpoints — no endpoint path is hardcoded a second time anywhere else in this package. Parses the manifest's \"METHOD /path\" reads_endpoint convention back into a bare path (real bug found and fixed during Phase 1B integration testing: the method prefix was originally being concatenated straight into the fetch URL).",
      "purpose_th": "จุดเดียวที่ map ชื่อ tool ไปยัง endpoint ตาม manifest",
      "exports": [
        "ManifestToolEntry",
        "ManifestResourceEntry",
        "loadManifest",
        "resolveToolEndpoint",
        "resolveResourceEndpoint"
      ],
      "status": "active",
      "entry_point": true,
      "note": "entry_point:true here means 'outside the main app's import-graph scan root', not 'a process entrypoint' — dna-os-mcp-server is a standalone npm package (own tsconfig/node_modules), so scripts/build-arch-book.ts's import scanner cannot see its internal relative imports across files. Real internal caller graph: see this package's own src/server.ts (registers all 5 tools + 1 resource) and src/stdio.ts / src/http.ts (the two real transport entrypoints). Same pattern already used for local-runtime/package.json in this registry."
    },
    "dna-os-mcp-server/src/httpClient.ts": {
      "owner": "mcp",
      "layer": "mcp",
      "purpose": "The only place this adapter calls fetch(). Adds X-DNA-Token only when explicitly requested (runtime.query). No retries, no response caching, no business interpretation.",
      "purpose_th": "จุดเดียวที่ยิง HTTP ไปยัง DNA OS",
      "exports": [
        "HttpOutcome",
        "HttpResult",
        "HttpFailure",
        "httpGet",
        "httpPost"
      ],
      "status": "active",
      "entry_point": true,
      "note": "entry_point:true here means 'outside the main app's import-graph scan root', not 'a process entrypoint' — dna-os-mcp-server is a standalone npm package (own tsconfig/node_modules), so scripts/build-arch-book.ts's import scanner cannot see its internal relative imports across files. Real internal caller graph: see this package's own src/server.ts (registers all 5 tools + 1 resource) and src/stdio.ts / src/http.ts (the two real transport entrypoints). Same pattern already used for local-runtime/package.json in this registry."
    },
    "dna-os-mcp-server/src/errors.ts": {
      "owner": "mcp",
      "layer": "mcp",
      "purpose": "Structured error contract (code/message/endpoint/trace_id/retryable) shared by every tool/resource. Never carries a token or header.",
      "purpose_th": "โครงสร้าง error กลาง ไม่มี token หลุดออกไป",
      "exports": [
        "McpAdapterError",
        "configurationError",
        "networkError",
        "fromHttpResponse"
      ],
      "status": "active",
      "entry_point": true,
      "note": "entry_point:true here means 'outside the main app's import-graph scan root', not 'a process entrypoint' — dna-os-mcp-server is a standalone npm package (own tsconfig/node_modules), so scripts/build-arch-book.ts's import scanner cannot see its internal relative imports across files. Real internal caller graph: see this package's own src/server.ts (registers all 5 tools + 1 resource) and src/stdio.ts / src/http.ts (the two real transport entrypoints). Same pattern already used for local-runtime/package.json in this registry."
    },
    "dna-os-mcp-server/src/config.ts": {
      "owner": "mcp",
      "layer": "mcp",
      "purpose": "Reads DNA_OS_BASE_URL / DNA_OS_API_TOKEN from environment variables only. No hardcoded token, no fallback that masks a missing token.",
      "purpose_th": "อ่านค่า config จาก environment variable เท่านั้น",
      "exports": [
        "DnaOsConfig",
        "createDnaOsConfigFromBrowserAuth",
        "loadConfig",
        "tokenStatus"
      ],
      "status": "active",
      "entry_point": true,
      "note": "entry_point:true here means 'outside the main app's import-graph scan root', not 'a process entrypoint' — dna-os-mcp-server is a standalone npm package (own tsconfig/node_modules), so scripts/build-arch-book.ts's import scanner cannot see its internal relative imports across files. Real internal caller graph: see this package's own src/server.ts (registers all 5 tools + 1 resource) and src/stdio.ts / src/http.ts (the two real transport entrypoints). Same pattern already used for local-runtime/package.json in this registry."
    },
    "dna-os-mcp-server/src/resources/constitutionGetRules.ts": {
      "owner": "mcp",
      "layer": "mcp",
      "purpose": "Implements the constitution.get_rules MCP resource — calls the pre-existing GET /api/v1/constitution route, extracts its real version field for registry_version. Integration-tested live via stdio (resources/read): success.",
      "purpose_th": "resource constitution.get_rules — reuse ของเดิม ทดสอบผ่านจริง",
      "exports": [
        "RESOURCE_NAME",
        "RESOURCE_URI",
        "readConstitutionGetRules"
      ],
      "status": "active",
      "entry_point": true,
      "note": "entry_point:true here means 'outside the main app's import-graph scan root', not 'a process entrypoint' — dna-os-mcp-server is a standalone npm package (own tsconfig/node_modules), so scripts/build-arch-book.ts's import scanner cannot see its internal relative imports across files. Real internal caller graph: see this package's own src/server.ts (registers all 5 tools + 1 resource) and src/stdio.ts / src/http.ts (the two real transport entrypoints). Same pattern already used for local-runtime/package.json in this registry."
    },
    "dna-os-mcp-server/src/tools/runtimeQuery.ts": {
      "owner": "mcp",
      "layer": "mcp",
      "purpose": "Implements runtime.query — pure passthrough to POST /api/v1/query, forwards X-DNA-Token only here, never calls engines/validation/dispatcher.ts directly. Returns a CONFIGURATION_ERROR (not a silent failure) when DNA_OS_API_TOKEN is unset. Integration-tested live: no-token and invalid-token cases verified (CONFIGURATION_ERROR / UNAUTHORIZED respectively); the successful-read-command and confirmation-required-rejection cases still need a real DNA OS API token to verify (none available in this environment) — file is implemented but the tool's manifest+command-registry promotion should wait for that verification, see registry/mcp-planned-manifest.json.",
      "purpose_th": "ทูล runtime.query — ส่งต่อไป /api/v1/query เดิมเท่านั้น ยังทดสอบไม่ครบทุก case",
      "exports": [
        "TOOL_NAME",
        "RuntimeQueryInput",
        "runRuntimeQuery"
      ],
      "status": "active",
      "entry_point": true,
      "note": "entry_point:true here means 'outside the main app's import-graph scan root', not 'a process entrypoint' — dna-os-mcp-server is a standalone npm package (own tsconfig/node_modules), so scripts/build-arch-book.ts's import scanner cannot see its internal relative imports across files. Real internal caller graph: see this package's own src/server.ts (registers all 5 tools + 1 resource) and src/stdio.ts / src/http.ts (the two real transport entrypoints). Same pattern already used for local-runtime/package.json in this registry."
    },
    "dna-os-mcp-server/src/tools/registryListModules.ts": {
      "owner": "mcp",
      "layer": "mcp",
      "purpose": "Implements registry.list_modules — reuses the pre-existing GET /api/v1/modules route and the pre-existing registry.list_modules command (owner: runtime/engine); no new command-registry entry. Integration-tested live via stdio (tools/call): success.",
      "purpose_th": "ทูล registry.list_modules — reuse ของเดิมทั้งหมด ทดสอบผ่านจริง",
      "exports": [
        "TOOL_NAME",
        "runRegistryListModules"
      ],
      "status": "active",
      "entry_point": true,
      "note": "entry_point:true here means 'outside the main app's import-graph scan root', not 'a process entrypoint' — dna-os-mcp-server is a standalone npm package (own tsconfig/node_modules), so scripts/build-arch-book.ts's import scanner cannot see its internal relative imports across files. Real internal caller graph: see this package's own src/server.ts (registers all 5 tools + 1 resource) and src/stdio.ts / src/http.ts (the two real transport entrypoints). Same pattern already used for local-runtime/package.json in this registry."
    },
    "dna-os-mcp-server/src/tools/registryListCommands.ts": {
      "owner": "mcp",
      "layer": "mcp",
      "purpose": "Implements registry.list_commands — calls GET /api/v1/mcp/registry/commands, distinct from the OpenAI-schema-shaped /api/v1/spec. Integration-tested live via stdio (tools/call): success.",
      "purpose_th": "ทูล registry.list_commands — ทดสอบผ่านจริง",
      "exports": [
        "TOOL_NAME",
        "runRegistryListCommands"
      ],
      "status": "active",
      "entry_point": true,
      "note": "entry_point:true here means 'outside the main app's import-graph scan root', not 'a process entrypoint' — dna-os-mcp-server is a standalone npm package (own tsconfig/node_modules), so scripts/build-arch-book.ts's import scanner cannot see its internal relative imports across files. Real internal caller graph: see this package's own src/server.ts (registers all 5 tools + 1 resource) and src/stdio.ts / src/http.ts (the two real transport entrypoints). Same pattern already used for local-runtime/package.json in this registry."
    },
    "dna-os-mcp-server/src/tools/architectureSystemSummary.ts": {
      "owner": "mcp",
      "layer": "mcp",
      "purpose": "Implements architecture.system_summary — calls GET /api/v1/mcp/architecture/summary via the manifest-resolved endpoint, normalizes the response. Integration-tested live via stdio (tools/call): success.",
      "purpose_th": "ทูล architecture.system_summary — ทดสอบผ่านจริงผ่าน stdio",
      "exports": [
        "TOOL_NAME",
        "runArchitectureSystemSummary"
      ],
      "status": "active",
      "entry_point": true,
      "note": "entry_point:true here means 'outside the main app's import-graph scan root', not 'a process entrypoint' — dna-os-mcp-server is a standalone npm package (own tsconfig/node_modules), so scripts/build-arch-book.ts's import scanner cannot see its internal relative imports across files. Real internal caller graph: see this package's own src/server.ts (registers all 5 tools + 1 resource) and src/stdio.ts / src/http.ts (the two real transport entrypoints). Same pattern already used for local-runtime/package.json in this registry."
    },
    "dna-os-mcp-server/src/tools/architectureDependencyGraph.ts": {
      "owner": "mcp",
      "layer": "mcp",
      "purpose": "Implements architecture.get_dependency_graph — calls GET /api/v1/mcp/architecture/dependency-graph. Integration-tested live via stdio (tools/call): success.",
      "purpose_th": "ทูล architecture.get_dependency_graph — ทดสอบผ่านจริง",
      "exports": [
        "TOOL_NAME",
        "runArchitectureGetDependencyGraph"
      ],
      "status": "active",
      "entry_point": true,
      "note": "entry_point:true here means 'outside the main app's import-graph scan root', not 'a process entrypoint' — dna-os-mcp-server is a standalone npm package (own tsconfig/node_modules), so scripts/build-arch-book.ts's import scanner cannot see its internal relative imports across files. Real internal caller graph: see this package's own src/server.ts (registers all 5 tools + 1 resource) and src/stdio.ts / src/http.ts (the two real transport entrypoints). Same pattern already used for local-runtime/package.json in this registry."
    },
    "dna-os-mcp-server/package.json": {
      "owner": "mcp",
      "layer": "mcp",
      "purpose": "Standalone npm package manifest for the MCP adapter. Separate node_modules/tsconfig from the main Next.js app by design, so it cannot accidentally resolve the app's path aliases (@/core, @/engines, etc.) — isolation enforced structurally, not just by convention.",
      "purpose_th": "package.json แยกเป็น package อิสระ ป้องกันการ import ข้ามเลเยอร์โดยโครงสร้าง",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "dna-os-mcp-server/tsconfig.json": {
      "owner": "mcp",
      "layer": "mcp",
      "purpose": "TypeScript config for the MCP adapter package, rootDir=src, no path aliases configured.",
      "purpose_th": "tsconfig ของ MCP adapter",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "dna-os-mcp-server/src/index.ts": {
      "owner": "mcp",
      "layer": "mcp",
      "purpose": "Process entrypoint — starts the stdio transport.",
      "purpose_th": "entrypoint ของโปรเซส MCP server",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "dna-os-mcp-server/src/httpTransportConfig.ts": {
      "owner": "mcp",
      "layer": "mcp",
      "purpose": "Config for the remote (Streamable HTTP) transport's own access gate — MCP_HTTP_PORT / MCP_SERVER_ACCESS_TOKEN. Deliberately separate from config.ts's DNA_OS_API_TOKEN: this token gates reaching the MCP server at all, not runtime.query's call into DNA OS.",
      "purpose_th": "config สำหรับ HTTP transport (port + access token) แยกจาก DNA OS token",
      "exports": [
        "HttpTransportConfig",
        "loadHttpTransportConfig"
      ],
      "status": "active",
      "entry_point": true,
      "note": "entry_point:true here means 'outside the main app's import-graph scan root', not 'a process entrypoint' — dna-os-mcp-server is a standalone npm package (own tsconfig/node_modules), so scripts/build-arch-book.ts's import scanner cannot see its internal relative imports across files. Real internal caller graph: see this package's own src/server.ts (registers all 5 tools + 1 resource) and src/stdio.ts / src/http.ts (the two real transport entrypoints). Same pattern already used for local-runtime/package.json in this registry."
    },
    "dna-os-mcp-server/src/http.ts": {
      "owner": "mcp",
      "layer": "mcp",
      "purpose": "Remote (Streamable HTTP) transport entrypoint, sibling to stdio.ts. Reuses createDnaOsMcpServer() from server.ts unmodified — same tool implementations, same isolation guarantees. Refuses to start without MCP_SERVER_ACCESS_TOKEN configured (no silent open-access fallback). One transport instance per client session (keyed by the protocol's mcp-session-id), fixing a real bug found live during Phase 1B/2 integration testing where a single shared transport rejected every second concurrent client with \"Server already initialized\". Not deployed anywhere by this file — starts a local HTTP listener only.",
      "purpose_th": "transport แบบ HTTP ระยะไกล ใช้ tool implementation เดิมทั้งหมด ต้องมี access token จึงจะเริ่มทำงานได้ ยังไม่ deploy",
      "exports": [
        "startHttpServer"
      ],
      "status": "active",
      "entry_point": true,
      "note": "entry_point:true here means 'outside the main app's import-graph scan root', not 'a process entrypoint' — dna-os-mcp-server is a standalone npm package (own tsconfig/node_modules), so scripts/build-arch-book.ts's import scanner cannot see its internal relative imports across files. Real internal caller graph: see this package's own src/server.ts (registers all 5 tools + 1 resource) and src/stdio.ts / src/http.ts (the two real transport entrypoints). Same pattern already used for local-runtime/package.json in this registry."
    },
    "dna-os-mcp-server/src/index-http.ts": {
      "owner": "mcp",
      "layer": "mcp",
      "purpose": "Process entrypoint for the HTTP transport (npm run start:http / dev:http).",
      "purpose_th": "entrypoint ของโปรเซส MCP server แบบ HTTP",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "engines/governance/hardcode-decision-engine.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Classifies a value found in source code into one category from registry/hardcode-governance/hardcode-policy-registry.json and returns a verdict (never a blanket no-hardcode rule; UNKNOWN always blocked pending human review). Not wired into npm run guard/precommit/deploy-gate — invoked on demand via hardcode.* commands in command-registry.json.",
      "purpose_th": "จัดหมวดหมู่ค่าที่ hardcode ในซอร์สโค้ดตาม policy registry แล้วคืน verdict เรียกใช้ผ่านคำสั่ง hardcode.* ตามต้องการ ไม่ได้ผูกกับ guard/precommit/deploy-gate อัตโนมัติ",
      "exports": [
        "Category",
        "Classification",
        "ExternalConstraintCheck",
        "MigrationPlanItem",
        "RegisteredException",
        "ScanHit",
        "ScanReport",
        "Verdict",
        "buildReport",
        "classify",
        "explain",
        "findDuplicates",
        "generateMigrationPlan",
        "registerException",
        "scanFile",
        "scanRepository",
        "scanText",
        "verifyExternalConstraint"
      ],
      "status": "active"
    },
    "engines/workspace/lockManager.ts": {
      "owner": "engines/workspace",
      "layer": "engines",
      "purpose": "Workspace Lock Manager — real atomic locking via a Postgres partial unique index. Extends registry/LOCK_MANAGER.json (advisory JSON ledger, zero atomicity) after a real concurrent-overwrite incident 2026-08-04.",
      "purpose_th": "ตัวจัดการ lock แบบ atomic จริง ผ่าน Postgres unique index",
      "exports": [
        "acquireLock",
        "releaseLock",
        "acquireLockWithRetry",
        "withLock"
      ],
      "status": "active"
    },
    "engines/workspace/registryWriter.ts": {
      "owner": "engines/workspace",
      "layer": "engines",
      "purpose": "Safe registry writer — wraps JSON registry read-modify-write in a workspace lock. Scoped to JSON only, NOT core/shared/types.ts (real TS, needs an AST codemod that doesn't exist yet). Owner (2026-08-05): verified zero real `import`/`require` of this file anywhere in the repo — engines/workspace/selfDescription.ts and lockManager.ts only mention it in prose comments, not real usage. Marked entry_point (not a fabricated declared_caller) since it's a real, intentionally-public utility not yet wired to a caller.",
      "purpose_th": "ตัวเขียน registry JSON แบบปลอดภัย ผ่าน lock ก่อนเขียนทุกครั้ง (เฮีย, 2026-08-05): ตรวจแล้วไม่มี import จริงที่ไหนเลย selfDescription.ts/lockManager.ts แค่พูดถึงในคอมเมนต์ ไม่ได้เรียกใช้จริง ตั้ง entry_point ไว้ตรงๆ ไม่ปั้น declared_caller ปลอม",
      "exports": [
        "withRegistryLock"
      ],
      "status": "active",
      "entry_point": true
    },
    "engines/workspace/dependencyRegistry.ts": {
      "owner": "engines/workspace",
      "layer": "engines",
      "purpose": "Dependency Registry — merges registry/architecture-book.json's real import graph with registry/infra-dependency-graph.json's hand-verified infra edges. Never fabricates a third source.",
      "purpose_th": "รวม dependency graph จริงจากสองแหล่ง ไม่เดาเพิ่มเอง",
      "exports": [
        "getDependents",
        "analyzeImpact"
      ],
      "status": "active"
    },
    "engines/workspace/migrationEngine.ts": {
      "owner": "engines/workspace",
      "layer": "engines",
      "purpose": "Resource Migration Engine — real Scan->DependencyAnalysis->ImpactAnalysis->Plan->Approval->MoveToTrash->Audit pipeline. safe=false immediately on any real dependent.",
      "purpose_th": "เอนจิ้นย้ายทรัพยากรผ่านการตรวจ dependency จริงก่อนย้ายทุกครั้ง",
      "exports": [
        "createMigrationPlan",
        "approveMigrationPlan",
        "executeMigration"
      ],
      "status": "active"
    },
    "app/api/admin/workspace/route.ts": {
      "owner": "app/api/admin",
      "layer": "gateway",
      "purpose": "Workspace Lock Manager + Dependency Registry + Migration Engine — Command Gateway. approve_migration_plan/execute_migration locked to super_admin.",
      "purpose_th": "ประตูเดียวสำหรับคำสั่ง workspace.* ทั้งหมด",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/admin/workspace/page.tsx": {
      "owner": "app/admin",
      "layer": "presentation",
      "purpose": "Workspace dashboard — active locks, dependency lookup, migration queue, conflict history in one page.",
      "purpose_th": "หน้าจอ Workspace: lock ที่ถืออยู่/dependency/migration queue/conflict history",
      "exports": [
        "WorkspacePage"
      ],
      "status": "active"
    },
    "local-runtime/workspace-acceptance-test.ts": {
      "owner": "local-runtime",
      "layer": "scripts",
      "purpose": "Real acceptance test for workspace-lock-manager (npx tsx local-runtime/workspace-acceptance-test.ts): concurrent lock race (exactly 1 winner), dependency-blocked migration plan, safe-when-no-dependents. All 3 passed live 2026-08-04.",
      "purpose_th": "ทดสอบจริงของ Workspace Lock Manager: แข่ง lock พร้อมกัน, แผนย้ายถูกบล็อกเมื่อมี dependency, ปลอดภัยเมื่อไม่มี dependent",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "engines/workspace/dependencyDiscovery/common.ts": {
      "owner": "engines/workspace",
      "layer": "engines",
      "purpose": "Shared helpers for the 9 discovery scanners: edge()/unknown() builders, CONFIDENCE_THRESHOLD (0.6) enforcement.",
      "purpose_th": "ตัวช่วยกลางของ scanner ทั้ง 9 ตัว",
      "exports": [
        "ROOT",
        "CONFIDENCE_THRESHOLD",
        "edge",
        "unknown"
      ],
      "status": "active"
    },
    "engines/workspace/dependencyDiscovery/scanTypescriptImports.ts": {
      "owner": "engines/workspace",
      "layer": "engines",
      "purpose": "Wraps registry/architecture-book.json's real import graph with evidence for the auto-discovery report.",
      "purpose_th": "ห่อ import graph จริงด้วยหลักฐาน",
      "exports": [
        "scanTypescriptImports"
      ],
      "status": "active"
    },
    "engines/workspace/dependencyDiscovery/scanJsonRegistry.ts": {
      "owner": "engines/workspace",
      "layer": "engines",
      "purpose": "Real cross-registry references: permissions.json prefixes -> real route files, module-registry.json owners -> real folders.",
      "purpose_th": "ตรวจ cross-reference ระหว่าง registry จริง",
      "exports": [
        "scanJsonRegistry"
      ],
      "status": "active"
    },
    "engines/workspace/dependencyDiscovery/scanRuntimeCommands.ts": {
      "owner": "engines/workspace",
      "layer": "engines",
      "purpose": "Real command->owner-file edges from command-registry.json's own owner field.",
      "purpose_th": "ตรวจ command->file จาก command-registry.json",
      "exports": [
        "scanRuntimeCommands"
      ],
      "status": "active"
    },
    "engines/workspace/dependencyDiscovery/scanLaunchAgents.ts": {
      "owner": "engines/workspace",
      "layer": "engines",
      "purpose": "Real XML parse of local-runtime/launchagents/*.plist -> LaunchAgent->Script edges.",
      "purpose_th": "อ่าน plist จริงเพื่อหา LaunchAgent->Script",
      "exports": [
        "scanLaunchAgents"
      ],
      "status": "active"
    },
    "engines/workspace/dependencyDiscovery/scanDocker.ts": {
      "owner": "engines/workspace",
      "layer": "engines",
      "purpose": "Reuses engines/storage/adapters/dockerAdapter.ts; real UNKNOWN when the daemon isn't running.",
      "purpose_th": "ตรวจ Docker จริง ผ่าน adapter เดิม",
      "exports": [
        "scanDocker"
      ],
      "status": "active"
    },
    "engines/workspace/dependencyDiscovery/scanAiModelsRuntime.ts": {
      "owner": "engines/workspace",
      "layer": "engines",
      "purpose": "Extracts REQUIRED_MODELS from runpod-controller.mjs's real source, greps for real usages elsewhere.",
      "purpose_th": "หา Model->Workflow จากโค้ดจริง",
      "exports": [
        "scanAiModelsRuntime"
      ],
      "status": "active"
    },
    "engines/workspace/dependencyDiscovery/scanSupabaseFunctions.ts": {
      "owner": "engines/workspace",
      "layer": "engines",
      "purpose": "Real .from(\"table\") greps across every supabase/functions/*/index.ts.",
      "purpose_th": "หา Function->Table จาก .from() จริง",
      "exports": [
        "scanSupabaseFunctions"
      ],
      "status": "active"
    },
    "engines/workspace/dependencyDiscovery/scanConfigReferences.ts": {
      "owner": "engines/workspace",
      "layer": "engines",
      "purpose": "Real Deno.env.get/process.env greps, cross-checked against registry/infrastructure.json.",
      "purpose_th": "หา Module->Config จาก env reference จริง",
      "exports": [
        "scanConfigReferences"
      ],
      "status": "active"
    },
    "engines/workspace/dependencyDiscovery/scanWorkflowReferences.ts": {
      "owner": "engines/workspace",
      "layer": "engines",
      "purpose": "Real cross-check of commands.json's workflow field against workflows.json's real keys.",
      "purpose_th": "ตรวจ Workflow->Command จริง",
      "exports": [
        "scanWorkflowReferences"
      ],
      "status": "active"
    },
    "engines/workspace/dependencyDiscovery/generate.ts": {
      "owner": "engines/workspace",
      "layer": "engines",
      "purpose": "Orchestrator — runs all 9 scanners, writes registry/auto-dependency-graph.json. Never deletes the hand-maintained seed.",
      "purpose_th": "รวมผล scanner ทั้งหมด เขียน auto-dependency-graph.json",
      "exports": [
        "generateDependencyGraph",
        "writeDependencyGraph"
      ],
      "status": "active"
    },
    "engines/workspace/dependencyDiscovery/diff.ts": {
      "owner": "engines/workspace",
      "layer": "engines",
      "purpose": "Diffs the auto graph against the hand-maintained seed, computes real coverage against module-registry.json.",
      "purpose_th": "เทียบ auto graph กับ seed เดิม คำนวณ coverage จริง",
      "exports": [
        "diffAgainstSeed"
      ],
      "status": "active"
    },
    "local-runtime/generate-dependency-graph.ts": {
      "owner": "local-runtime",
      "layer": "scripts",
      "purpose": "CLI: npx tsx local-runtime/generate-dependency-graph.ts — regenerates registry/auto-dependency-graph.json.",
      "purpose_th": "คำสั่งสร้าง dependency graph อัตโนมัติใหม่",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "local-runtime/dependency-graph-report.ts": {
      "owner": "local-runtime",
      "layer": "scripts",
      "purpose": "CLI: npx tsx local-runtime/dependency-graph-report.ts — prints scanner counts, unknowns, seed diff, coverage.",
      "purpose_th": "คำสั่งดูรายงาน dependency graph",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "local-runtime/dependency-discovery-acceptance-test.ts": {
      "owner": "local-runtime",
      "layer": "scripts",
      "purpose": "Real acceptance test for Roadmap #46's 5 requested criteria — all passed live 2026-08-04.",
      "purpose_th": "ทดสอบจริงของ Roadmap #46 ทั้ง 5 ข้อ",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "engines/governance/hardcode-dependency-context.ts": {
      "owner": "engines/governance",
      "layer": "engines",
      "purpose": "Additive real wiring: attaches getDependents() blast-radius to a Hardcode Governance Classification. Owner (2026-08-05): verified zero real import anywhere in the repo — genuinely not wired to a caller yet. Marked entry_point (not a fabricated declared_caller).",
      "purpose_th": "เสริม context dependency จริงให้ผล Hardcode Governance (เฮีย, 2026-08-05): ตรวจแล้วไม่มี import จริงที่ไหนเลย ยังไม่ได้ต่อเข้ากับ caller จริงๆ ตั้ง entry_point ไว้ตรงๆ ไม่ปั้น declared_caller ปลอม",
      "exports": [
        "ClassificationWithDependencyContext",
        "withDependencyContext"
      ],
      "status": "active",
      "entry_point": true
    },
    "local-runtime/ollama-cloud-gateway.mjs": {
      "owner": "local-runtime",
      "layer": "scripts",
      "purpose": "Single real entry point every local script uses to reach Ollama (Migration Completion, 2026-08-04). No local fallback — returns null if Cloud Runtime isn't ready, callers must handle retry themselves. Real callers confirmed (owner, 2026-08-05): local-runtime/{watch-drive,print-watcher,backfill-slips,backfill-slips-test}.mjs all `import { getReadyOllamaUrl } from \"./ollama-cloud-gateway.mjs\"`. Marked entry_point instead of declared_callers — the arch-book generator's scanner does not trace .mjs-to-.mjs imports at all (a real, pre-existing scanner gap, out of scope here), so declaring these real callers there flips it to BROKEN ('declared but no import found') instead of fixing it; entry_point is the honest option that doesn't claim a caller the scanner can verify.",
      "purpose_th": "จุดเดียวที่ script ในเครื่องใช้เรียก Ollama ผ่าน Cloud Runtime ไม่มี fallback ในเครื่อง มี caller จริงยืนยันแล้ว (เฮีย, 2026-08-05): local-runtime/{watch-drive,print-watcher,backfill-slips,backfill-slips-test}.mjs import ใช้จริงทุกไฟล์ ตั้ง entry_point แทน declared_callers เพราะตัวสแกนไม่ไล่ import ของไฟล์ .mjs เลย (ช่องโหว่เดิมของตัวสแกน) ถ้าประกาศ declared_callers จะกลายเป็น BROKEN แทน entry_point เลยตรงกับความจริงกว่า",
      "exports": [
        "getReadyOllamaUrl"
      ],
      "status": "active",
      "entry_point": true
    },
    "local-runtime/migrate-ollama.ts": {
      "owner": "local-runtime",
      "layer": "scripts",
      "purpose": "Migration Completion CLI (npx tsx local-runtime/migrate-ollama.ts [--confirm]) — live-verifies zero script dependents on localhost:11434 + Cloud Runtime readiness, then runs the real Storage Intelligence + Migration Engine pipeline to move ~/.ollama to Trash. Run live 2026-08-04: moved ~/.ollama (11.2GB) + 6 other SAFE resources (21.8GB total) to ~/.Trash.",
      "purpose_th": "คำสั่งปิดงานย้าย ~/.ollama ผ่าน pipeline จริง ตรวจสอบก่อนย้ายทุกครั้ง",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "engines/workspace/architectureDriftDetector.ts": {
      "owner": "engines/workspace",
      "layer": "engines",
      "purpose": "Development Machine Policy (Constitution Rule 117) drift detector — real lsof/ps process check, real fs.existsSync for ~/.ollama and .gguf/.safetensors files, real grep for live localhost:11434 fetch() calls. Never assumes clean.",
      "purpose_th": "ตรวจจับ Local AI Runtime/Model จริงบนเครื่อง ไม่เดา",
      "exports": [
        "DriftFinding",
        "DriftReport",
        "detectArchitectureDrift"
      ],
      "status": "active"
    },
    "supabase/functions/architecture-drift-alert/index.ts": {
      "owner": "supabase/functions",
      "layer": "services",
      "purpose": "Development Machine Policy — drift alert relay. Pushes a LINE message to the owner when architectureDriftDetector.ts finds a real violation. Requires verify_jwt=false.",
      "purpose_th": "Edge Function ส่งแจ้งเตือน Architecture Drift ผ่าน LINE",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "local-runtime/architecture-drift-acceptance-test.ts": {
      "owner": "local-runtime",
      "layer": "scripts",
      "purpose": "Real acceptance test for Rule 117's drift detector — proves both directions (clean machine reports clean; a synthetic real violation is caught). Passed live 2026-08-04.",
      "purpose_th": "ทดสอบจริงของตัวตรวจจับ Architecture Drift ทั้งสองทิศทาง",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "services/ai-connection/vault.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "Thin wrapper around the SECURITY DEFINER RPC functions in 20260804000007_ai_connection_stage1.sql (ai_connection_vault_write/read/delete) — the real, live-verified path to Supabase Vault from application code, since the vault schema itself is not exposed to PostgREST.",
      "purpose_th": "เรียก Vault ผ่าน RPC function ที่ verify แล้วว่าใช้งานได้จริงผ่าน service-role path",
      "exports": [
        "vaultWriteSecret",
        "vaultReadSecret",
        "vaultDeleteSecret"
      ],
      "status": "active"
    },
    "services/ai-connection/statusRepository.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "AI-connection status repository — reads/writes real AI connection status via the services I/O boundary.",
      "purpose_th": "ที่เก็บสถานะ AI connection — อ่าน/เขียนสถานะการเชื่อมต่อ AI จริงผ่านขอบเขต I/O ของ services",
      "exports": [
        "AiConnectionStatusRow",
        "AiConnectionStatusUpdate",
        "ConnectionStatus",
        "McpReachability",
        "getConnectionStatus",
        "upsertConnectionStatus"
      ],
      "status": "active"
    },
    "services/ai-connection/manager.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "AI Connection Manager — the one service allowed to create/rotate/revoke a connection_kind='system' api_tokens row. Stage 1 (2026-08-04): real, working skeleton, NOT invoked anywhere yet — no route/script/cron calls it in this commit. Creating a real system credential is deferred until the migration diff is reviewed.",
      "purpose_th": "จุดเดียวที่สร้าง/หมุน/เพิกถอน system AI Connection — Stage 1 ยังไม่ถูกเรียกใช้จริงที่ไหนเลย",
      "exports": [
        "CredentialStorageMechanism",
        "createSystemConnection",
        "validateAndActivate",
        "getStatus",
        "rotateSystemConnection",
        "revokeSystemConnection"
      ],
      "status": "active",
      "entry_point": true,
      "note": "Stage 1: real skeleton, deliberately not invoked by any route/script/cron yet — no system credential is created until the migration diff is reviewed and a caller (an app/gateway-layer route) is built in a later stage."
    },
    "services/ai-connection/hmac.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "HMAC-SHA-256 (server-only pepper, constant-time compare) fallback hashing for system AI Connection credentials — used only when a connection_kind='system' api_tokens row stores token_hash instead of vault_secret_id. Never plain SHA-256, never logs the raw token/pepper/hash.",
      "purpose_th": "hash แบบ HMAC-SHA-256 พร้อม pepper สำหรับ credential ของ system connection (ทางเลือกเมื่อไม่ใช้ Vault)",
      "exports": [
        "hashToken",
        "verifyTokenHash"
      ],
      "status": "active"
    },
    "services/ai-connection/healthCheck.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "Safe health-check for the system AI Connection: credential presence, auth (Vault round-trip or HMAC shape check), a low-impact read probe, and a registry-metadata-only Rule 72 write-block check (never dispatches a write-shaped command). Stays engines/registry-import-free per dependency-graph.json (services->core only) by accepting dispatchFn/commandMetadata as injected deps from the caller.",
      "purpose_th": "ตรวจสุขภาพ system AI Connection แบบปลอดภัย ไม่ import engines/registry ตรง ใช้ dependency injection แทน",
      "exports": [
        "CommandMetadataLookup",
        "DispatchFn",
        "HealthCheckDeps",
        "runHealthCheck"
      ],
      "status": "active"
    },
    "engines/storage/evidenceEngine.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Gathers observable evidence (size, mtime, sha256, git status, age) for one path via gatherEvidence(), and exposes matchesAny()/PATTERNS (cache/log/build-artifact/generated/AI-model/Docker regexes) that classifier.ts consumes — this module never decides anything, only observes and reports.",
      "purpose_th": "รวบรวมหลักฐานที่สังเกตได้ (ขนาด, mtime, sha256, สถานะ git, อายุไฟล์) สำหรับแต่ละ path ผ่าน gatherEvidence() และ export matchesAny()/PATTERNS (regex สำหรับ cache/log/build-artifact/generated/AI-model/Docker) ให้ classifier.ts ใช้งาน — โมดูลนี้ไม่ตัดสินใจอะไรเอง มีหน้าที่สังเกตและรายงานเท่านั้น",
      "exports": [
        "GatheredEvidence",
        "PATTERNS",
        "gatherEvidence",
        "matchesAny"
      ],
      "status": "active"
    },
    "engines/storage/engine.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Orchestrator implementing the 7 registered storage.* commands (scan/classify/report/move_safe_to_trash/inspect_docker/verify_supabase/check_threshold) against a bounded, curated set of roots (npm/cache dirs, clone candidates, ~/.ollama) — the only module callers touch. moveSafeToTrash() re-verifies dependencies live via engines/workspace/migrationEngine.ts immediately before every real move, and checkThreshold() reads real free disk space via `df -k`.",
      "purpose_th": "Orchestrator ที่ implement คำสั่ง storage.* ทั้ง 7 ตัว (scan/classify/report/move_safe_to_trash/inspect_docker/verify_supabase/check_threshold) บนขอบเขต root ที่กำหนดไว้ชัดเจน (โฟลเดอร์ cache/npm, clone candidates, ~/.ollama) เป็นโมดูลเดียวที่ผู้เรียกภายนอกใช้งาน — moveSafeToTrash() ตรวจสอบ dependency ผ่าน engines/workspace/migrationEngine.ts ซ้ำแบบ live ก่อนย้ายไฟล์จริงทุกครั้ง และ checkThreshold() อ่านพื้นที่ว่างดิสก์จริงผ่าน `df -k`",
      "exports": [
        "StorageReport",
        "checkThreshold",
        "classifyScan",
        "inspectDocker",
        "moveSafeToTrash",
        "report",
        "scanStorage",
        "verifySupabase"
      ],
      "status": "active"
    },
    "engines/storage/decisionEngine.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "The sole place that assigns state SAFE: decideState() rejects UNKNOWN, any recommended_action of keep/manual_prune_only/review, any classification outside the trash-eligible list, or confidence below 0.6, returning BLOCKED otherwise. buildReclaimPlan() aggregates all current SAFE resources into a StorageReclaimPlan with total reclaimable bytes.",
      "purpose_th": "จุดเดียวที่กำหนดสถานะ SAFE — decideState() ปฏิเสธ UNKNOWN, recommended_action ที่เป็น keep/manual_prune_only/review, ประเภทที่ไม่อยู่ในรายการ trash-eligible หรือ confidence ต่ำกว่า 0.6 (คืนค่า BLOCKED แทน) buildReclaimPlan() รวมทรัพยากรที่เป็น SAFE ทั้งหมดเป็น StorageReclaimPlan พร้อมขนาดรวมที่คืนได้",
      "exports": [
        "buildReclaimPlan",
        "decideState"
      ],
      "status": "active"
    },
    "engines/storage/classifier.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Pure classification function classify() that turns GatheredEvidence + ClassifyContext into one of 14 real classifications (PROTECTED_CONFIG, ACTIVE_PROJECT_FILE, LOCAL_AI_MODEL, DOCKER_RESOURCE, UNUSED_PROJECT_CLONE, CLOUD_BACKED_UP, DUPLICATE, CACHE, LOG, BUILD_ARTIFACT, GENERATED_FILE, etc.) plus UNKNOWN, in a fixed hard-block-first order — a dirty git repo, an active process reference, or a source reference always wins over any trash-eligible signal, and LOCAL_AI_MODEL only reaches SAFE with a caller-verified policy object.",
      "purpose_th": "ฟังก์ชัน classify() แบบ pure ที่แปลง GatheredEvidence + ClassifyContext เป็นหนึ่งใน 14 ประเภทการจำแนกจริง (PROTECTED_CONFIG, ACTIVE_PROJECT_FILE, LOCAL_AI_MODEL, DOCKER_RESOURCE, UNUSED_PROJECT_CLONE, CLOUD_BACKED_UP, DUPLICATE, CACHE, LOG, BUILD_ARTIFACT, GENERATED_FILE ฯลฯ) หรือ UNKNOWN ตามลำดับ hard-block ก่อนเสมอ — git repo ที่ dirty, การอ้างอิงจาก process ที่กำลังรัน, หรือการอ้างอิงจาก source code จะชนะสัญญาณ trash-eligible ใดๆ เสมอ และ LOCAL_AI_MODEL จะถึงสถานะ SAFE ได้ก็ต่อเมื่อมี policy object ที่ผู้เรียกยืนยันแล้วเท่านั้น",
      "exports": [
        "ClassifyContext",
        "classify"
      ],
      "status": "active"
    },
    "engines/storage/adapters/trashAdapter.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "The only module in Storage Intelligence permitted to physically move a file — moveToTrash() renames a file into ~/.Trash (auto-disambiguating name collisions with a timestamp prefix), never rm/unlink/Empty Trash. Called exclusively from engine.ts's moveSafeToTrash() for resources already classified state SAFE by decisionEngine.ts.",
      "purpose_th": "โมดูลเดียวใน Storage Intelligence ที่มีสิทธิ์ย้ายไฟล์จริง — moveToTrash() ย้าย (rename) ไฟล์ไปยัง ~/.Trash (เติม timestamp กันชื่อชนกัน) ไม่มีการ rm/unlink/Empty Trash เรียกใช้จาก moveSafeToTrash() ใน engine.ts เท่านั้น สำหรับทรัพยากรที่ decisionEngine.ts จัดสถานะ SAFE แล้วเท่านั้น",
      "exports": [
        "TrashMoveResult",
        "moveToTrash"
      ],
      "status": "active"
    },
    "engines/storage/adapters/supabaseVerifier.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Supabase Storage verification adapter. verifyObjectExists() genuinely checks a bucket+path against Supabase Storage (list/download/ETag checksum) and works today. verifyLocalFileBackedUp() is an honest stub — the file's own header states no local-path-to-bucket-object mapping convention exists yet in this codebase, so it always returns verified:false rather than guessing.",
      "purpose_th": "Adapter ตรวจสอบ Supabase Storage — verifyObjectExists() ตรวจสอบ bucket+path กับ Supabase Storage จริง (list/download/เทียบ checksum จาก ETag) ใช้งานได้จริงแล้ว ส่วน verifyLocalFileBackedUp() เป็น stub ที่ยอมรับตรงๆ ว่ายังไม่มี convention เชื่อมไฟล์ local เข้ากับ object ใน bucket จึงคืนค่า verified:false เสมอแทนการเดา",
      "exports": [
        "SupabaseObjectVerification",
        "verifyLocalFileBackedUp",
        "verifyObjectExists"
      ],
      "status": "active"
    },
    "engines/storage/adapters/gitAdapter.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Read-only Git adapter used as classifier evidence: inspectGitRepo() runs `git status --short`/`remote get-url origin`/`rev-parse` to report clean/dirty state, remote, and latest commit, while isTrackedOrIgnored() checks `git ls-files`/`git check-ignore` so the classifier never treats tracked source as a stray file with uncommitted changes.",
      "purpose_th": "Adapter Git แบบอ่านอย่างเดียว ใช้เป็นหลักฐานให้ classifier: inspectGitRepo() รัน `git status --short`/`remote get-url origin`/`rev-parse` เพื่อรายงานสถานะ clean/dirty, remote และ commit ล่าสุด ส่วน isTrackedOrIgnored() ใช้ `git ls-files`/`git check-ignore` เพื่อป้องกันไม่ให้ classifier มองไฟล์ source ที่ tracked เป็นไฟล์แปลกปลอมที่มีการเปลี่ยนแปลงยังไม่ commit",
      "exports": [
        "GitInfo",
        "inspectGitRepo",
        "isTrackedOrIgnored"
      ],
      "status": "active"
    },
    "engines/storage/adapters/fsAdapter.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Read-only filesystem primitives for Storage Intelligence: walk() recursively lists entries up to a max depth, dirSizeBytes() sums file sizes under a directory, sha256File() streams a file's checksum, plus fileExt() and daysOld() helpers. Never writes, moves, or deletes — mutation authority lives only in trashAdapter.ts.",
      "purpose_th": "ฟังก์ชันพื้นฐานด้าน filesystem แบบอ่านอย่างเดียวสำหรับ Storage Intelligence: walk() ไล่ดูไฟล์แบบ recursive จำกัดความลึก, dirSizeBytes() รวมขนาดไฟล์ในโฟลเดอร์, sha256File() คำนวณ checksum แบบ stream, รวมถึง fileExt() และ daysOld() — ไม่มีการเขียน ย้าย หรือลบไฟล์ สิทธิ์แก้ไขอยู่ที่ trashAdapter.ts เท่านั้น",
      "exports": [
        "FsEntry",
        "daysOld",
        "dirSizeBytes",
        "fileExt",
        "sha256File",
        "walk"
      ],
      "status": "active"
    },
    "engines/storage/adapters/dockerAdapter.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Read-only Docker inspection adapter using `docker system df` and `docker images/volume ls` shell calls to report reclaimable bytes per resource type (images/containers/volumes/build cache) plus dangling image IDs and unused volume names; can never move or prune anything itself — inspectDocker() is only ever called from engines/storage/engine.ts.",
      "purpose_th": "Adapter ตรวจสอบ Docker แบบอ่านอย่างเดียว ใช้คำสั่ง `docker system df` และ `docker images/volume ls` เพื่อรายงานพื้นที่ที่คืนได้ต่อประเภททรัพยากร (images/containers/volumes/build cache) พร้อม dangling image IDs และ unused volumes — ไม่สามารถย้ายหรือ prune อะไรได้เอง inspectDocker() ถูกเรียกจาก engines/storage/engine.ts เท่านั้น",
      "exports": [
        "DockerResourceReport",
        "inspectDocker"
      ],
      "status": "active"
    },
    "app/api/admin/storage-intelligence/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Single POST command gateway for all 7 storage.* commands (scan/classify/report/move_safe_to_trash/inspect_docker/verify_supabase/check_threshold), dispatching to engines/storage/engine.ts after requireAuth — move_safe_to_trash is restricted to SUPER_ADMIN_ONLY and every other command to ADMIN_TIER, with move_safe_to_trash defaulting dryRun to true unless explicitly set false.",
      "purpose_th": "Gateway API เดียวสำหรับคำสั่ง storage.* ทั้ง 7 ตัว (scan/classify/report/move_safe_to_trash/inspect_docker/verify_supabase/check_threshold) ส่งต่อไปยัง engines/storage/engine.ts หลังผ่าน requireAuth — move_safe_to_trash จำกัดเฉพาะ SUPER_ADMIN_ONLY ส่วนคำสั่งอื่นใช้ ADMIN_TIER และ move_safe_to_trash ค่าเริ่มต้นเป็น dry-run เสมอเว้นแต่ระบุ false ชัดเจน",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "scripts/hcg-build-schema-cache.ts": {
      "owner": "owner (HCG program)",
      "layer": "scripts",
      "purpose": "Generates registry/hardcode-governance/schema-identifier-cache.json (real table/column names) from supabase/migrations/*.sql — the evidence source for the SCHEMA_IDENTIFIER classification added in HCG Phase 2.7. Re-run after schema changes.",
      "purpose_th": "สร้าง cache รายชื่อ table/column จริงจาก migration SQL ใช้เป็นหลักฐานสำหรับ SCHEMA_IDENTIFIER",
      "exports": [],
      "status": "active"
    },
    "scripts/hardcode-hook.test.ts": {
      "owner": "owner (HCG program)",
      "layer": "scripts",
      "purpose": "HCG Phase 2.6 (Hook Noise Cleanup) acceptance tests — runs the real scripts/hardcode-precommit-hook.ts via child process, verifying ALLOWED values pass silently and UNKNOWN/business/security values are handled per spec.",
      "purpose_th": "ชุดทดสอบ hook AI ตาม Phase 2.6",
      "exports": [],
      "status": "active"
    },
    "scripts/hardcode-governance-phase27.test.ts": {
      "owner": "owner (HCG program)",
      "layer": "scripts",
      "purpose": "HCG Phase 2.7 (UNKNOWN Noise Reduction) regression tests — one pass/reject pair per new evidence-based category (MODULE_PATH/COMMAND_NAME/EVENT_NAME/SCHEMA_IDENTIFIER/UI_LITERAL/TEST_FIXTURE) plus explicit checks that security/business classification was not weakened.",
      "purpose_th": "ชุดทดสอบ regression สำหรับประเภทใหม่ 6 ประเภทของ Phase 2.7",
      "exports": [],
      "status": "active"
    },
    "engines/governance/ast-extractor.ts": {
      "owner": "owner (HCG program)",
      "layer": "engines",
      "purpose": "HCG Phase 2.8 — real AST-based literal extractor using the TypeScript compiler API, replacing the regex-based CANDIDATE_RE walk for .ts/.tsx files. Captures identifier/property/parent-function/call-target/argument-position/import-export/file-category context per literal.",
      "purpose_th": "ตัวสกัดค่าจากซอร์สโค้ดแบบ AST จริง (ใช้ TypeScript compiler API) แทน regex เดิม",
      "exports": [
        "ASTLiteralHit",
        "extractLiteralsAST"
      ],
      "status": "active"
    },
    "scripts/hardcode-ast-extractor.test.ts": {
      "owner": "owner (HCG program)",
      "layer": "scripts",
      "purpose": "HCG Phase 2.8 (Scanner Context Coverage) extractor regression tests — 13 required cases run against the real AST-based scanText()/classify() pipeline.",
      "purpose_th": "ชุดทดสอบ regression สำหรับ AST extractor ของ Phase 2.8",
      "exports": [],
      "status": "active"
    },
    "engines/workspace/registerCommands.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Load-time side-effect module that registers all 7 storage.* and 7 workspace.* commands with core/runtime/engine.ts's registerCommand() (the same mechanism engines/business.ts uses), making them actually invocable through executeCommand() — before this file, these 14 commands existed only as JSON documentation plus HTTP routes.",
      "purpose_th": "โมดูลที่มี side-effect ตอนโหลด — ลงทะเบียนคำสั่ง storage.* 7 ตัวและ workspace.* 7 ตัว กับ registerCommand() ของ core/runtime/engine.ts (กลไกเดียวกับที่ engines/business.ts ใช้) ทำให้เรียกใช้ผ่าน executeCommand() ได้จริง — ก่อนหน้าไฟล์นี้คำสั่งทั้ง 14 ตัวมีแค่เอกสาร JSON และ HTTP route เท่านั้น",
      "exports": [
        "STORAGE_WORKSPACE_COMMANDS_REGISTERED"
      ],
      "status": "active"
    },
    "local-runtime/file-existence-acceptance-test.ts": {
      "owner": "local-runtime",
      "layer": "local-runtime",
      "purpose": "8-scenario real acceptance test for File Existence Intelligence & Recovery, operating only inside the gitignored .dna-os/test-scratch/ scratch directory with zero rm/unlink calls — verifies new-file registration+snapshot, exact-duplicate vs content-diverged classification (never filename-only), snapshot restore, the destructive-action gate blocking unsnapshotted/untokened/cross-session deletes, and a missing-registered-path check; cleanup always moves scratch files to ~/.Trash via moveToTrash(), never deletes them.",
      "purpose_th": "การทดสอบ acceptance แบบจริง 8 สถานการณ์สำหรับ File Existence Intelligence & Recovery ทำงานเฉพาะในโฟลเดอร์ทดสอบ .dna-os/test-scratch/ (gitignored) และไม่มีการเรียก rm/unlink เลย — ตรวจสอบการลงทะเบียนไฟล์ใหม่+snapshot, การจำแนกไฟล์ซ้ำแบบ exact กับแบบเนื้อหาต่างกัน (ไม่ใช้ชื่อไฟล์อย่างเดียว), การ restore จาก snapshot, การบล็อกของ destructive-action gate เมื่อไม่มี snapshot/ไม่มี token/ข้าม session, และการตรวจ path ที่ registry ระบุไว้แต่ไม่มีไฟล์จริง — ขั้นตอนล้างข้อมูลย้ายไฟล์ scratch ไปยัง ~/.Trash ผ่าน moveToTrash() เสมอ ไม่มีการลบจริง",
      "exports": [
        "A",
        "NEW",
        "OWNED",
        "T",
        "V",
        "Widget",
        "X"
      ],
      "status": "active",
      "entry_point": true
    },
    "services/ai-connection/resourceConfig.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "Single source of truth for the app's own origin (appOrigin(), from AI_CONNECTION_APP_ORIGIN or NEXT_PUBLIC_APP_URL) and the canonical MCP resource URI (canonicalMcpResourceUri(), `${origin}/api/v1/query`) that RFC 8707's resource parameter must match exactly — every OAuth route reads from here rather than hardcoding a second copy.",
      "purpose_th": "แหล่งความจริงเดียวสำหรับ origin ของแอป (appOrigin() จาก AI_CONNECTION_APP_ORIGIN หรือ NEXT_PUBLIC_APP_URL) และ canonical MCP resource URI (canonicalMcpResourceUri(), `${origin}/api/v1/query`) ที่พารามิเตอร์ resource ตาม RFC 8707 ต้องตรงกันเป๊ะ — ทุก OAuth route อ่านค่าจากที่นี่แทนการ hardcode ซ้ำ",
      "exports": [
        "appOrigin",
        "canonicalMcpResourceUri"
      ],
      "status": "active"
    },
    "services/ai-connection/oauth.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "Core OAuth 2.1 logic (RFC 8414/9728/7591/8707) for AI Connection Stage 2: registerClient()/validateRedirectUri() for dynamic registration, verifyPkce() for PKCE, createAuthorizationCode()/exchangeAuthorizationCode() for the code flow (single-use enforced via a consumed_at race-safe update), issueTokenPair() signing stateless HS256 JWT access tokens via jose, and refreshTokenGrant() implementing rotation with theft-detection that revokes the whole token family on reuse.",
      "purpose_th": "ตรรกะหลักของ OAuth 2.1 (RFC 8414/9728/7591/8707) สำหรับ AI Connection Stage 2 — registerClient()/validateRedirectUri() สำหรับลงทะเบียน client แบบ dynamic, verifyPkce() สำหรับ PKCE, createAuthorizationCode()/exchangeAuthorizationCode() สำหรับ code flow (บังคับใช้ครั้งเดียวผ่านการ update consumed_at แบบกัน race), issueTokenPair() เซ็น access token เป็น JWT (HS256) แบบ stateless ด้วย jose, และ refreshTokenGrant() implement การหมุนเวียน token พร้อมตรวจจับการขโมย (reuse) ที่จะเพิกถอนทั้ง family เมื่อพบการใช้ซ้ำ",
      "exports": [
        "CreateAuthorizationCodeInput",
        "OAuthError",
        "RegisteredClient",
        "TokenPair",
        "VerifiedToken",
        "createAuthorizationCode",
        "exchangeAuthorizationCode",
        "refreshTokenGrant",
        "registerClient",
        "validateRedirectUri",
        "verifyAccessToken",
        "verifyPkce"
      ],
      "status": "active"
    },
    "engines/workspace/snapshotStore.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Content-addressed snapshot store — createSnapshot() sha256-hashes content, writes it to .dna-os/snapshots/<hash>/content on disk (metadata to file_snapshots table), but if contentLooksLikeSecret() matches the shared forbidden-hardcode-patterns.json, content is never written to disk (is_secret=true, storage_path is a placeholder) while the metadata record itself is still kept for audit; restoreSnapshot() reads content back by hash and refuses for secret-flagged snapshots.",
      "purpose_th": "ที่เก็บ snapshot แบบ content-addressed — createSnapshot() คำนวณ sha256 ของเนื้อหา เขียนลงดิสก์ที่ .dna-os/snapshots/<hash>/content (metadata เก็บในตาราง file_snapshots) แต่ถ้า contentLooksLikeSecret() ตรงกับ forbidden-hardcode-patterns.json ที่ใช้ร่วมกัน จะไม่เขียนเนื้อหาลงดิสก์เลย (is_secret=true, storage_path เป็นค่าจำลอง) แต่ยังคง record metadata ไว้เพื่อ audit; restoreSnapshot() อ่านเนื้อหากลับตาม hash และปฏิเสธ snapshot ที่ถูกทำเครื่องหมายเป็น secret",
      "exports": [
        "CreateSnapshotOpts",
        "contentLooksLikeSecret",
        "createSnapshot",
        "restoreSnapshot",
        "snapshotExistsOnDisk"
      ],
      "status": "active"
    },
    "engines/workspace/registerFileCommands.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Registers 6 file.* commands (inspect/snapshot/delete.preview/delete.execute/restore/find_duplicates) as Runtime-callable commands via the same registerCommand() load-time side-effect pattern; honestly notes that file.reconstruct/file.compare/file.find_owner remain declared in command-registry.json but NOT implemented in this pass.",
      "purpose_th": "ลงทะเบียนคำสั่ง file.* 6 ตัว (inspect/snapshot/delete.preview/delete.execute/restore/find_duplicates) เป็น Runtime-callable command ผ่าน registerCommand() แบบ side-effect ตอนโหลดเดียวกัน — ระบุตรงไปตรงมาว่า file.reconstruct/file.compare/file.find_owner ยังประกาศไว้ใน command-registry.json แต่ยังไม่ implement ในรอบนี้",
      "exports": [
        "FILE_COMMANDS_REGISTERED"
      ],
      "status": "active"
    },
    "engines/workspace/fileExistenceRegistry.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Real per-file existence state derived from git (getGitState via `git ls-files`/`check-ignore`/`status --porcelain`), registration (getRegistrationState cross-checked against the real registry/module-registry.json), and content (hashFile/classifyDuplicate — filename patterns alone never classify something as junk, always requiring a real sha256 comparison against a canonical sibling via findCanonicalSibling()); registerFile() upserts the composite record into file_existence_registry and dispatches FILE_REGISTERED/FILE_UNCLASSIFIED/FILE_DUPLICATE_DETECTED events.",
      "purpose_th": "สถานะจริงของแต่ละไฟล์ ได้มาจาก git (getGitState ผ่าน `git ls-files`/`check-ignore`/`status --porcelain`), การลงทะเบียน (getRegistrationState เทียบกับ registry/module-registry.json จริง) และเนื้อหา (hashFile/classifyDuplicate — รูปแบบชื่อไฟล์อย่างเดียวไม่เพียงพอที่จะจัดว่าเป็นขยะ ต้องเทียบ sha256 จริงกับไฟล์พี่น้องที่ canonical ผ่าน findCanonicalSibling() เสมอ); registerFile() upsert ข้อมูลรวมลงตาราง file_existence_registry และยิง event FILE_REGISTERED/FILE_UNCLASSIFIED/FILE_DUPLICATE_DETECTED",
      "exports": [
        "classifyDuplicate",
        "findCanonicalSibling",
        "getGitState",
        "getRegistrationState",
        "hasSuspiciousName",
        "hashFile",
        "registerFile",
        "scanForNewFiles"
      ],
      "status": "active"
    },
    "engines/workspace/destructiveActionGate.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "The gate every rm/trash/overwrite/rename-over/dedup action is meant to route through, built after a real incident where `rm -f` permanently lost a file mid-session. previewDestructiveAction() checks session-lock ownership, git recovery state (untracked/ignored both count as no-recovery), a real snapshot, and real import-dependents to compute blockers+risk_level; executeDestructiveAction() refuses without an ≥8-char confirmation token and zero blockers, always snapshots before mutation, and always moves via moveToTrash() — never a real rm — regardless of the requested action.",
      "purpose_th": "ประตูตรวจสอบที่ทุกการกระทำแบบทำลาย (rm/trash/overwrite/rename-over/dedup) ควรผ่าน สร้างขึ้นหลังเหตุการณ์จริงที่ `rm -f` ทำให้ไฟล์หายถาวรกลางเซสชัน — previewDestructiveAction() ตรวจสอบความเป็นเจ้าของ session lock, สถานะการกู้คืนจาก git (untracked และ ignored นับเป็นกู้คืนไม่ได้ทั้งคู่), snapshot จริง และ dependents ที่ import จริง เพื่อคำนวณ blockers+risk_level; executeDestructiveAction() ปฏิเสธหากไม่มี confirmation token ยาว ≥8 ตัวอักษรหรือยังมี blockers, สร้าง snapshot ก่อนแก้ไขเสมอ และย้ายผ่าน moveToTrash() เท่านั้น — ไม่มีการ rm จริง ไม่ว่า action ที่ขอจะเป็นอะไร",
      "exports": [
        "executeDestructiveAction",
        "previewDestructiveAction"
      ],
      "status": "active"
    },
    "app/oauth/token/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "OAuth token endpoint handling both authorization_code (PKCE) and refresh_token grants via services/ai-connection/oauth.ts's exchangeAuthorizationCode()/refreshTokenGrant(), returning JSON error codes for OAuthError instances and a generic server_error for anything else so internal error detail never leaks.",
      "purpose_th": "Endpoint token ของ OAuth รองรับทั้ง grant แบบ authorization_code (PKCE) และ refresh_token ผ่าน exchangeAuthorizationCode()/refreshTokenGrant() ใน services/ai-connection/oauth.ts คืน error code เป็น JSON เมื่อเจอ OAuthError และคืน server_error ทั่วไปสำหรับข้อผิดพลาดอื่นเพื่อไม่ให้รายละเอียด internal รั่วไหล",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/oauth/register/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "RFC 7591 Dynamic Client Registration endpoint — public POST that validates client_name and redirect_uris, calls registerClient(), and returns client_id with token_endpoint_auth_method 'none'; registration alone grants no token access, an admin must still approve via /oauth/authorize.",
      "purpose_th": "Endpoint RFC 7591 Dynamic Client Registration — POST แบบสาธารณะ ตรวจสอบ client_name และ redirect_uris เรียก registerClient() แล้วคืน client_id พร้อม token_endpoint_auth_method เป็น 'none' — การลงทะเบียนอย่างเดียวไม่ได้สิทธิ์เข้าถึง token ต้องรอ admin อนุมัติผ่าน /oauth/authorize ก่อน",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/oauth/authorize/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Server-rendered OAuth authorize page gated by requireAuthPage(ADMIN_TIER) — validates client_id/redirect_uri/code_challenge_method=S256/resource, looks up the client's display name from oauth_clients, and renders a Thai-language approve/deny form posting to /api/oauth/authorize; it never mints an authorization code itself.",
      "purpose_th": "หน้า OAuth authorize (server component) ที่ป้องกันด้วย requireAuthPage(ADMIN_TIER) — ตรวจสอบ client_id/redirect_uri/code_challenge_method=S256/resource, ดึงชื่อ client จากตาราง oauth_clients แล้วแสดงฟอร์มอนุมัติ/ปฏิเสธภาษาไทยที่ POST ไปยัง /api/oauth/authorize — หน้านี้ไม่สร้าง authorization code เอง",
      "exports": [
        "AuthorizePage"
      ],
      "status": "active"
    },
    "app/api/oauth/authorize/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "POST handler behind the OAuth approve/deny form — re-validates client_id/redirect_uri/code_challenge/resource server-side under requireAuth(ADMIN_TIER) regardless of what the form claims, and on approval calls createAuthorizationCode() then redirects with the code; denial or invalid resource redirects with an error param.",
      "purpose_th": "Handler POST เบื้องหลังฟอร์มอนุมัติ/ปฏิเสธ OAuth — ตรวจสอบ client_id/redirect_uri/code_challenge/resource ใหม่ฝั่งเซิร์ฟเวอร์ภายใต้ requireAuth(ADMIN_TIER) โดยไม่เชื่อค่าจากฟอร์ม เมื่ออนุมัติจะเรียก createAuthorizationCode() แล้ว redirect พร้อม code หากปฏิเสธหรือ resource ไม่ถูกต้องจะ redirect พร้อม error",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "engines/workspace/selfDescription.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "SDRN-P1 Self Description Interface exporting 3 functions — describeWorkspaceLockManager(), describeFileExistenceIntelligence(), describeArchitectureDriftDetector() — each computing identity/capabilities/health from live registry reads and honestly stating real gaps (e.g. no Capability→Orchestrator chain exists, file.reconstruct not implemented, and the 2026-08-04 folder-rename incident that broke 4 LaunchAgents + 18 scripts).",
      "purpose_th": "Self Description Interface (SDRN-P1) export ฟังก์ชัน 3 ตัว — describeWorkspaceLockManager(), describeFileExistenceIntelligence(), describeArchitectureDriftDetector() — แต่ละตัวคำนวณ identity/capabilities/health จากการอ่าน registry แบบสด และระบุช่องว่างจริงตรงไปตรงมา (เช่น ยังไม่มี Capability→Orchestrator chain, file.reconstruct ยังไม่ implement, และเหตุการณ์เปลี่ยนชื่อโฟลเดอร์เมื่อ 2026-08-04 ที่ทำให้ LaunchAgent 4 ตัวและสคริปต์ 18 ตัวพัง)",
      "exports": [
        "describeArchitectureDriftDetector",
        "describeFileExistenceIntelligence",
        "describeWorkspaceLockManager"
      ],
      "status": "active"
    },
    "engines/storage/selfDescription.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "SDRN-P1 Self Description Interface for engines/storage/engine.ts — computes identity/capabilities/runtimeConnection/health from live reads of registry/module-registry.json, architecture-book.json, and capability-roadmap.json, honestly reporting that the module is only reachable via HTTP and Runtime commands (no Capability→Orchestrator chain exists yet for any capability).",
      "purpose_th": "Self Description Interface (SDRN-P1) สำหรับ engines/storage/engine.ts — คำนวณ identity/capabilities/runtimeConnection/health จากการอ่าน registry/module-registry.json, architecture-book.json และ capability-roadmap.json แบบสด รายงานตรงไปตรงมาว่าโมดูลนี้เข้าถึงได้ผ่าน HTTP และ Runtime commands เท่านั้น (ยังไม่มี Capability→Orchestrator chain สำหรับ capability ใดเลย)",
      "exports": [
        "describeStorageIntelligence"
      ],
      "status": "active"
    },
    "engines/workspace/evidenceStore.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Dev Loop Pipeline: logs every file add/change/unlink the watcher sees into dev_loop_evidence_events (content hash + git diff --stat summary), tied to a dev-loop session.",
      "purpose_th": "Dev Loop Pipeline: บันทึกทุกการ add/change/unlink ที่ watcher เจอลง dev_loop_evidence_events (content hash + สรุป git diff --stat) ผูกกับ session",
      "exports": [
        "diffSummary",
        "logEvidenceEvent"
      ],
      "status": "active",
      "declared_callers": [
        "scripts/watch-registry.ts"
      ]
    },
    "engines/workspace/devLoopSession.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Dev Loop Pipeline: starts/closes one dev_loop_sessions row per local watcher run (npm run watch), so every evidence event/check result/registry proposal is tied to who owns a change and whether it's still open.",
      "purpose_th": "Dev Loop Pipeline: เปิด/ปิด session ใน dev_loop_sessions หนึ่งแถวต่อการรัน watcher หนึ่งครั้ง (npm run watch) เพื่อให้ evidence/ผลตรวจ/ข้อเสนอ registry ทุกอันผูกกับเจ้าของและสถานะ session",
      "exports": [
        "DevLoopSession",
        "closeSession",
        "recordApprovedProposal",
        "startSession"
      ],
      "status": "active",
      "declared_callers": [
        "scripts/watch-registry.ts"
      ]
    },
    "scripts/verification/dev-loop-e2e-harness.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Isolated proof script for the Dev Loop pipeline using an in-memory MemoryDb adapter (no Supabase, no real registries) — exercises startSession()/logEvidenceEvent() from engines/workspace/, a local fixture impact-analysis function, and a fake pending registry proposal, then asserts the real registry file was never touched and Deploy Gate source contains the expected wiring strings; prints a PASS/FAIL JSON report. Run via `npx tsx scripts/verification/dev-loop-e2e-harness.ts`.",
      "purpose_th": "สคริปต์พิสูจน์ Dev Loop pipeline แบบแยกตัว (isolated) ใช้ MemoryDb adapter ในหน่วยความจำ (ไม่แตะ Supabase หรือ registry จริง) — ทดสอบ startSession()/logEvidenceEvent() จาก engines/workspace/, ฟังก์ชันวิเคราะห์ผลกระทบจาก fixture ในเครื่อง, และข้อเสนอ registry แบบ pending จำลอง จากนั้นยืนยันว่าไฟล์ registry จริงไม่ถูกแตะต้องและซอร์ส Deploy Gate มี wiring ที่คาดไว้ พิมพ์รายงาน PASS/FAIL เป็น JSON — รันด้วย `npx tsx scripts/verification/dev-loop-e2e-harness.ts`",
      "exports": [
        "fixture"
      ],
      "status": "active"
    },
    "engines/integration-gateway/selfDescription.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Integration Gateway: real, hand-maintained record of which adapters/channels exist and are enabled today — read by the Control Environment page instead of the UI hardcoding its own copy.",
      "purpose_th": "Integration Gateway: ข้อมูลจริงที่เขียนด้วยมือว่ามี adapter/channel อะไรและเปิดใช้อยู่ตอนนี้ — หน้า Control Environment เรียกอันนี้แทนที่จะ hardcode logic ไว้เอง",
      "exports": [
        "ADAPTERS",
        "AdapterDescription",
        "CHANNELS",
        "describeGateway"
      ],
      "status": "active",
      "declared_callers": [],
      "entry_point": true
    },
    "engines/integration-gateway/policy/gate.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Integration Gateway: the real switch for which channels (observe/propose/execute) are enabled — event-bus/bus.ts checks this before every publish. Only 'observe' is enabled until Proposal/Execution are built.",
      "purpose_th": "Integration Gateway: สวิตช์จริงว่า channel ไหน (observe/propose/execute) เปิดใช้อยู่ — event-bus/bus.ts เช็คก่อน publish ทุกครั้ง ตอนนี้เปิดแค่ observe",
      "exports": [
        "canExecute",
        "channelIsEnabled"
      ],
      "status": "active",
      "declared_callers": [
        "engines/integration-gateway/event-bus/bus.ts"
      ]
    },
    "engines/integration-gateway/adapters/vercel.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Integration Gateway: normalizes real Vercel deployment webhook payloads into GatewayEvent (Observe Channel only), plus HMAC-SHA1 signature verification for the ingress route.",
      "purpose_th": "Integration Gateway: แปลง Vercel deployment webhook payload จริงเป็น GatewayEvent (Observe Channel เท่านั้น) พร้อมตรวจ signature HMAC-SHA1 ให้ ingress route",
      "exports": [
        "VercelRuntimeProviderConfig",
        "activateVercelRelease",
        "normalizeVercelWebhook",
        "observeVercelConnectStatus",
        "observeVercelRuntimeProviderStatus",
        "vercelExternalConnect",
        "vercelRuntimeProvider",
        "vercelRuntimeProviderStatus",
        "verifyVercelSignature"
      ],
      "status": "active",
      "declared_callers": [
        "app/api/gateway/observe/vercel/route.ts"
      ]
    },
    "engines/integration-gateway/adapters/supabase.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Integration Gateway: poll-based Supabase adapter (no single webhook exists) — real health check + on-disk migration listing, normalized into GatewayEvent (Observe Channel only). Called by scripts/gateway-observe-supabase.ts.",
      "purpose_th": "Integration Gateway: adapter แบบ poll สำหรับ Supabase (ไม่มี webhook เดียวให้ใช้) — เช็ค health จริง + list migration บนดิสก์ แปลงเป็น GatewayEvent (Observe เท่านั้น) เรียกจาก scripts/gateway-observe-supabase.ts",
      "exports": [
        "observeMigrationState",
        "observeSupabaseHealth"
      ],
      "status": "active",
      "declared_callers": [
        "scripts/gateway-observe-supabase.ts"
      ]
    },
    "engines/integration-gateway/adapters/github.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Integration Gateway: normalizes real GitHub webhook payloads (push/pull_request/workflow_run) into GatewayEvent (Observe Channel only), plus HMAC-SHA256 signature verification for the ingress route.",
      "purpose_th": "Integration Gateway: แปลง GitHub webhook payload จริง (push/pull_request/workflow_run) เป็น GatewayEvent (Observe Channel เท่านั้น) พร้อมตรวจ signature HMAC-SHA256 ให้ ingress route",
      "exports": [
        "normalizeGithubWebhook",
        "verifyGithubSignature"
      ],
      "status": "active",
      "declared_callers": [
        "app/api/gateway/observe/github/route.ts"
      ]
    },
    "engines/integration-gateway/contracts/event.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Integration Gateway: the canonical GatewayEvent contract every provider adapter must translate into before anything reaches DNA OS Core — the shared language across GitHub/Supabase/Vercel/VS Code/ChatGPT MCP.",
      "purpose_th": "Integration Gateway: สัญญากลาง GatewayEvent ที่ทุก provider adapter ต้องแปลงข้อมูลเข้ามาก่อนถึง DNA OS Core — ภาษากลางของ GitHub/Supabase/Vercel/VS Code/ChatGPT MCP",
      "exports": [
        "GatewayCapability",
        "GatewayChannel",
        "GatewayEvent",
        "GatewayProvider",
        "isGatewayEvent"
      ],
      "status": "active",
      "declared_callers": []
    },
    "engines/integration-gateway/event-bus/bus.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Integration Gateway: the single door between Provider Adapters and DNA OS Core — dispatches every GatewayEvent in-process (core/runtime/engine.dispatchEvent) and durably (evidence/store.ts), after checking policy/gate.ts allows the channel.",
      "purpose_th": "Integration Gateway: ประตูเดียวระหว่าง Provider Adapter กับ DNA OS Core — ส่งทุก GatewayEvent เข้า runtime (dispatchEvent) และบันทึกถาวร (evidence/store.ts) หลังเช็ค policy/gate.ts ว่า channel เปิดอยู่",
      "exports": [
        "PublishResult",
        "publish"
      ],
      "status": "active",
      "declared_callers": [
        "app/api/gateway/observe/github/route.ts",
        "app/api/gateway/observe/vercel/route.ts",
        "scripts/gateway-observe-supabase.ts"
      ]
    },
    "engines/integration-gateway/evidence/store.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Integration Gateway: the one place that writes/reads integration_gateway_events — adapters never talk to Supabase directly, only through event-bus/bus.ts calling this.",
      "purpose_th": "Integration Gateway: จุดเดียวที่เขียน/อ่าน integration_gateway_events — adapter ไม่คุยกับ Supabase ตรงๆ ต้องผ่าน event-bus/bus.ts เรียกอันนี้",
      "exports": [
        "recentGatewayEvents",
        "recordGatewayEvent"
      ],
      "status": "active",
      "declared_callers": [
        "engines/integration-gateway/event-bus/bus.ts"
      ]
    },
    "app/api/gateway/observe/github/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "POST /api/gateway/observe/github — GitHub webhook ingress for the Integration Gateway Observe Channel. No requireAuth (GitHub is the caller); authenticity via HMAC signature instead.",
      "purpose_th": "POST /api/gateway/observe/github — ทางเข้า webhook ของ GitHub สำหรับ Integration Gateway Observe Channel ไม่ใช้ requireAuth (GitHub เป็นผู้เรียก) ตรวจสอบตัวตนด้วย HMAC signature แทน",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/gateway/observe/vercel/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "POST /api/gateway/observe/vercel — Vercel deployment webhook ingress for the Integration Gateway Observe Channel. No requireAuth (Vercel is the caller); authenticity via HMAC signature instead.",
      "purpose_th": "POST /api/gateway/observe/vercel — ทางเข้า webhook ของ Vercel สำหรับ Integration Gateway Observe Channel ไม่ใช้ requireAuth (Vercel เป็นผู้เรียก) ตรวจสอบตัวตนด้วย HMAC signature แทน",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "scripts/verification/real-dev-loop-integration.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Bounded real-Supabase integration test for the dev-loop pipeline — loads .env.local, calls the real startSession()/logEvidenceEvent(), shells out to the real scripts/impact-analyzer.ts via execFileSync, then asserts a dev_loop_check_results row and a linked dev_loop_registry_proposals row exist with correct session/path linkage; writes only test rows to dev_loop_* tables, never registry/*.json, never calls Deploy Gate, git, or any AI runtime, and closes the session + removes its temp fixture in a finally block.",
      "purpose_th": "การทดสอบ integration แบบมีขอบเขตกับ Supabase จริง สำหรับ dev-loop pipeline — โหลด .env.local เรียก startSession()/logEvidenceEvent() จริง เรียก scripts/impact-analyzer.ts จริงผ่าน execFileSync จากนั้นยืนยันว่ามีแถว dev_loop_check_results และ dev_loop_registry_proposals ที่เชื่อมโยง session/path ถูกต้อง เขียนเฉพาะแถวทดสอบลงตาราง dev_loop_* เท่านั้น ไม่แตะ registry/*.json ไม่เรียก Deploy Gate, git หรือ AI runtime ใดๆ และปิด session พร้อมลบไฟล์ fixture ชั่วคราวใน finally block",
      "exports": [
        "realIntegrationFixture"
      ],
      "status": "active"
    },
    "dna-os-mcp-server/src/governanceServer.ts": {
      "owner": "dna-os-mcp-server",
      "layer": "dna-os-mcp-server",
      "purpose": "Builds the MCP Server instance exposing 5 governance tools (governance.read_status, governance.propose_session, governance.propose_registry_patch, governance.read_impact, governance.read_deploy_approval_status) that proxy 1:1 to the /api/v1/mcp/governance/* HTTP routes via governanceHttp.ts, returning tool results as JSON text content or an isError block on failure.",
      "purpose_th": "สร้าง instance ของ MCP Server ที่ expose 5 governance tools (governance.read_status, governance.propose_session, governance.propose_registry_patch, governance.read_impact, governance.read_deploy_approval_status) ซึ่ง proxy ไปยัง HTTP route /api/v1/mcp/governance/* แบบ 1:1 ผ่าน governanceHttp.ts คืนผลลัพธ์เป็น JSON text content หรือ isError block เมื่อล้มเหลว",
      "exports": [
        "createGovernanceMcpServer"
      ],
      "status": "active",
      "entry_point": true
    },
    "dna-os-mcp-server/src/governanceHttp.ts": {
      "owner": "dna-os-mcp-server",
      "layer": "dna-os-mcp-server",
      "purpose": "Thin fetch wrapper for the MCP server's governance tools — request() attaches X-DNA-Token from DnaOsConfig.apiToken, throws if the token is missing or the response is non-OK (surfacing the server's own error string), and governanceGet()/governancePost() are the two exported convenience callers.",
      "purpose_th": "Wrapper fetch แบบบางๆ สำหรับ governance tools ของ MCP server — request() แนบ header X-DNA-Token จาก DnaOsConfig.apiToken โยน error ถ้าไม่มี token หรือ response ไม่ ok (ส่งต่อข้อความ error จากเซิร์ฟเวอร์) governanceGet()/governancePost() เป็นฟังก์ชันเรียกใช้สะดวก 2 ตัวที่ export ออกมา",
      "exports": [
        "GovernanceResult",
        "governanceGet",
        "governancePost"
      ],
      "status": "active",
      "entry_point": true
    },
    "app/api/v1/_lib/envelope.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "A one-line compatibility re-export shim — re-exports mcpEnvelope and mcpCorsHeaders from the canonical app/api/v1/mcp/_lib/envelope.ts so the nested governance/impact/[evidenceEventId] route's relative import path resolves correctly.",
      "purpose_th": "ไฟล์ shim สำหรับ re-export บรรทัดเดียว — re-export mcpEnvelope และ mcpCorsHeaders จากไฟล์หลัก app/api/v1/mcp/_lib/envelope.ts เพื่อให้ relative import ของ route governance/impact/[evidenceEventId] ที่ซ้อนลึกทำงานได้ถูกต้อง",
      "exports": [
        "mcpCorsHeaders",
        "mcpEnvelope"
      ],
      "status": "active"
    },
    "app/api/v1/mcp/governance/status/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET route aggregating the 20 most recent dev_loop_sessions, 50 most recent evidence events, 50 most recent check results, and 50 most recent registry proposals into one mcpEnvelope with human_approval_required=true — the main read surface for MCP governance clients.",
      "purpose_th": "Route GET รวบรวม dev_loop_sessions ล่าสุด 20 รายการ, evidence events ล่าสุด 50 รายการ, check results ล่าสุด 50 รายการ และ registry proposals ล่าสุด 50 รายการเข้าเป็น mcpEnvelope เดียวพร้อม human_approval_required=true — เป็นจุดอ่านข้อมูลหลักสำหรับ MCP governance client",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/v1/mcp/governance/session-proposals/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "POST route creating a new dev_loop_sessions row bound to the caller's authenticated email as owner (from goal + file_scope, max 100 paths) — requires governance:propose scope, returns 201 with approval_required=true and a note that evidence is required before any registry proposal.",
      "purpose_th": "Route POST สร้างแถว dev_loop_sessions ใหม่ ผูก owner เป็นอีเมลของผู้เรียกที่ยืนยันตัวตนแล้ว (จาก goal + file_scope สูงสุด 100 path) — ต้องมี scope governance:propose คืน 201 พร้อม approval_required=true และหมายเหตุว่าต้องมี evidence ก่อนจะเสนอ registry ได้",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/v1/mcp/governance/registry-proposals/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "POST route creating a pending dev_loop_registry_proposals row — requires governance:propose scope, validates the session/evidence/check chain (ownership, open status, linkage) and rejects a proposal path outside module-registry.json or one linked to a passing check, returning 201 with approval_required=true; never writes the real registry itself.",
      "purpose_th": "Route POST สร้างแถวข้อเสนอ dev_loop_registry_proposals แบบ pending — ต้องมี scope governance:propose ตรวจสอบความเชื่อมโยง session/evidence/check (ความเป็นเจ้าของ, สถานะ open, ความสัมพันธ์) และปฏิเสธหาก path ไม่ใช่ module-registry.json หรือเชื่อมกับผลตรวจที่ pass แล้ว คืน 201 พร้อม approval_required=true — ไม่มีการเขียน registry จริงจากไฟล์นี้",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/v1/mcp/governance/deploy-approval-status/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET route reporting deploy-blocking evidence — queries dev_loop_registry_proposals (status=pending) and dev_loop_check_results (result=fail), wraps them in an mcpEnvelope with human_owner_approval_required=true and deploy_executed=false; it never deploys or approves anything itself.",
      "purpose_th": "Route GET รายงานหลักฐานที่บล็อกการ deploy — query dev_loop_registry_proposals (status=pending) และ dev_loop_check_results (result=fail) ห่อด้วย mcpEnvelope พร้อม human_owner_approval_required=true และ deploy_executed=false — ไม่มีการ deploy หรืออนุมัติใดๆ จากไฟล์นี้เอง",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/v1/mcp/governance/_lib/auth.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Shared authenticate() helper for all MCP governance routes — reads the X-DNA-Token header, validates it via validateApiToken(), and enforces scope (read requires read/governance:read/governance:propose; governance:propose requires exactly that scope), returning either the token+serviceClient or a 401/403 NextResponse.",
      "purpose_th": "ฟังก์ชัน authenticate() ที่ใช้ร่วมกันในทุก route ของ MCP governance — อ่าน header X-DNA-Token ตรวจสอบผ่าน validateApiToken() และบังคับ scope (read ต้องมี read/governance:read/governance:propose อย่างใดอย่างหนึ่ง, governance:propose ต้องมี scope นั้นตรงๆ) คืนค่า token+serviceClient หรือ NextResponse แบบ 401/403",
      "exports": [
        "GovernanceAuth",
        "OwnerVerificationContext",
        "authenticate"
      ],
      "status": "active"
    },
    "app/api/v1/mcp/governance/impact/[evidenceEventId]/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET route returning one evidence event (dev_loop_evidence_events) plus every linked dev_loop_check_results row for it, wrapped in an mcpEnvelope with human_approval_required=true — 404s if the evidence event id doesn't exist.",
      "purpose_th": "Route GET คืนข้อมูล evidence event หนึ่งรายการ (dev_loop_evidence_events) พร้อมผลตรวจ dev_loop_check_results ที่เชื่อมโยงทั้งหมด ห่อด้วย mcpEnvelope พร้อม human_approval_required=true — คืน 404 หาก evidence_event_id ไม่มีอยู่จริง",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/OperationalWorkspace.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Owner Control Center client UI (Root Domain UI Conversion, 2026-08-05) — real Runtime/Registry/Gateway/Database/Connectors/Workers/Deployment/System Health/Costs status, no marketing copy. Database + Costs are live via Supabase Realtime; everything else reads registry JSON snapshotted at build time. Rendered by app/page.tsx after requireAuthPage.",
      "purpose_th": "หน้าจอควบคุมสำหรับ Owner (Root Domain UI Conversion, 2026-08-05) — สถานะจริงของ Runtime/Registry/Gateway/Database/Connectors/Workers/Deployment/System Health/Costs ไม่มีข้อความประชาสัมพันธ์ Database กับ Costs เป็นแบบเรียลไทม์ผ่าน Supabase Realtime ส่วนอื่นอ่านจาก registry JSON ที่ build ไว้ render โดย app/page.tsx หลังผ่าน requireAuthPage",
      "exports": [
        "OperationalWorkspace"
      ],
      "status": "active"
    },
    "services/ai/gateway.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "Server-only AI capability gateway — invokeAiGateway() validates request context (origin/owner/session/capability/effect/prompt length), routes each of 8 declared capabilities to a fixed provider (Anthropic claude-haiku-4-5 for document.ocr/event_extract, self-hosted Ollama for the rest via AI_GATEWAY_OLLAMA_URL), and emits requested/completed/failed/denied evidence into system_health_status (service_key dna_os_ai_gateway) before/after every call, calling an optional reportFailure hook on provider errors.",
      "purpose_th": "Gateway ความสามารถ AI ฝั่งเซิร์ฟเวอร์เท่านั้น — invokeAiGateway() ตรวจสอบ context ของคำขอ (origin/owner/session/capability/effect/ความยาว prompt) กำหนดเส้นทางแต่ละ capability ใน 8 ตัวไปยัง provider ที่กำหนดไว้ตายตัว (Anthropic claude-haiku-4-5 สำหรับ document.ocr/event_extract, Ollama self-hosted ผ่าน AI_GATEWAY_OLLAMA_URL สำหรับที่เหลือ) และบันทึกหลักฐานสถานะ requested/completed/failed/denied เข้า system_health_status (service_key dna_os_ai_gateway) ก่อน/หลังทุกครั้งที่เรียก พร้อมเรียก hook reportFailure เสริมเมื่อ provider ล้มเหลว",
      "exports": [
        "AiGatewayDependencies",
        "aiGatewayProviderFor",
        "invokeAiGateway"
      ],
      "status": "active"
    },
    "components/admin/devLoopVoiceAlertLogic.ts": {
      "owner": "components",
      "layer": "components",
      "purpose": "Pure decision logic extracted for testability: shouldAnnounceDevLoopAlert() returns true only when the report is new, voice is enabled, status is open+critical, has a spoken_summary, and hasn't already been spoken; addSpokenReportId() maintains a bounded (max 50) spoken-IDs set.",
      "purpose_th": "ตรรกะการตัดสินใจแบบ pure function แยกออกมาเพื่อทดสอบง่าย — shouldAnnounceDevLoopAlert() คืนค่า true เฉพาะเมื่อรายงานใหม่, เปิดเสียงไว้, status เป็น open+critical, มี spoken_summary และยังไม่เคยพูดมาก่อน; addSpokenReportId() ดูแล set ของ ID ที่พูดแล้วไม่ให้เกิน 50 รายการ",
      "exports": [
        "DevLoopAlertPayload",
        "addSpokenReportId",
        "shouldAnnounceDevLoopAlert"
      ],
      "status": "active"
    },
    "components/admin/DevLoopVoiceAlerts.tsx": {
      "owner": "components",
      "layer": "components",
      "purpose": "Voice alerts component for the Dev Loop dashboard — speaks/plays real dev-loop failure alerts for the owner.",
      "purpose_th": "คอมโพเนนต์แจ้งเตือนด้วยเสียงของ Dev Loop — แจ้งเตือนความล้มเหลวจริงของ dev-loop ให้เจ้าของฟัง",
      "exports": [
        "DevLoopVoiceAlerts"
      ],
      "status": "active"
    },
    "engines/workspace/workspaceRootVerifier.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Read-only preflight check verifyWorkspaceRoot() for any worker/watcher before it's allowed to act — verifies the path exists and is a directory, resolves the real git repository root via `git rev-parse --show-toplevel`, checks for package.json and the registry/core/engines DNA OS markers, and optionally compares against a declared expectedRepositoryRoot, failing closed (never falling back to another path) with a structured checks[] evidence array.",
      "purpose_th": "ตรวจสอบเบื้องต้นแบบอ่านอย่างเดียว verifyWorkspaceRoot() สำหรับ worker/watcher ก่อนอนุญาตให้ทำงาน — ตรวจสอบว่า path มีอยู่จริงและเป็นโฟลเดอร์ resolve git repository root จริงผ่าน `git rev-parse --show-toplevel` ตรวจหา package.json และ marker ของ DNA OS (registry/core/engines) และเทียบกับ expectedRepositoryRoot ที่ประกาศไว้ (ถ้ามี) หากล้มเหลวจะปฏิเสธทันที (ไม่ fallback ไป path อื่น) พร้อมหลักฐานแบบ checks[] ที่มีโครงสร้างชัดเจน",
      "exports": [
        "VerifyWorkspaceRootInput",
        "WorkspaceRootCheck",
        "verifyWorkspaceRoot"
      ],
      "status": "active"
    },
    "engines/workspace/problemReport.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Dev Loop problem-report boundary — buildDevLoopProblemReport() constructs a fingerprinted report with a Thai-language spoken_summary, shouldUpdateOpenReport() dedupes within a time window, and persistDevLoopProblemReport()/resolvePersistedDevLoopProblem() write to a local JSON artifact plus upsert into system_health_status if a db client is injected. Fixed a real Guard-3 violation (2026-08-05) where this file used to self-construct a Supabase client from env vars instead of receiving one via dependency injection.",
      "purpose_th": "ขอบเขตของ Dev Loop problem-report — buildDevLoopProblemReport() สร้างรายงานพร้อม fingerprint และ spoken_summary ภาษาไทย, shouldUpdateOpenReport() กันการรายงานซ้ำภายในช่วงเวลาที่กำหนด, persistDevLoopProblemReport()/resolvePersistedDevLoopProblem() เขียนไฟล์ JSON ในเครื่องพร้อม upsert เข้า system_health_status หากมีการฉีด db client เข้ามา แก้ไขการละเมิด Guard 3 จริง (2026-08-05) ที่ไฟล์นี้เคยสร้าง Supabase client เองจาก env var แทนที่จะรับผ่าน dependency injection",
      "exports": [
        "DEFAULT_PROBLEM_REPORT_PATH",
        "DevLoopProblemReport",
        "DevLoopProblemSeverity",
        "buildDevLoopProblemReport",
        "persistDevLoopProblemReport",
        "resolveDevLoopProblem",
        "resolvePersistedDevLoopProblem",
        "shouldUpdateOpenReport"
      ],
      "status": "active"
    },
    "engines/storage/adapters/googleDriveLocal.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Local-only, read-only Google Drive Desktop sync adapter: discoverGoogleDriveSyncRoots() checks only known local sync folder locations (never calls Google APIs), validateGoogleDriveScope() enforces an explicit approved sub-folder before any read, and ingestApprovedGoogleDriveScope() hashes/previews files strictly within that approved scope; getGoogleDriveConnectionState()/reportGoogleDriveHealth() surface connection status into system_health_status.",
      "purpose_th": "Adapter สำหรับ Google Drive Desktop local-sync แบบอ่านอย่างเดียวและทำงานในเครื่องเท่านั้น — discoverGoogleDriveSyncRoots() ตรวจหาเฉพาะโฟลเดอร์ sync ที่รู้จัก (ไม่เรียก Google API เลย), validateGoogleDriveScope() บังคับให้ต้องมี scope โฟลเดอร์ที่อนุมัติชัดเจนก่อนอ่านไฟล์ใดๆ, ingestApprovedGoogleDriveScope() คำนวณ hash/preview เฉพาะใน scope ที่อนุมัติ; getGoogleDriveConnectionState()/reportGoogleDriveHealth() รายงานสถานะเชื่อมต่อเข้า system_health_status",
      "exports": [
        "GoogleDriveConnectionState",
        "GoogleDriveConnectionStatus",
        "GoogleDriveFileEvidence",
        "GoogleDriveIngestionResult",
        "discoverGoogleDriveSyncRoots",
        "getGoogleDriveConnectionState",
        "ingestApprovedGoogleDriveScope",
        "reportGoogleDriveHealth",
        "validateGoogleDriveScope"
      ],
      "status": "active",
      "entry_point": true
    },
    "app/api/internal/ai/gateway/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Internal-only POST boundary for remote AI callers (Edge Functions, local workers) — requires both a shared-secret header (x-dna-os-ai-gateway-secret matching AI_GATEWAY_INTERNAL_SECRET) and a matching x-dna-os-ai-origin header before calling invokeAiGateway(); on provider failure it builds and persists a critical Dev Loop problem report via engines/workspace/problemReport.ts so a failed AI call surfaces to the owner-alert UI.",
      "purpose_th": "จุดเชื่อมต่อ POST สำหรับผู้เรียก AI ภายในเท่านั้น (Edge Functions, local workers) — ต้องมีทั้ง header shared-secret (x-dna-os-ai-gateway-secret ต้องตรงกับ AI_GATEWAY_INTERNAL_SECRET) และ header x-dna-os-ai-origin ที่ตรงกันก่อนจะเรียก invokeAiGateway() — เมื่อ provider ล้มเหลวจะสร้างและบันทึกรายงานปัญหา Dev Loop ระดับ critical ผ่าน engines/workspace/problemReport.ts เพื่อให้ปรากฏใน UI แจ้งเตือน owner",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "engines/workspace/fileTree.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Integrated Development Workspace shell — Explorer tool's real data source. Real hierarchical directory listing (readdirSync) scoped to EXPLORER_ROOTS (the same real source dirs scripts/watch-registry.ts already watches), not a whole-disk walk. Different job than fileExistenceRegistry.ts's flat scanForNewFiles.",
      "purpose_th": "Integrated Development Workspace shell — แหล่งข้อมูลจริงของเครื่องมือ Explorer อ่าน directory listing จริง (readdirSync) จำกัดแค่ EXPLORER_ROOTS (เหมือนที่ scripts/watch-registry.ts เฝ้าดูอยู่แล้ว) ไม่ใช่เดินดูทั้งดิสก์ คนละหน้าที่กับ scanForNewFiles ของ fileExistenceRegistry.ts",
      "exports": [
        "EXPLORER_ROOTS",
        "FileTreeNode",
        "buildFileTree"
      ],
      "status": "active",
      "declared_callers": [
        "app/api/admin/workspace/tree/route.ts"
      ]
    },
    "app/api/admin/workspace/tree/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET /api/admin/workspace/tree?root=&depth= — Explorer tool's real API, backed by engines/workspace/fileTree.ts. Rejects any root outside EXPLORER_ROOTS rather than walking the whole disk.",
      "purpose_th": "GET /api/admin/workspace/tree?root=&depth= — API จริงของเครื่องมือ Explorer ใช้ engines/workspace/fileTree.ts ปฏิเสธ root ที่ไม่อยู่ใน EXPLORER_ROOTS แทนที่จะเดินดูทั้งดิสก์",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/admin/workspace/automation/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET/POST /api/admin/workspace/automation — Automation tool's real command trigger. Whitelisted commands copied verbatim from package.json scripts (type-check/sync/deploy-gate/architecture-check/guard/dead-code/duplicates/test) — command key never concatenated into a shell string. 'build' is explicitly NOT_IMPLEMENTED here (real reason: next build exceeds serverless time limits — real trigger stays git push -> Vercel).",
      "purpose_th": "GET/POST /api/admin/workspace/automation — จุดสั่งรันคำสั่งจริงของเครื่องมือ Automation คำสั่งที่อนุญาตก็อปมาจาก package.json scripts ตรงตัว (ไม่เคยเอา key ไปต่อ string เป็นคำสั่ง shell) 'build' ใส่เป็น NOT_IMPLEMENTED ตรงๆ (เหตุผลจริง: next build ใช้เวลาเกิน serverless timeout — ทางจริงยังคงเป็น git push -> Vercel)",
      "exports": [
        "GET",
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/workspace/ai-agents/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET /api/admin/workspace/ai-agents — AI Agents tool's real data source: AI_REGISTRY.json/AI_SESSIONS.json + real dev_loop_sessions + Integration Gateway channel state. Execute/control capability explicitly reports NOT_IMPLEMENTED with the real reason (Execution Channel closed, engines/integration-gateway/policy/gate.ts) — never fabricates a run result.",
      "purpose_th": "GET /api/admin/workspace/ai-agents — แหล่งข้อมูลจริงของเครื่องมือ AI Agents: AI_REGISTRY.json/AI_SESSIONS.json + dev_loop_sessions จริง + สถานะ channel ของ Integration Gateway ความสามารถสั่งงาน/ควบคุม รายงาน NOT_IMPLEMENTED พร้อมเหตุผลจริง (Execution Channel ยังปิดอยู่) ไม่เคยปลอมผลลัพธ์การรัน",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "components/ide-shell/IDEWorkspace.tsx": {
      "owner": "components",
      "layer": "components",
      "purpose": "Code workspace shell for /admin/ide (owner, 2026-08-05) — Activity Bar (Explorer/Search/Source Control/Runtime/AI/Documents/Settings), resizable/collapsible left panel, tabbed editor/diff viewer, resizable/collapsible bottom panel, status bar, top bar. Explorer/Search/Source Control (Phase 1, read-only) plus the Editor (Phase 2, real editable + save) all work against the REAL project workspace. Editor: per-tab dirty state, Save/Save All, Cmd/Ctrl+S, native-textarea undo/redo, Find-in-file (Cmd/Ctrl+F), Go to Line, cursor Ln/Col, close-with-unsaved-changes confirmation, conflict banner (Reload from disk / Keep mine / Open diff — via a real client-side LCS line diff since no git ref exists to diff an in-progress edit against) on FILE_CONFLICT. No create/rename/move/delete/commit/push/pull anywhere. AI/Runtime/Database providers, Problems/Logs/Build Output/Runtime Events, and Documents remain mock (explicit Phase 2 scope). No Connector/GitHub-remote/Supabase/AI wiring, no deploy system, no Terminal.",
      "purpose_th": "เชลล์ห้องผลิตโค้ด /admin/ide (เฮีย, 2026-08-05) — Explorer/Search/Source Control (เฟส 1) และ Editor แก้ไข+บันทึกไฟล์จริงได้ (เฟส 2) พร้อม dirty state/Save/Save All/Undo-Redo/Find/Go to Line/ตรวจ conflict ก่อนบันทึกทับ ยังไม่มี create/rename/move/delete/commit/push/pull",
      "exports": [
        "ClassificationInfo",
        "CodeCategory",
        "FileTabState",
        "IDEWorkspace",
        "RiskLevel",
        "isDirty",
        "isSettingCheckboxEnabled",
        "lineColAt",
        "offsetOfLine",
        "shouldSoftWrapPath"
      ],
      "status": "active"
    },
    "app/api/admin/workspace/status/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET /api/admin/workspace/status — IDE shell Status Bar + Problems panel's single real data source: git branch, DNA_OS_HEALTH.json, architecture-book.json summary, latest database.health.observed event, real process.env runtime environment, and a problems list built from real failed governance checks + dev_loop_check_results fail/warning rows.",
      "purpose_th": "GET /api/admin/workspace/status — แหล่งข้อมูลจริงเดียวของ Status Bar + Problems panel: git branch จริง, DNA_OS_HEALTH.json, สรุป architecture-book.json, event database.health.observed ล่าสุด, runtime environment จาก process.env จริง และรายการ problems จาก governance check ที่ fail จริง + dev_loop_check_results ที่ fail/warning",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/admin/workspace/file/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET /api/admin/workspace/file?path= — IDE shell Source Code / System Docs tab's real content source. Path-traversal safe (resolves + verifies absolute path stays under EXPLORER_ROOTS or a curated top-level docs whitelist before reading).",
      "purpose_th": "GET /api/admin/workspace/file?path= — แหล่งเนื้อหาจริงของแท็บ Source Code / System Docs ใน IDE shell ป้องกัน path traversal (resolve แล้วตรวจว่า path จริงอยู่ใต้ EXPLORER_ROOTS หรือใน docs whitelist ก่อนอ่านไฟล์เสมอ)",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/admin/workspace/database/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET /api/admin/workspace/database — IDE shell Database tool's real data source: SUPABASE_TABLES (config/system-links.ts, real .from() grep) + latest database.health.observed evidence. Column-level schema browsing explicitly reports NOT_IMPLEMENTED with the real reason (would need a new information_schema RPC).",
      "purpose_th": "GET /api/admin/workspace/database — แหล่งข้อมูลจริงของเครื่องมือ Database ใน IDE shell: SUPABASE_TABLES (config/system-links.ts, grep .from() จริง) + evidence database.health.observed ล่าสุด การดู schema ระดับคอลัมน์รายงาน NOT_IMPLEMENTED ตรงๆ พร้อมเหตุผลจริง (ต้องมี information_schema RPC ใหม่)",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "engines/integration-gateway/automationCommands.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Integration Gateway Proposal Channel (owner, 2026-08-05) — single source of truth for the Automation command whitelist + exec, shared by the direct-run tool (app/api/admin/workspace/automation/route.ts) and the propose/approve flow (app/api/gateway/proposals/*) so both run the exact same command the exact same way, never two copies.",
      "purpose_th": "Integration Gateway Proposal Channel (เฮีย, 2026-08-05) — แหล่งความจริงเดียวของรายการคำสั่ง Automation ที่อนุญาต + การรัน ใช้ร่วมกันทั้งเครื่องมือรันตรง (app/api/admin/workspace/automation/route.ts) และ flow propose/approve (app/api/gateway/proposals/*) เพื่อให้รันคำสั่งเดียวกันแบบเดียวกันเสมอ ไม่มีสำเนาซ้ำ",
      "exports": [
        "AUTOMATION_COMMANDS",
        "AUTOMATION_NOT_IMPLEMENTED",
        "AutomationRunResult",
        "runAutomationCommand"
      ],
      "status": "active"
    },
    "engines/integration-gateway/evidence/proposalStore.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Integration Gateway Proposal Channel — the one place that writes/reads integration_gateway_proposals. event-bus/bus.ts calls recordProposal() after a channel='propose' event passes the policy gate; the decide route calls decideProposal() — the only place status ever changes from pending.",
      "purpose_th": "Integration Gateway Proposal Channel — จุดเดียวที่เขียน/อ่าน integration_gateway_proposals event-bus/bus.ts เรียก recordProposal() หลัง event channel='propose' ผ่าน policy gate แล้ว ส่วน decide route เรียก decideProposal() — จุดเดียวที่สถานะจะเปลี่ยนจาก pending",
      "exports": [
        "GatewayProposal",
        "decideProposal",
        "getLatestProposal",
        "listConnectorMutationProposals",
        "listPendingProposals",
        "recordProposal"
      ],
      "status": "active",
      "declared_callers": [
        "engines/integration-gateway/event-bus/bus.ts",
        "app/api/gateway/proposals/route.ts",
        "app/api/gateway/proposals/[id]/decide/route.ts"
      ]
    },
    "app/api/gateway/proposals/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET/POST /api/gateway/proposals — Proposal Channel entry point. GET lists recent proposals; POST proposes a run of a whitelisted Automation command (channel='propose') via the event bus — never runs it. Rejects any command not in AUTOMATION_COMMANDS outright.",
      "purpose_th": "GET/POST /api/gateway/proposals — ทางเข้า Proposal Channel GET แสดงรายการข้อเสนอล่าสุด POST เสนอให้รันคำสั่ง Automation ที่อยู่ใน whitelist (channel='propose') ผ่าน event bus — ไม่รันเอง ปฏิเสธคำสั่งที่ไม่อยู่ใน AUTOMATION_COMMANDS ทันที",
      "exports": [
        "GET",
        "POST"
      ],
      "status": "active"
    },
    "app/api/gateway/proposals/[id]/decide/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "POST /api/gateway/proposals/[id]/decide { decision } — the ONLY path that turns a Proposal Channel row into a real run, and only for the exact whitelisted command it named. Approval executes via automationCommands.ts's runAutomationCommand() (same function the direct-run tool uses); rejection just records the decision. No Execution Channel exists yet — deliberately narrow.",
      "purpose_th": "POST /api/gateway/proposals/[id]/decide { decision } — จุดเดียวที่ทำให้ข้อเสนอใน Proposal Channel กลายเป็นการรันจริง และรันเฉพาะคำสั่งที่ระบุไว้เท่านั้น อนุมัติจะเรียก runAutomationCommand() ตัวเดียวกับที่เครื่องมือรันตรงใช้ ปฏิเสธแค่บันทึกผลตัดสินใจ ยังไม่มี Execution Channel — จงใจทำให้แคบไว้ก่อน",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/.well-known/oauth-authorization-server/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET /.well-known/oauth-authorization-server — RFC 8414 Authorization Server Metadata, public, no auth. DNA OS acts as its own Authorization Server (same origin as the Resource Server, permitted by the MCP Authorization spec). Reads services/ai-connection/resourceConfig.ts's appOrigin() for every endpoint URL, never hardcodes the origin.",
      "purpose_th": "GET /.well-known/oauth-authorization-server — ข้อมูล Authorization Server Metadata ตาม RFC 8414 สาธารณะ ไม่ต้อง auth DNA OS ทำหน้าที่เป็น Authorization Server ของตัวเอง (origin เดียวกับ Resource Server ตามสเปก MCP Authorization) อ่าน appOrigin() จาก services/ai-connection/resourceConfig.ts เสมอ ไม่ hardcode origin",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/.well-known/oauth-protected-resource/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET /.well-known/oauth-protected-resource — RFC 9728 Protected Resource Metadata, public, no auth. Tells an MCP client which Authorization Server(s) it must use to reach the resource named here (canonicalMcpResourceUri() from services/ai-connection/resourceConfig.ts).",
      "purpose_th": "GET /.well-known/oauth-protected-resource — ข้อมูล Protected Resource Metadata ตาม RFC 9728 สาธารณะ ไม่ต้อง auth บอก MCP client ว่าต้องใช้ Authorization Server ตัวไหนเพื่อเข้าถึง resource นี้ (canonicalMcpResourceUri() จาก services/ai-connection/resourceConfig.ts)",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/fsSecurity.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Shared path-security + audit-logging for /admin/ide's real file read/write/search/git routes (owner, 2026-08-05). WORKSPACE_ROOT fixed to process.cwd() server-side — client sends relative paths only, never trusted as-is. resolveSafeRelativePath() rejects absolute paths, null bytes, traversal outside the root, any excluded segment (.git/node_modules/.next/dist/build/coverage/.tmp-*/.env*/*.pem/*.key/credential|secret-named files, checked at every path segment not just the final name), and any symlink (per-segment plus a final realpath check) that escapes the root — used identically by reads AND writes, so a write can never reach a path a read couldn't. walkWorkspaceFiles() is a lazy async-generator directory walker reusing the same checks, used only by search/route.ts. auditLog()/auditSearchLog()/auditFileWriteLog() write metadata only (path, size, or query length, timestamp, ok/error-code) to the server console — never file content, a secret, a header, or the search query text.",
      "purpose_th": "โมดูลความปลอดภัย path + audit log ให้ route อ่าน/เขียน/ค้น/ดู git ของ /admin/ide — จำกัด workspace root ฝั่ง server, ปฏิเสธ path traversal/symlink escape/ไฟล์ต้องห้าม เส้นทางเดียวกันใช้ทั้งอ่านและเขียน log เฉพาะ metadata",
      "exports": [
        "IdeErrorCode",
        "IdeFsError",
        "MAX_FILE_BYTES",
        "NewEntryPath",
        "SafePath",
        "WORKSPACE_ROOT",
        "auditFileWriteLog",
        "auditFsOpLog",
        "auditLog",
        "auditSearchLog",
        "isExcludedName",
        "isHighRiskInfraPath",
        "isValidEntryName",
        "looksBinary",
        "resolveNewEntryPath",
        "resolveSafeRelativePath"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/gitReadOnly.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Read-only git access for /admin/ide's Source Control panel (owner, 2026-08-05, Phase 1 of the code-workspace mission). Every git call uses execFile with a fixed argv array — never a shell string, never client input concatenated into a command. Allowlist is exactly 4 subcommands: status --porcelain=v2, log -1, diff, diff --cached — nothing else callable. No commit/push/pull/checkout/merge. getGitStatus() parses porcelain v2 into structured staged/unstaged/untracked with real ahead/behind and clean/dirty; getFileDiff() validates the path via fsSecurity.ts's resolveSafeRelativePath() first, then parses unified-diff output into structured old/new line numbers. Never returns an absolute filesystem path (repositoryRoot is a basename only).",
      "purpose_th": "เข้าถึง git แบบ read-only ให้แผง Source Control ของ /admin/ide (เฮีย, 2026-08-05) — allowlist คำสั่ง git ตายตัว ไม่มี commit/push/pull/checkout/merge ไม่คืน absolute path",
      "exports": [
        "BlameLine",
        "BranchInfo",
        "ChangeKind",
        "ChangedFile",
        "ConflictInfo",
        "DiffLine",
        "DiffLineType",
        "FileDiff",
        "FileHistoryEntry",
        "GitStatus",
        "MergeStatus",
        "TagInfo",
        "getBlame",
        "getFileDiff",
        "getFileHistory",
        "getGitStatus",
        "getMergeStatus",
        "listBranches",
        "listConflicts",
        "listTags"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/fileWrite.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real, conflict-safe file writing for /admin/ide's Editor (owner, 2026-08-05, Phase 2). Used only by PUT /api/admin/ide/file. sha256Hex() fingerprints real file bytes for conflict detection. detectNewlineInfo() reads a real buffer's BOM/CRLF-vs-LF from actual bytes (returns null — never a guess — if a file has both, genuinely ambiguous). applyNewlineInfo() re-applies that original style to client-submitted content (browsers normalize textarea values to bare \\n, so this is what stops one edited line from silently rewriting every line ending in the file). writeFileAtomic() writes to a temp file in the same directory then fs.rename()s into place, cleaning up the temp file on any failure — no reader ever observes a half-written file. Real, verified: fixture tests confirmed a stale hash/mtime is refused, disk content matches exactly what's saved, no temp file is left behind, and BOM/CRLF round-trip correctly.",
      "purpose_th": "เขียนไฟล์จริงแบบปลอดภัย (เฮีย, 2026-08-05 เฟส 2) — คำนวณ hash ตรวจ conflict, ตรวจ/รักษา BOM และรูปแบบ newline เดิมจากไฟล์จริง (ไม่เดา), เขียนแบบ atomic ผ่าน temp file + rename",
      "exports": [
        "NewlineInfo",
        "applyNewlineInfo",
        "detectNewlineInfo",
        "looksBinary",
        "sha256Hex",
        "writeFileAtomic"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/tree.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real directory-listing logic for /admin/ide's Explorer (owner, 2026-08-05, checkpoint refactor). Extracted out of tree/route.ts so scripts/ide-regression-test.ts exercises the exact function production traffic runs — one directory level, sorted directories-first, excluded entries filtered via fsSecurity.ts's isExcludedName().",
      "purpose_th": "ตรรกะแสดงโครงไฟล์จริงของ Explorer — แยกออกมาจาก tree/route.ts เพื่อให้ regression suite ทดสอบฟังก์ชันจริงที่ route เรียกใช้",
      "exports": [
        "TreeEntry",
        "listDirectory"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/search.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real search logic for /admin/ide's Search panel (owner, 2026-08-05, checkpoint refactor). Extracted out of search/route.ts so scripts/ide-regression-test.ts exercises the exact function production traffic runs. No shell/exec/grep — pure-JS line scan over fsSecurity.ts's walkWorkspaceFiles(), bounded by MAX_RESULTS/MAX_FILES_SCANNED/TIME_BUDGET_MS.",
      "purpose_th": "ตรรกะค้นหาข้อความจริงของ Search panel — แยกออกมาจาก search/route.ts เพื่อให้ regression suite ทดสอบฟังก์ชันจริงที่ route เรียกใช้",
      "exports": [
        "MAX_FILES_SCANNED",
        "MAX_QUERY_LENGTH",
        "MAX_RESULTS",
        "MIN_QUERY_LENGTH",
        "SearchOutcome",
        "SearchResult",
        "TIME_BUDGET_MS",
        "performSearch"
      ],
      "status": "active"
    },
    "scripts/ide-regression-test.ts": {
      "owner": "app",
      "layer": "scripts",
      "purpose": "IDE Core Regression Suite (owner, 2026-08-05, checkpoint before Phase 3). Run via `npm run ide:test`. Covers only what's already built: Explorer (tree load/lazy expand/exclusion/symlink), Search (real match/result-limit/cancellation/traversal/exclusion), File Reader (text/binary/oversized/hash/mtime), Editor (isDirty/save/save-all/conflict/BOM/CRLF/mixed-newline-refusal), Git (status/untracked/staged/unstaged, real diffs), and cross-cutting Security (traversal/absolute-path/symlink/excluded-dirs/.env/payload-limit). Every test calls the real production functions (app/api/admin/ide/_lib/*, including the tree.ts/search.ts extracted specifically for this), never a re-implementation. Fixtures created under scripts/_ide_regression_fixtures/ and always deleted in a finally block; the two staged/unstaged git tests use real `git add`/`git reset` as test-only setup (outside the IDE's own read-only allowlist) and the suite verifies afterward that no fixture path remains in real git status.",
      "purpose_th": "ชุดทดสอบ regression ของ IDE core (เฮีย, 2026-08-05) — รันด้วย npm run ide:test ครอบคลุม Explorer/Search/File Reader/Editor/Git/Security เฉพาะสิ่งที่สร้างเสร็จแล้ว ใช้ฟังก์ชันจริงทั้งหมด ไม่มี mock สร้าง/ลบ fixture เอง",
      "exports": [
        "DELETE",
        "GET",
        "POST",
        "PUT",
        "add",
        "broken",
        "x",
        "y"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/trash.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Workspace Trash for /admin/ide (owner, 2026-08-05, Phase 3). Moves files/folders into workspace-internal .dnaos-trash/items/<id> and records original relative path, trashed path, item type, and timestamp in an atomically-written metadata.json ledger. trashEntry()/restoreEntry() move the real file FIRST, then write metadata — if the metadata write fails, the move is rolled back, so a mid-crash never leaves an item moved-but-untracked. restoreEntry() re-validates path security fresh and refuses (PATH_CONFLICT) rather than overwrite if something new now occupies the original location. listTrash() reports individually corrupt entries via a corrupt count instead of guessing their shape. Deliberately a new system, not the existing engines/storage/adapters/trashAdapter.ts (checked first) — that one targets ~/.Trash with no restore-to-original-path concept.",
      "purpose_th": "ถังขยะ workspace สำหรับ /admin/ide (Phase 3) — ย้ายไฟล์/โฟลเดอร์เข้า .dnaos-trash/items/<id> พร้อมบันทึก metadata (path เดิม, path ที่พัก, ประเภท, เวลา) แบบ atomic ย้ายก่อนแล้วค่อยเขียน metadata ถ้าเขียนไม่สำเร็จจะ rollback การย้าย restore ตรวจ path security ใหม่ทุกครั้งและปฏิเสธถ้ามีของใหม่อยู่แล้ว (ไม่ overwrite)",
      "exports": [
        "EntryType",
        "TrashEntry",
        "listTrash",
        "restoreEntry",
        "trashEntry"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/fsOps.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real file/folder management for /admin/ide's Explorer (owner, 2026-08-05, Phase 3): createFile/createFolder (single empty file or directory, parent must already exist, never recursive mkdir), and a shared moveEntry() engine used by both renameEntry() (basename swap within the same parent) and moveEntryToDirectory() (same basename, new parent). All paths validate through fsSecurity.ts's resolveSafeRelativePath()/resolveNewEntryPath() — the same functions reads use. Refuses symlink sources, destinations that already exist (PATH_CONFLICT), and moving a directory into itself or a descendant (INVALID_MOVE). Cross-device renames (EXDEV) are refused outright rather than falling back to copy+delete. No permanent delete anywhere in this file — that's trash.ts's job.",
      "purpose_th": "การจัดการไฟล์/โฟลเดอร์จริงสำหรับ Explorer ของ /admin/ide (Phase 3) — สร้างไฟล์/โฟลเดอร์เดี่ยว (parent ต้องมีอยู่จริง, ไม่ recursive mkdir), เปลี่ยนชื่อ/ย้าย ผ่าน engine เดียวกัน (fs.rename จริง) ตรวจ path security เดียวกับฝั่งอ่านทุกจุด ปฏิเสธ symlink, ปลายทางชนกัน, ย้าย directory เข้าตัวเอง — ไม่มีการลบถาวรในไฟล์นี้",
      "exports": [
        "EntryType",
        "MoveResult",
        "createFile",
        "createFolder",
        "moveEntry",
        "moveEntryToDirectory",
        "renameEntry"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/executionRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Execution Runtime for /admin/ide (owner, 2026-08-05, Phase 4) — the Validated Runner + Process + Runtime Events layers. executeDefinition() spawns a real child process (shell:false, argv array only, allowlisted env, cwd pinned inside the workspace) for an already-resolved CommandDefinition; startRun() is the HTTP-facing entry point that first resolves a commandId through executionRegistry.ts. Tracks an in-memory run store (runId/status/exitCode/signal/outputBytes/truncated), redacts known secret patterns and strips ANSI from captured stdout/stderr before they're ever stored or streamed, enforces global + per-owner concurrency caps and an in-memory exclusive-lock-key for commands that write shared registry/build artifacts, and handles timeout/cancel via SIGTERM-then-grace-then-SIGKILL against only the process it spawned. subscribeToRunEvents() feeds the SSE stream route with buffered replay + live events. Ownership (getRun/listRuns/cancelRun) is enforced against the ownerId the caller passes in — the HTTP routes always pass the real auth session id, never a client-supplied value.",
      "purpose_th": "Execution Runtime สำหรับ /admin/ide (Phase 4) — รันโปรเซสจริงด้วย spawn shell:false, argv array เท่านั้น, env แบบ allowlist, cwd ผูกอยู่ใน workspace ทำ redaction secret และ strip ANSI ก่อนเก็บ/ส่ง output จำกัด concurrent รวมและต่อ owner, exclusive lock สำหรับคำสั่งที่เขียน registry จัดการ timeout/cancel ด้วย SIGTERM แล้ว SIGKILL เฉพาะโปรเซสที่ spawn เอง ตรวจ ownership จาก server-side auth เท่านั้น",
      "exports": [
        "ExecuteOptions",
        "MAX_RUN_HISTORY",
        "RunEvent",
        "RunEventType",
        "RunRecord",
        "RunStatus",
        "__debugActiveLockKeys",
        "__debugRunCount",
        "cancelRun",
        "executeDefinition",
        "getRun",
        "getRunEvents",
        "isRunTerminal",
        "listRuns",
        "startRun",
        "subscribeToRunEvents"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/executionRegistry.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Execution Command Registry for /admin/ide (owner, 2026-08-05, Phase 4) — the single server-side source of truth mapping a client commandId to a real, fixed executable + argv. Registers exactly 9 commands checked against this repo's real package.json scripts/binaries (workspace.pwd, workspace.list, git.status, git.diff, typecheck, ide.test, build, governance, architecture.check) — no guessed script names, no npm-install command. getCommandDefinition() throws INVALID_COMMAND for anything else. validateDynamicArgs() rejects any client-supplied argument key not explicitly in a command's schema (every current command has an empty schema, so no dynamic args are accepted at all yet). buildChildEnv() returns only an explicit allowlisted subset of process.env (PATH/HOME/etc.) — the full process.env, which may hold Supabase/Anthropic/DB secrets, is never passed to a spawned child.",
      "purpose_th": "Command Registry ฝั่ง server สำหรับ /admin/ide (Phase 4) — จับคู่ commandId กับ executable+argv จริงคงที่ ลงทะเบียนเฉพาะ 9 คำสั่งที่ตรวจสอบว่ามีอยู่จริงใน package.json/binary ของ repo (ไม่เดาชื่อ, ไม่มี npm install) ปฏิเสธ commandId ที่ไม่รู้จักและ argument ที่ schema ไม่รองรับ จำกัด environment ที่ส่งให้ child process เฉพาะ allowlist ไม่ส่ง process.env ทั้งก้อน",
      "exports": [
        "CHILD_ENV_ALLOWLIST",
        "COMMAND_REGISTRY",
        "CommandCategory",
        "CommandDefinition",
        "DenyCheckResult",
        "DynamicArgSpec",
        "ExecutionError",
        "ExecutionErrorCode",
        "buildChildEnv",
        "getCommandDefinition",
        "isCommandDenied",
        "listCommandDefinitions",
        "resolveWorkingDirectory",
        "validateDynamicArgs"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/classification.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Semantic Code Classification for /admin/ide (owner, 2026-08-05) — classifies a real workspace file into a CodeCategory (CORE_LOGIC/AI/INTEGRATION/WORKFLOW/DATABASE/SECURITY/UI/CONFIGURATION/DOCUMENTATION/UNKNOWN) and a RiskLevel (NORMAL/SENSITIVE/CRITICAL/LOCKED/UNKNOWN) from real evidence only: registry/module-registry.json's real layer/purpose fields, real verified path-prefix patterns, and registry/CONSTITUTION.json — LOCKED files are DISCOVERED by scanning every rule string for 'immutable' and extracting real path tokens from that rule's own text (never a hardcoded filename list), and CRITICAL for core/shared/types.ts, registry/*.json, and migrations comes from Rule 116's real text naming those resource types. classifyPath() is pure (registry+lockedPaths passed in) for testability; classifyFile() is the real I/O-backed entry point routes use. No registry entry and no rule match → UNKNOWN, never guessed.",
      "purpose_th": "จัดประเภทไฟล์เชิงความหมายสำหรับ /admin/ide จากหลักฐานจริงเท่านั้น (module-registry.json + CONSTITUTION.json) — LOCKED ถูกค้นพบอัตโนมัติจากข้อความ Rule ที่มีคำว่า immutable ไม่ใช่ list ไฟล์ที่ hardcode CRITICAL มาจาก Rule 116 ที่ระบุ core/shared/types.ts, registry/*.json, migrations ชัดเจน ถ้าไม่มีหลักฐานตรงเลยให้เป็น UNKNOWN ไม่เดา",
      "exports": [
        "CATEGORY_LABELS",
        "ClassificationResult",
        "CodeCategory",
        "ModuleRegistry",
        "RiskLevel",
        "classifyFile",
        "classifyPath",
        "loadLockedPathsFromConstitution",
        "loadModuleRegistry"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/standards.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "External Standards Registry loader (owner, 2026-08-05) — reads registry/standards.json, the real catalog of external specifications (WCAG, Deque, ARIA, TypeScript, React, Next.js, HTML, PostgreSQL, Git, DNA_Constitution) a check/warning can cite as its source. citeStandard(id) is the guardrail: it only ever returns a citation for an id ACTUALLY declared in standards.json, returning null (never a fabricated source) for anything else — the same evidence-based discipline as classification.ts. Used by app/api/admin/ide/file/route.ts to build the real per-save evidence chain.",
      "purpose_th": "ตัวโหลด External Standards Registry จริงจาก registry/standards.json — citeStandard() คืนค่าเฉพาะ standard ที่ลงทะเบียนจริงเท่านั้น ไม่เดา/ไม่สร้างแหล่งอ้างอิงปลอม ใช้โดย file/route.ts เพื่อสร้าง evidence chain จริงตอน save",
      "exports": [
        "StandardCitation",
        "StandardEntry",
        "StandardsRegistry",
        "citeStandard",
        "listStandards",
        "loadStandardsRegistry"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/problems.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Problem Registry loader (owner, 2026-08-06) — reads registry/problems.json, the real record of the problem each capability exists to solve (Problem → Solution → Capability → Outcome), not a feature list. getProblem(id) returns undefined for any id not actually recorded — never fabricates a problem/outcome. Same data-not-UI principle as classification.ts/standards.ts/decisions.ts.",
      "purpose_th": "ตัวโหลด Problem Registry จริงจาก registry/problems.json — เก็บว่าแต่ละ capability แก้ปัญหาอะไรจริง ไม่ใช่ feature list getProblem() คืน undefined สำหรับ id ที่ไม่มีจริง ไม่เดา",
      "exports": [
        "ProblemEntry",
        "ProblemsRegistry",
        "getProblem",
        "listProblems",
        "loadProblemsRegistry"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/decisions.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Decision Registry loader (owner, 2026-08-06) — reads registry/decisions.json, the real record of WHY this system was built the way it is (reason, evidence, and rejected alternatives for each real design decision), not just what it is. getDecision(id) returns undefined for any id not actually recorded — never fabricates a reason. Same data-not-UI principle as classification.ts/standards.ts/problems.ts.",
      "purpose_th": "ตัวโหลด Decision Registry จริงจาก registry/decisions.json — เก็บเหตุผล หลักฐาน และทางเลือกที่ถูกปฏิเสธของแต่ละการตัดสินใจออกแบบจริง getDecision() คืน undefined สำหรับ id ที่ไม่มีจริง ไม่เดา",
      "exports": [
        "DecisionEntry",
        "DecisionsRegistry",
        "getDecision",
        "listDecisions",
        "loadDecisionsRegistry"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/queueRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Production Queue Runtime (owner, 2026-08-06, Software Factory Step 3) — the real Job store connecting the Editor's Save path and the Terminal's Execution Runtime into one pipeline: Editor → Save → Create Job → Queue → Execution Runtime → Result → History. recordCompletedJob() is called by file/route.ts right after a real GET/PUT completes (OPEN_FILE/SAVE_FILE). createRunCommandJob() calls the real executionRuntime.ts's startRun() directly and mirrors that run's real event stream onto the Job via subscribeToRunEvents() — never a reimplementation of process execution. Real Duplicate Job Protection (one in-flight job per owner+type+key), real ownership checks (JOB_NOT_OWNED), and real JOB_CREATED/JOB_STARTED/JOB_FINISHED/JOB_FAILED/JOB_CANCELLED events.",
      "purpose_th": "Production Queue Runtime (Phase Step 3) — เก็บ Job จริงที่เชื่อม Editor Save และ Terminal Execution Runtime เป็นสายพานเดียว recordCompletedJob() ถูกเรียกจริงหลัง GET/PUT ไฟล์สำเร็จ createRunCommandJob() เรียก startRun() จริงและ mirror event ของ run นั้นมาที่ Job ตรวจ ownership จริง ป้องกัน job ซ้ำ (in-flight) และสร้าง event จริงทุกการเปลี่ยนสถานะ",
      "exports": [
        "Job",
        "JobEvent",
        "JobEventType",
        "JobStatus",
        "QueueError",
        "__debugInFlightKeys",
        "__debugJobCount",
        "cancelJob",
        "clearFinishedJobs",
        "createRunCommandJob",
        "finalizeBuildJob",
        "finalizeDeploymentJob",
        "finalizeOperationsJob",
        "finalizeReleaseJob",
        "finalizeReviewJob",
        "finalizeTestJob",
        "finalizeUiInspectionJob",
        "finalizeWorkerInvokeJob",
        "getJob",
        "getJobEvents",
        "listJobs",
        "recordCompletedJob",
        "retryJob",
        "startBuildJob",
        "startDeploymentJob",
        "startOperationsJob",
        "startReleaseJob",
        "startReviewJob",
        "startTestJob",
        "startUiInspectionJob",
        "startWorkerInvokeJob"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/queueRegistry.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Production Queue — Job Type Registry (owner, 2026-08-06) — declares the real job types the Production Queue accepts (OPEN_FILE, SAVE_FILE, RUN_COMMAND, TYPE_CHECK, TEST, BUILD, CUSTOM). BUILD/TEST/CUSTOM are registered but deliberately NOT runnable this phase (queueRuntime.ts rejects them) — running build/test as a plain RUN_COMMAND job already works today via the existing Execution Runtime, a different, already-real path. `factory` links each job type to its real owner in registry/factory-registry.json (Phase 1.1).",
      "purpose_th": "Registry ประเภท Job ของ Production Queue จริง (OPEN_FILE/SAVE_FILE/RUN_COMMAND/TYPE_CHECK/TEST/BUILD/CUSTOM) — BUILD/TEST/CUSTOM ลงทะเบียนไว้แต่ยังรันไม่ได้ในเฟสนี้ (ตั้งใจ) เชื่อมแต่ละประเภทกับ Factory เจ้าของจริงใน registry/factory-registry.json",
      "exports": [
        "JOB_TYPE_REGISTRY",
        "JobType",
        "JobTypeDefinition",
        "getJobTypeDefinition",
        "listJobTypes"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/inspectionRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real Inspection Pipeline Runtime (owner, 2026-08-06, Software Factory Step 4). Editor Save / Terminal Run → real Inspection Record, evidence-based, never fabricated. Reuses the real TypeScript compiler for SYNTAX_CHECK/IMPORT_CHECK, executionRuntime.ts's real startRun()/subscribeToRunEvents() for TYPE_DIAGNOSTIC and RUN_COMMAND-attached inspections (never a second process), fsSecurity.ts's resolveSafeRelativePath for SECURITY_POLICY_CHECK, and registry/module-registry.json + registry/architecture-book.json + registry/rule-coverage.json for REGISTRY_CHECK/DEPENDENCY_CHECK/GOVERNANCE_CHECK. Inspection never writes to a source file, never cancels a Save, never commits, never deploys.",
      "purpose_th": "Real Inspection Pipeline Runtime (Step 4) — Save/Run คำสั่ง → Inspection Record จริง ใช้ TypeScript compiler จริงตรวจ syntax/import ใช้ Execution Runtime จริงสำหรับ TYPE_DIAGNOSTIC (ไม่สร้าง process ซ้ำ) ใช้ fsSecurity จริงตรวจ security policy และใช้ registry จริงตรวจ registry/dependency/governance ไม่แก้ไฟล์ ไม่ commit ไม่ deploy",
      "exports": [
        "Finding",
        "InspectionError",
        "InspectionEvent",
        "InspectionEventType",
        "InspectionRecord",
        "InspectionStatus",
        "Severity",
        "UiInspectionHandle",
        "__debugInspectionCount",
        "attachInspectionToRun",
        "cancelInspection",
        "createInspection",
        "createUiInspectionHandle",
        "getInspection",
        "getInspectionEvents",
        "inspectionTypeForCommand",
        "isFindingStale",
        "listInspections",
        "listInspectionsForJob",
        "runContractCheck",
        "runDependencyCheck",
        "runFactoryCompletionCheck",
        "runFactoryWorkspaceCheck",
        "runGlobalFactoryCheck",
        "runGovernanceCheck",
        "runImportCheck",
        "runOperationsCheck",
        "runRegistryCheck",
        "runSecurityPolicyCheck",
        "runSyntaxCheck",
        "runTypeDiagnostic"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/inspectionRegistry.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real Inspection Pipeline — Inspection Type Registry (owner, 2026-08-06, Software Factory Step 4). Declares the 8 minimum inspection types (SYNTAX_CHECK, TYPE_DIAGNOSTIC, IMPORT_CHECK, CONTRACT_CHECK, REGISTRY_CHECK, DEPENDENCY_CHECK, GOVERNANCE_CHECK, SECURITY_POLICY_CHECK), each pointing at a real tool/file already in this repo (never guessed). CONTRACT_CHECK is honestly registered NOT_IMPLEMENTED — no generic contract validator exists yet.",
      "purpose_th": "Real Inspection Pipeline — ทะเบียนประเภทการตรวจสอบจริง (Step 4) กำหนดประเภทขั้นต่ำ 8 ประเภท แต่ละประเภทอ้างอิงเครื่องมือ/ไฟล์จริงในระบบ CONTRACT_CHECK ลงทะเบียนเป็น NOT_IMPLEMENTED อย่างซื่อสัตย์เพราะยังไม่มี Contract Validator จริง",
      "exports": [
        "INSPECTION_TYPE_REGISTRY",
        "InspectionScope",
        "InspectionStatus2",
        "InspectionType",
        "InspectionTypeDefinition",
        "getInspectionTypeDefinition",
        "listInspectionTypes"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/governanceRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Governance Enforcement Runtime (owner, 2026-08-06, Software Factory Step 4.5). Turns registry/CONSTITUTION.json + registry/rule-coverage.json into a live, queryable machine — every rule gets exactly one real status (ENFORCED/DECLARED_NOT_ENFORCED/NOT_IMPLEMENTED/DEPRECATED/GHOST/UNKNOWN), computed from real fs.existsSync checks against each enforced_by citation, never guessed or cached stale. Also computes Ghost/Duplicate/Orphan detection, Factory Governance (join with factory-mapping.json), and a bounded real Governance Event log (RULE_VERIFIED/RULE_FAILED/RULE_DECLARED/RULE_UNKNOWN/RULE_GHOST/RULE_DEPRECATED).",
      "purpose_th": "Governance Enforcement Runtime (Step 4.5) — คำนวณสถานะจริงของทุก Rule จาก CONSTITUTION.json + rule-coverage.json ตรวจไฟล์จริงบน disk ไม่เดา ไม่ cache ค่าเก่า มี Ghost/Duplicate/Orphan detection, Factory Governance, และ Governance Event log จริง",
      "exports": [
        "CoverageSummary",
        "FactoryGovernance",
        "GhostFinding",
        "GovernanceEvent",
        "GovernanceEventType",
        "RuleRecord",
        "RuleSource",
        "RuleStatus",
        "__debugClearCache",
        "__debugGovernanceEventCount",
        "computeAllRules",
        "computeCoverageSummary",
        "computeFactoryGovernance",
        "findGhostFindings",
        "getRule",
        "listGovernanceEvents",
        "listRulesByStatus",
        "listRulesCitingFile",
        "runGovernanceVerification"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/artifactRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Artifact Pipeline & Evidence Warehouse Runtime (owner, 2026-08-06, Software Factory Step 5). The real, immutable output store for every real producer (SAVE_FILE, RUN_COMMAND, Inspection, Governance, Factory/Architecture/Registry builders). Computes checksum/version, tracks parent/child lineage, attaches only real, verified Evidence (never fabricated), and reports Integrity findings (checksum/broken link/duplicate/orphan) without ever auto-fixing.",
      "purpose_th": "Artifact Pipeline & Evidence Warehouse Runtime (Step 5) — คลังชิ้นงานจริงแบบ immutable มี checksum/version/lineage จริง Evidence ต้องตรวจสอบได้จริงเท่านั้น ตรวจ Integrity โดยไม่แก้ไขอัตโนมัติ",
      "exports": [
        "ArtifactError",
        "ArtifactEvent",
        "ArtifactEventType",
        "ArtifactRecord",
        "ArtifactStatus",
        "EvidenceKind",
        "EvidenceRef",
        "IntegrityFinding",
        "LineageNode",
        "__debugArtifactCount",
        "__debugArtifactEventCount",
        "attachEvidence",
        "checkIntegrity",
        "computeLineage",
        "createArchitectureResultArtifact",
        "createBuildArtifact",
        "createConfigChangeArtifact",
        "createDeploymentArtifact",
        "createEditorSaveArtifact",
        "createExecutionResultArtifact",
        "createFactoryResultArtifact",
        "createGlobalFactoryArtifact",
        "createGovernanceResultArtifact",
        "createInspectionResultArtifact",
        "createOperationsArtifact",
        "createQueueJobArtifact",
        "createRegistryResultArtifact",
        "createReleaseArtifact",
        "createReviewArtifact",
        "createRuntimeBehaviorArtifact",
        "createSettingChangedArtifact",
        "createSettingReloadedArtifact",
        "createTestArtifact",
        "createUiInspectionArtifact",
        "createValidationResultArtifact",
        "getArtifact",
        "getArtifactBody",
        "getChildren",
        "getEvidence",
        "getParents",
        "linkArtifacts",
        "listArtifactEvents",
        "listArtifacts",
        "regenerateArtifact"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/artifactRegistry.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Artifact Pipeline — Artifact Type Registry (owner, 2026-08-06, Software Factory Step 5). Declares 12 real artifact types, each pointing at a real producer already built in Steps 3/4/4.5 (Production Queue, Execution Runtime, Inspection Pipeline, Governance Runtime, Factory/Architecture/Registry builders). BUILD_OUTPUT/TEST_RESULT/CUSTOM are honestly NOT_IMPLEMENTED — no real producer exists since this step forbids Build/Test Center.",
      "purpose_th": "Artifact Pipeline — ทะเบียนประเภทชิ้นงานจริง (Step 5) 12 ประเภท แต่ละประเภทอ้างอิง producer จริงจาก Step 3/4/4.5 BUILD_OUTPUT/TEST_RESULT/CUSTOM ลงทะเบียนเป็น NOT_IMPLEMENTED อย่างซื่อสัตย์",
      "exports": [
        "ARTIFACT_TYPE_REGISTRY",
        "ArtifactFormat",
        "ArtifactRegistrationStatus",
        "ArtifactType",
        "ArtifactTypeDefinition",
        "getArtifactTypeDefinition",
        "listArtifactTypes"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/viewportRegistry.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Viewport Profile Registry (owner, 2026-08-06, Software Factory Step 6) — 9 real device viewport profiles (width/height/deviceScaleFactor/isMobile/hasTouch/orientation), single source of truth reused by the Browser Inspection Runtime and every UI Inspection API route.",
      "purpose_th": "Viewport Profile Registry (Step 6) — 9 viewport จริง ใช้ร่วมกันทั้งระบบ ไม่ hardcode กระจาย",
      "exports": [
        "VIEWPORT_PROFILE_REGISTRY",
        "ViewportProfile",
        "getViewportProfile",
        "listViewportProfiles"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/uiInspectionCapability.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "UI Inspection Capability Declaration (owner, 2026-08-06, Software Factory Step 6) — the DNA OS-wide honest capability record for UI_INSPECTION, status computed live from the real Inspection Type Registry (never hand-claimed).",
      "purpose_th": "UI Inspection Capability Declaration (Step 6) — สถานะคำนวณสดจาก Inspection Type Registry จริง",
      "exports": [
        "CapabilityDeclaration",
        "CapabilityMaturity",
        "getUiInspectionCapability"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/targetPolicy.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "UI Inspection Target Policy (owner, 2026-08-06, Software Factory Step 6) — the real SSRF/private-network/protocol gate every URL the Browser Inspection Runtime opens must pass: real DNS resolution + private/reserved IP range checks, real app/**/page.tsx route validation, real host allowlist for DEPLOYED_URL.",
      "purpose_th": "UI Inspection Target Policy (Step 6) — ป้องกัน SSRF/private network จริงก่อนเปิดหน้าเว็บ",
      "exports": [
        "TargetContract",
        "TargetPolicyError",
        "TargetType",
        "isRegisteredRoute",
        "resolveCurrentPreviewOrigin",
        "validateTarget"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/browserInspectionRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Browser Inspection Runtime (owner, 2026-08-06, Software Factory Step 6) — real Chromium via Playwright, captures real DOM/CSSOM/computed-style/layout/accessibility/network evidence, evaluates real UI Inspection Rules, produces real Inspection Records + Artifacts through the existing Inspection/Artifact Pipelines. Never AI-vision judgment.",
      "purpose_th": "Browser Inspection Runtime (Step 6) — Chromium จริงผ่าน Playwright ตรวจ UI จากหลักฐานโครงสร้างจริง ไม่ใช้ AI ตัดสิน",
      "exports": [
        "CaptureResult",
        "DomNode",
        "ResourceEvent",
        "RuleFinding",
        "UiInspectionError",
        "UiScanRequest",
        "UiScanResult",
        "__debugActiveSessionCount",
        "activeCountGlobal",
        "annotateScreenshot",
        "cancelUiInspectionScan",
        "captureDom",
        "getScanRecord",
        "listScanRecords",
        "ruleAccessibility",
        "ruleColorContrast",
        "ruleDomStructure",
        "ruleOutsideViewport",
        "ruleOverflow",
        "ruleOverlap",
        "ruleResourceFailure",
        "ruleSmallTarget",
        "ruleTextClipped",
        "runUiInspectionScan"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/reviewRegistry.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Review Check Registry (owner, 2026-08-06, Software Factory Step 7) — declares the 16 real Review Check definitions (CHANGE_SCOPE_CHECK through API_COMPATIBILITY_CHECK) with real implementation/evidenceSource/blocking/severityPolicy metadata; only CONTRACT_IMPACT_CHECK is honestly NOT_IMPLEMENTED (no generic repo-wide contract validator exists). Never a second Check registry.",
      "purpose_th": "Review Check Registry (owner, 2026-08-06, Software Factory Step 7) — ประกาศ Review Check จริง 16 รายการ (CHANGE_SCOPE_CHECK ถึง API_COMPATIBILITY_CHECK) พร้อม metadata จริง implementation/evidenceSource/blocking/severityPolicy มีเพียง CONTRACT_IMPACT_CHECK ที่เป็น NOT_IMPLEMENTED จริง (ยังไม่มี contract validator ทั่วทั้ง repo) ไม่ใช่ Registry ที่สอง",
      "exports": [
        "REVIEW_CHECK_REGISTRY",
        "ReviewCheckDefinition",
        "ReviewCheckId",
        "ReviewCheckStatus",
        "ReviewScope",
        "getReviewCheckDefinition",
        "listReviewChecks"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/changeSetRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Change Set Runtime (owner, 2026-08-06, Software Factory Step 7) — the real Code Review Pipeline engine: collects real changed files/diffs via gitReadOnly.ts, computes real Change Impact from architecture-book.json/factory-mapping.json, runs the 16 real Review Checks, aggregates real Inspection/UI Inspection/Governance/Security/API/Migration findings, computes real deterministic Risk, and records real Review Decisions. Read-only against Source Control — never mutates Git state.",
      "purpose_th": "Change Set Runtime (owner, 2026-08-06, Software Factory Step 7) — เอนจินจริงของ Code Review Pipeline: รวบรวมไฟล์ที่เปลี่ยนจริง/diff จริงผ่าน gitReadOnly.ts, คำนวณ Change Impact จริงจาก architecture-book.json/factory-mapping.json, รัน Review Check จริง 16 รายการ, รวมผล Inspection/UI Inspection/Governance/Security/API/Migration จริง, คำนวณ Risk จริงแบบ deterministic และบันทึก Review Decision จริง Read Only ต่อ Source Control — ไม่เปลี่ยน Git state",
      "exports": [
        "ChangeSet",
        "ChangeSetError",
        "ChangeSetEvent",
        "ChangeSetEventType",
        "ChangeSetStatus",
        "DiffFile",
        "FileImpact",
        "ReviewDecisionRecord",
        "ReviewFinding",
        "Severity",
        "__debugChangeSetCount",
        "__debugChangeSetEventCount",
        "createChangeSet",
        "getChangeSet",
        "listChangeSetEvents",
        "listChangeSets",
        "markStaleIfChanged",
        "recordDecision",
        "refreshChangeSet",
        "runReview",
        "verifyEvidenceReference"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/testRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Test Pipeline & Quality Assurance Runtime (owner, 2026-08-06, Software Factory Step 8) — the real engine: runs every real IMPLEMENTED Test Type via the existing Execution Runtime (command-based) or a real, bounded static scan (ROUTE_AUTH_TEST/REGISTRY_TEST/SECURITY_TEST), aggregates real results, applies the real Blocking Policy, produces real TEST_RUN/TEST_REPORT/TEST_SUMMARY/TEST_LOG/TEST_COVERAGE/TEST_FAILURE/TEST_EVIDENCE Artifacts. Read-only against Source Control and Source Code — never Build, never Git Write, never Auto-Fix.",
      "purpose_th": "Test Pipeline & Quality Assurance Runtime (owner, 2026-08-06, Software Factory Step 8) — เอนจินจริง: รัน Test Type จริงที่ IMPLEMENTED ทุกตัวผ่าน Execution Runtime เดิม (แบบสั่งคำสั่งจริง) หรือ static scan จริงที่มีขอบเขตชัดเจน (ROUTE_AUTH_TEST/REGISTRY_TEST/SECURITY_TEST) รวมผลจริง บังคับใช้ Blocking Policy จริง ผลิต Artifact จริง TEST_RUN/TEST_REPORT/TEST_SUMMARY/TEST_LOG/TEST_COVERAGE/TEST_FAILURE/TEST_EVIDENCE Read Only ต่อ Source Control และ Source Code — ไม่ Build ไม่เขียน Git ไม่ Auto-Fix",
      "exports": [
        "TestPipelineError",
        "TestResult",
        "TestResultStatus",
        "TestRun",
        "TestRunEvent",
        "TestRunEventType",
        "TestRunStatus",
        "__debugTestRunCount",
        "__debugTestRunEventCount",
        "createTestRun",
        "getTestRun",
        "listTestRunEvents",
        "listTestRuns",
        "rerunTestRun"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/testRegistry.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Test Type Registry (owner, 2026-08-06, Software Factory Step 8) — declares the 15 real Test Types (TYPESCRIPT_CHECK through CUSTOM_TEST) with real executionMode/commandId/evidenceSource/blocking metadata; UNIT_TEST/INTEGRATION_TEST/API_TEST/PERFORMANCE_SMOKE_TEST/CUSTOM_TEST are honestly NOT_IMPLEMENTED (no real harness exists in this repo). Never a second Test Type registry.",
      "purpose_th": "Test Type Registry (owner, 2026-08-06, Software Factory Step 8) — ประกาศ Test Type จริง 15 รายการ (TYPESCRIPT_CHECK ถึง CUSTOM_TEST) พร้อม metadata จริง executionMode/commandId/evidenceSource/blocking มี UNIT_TEST/INTEGRATION_TEST/API_TEST/PERFORMANCE_SMOKE_TEST/CUSTOM_TEST เป็น NOT_IMPLEMENTED จริง (ยังไม่มี harness จริงในโปรเจกต์นี้) ไม่ใช่ Registry ที่สอง",
      "exports": [
        "TEST_TYPE_REGISTRY",
        "TestExecutionMode",
        "TestTypeDefinition",
        "TestTypeId",
        "TestTypeStatus",
        "getTestTypeDefinition",
        "listTestSuites",
        "listTestTypes"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/buildRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real Build Pipeline & Reproducible Build Artifacts Runtime (owner, 2026-08-06, Software Factory Step 9) — validates Build Requests, evaluates real Preconditions against Change Set/Test Run/Registry/Governance/Git state, runs the real `next build` via the Execution Runtime, computes real deterministic Source Fingerprints, classifies real workspace mutations, builds a real Build Manifest + Output Inventory + Integrity Report from real output, and performs a real, honest two-run Reproducibility Check. Read-only against Source Control and Source Code — never Build's own Git write, never Deploy, never auto-fix.",
      "purpose_th": "Real Build Pipeline & Reproducible Build Artifacts Runtime (owner, 2026-08-06, Software Factory Step 9) — ตรวจ Build Request จริง ประเมิน Preconditions จริงต่อ Change Set/Test Run/Registry/Governance/Git state รัน `next build` จริงผ่าน Execution Runtime คำนวณ Source Fingerprint จริงแบบ deterministic จำแนกการเปลี่ยนแปลง workspace จริง สร้าง Build Manifest/Output Inventory/Integrity Report จริงจาก output จริง และตรวจ Reproducibility จริงแบบซื่อสัตย์จากสองรอบ Build Read Only ต่อ Source Control และ Source Code — ไม่เขียน Git ไม่ Deploy ไม่ Auto-Fix",
      "exports": [
        "BuildDecisionRecord",
        "BuildEvent",
        "BuildEventType",
        "BuildFinding",
        "BuildGateReport",
        "BuildManifest",
        "BuildPipelineError",
        "BuildRequest",
        "BuildRun",
        "BuildRunStatus",
        "GateResult",
        "GateStatus",
        "IntegrityStatus",
        "MigrationConflict",
        "MigrationDependencyEdge",
        "MigrationIntegrityReport",
        "MigrationLineageEntry",
        "MigrationRecord",
        "OutputFileRecord",
        "PathClass",
        "RegistryGateAnalysis",
        "ReproducibilityComparison",
        "ReproducibilityStatus",
        "__debugBuildEventCount",
        "__debugBuildRunCount",
        "__debugSourceFingerprintComponents",
        "__testExecuteBuildRunDirect",
        "analyzeMigrationIntegrity",
        "analyzeRegistryGateOutput",
        "cancelBuildRun",
        "compareBuildRuns",
        "computeBuildGateReport",
        "createBuildRequest",
        "explainBuildDecision",
        "getBuildRun",
        "listBuildEvents",
        "listBuildRuns",
        "refreshStaleness",
        "rerunBuildRun"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/buildRegistry.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Build Type Registry & Environment Profile Registry (owner, 2026-08-06, Software Factory Step 9) — declares the 11 real Build Types (NEXT_PRODUCTION_BUILD through CUSTOM_BUILD) and 3 real Environment Profiles (LOCAL_PRODUCTION_BUILD implemented; CI_PRODUCTION_BUILD/VERCEL_COMPATIBILITY_CHECK honestly COMPATIBILITY_ONLY — no real runner reachable). Only CUSTOM_BUILD is NOT_IMPLEMENTED.",
      "purpose_th": "Build Type Registry & Environment Profile Registry (owner, 2026-08-06, Software Factory Step 9) — ประกาศ Build Type จริง 11 รายการ (NEXT_PRODUCTION_BUILD ถึง CUSTOM_BUILD) และ Environment Profile จริง 3 รายการ (LOCAL_PRODUCTION_BUILD ใช้งานจริง; CI_PRODUCTION_BUILD/VERCEL_COMPATIBILITY_CHECK เป็น COMPATIBILITY_ONLY อย่างซื่อสัตย์ — ไม่มี runner จริงที่เข้าถึงได้) มีเพียง CUSTOM_BUILD ที่ NOT_IMPLEMENTED",
      "exports": [
        "BUILD_TYPE_REGISTRY",
        "BuildExecutionMode",
        "BuildTypeDefinition",
        "BuildTypeId",
        "BuildTypeStatus",
        "ENVIRONMENT_PROFILE_REGISTRY",
        "EnvironmentProfileDefinition",
        "EnvironmentProfileId",
        "EnvironmentProfileStatus",
        "getBuildTypeDefinition",
        "getEnvironmentProfileDefinition",
        "listBuildTypes",
        "listEnvironmentProfiles"
      ],
      "status": "active"
    },
    "scripts/build-gate-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Build Gate Integrity & Pre-Release Blocker Resolution Regression Suite (owner, 2026-08-07, Software Factory Step 9.5) — verifies the real Build Gate Report (10 real gates), Registry Gate false-positive root-cause analysis, real repo-wide Migration Integrity analysis, and deterministic Build Decision explainability against this repo's actual live state.",
      "purpose_th": "Build Gate Integrity & Pre-Release Blocker Resolution Regression Suite (owner, 2026-08-07, Software Factory Step 9.5) — ตรวจสอบ Build Gate Report จริง (10 gate จริง), การวิเคราะห์ root cause ของ Registry Gate false positive, การวิเคราะห์ Migration Integrity แบบทั้ง repo จริง และความสามารถอธิบาย Build Decision แบบ deterministic ต่อสถานะจริงของ repo นี้",
      "exports": [
        "explainBuildDecision"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/releaseRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Release Pipeline, Capability Packaging & Operational Readiness Runtime (owner, 2026-08-07, Software Factory Step 10) — real Release Candidate/Validation/Capability Packaging (from registry/capability-registry.json's real 202 capabilities)/Approval/Operational Readiness, reusing buildRuntime.ts/changeSetRuntime.ts/testRuntime.ts/governanceRuntime.ts/artifactRuntime.ts/queueRuntime.ts exactly. Never Deploy, never Git Write.",
      "purpose_th": "Release Pipeline, Capability Packaging & Operational Readiness Runtime (owner, 2026-08-07, Software Factory Step 10) — Release Candidate/Validation/Capability Packaging จริง (จาก registry/capability-registry.json 202 capability จริง)/Approval/Operational Readiness จริง ใช้ Runtime เดิมทั้งหมด ไม่ Deploy ไม่เขียน Git",
      "exports": [
        "CapabilityPackage",
        "OperationalReadinessReport",
        "PackageIntegrityResult",
        "ReadinessDimension",
        "ReleaseCandidate",
        "ReleaseDecisionRecord",
        "ReleasePipelineError",
        "ReleaseRun",
        "ReleaseRunStatus",
        "ReleaseValidationResult",
        "__debugReleaseRunCount",
        "checkPackageIntegrity",
        "computeOperationalReadiness",
        "createReleaseRequest",
        "explainReleaseDecision",
        "getReleaseRun",
        "listReleaseRuns",
        "packageCapabilities",
        "rerunRelease"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/releaseRegistry.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Release Pipeline — Release Stage Registry (owner, 2026-08-07, Software Factory Step 10) — declares the 6 real Release Stages (BUILD through OPERATIONAL_READY), each reusing a real, already-built Runtime from Steps 2-9.5 — never a new Runtime.",
      "purpose_th": "Release Pipeline — Release Stage Registry (owner, 2026-08-07, Software Factory Step 10) — ประกาศ Release Stage จริง 6 ขั้น (BUILD ถึง OPERATIONAL_READY) แต่ละขั้นใช้ Runtime จริงที่มีอยู่แล้วจาก Step 2-9.5 ไม่สร้าง Runtime ใหม่",
      "exports": [
        "RELEASE_STAGE_REGISTRY",
        "ReleaseStage",
        "ReleaseStageDefinition",
        "ReleaseStageStatus",
        "getReleaseStageDefinition",
        "listReleaseStages"
      ],
      "status": "active"
    },
    "scripts/readiness-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Operational Readiness Regression Suite (owner, 2026-08-07, Software Factory Step 10) — verifies computeOperationalReadiness() against real registry/business-coverage.json, registry/AI_REGISTRY.json, registry/infrastructure.json, registry/factory-summary.json.",
      "purpose_th": "Operational Readiness Regression Suite (owner, 2026-08-07, Software Factory Step 10) — ตรวจ computeOperationalReadiness() ต่อ registry/business-coverage.json, registry/AI_REGISTRY.json, registry/infrastructure.json, registry/factory-summary.json จริง",
      "exports": [
        "computeOperationalReadiness",
        "explainReleaseDecision"
      ],
      "status": "active"
    },
    "scripts/package-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Capability Packaging Regression Suite (owner, 2026-08-07, Software Factory Step 10) — verifies packageCapabilities()/checkPackageIntegrity() against registry/capability-registry.json's real, frozen 202 capabilities.",
      "purpose_th": "Capability Packaging Regression Suite (owner, 2026-08-07, Software Factory Step 10) — ตรวจ packageCapabilities()/checkPackageIntegrity() ต่อ capability จริง 202 รายการใน registry/capability-registry.json",
      "exports": [
        "checkPackageIntegrity",
        "packageCapabilities"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/openCapabilityArchitecture.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Open Capability Architecture Foundation (owner, 2026-08-07, Software Factory Step 10, Phase 9) — real contracts for a future Community/Country/Business/Legal Capability ecosystem: real Review Process, Evidence Requirements, Factory Acceptance Rules. Structure only — no real submission path exists yet.",
      "purpose_th": "Open Capability Architecture Foundation (owner, 2026-08-07, Software Factory Step 10, Phase 9) — สัญญาจริงสำหรับ Community/Country/Business/Legal Capability ในอนาคต: Review Process จริง, Evidence Requirements, Factory Acceptance Rules โครงสร้างเท่านั้น ยังไม่มีช่องทางส่งจริง",
      "exports": [
        "BusinessCapabilityContract",
        "CapabilityOrigin",
        "CommunityCapabilityContract",
        "CountryCapabilityContract",
        "EVIDENCE_REQUIREMENTS",
        "EvidenceRequirement",
        "FACTORY_ACCEPTANCE_RULES",
        "FactoryAcceptanceRule",
        "LegalCapabilityContract",
        "REVIEW_PROCESS",
        "ReviewProcessStep",
        "getOpenCapabilityArchitectureStatus"
      ],
      "status": "active",
      "entry_point": true,
      "known_gap_ref": "TASK-041"
    },
    "app/api/admin/ide/_lib/documentLifecycleConstitution.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Document Lifecycle Constitution (owner, 2026-08-07, Software Factory Step 10, Phase 8) — real, typed policy contracts (Classification/Retention/Evidence/Compression/Deduplication/Archive/Legal Retention/Recovery) every real document-producing Capability would have to satisfy. Constitution only, not an engine — every policy honestly DECLARED_NOT_ENFORCED or NOT_IMPLEMENTED.",
      "purpose_th": "Document Lifecycle Constitution (owner, 2026-08-07, Software Factory Step 10, Phase 8) — สัญญา policy จริงแบบมี type (Classification/Retention/Evidence/Compression/Deduplication/Archive/Legal Retention/Recovery) ที่ Capability สร้างเอกสารในอนาคตต้องทำตาม เป็น Constitution เท่านั้นไม่ใช่ Engine ทุก policy เป็น DECLARED_NOT_ENFORCED หรือ NOT_IMPLEMENTED อย่างซื่อสัตย์",
      "exports": [
        "ArchivePolicy",
        "CompressionPolicy",
        "DOCUMENT_LIFECYCLE_CONSTITUTION",
        "DeduplicationPolicy",
        "DocumentCapabilityContract",
        "DocumentClassificationPolicy",
        "EvidencePolicy",
        "LegalRetentionPolicy",
        "PolicyStatus",
        "RecoveryPolicy",
        "RetentionPolicy",
        "getDocumentLifecycleConstitution"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/countryPackageRegistry.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Country Package Foundation (owner, 2026-08-07, Software Factory Step 10, Phase 7) — real TypeScript contracts for a future Country Package (Legal/Tax/Document/Business Rules/Localization/Capability Extension). Framework only — real, empty registry, no real Country Package exists yet.",
      "purpose_th": "Country Package Foundation (owner, 2026-08-07, Software Factory Step 10, Phase 7) — สัญญา TypeScript จริงสำหรับ Country Package ในอนาคต (Legal/Tax/Document/Business Rules/Localization/Capability Extension) เป็น Framework เท่านั้น registry ว่างจริง ยังไม่มี Country Package จริง",
      "exports": [
        "BusinessRulesPackageContract",
        "COUNTRY_PACKAGE_REGISTRY",
        "CapabilityExtensionPackageContract",
        "CountryMetadata",
        "CountryPackage",
        "DocumentPackageContract",
        "LegalPackageContract",
        "LocalizationPackageContract",
        "TaxPackageContract",
        "getCountryPackage",
        "getCountryPackageFrameworkStatus",
        "listCountryPackages"
      ],
      "status": "active"
    },
    "scripts/release-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Release Pipeline, Capability Packaging & Operational Readiness Regression Suite (owner, 2026-08-07, Software Factory Step 10) — verifies the real, full Release Pipeline against this repo's actual live state, including one real `next build` invocation.",
      "purpose_th": "Release Pipeline, Capability Packaging & Operational Readiness Regression Suite (owner, 2026-08-07, Software Factory Step 10) — ตรวจ Release Pipeline จริงครบวงจรต่อสถานะจริงของ repo นี้ รวมการรัน `next build` จริงหนึ่งครั้ง",
      "exports": [],
      "status": "active"
    },
    "scripts/compatibility-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Compatibility Regression Suite (owner, 2026-08-07, Software Factory Step 10) — verifies Capability Package compatibility is always honestly UNKNOWN and Package Dependency references resolve within the real package set.",
      "purpose_th": "Compatibility Regression Suite (owner, 2026-08-07, Software Factory Step 10) — ตรวจ compatibility ของ Capability Package เป็น UNKNOWN อย่างซื่อสัตย์เสมอ และ Package Dependency อ้างอิงถูกต้องภายใน package set จริง",
      "exports": [],
      "status": "active"
    },
    "scripts/country-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Country Package Foundation Regression Suite (owner, 2026-08-07, Software Factory Step 10, Phase 7) — verifies the real Country Package framework contracts honestly report NOT_IMPLEMENTED with 0 real registered countries.",
      "purpose_th": "Country Package Foundation Regression Suite (owner, 2026-08-07, Software Factory Step 10, Phase 7) — ตรวจ Country Package framework จริงรายงาน NOT_IMPLEMENTED อย่างซื่อสัตย์เมื่อยังไม่มีประเทศจริงลงทะเบียน",
      "exports": [],
      "status": "active"
    },
    "scripts/document-lifecycle-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Document Lifecycle Constitution Regression Suite (owner, 2026-08-07, Software Factory Step 10, Phase 8) — verifies every real Document Lifecycle policy honestly reports DECLARED_NOT_ENFORCED or NOT_IMPLEMENTED, never a fabricated ENFORCED.",
      "purpose_th": "Document Lifecycle Constitution Regression Suite (owner, 2026-08-07, Software Factory Step 10, Phase 8) — ตรวจทุก policy จริงของ Document Lifecycle รายงาน DECLARED_NOT_ENFORCED หรือ NOT_IMPLEMENTED อย่างซื่อสัตย์ ไม่เดาว่า ENFORCED",
      "exports": [],
      "status": "active"
    },
    "engine.ts": {
      "owner": "engine.ts",
      "layer": "engine.ts",
      "purpose": "Real, genuinely EMPTY file (0 bytes) at the workspace root — a real orphan file, reported honestly here and in the Step 10.5 Factory Completion Report's Source Structure audit. Never deleted per this Factory's file-preservation policy.",
      "purpose_th": "Real, genuinely EMPTY file (0 bytes) at the workspace root — a real orphan file, reported honestly here and in the Step 10.5 Factory Completion Report's Source Structure audit. Never deleted per this Factory's file-preservation policy.",
      "exports": [],
      "status": "active",
      "archival_status": "ARCHIVED",
      "archived_knowledge_ref": "[AK-026]"
    },
    "scripts/watch-registry.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real file-watcher that re-runs sync-registry.ts/build-arch-book.ts automatically on real source changes (npm run watch).",
      "purpose_th": "Real file-watcher that re-runs sync-registry.ts/build-arch-book.ts automatically on real source changes (npm run watch).",
      "exports": [],
      "status": "active"
    },
    "scripts/ui-inspection-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real UI Inspection Capability & Browser Design Intelligence regression suite (Step 6) — npm run ui-inspection:test.",
      "purpose_th": "Real UI Inspection Capability & Browser Design Intelligence regression suite (Step 6) — npm run ui-inspection:test.",
      "exports": [],
      "status": "active"
    },
    "scripts/test-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real Test Pipeline & Quality Assurance Runtime regression suite (Step 8) — npm run test:test.",
      "purpose_th": "Real Test Pipeline & Quality Assurance Runtime regression suite (Step 8) — npm run test:test.",
      "exports": [],
      "status": "active"
    },
    "scripts/sync-infrastructure-dependencies.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real script syncing registry/infrastructure.json's real dependency_graph field (npm run sync-infra-deps).",
      "purpose_th": "Real script syncing registry/infrastructure.json's real dependency_graph field (npm run sync-infra-deps).",
      "exports": [],
      "status": "active"
    },
    "scripts/scan-duplicate-files.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real script scanning the real workspace for duplicate-file candidates (npm run duplicates:scan).",
      "purpose_th": "Real script scanning the real workspace for duplicate-file candidates (npm run duplicates:scan).",
      "exports": [],
      "status": "active"
    },
    "scripts/review-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real Code Review Pipeline & Change Set Assembly regression suite (Step 7) — npm run review:test.",
      "purpose_th": "Real Code Review Pipeline & Change Set Assembly regression suite (Step 7) — npm run review:test.",
      "exports": [],
      "status": "active"
    },
    "scripts/new-module.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real scaffold script for registering a new real module into registry/module-registry.json (npm run new-module).",
      "purpose_th": "Real scaffold script for registering a new real module into registry/module-registry.json (npm run new-module).",
      "exports": [],
      "status": "active"
    },
    "scripts/impact-analyzer.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real script analyzing the real blast-radius/impact of a proposed source change against registry/architecture-book.json.",
      "purpose_th": "Real script analyzing the real blast-radius/impact of a proposed source change against registry/architecture-book.json.",
      "exports": [],
      "status": "active"
    },
    "scripts/hardcode-precommit-scan.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real scan implementation for the Hardcode Governance pre-commit guard.",
      "purpose_th": "Real scan implementation for the Hardcode Governance pre-commit guard.",
      "exports": [],
      "status": "active"
    },
    "scripts/hardcode-precommit-hook.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real pre-commit hook implementation for the Hardcode Governance guard (HCG).",
      "purpose_th": "Real pre-commit hook implementation for the Hardcode Governance guard (HCG).",
      "exports": [],
      "status": "active"
    },
    "scripts/governance-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real Governance Enforcement regression suite (Step 4.5) — npm run governance:test.",
      "purpose_th": "Real Governance Enforcement regression suite (Step 4.5) — npm run governance:test.",
      "exports": [],
      "status": "active"
    },
    "scripts/gateway-observe-supabase.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real script observing/reporting real Supabase gateway connectivity (npm run gateway:observe:supabase).",
      "purpose_th": "Real script observing/reporting real Supabase gateway connectivity (npm run gateway:observe:supabase).",
      "exports": [],
      "status": "active"
    },
    "scripts/factory-registry-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real Factory Registry regression suite (Step 2) — npm run factory:test.",
      "purpose_th": "Real Factory Registry regression suite (Step 2) — npm run factory:test.",
      "exports": [],
      "status": "active"
    },
    "scripts/demo-full-pipeline.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real, standalone demo script exercising the real end-to-end Software Factory pipeline (not part of any npm script — a manual demo entry point).",
      "purpose_th": "Real, standalone demo script exercising the real end-to-end Software Factory pipeline (not part of any npm script — a manual demo entry point).",
      "exports": [],
      "status": "active"
    },
    "scripts/demo-full-pipeline-part2.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real, standalone demo script (continuation) exercising the real end-to-end Software Factory pipeline.",
      "purpose_th": "Real, standalone demo script (continuation) exercising the real end-to-end Software Factory pipeline.",
      "exports": [],
      "status": "active"
    },
    "scripts/check-transitional-layers.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real script checking for transitional/legacy architectural layers still present in source (npm run check-transitional-layers).",
      "purpose_th": "Real script checking for transitional/legacy architectural layers still present in source (npm run check-transitional-layers).",
      "exports": [],
      "status": "active"
    },
    "scripts/build-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real Build Pipeline & Reproducible Build Artifacts regression suite (Step 9) — npm run build:test.",
      "purpose_th": "Real Build Pipeline & Reproducible Build Artifacts regression suite (Step 9) — npm run build:test.",
      "exports": [],
      "status": "active"
    },
    "scripts/build-governance-summary.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real Governance Summary generator — writes registry/governance-summary.json (npm run governance:build).",
      "purpose_th": "Real Governance Summary generator — writes registry/governance-summary.json (npm run governance:build).",
      "exports": [],
      "status": "active"
    },
    "scripts/build-factory-registry.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real Factory Registry generator — writes registry/factory-registry.json, factory-mapping.json, factory-summary.json (npm run factory:build).",
      "purpose_th": "Real Factory Registry generator — writes registry/factory-registry.json, factory-mapping.json, factory-summary.json (npm run factory:build).",
      "exports": [],
      "status": "active"
    },
    "scripts/build-code-classification.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real script generating registry/code-classification data (npm run classification:build).",
      "purpose_th": "Real script generating registry/code-classification data (npm run classification:build).",
      "exports": [],
      "status": "active"
    },
    "scripts/backup.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real backup/restore script for registry and workspace state (npm run backup / npm run restore).",
      "purpose_th": "Real backup/restore script for registry and workspace state (npm run backup / npm run restore).",
      "exports": [],
      "status": "active"
    },
    "scripts/artifact-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real Artifact Pipeline & Evidence Warehouse regression suite (Step 5) — npm run artifact:test.",
      "purpose_th": "Real Artifact Pipeline & Evidence Warehouse regression suite (Step 5) — npm run artifact:test.",
      "exports": [],
      "status": "active"
    },
    "scripts/arch-health-report.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real script rendering a human-readable Architecture Health Report from registry/architecture-book.json's real computed data.",
      "purpose_th": "Real script rendering a human-readable Architecture Health Report from registry/architecture-book.json's real computed data.",
      "exports": [],
      "status": "active"
    },
    "scripts/_hcg_unknown_analysis.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real standalone script scanning the real Hardcode Governance decision engine output for UNKNOWN-category findings (masking secret-shaped values) — a diagnostic tool, no npm script entry point.",
      "purpose_th": "Real standalone script scanning the real Hardcode Governance decision engine output for UNKNOWN-category findings (masking secret-shaped values) — a diagnostic tool, no npm script entry point.",
      "exports": [],
      "status": "active"
    },
    "local-runtime/workspace-root-verifier-acceptance-test.ts": {
      "owner": "local-runtime",
      "layer": "local-runtime",
      "purpose": "Real acceptance test verifying WORKSPACE_ROOT resolution is correct across local-runtime modules. Run manually via `npx tsx local-runtime/workspace-root-verifier-acceptance-test.ts` — never imported, same standalone-CLI pattern as its registered siblings (dependency-discovery-acceptance-test.ts, architecture-drift-acceptance-test.ts).",
      "purpose_th": "Real acceptance test verifying WORKSPACE_ROOT resolution is correct across local-runtime modules. Run manually via `npx tsx local-runtime/workspace-root-verifier-acceptance-test.ts` — never imported, same standalone-CLI pattern as its registered siblings.",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "local-runtime/storage-threshold-watcher.ts": {
      "owner": "local-runtime",
      "layer": "local-runtime",
      "purpose": "Real local-runtime watcher that monitors real disk storage thresholds and raises real alerts. Confirmed live via `launchctl list` (com.dnaos.storage-threshold-watcher, real loaded LaunchAgent) 2026-08-08 — also enforces CLAUDE.md Rule 117's architecture drift check every 6h, piggybacking on this same schedule.",
      "purpose_th": "Real local-runtime watcher that monitors real disk storage thresholds and raises real alerts. ยืนยันจริงว่ากำลังรันอยู่ผ่าน launchctl list (com.dnaos.storage-threshold-watcher) — ยังบังคับใช้ตรวจ Architecture Drift ตาม Rule 117 ทุก 6 ชม. ผ่าน schedule เดียวกันนี้ด้วย",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "local-runtime/storage-smoke-test.ts": {
      "owner": "local-runtime",
      "layer": "local-runtime",
      "purpose": "Real smoke test for local-runtime storage intelligence (disk usage / threshold detection). Run manually via `npx tsx local-runtime/storage-smoke-test.ts` — never imported, same standalone-CLI pattern as its registered siblings.",
      "purpose_th": "Real smoke test for local-runtime storage intelligence (disk usage / threshold detection). รันเองผ่าน npx tsx — ไม่มีการ import เหมือนไฟล์ทดสอบพี่น้องที่ลงทะเบียนไว้แล้ว",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "local-runtime/runtime-registration-test.ts": {
      "owner": "local-runtime",
      "layer": "local-runtime",
      "purpose": "Real acceptance test verifying local-runtime module registration behavior. Confirmed real caller: package.json's `test-storage-intelligence` script (`npx tsx local-runtime/runtime-registration-test.ts` as its last step) — not a TS import, so the import-graph checker doesn't see it; registered as entry_point same as its siblings in that same script.",
      "purpose_th": "Real acceptance test verifying local-runtime module registration behavior. ยืนยัน caller จริงจาก package.json script test-storage-intelligence — ไม่ใช่ TS import จึงตรวจไม่เจอในกราฟ import",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "dna-os-mcp-server/src/index-governance-http.ts": {
      "owner": "dna-os-mcp-server",
      "layer": "dna-os-mcp-server",
      "purpose": "Real HTTP entry point for the DNA OS MCP Server's governance-facing endpoints (createGovernanceMcpServer, distinct real implementation from index-http.ts's generic startHttpServer()). Real, complete, self-invoking (main().catch(...)) standalone entry point, already declared in knip.json's dna-os-mcp-server workspace entry list alongside index.ts/index-http.ts — genuinely real code, just never given its own package.json start script.",
      "purpose_th": "Real HTTP entry point for the DNA OS MCP Server's governance-facing endpoints — โค้ดจริง ทำงานได้จริง แค่ยังไม่มี script เปิดใช้งานเองใน package.json",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "supabase/functions/system-health-check/index.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Real Supabase Edge Function performing a real scheduled system health check.",
      "purpose_th": "Real Supabase Edge Function performing a real scheduled system health check.",
      "exports": [],
      "status": "active"
    },
    "supabase/functions/supabase-billing-sync/index.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Real Supabase Edge Function syncing real Supabase billing/usage data.",
      "purpose_th": "Real Supabase Edge Function syncing real Supabase billing/usage data.",
      "exports": [],
      "status": "active"
    },
    "supabase/functions/scout-map/index.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Real Supabase Edge Function serving real scout/map/location data.",
      "purpose_th": "Real Supabase Edge Function serving real scout/map/location data.",
      "exports": [],
      "status": "active"
    },
    "supabase/functions/subscription-email-sync/index.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Real Supabase Edge Function syncing real subscription-related emails.",
      "purpose_th": "Real Supabase Edge Function syncing real subscription-related emails.",
      "exports": [],
      "status": "active"
    },
    "supabase/functions/storage-threshold-alert/index.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Real Supabase Edge Function alerting when real storage usage crosses a real threshold.",
      "purpose_th": "Real Supabase Edge Function alerting when real storage usage crosses a real threshold.",
      "exports": [],
      "status": "active"
    },
    "supabase/functions/quotation-queue-nudge/index.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Real Supabase Edge Function that nudges/reminds on real pending quotation queue items.",
      "purpose_th": "Real Supabase Edge Function that nudges/reminds on real pending quotation queue items.",
      "exports": [],
      "status": "active"
    },
    "supabase/functions/openclaw-webhook/index.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Real Supabase Edge Function receiving real OpenClaw integration webhook events.",
      "purpose_th": "Real Supabase Edge Function receiving real OpenClaw integration webhook events.",
      "exports": [],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/index.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Real Supabase Edge Function receiving real LINE messaging platform webhook events (v2).",
      "purpose_th": "Real Supabase Edge Function receiving real LINE messaging platform webhook events (v2).",
      "exports": [],
      "status": "active"
    },
    "supabase/functions/bank-email-sync/index.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Real Supabase Edge Function syncing real bank notification emails into the system.",
      "purpose_th": "Real Supabase Edge Function syncing real bank notification emails into the system.",
      "exports": [],
      "status": "active"
    },
    "supabase/functions/back-to-back/index.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Real Supabase Edge Function implementing back-to-back order/document processing.",
      "purpose_th": "Real Supabase Edge Function implementing back-to-back order/document processing.",
      "exports": [],
      "status": "active"
    },
    "supabase/functions/ai-callback/index.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Real Supabase Edge Function handling AI provider callback webhooks.",
      "purpose_th": "Real Supabase Edge Function handling AI provider callback webhooks.",
      "exports": [],
      "status": "active"
    },
    "supabase/functions/bank-statement-reconcile/index.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Real Supabase Edge Function reconciling real bank statement data against real ledger records.",
      "purpose_th": "Real Supabase Edge Function reconciling real bank statement data against real ledger records.",
      "exports": [],
      "status": "active"
    },
    "scripts/registry-sync-regression-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real regression suite proving the Phase 12 sync-registry.ts root-cause fix (zero-export files are no longer silently hidden) — npm run registry-sync:test.",
      "purpose_th": "Real regression suite proving the Phase 12 sync-registry.ts root-cause fix (zero-export files are no longer silently hidden) — npm run registry-sync:test.",
      "exports": [],
      "status": "active"
    },
    "scripts/factory-completion-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real Factory Completion regression suite (Step 10.5) covering deterministic status, honesty of NOT_IMPLEMENTED/UNKNOWN, gate blocking, chain mapping, VS Code/Native DNA/data boundary/capability reuse audits — npm run factory-completion:test.",
      "purpose_th": "Real Factory Completion regression suite (Step 10.5) covering deterministic status, honesty of NOT_IMPLEMENTED/UNKNOWN, gate blocking, chain mapping, VS Code/Native DNA/data boundary/capability reuse audits — npm run factory-completion:test.",
      "exports": [],
      "status": "active"
    },
    "scripts/build-factory-completion-report.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real Factory Completion Report generator — writes registry/factory-completion-report.json from the live factoryCompletionRuntime.ts computation (npm run factory-completion:build).",
      "purpose_th": "Real Factory Completion Report generator — writes registry/factory-completion-report.json from the live factoryCompletionRuntime.ts computation (npm run factory-completion:build).",
      "exports": [],
      "status": "active"
    },
    "app/api/admin/ide/_lib/factoryCompletionRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real Factory Completion Runtime (Step 10.5) — computes evidence-derived per-system completion status, End-to-End Chain Audit, VS Code Dependency Audit, Native DNA Enforcement Audit, Data Boundary Audit, Capability Reuse Audit, and Completion Gates from real fs/registry checks.",
      "purpose_th": "Real Factory Completion Runtime (Step 10.5) — computes evidence-derived per-system completion status, End-to-End Chain Audit, VS Code Dependency Audit, Native DNA Enforcement Audit, Data Boundary Audit, Capability Reuse Audit, and Completion Gates from real fs/registry checks.",
      "exports": [
        "CapabilityReuseFoundation",
        "ChainStageRecord",
        "ChainStageStatus",
        "CompletionGate",
        "DataBoundaryClaim",
        "EnforcementLevel",
        "ExternalDependencyClass",
        "ExternalDependencyRecord",
        "FactoryCompletionReport",
        "GateStatus",
        "PrincipleRecord",
        "ReuseClass",
        "SystemCompletionRecord",
        "SystemStatus",
        "buildFactoryCompletionReport",
        "computeCapabilityReuseAudit",
        "computeCompletionGates",
        "computeDataBoundaryAudit",
        "computeEndToEndChain",
        "computeFactoryCompletion",
        "computeNativeDNAEnforcement",
        "computeVSCodeDependencyAudit"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/factoryCompletionRegistry.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real Factory Completion System Registry (Step 10.5) — declares the ~30 real named Factory systems with verified real sourceFiles/routes/registries/testFiles.",
      "purpose_th": "Real Factory Completion System Registry (Step 10.5) — declares the ~30 real named Factory systems with verified real sourceFiles/routes/registries/testFiles.",
      "exports": [
        "FACTORY_SYSTEM_REGISTRY",
        "FactoryLayer",
        "SystemDefinition"
      ],
      "status": "active"
    },
    "scripts/build-global-factory-report.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real Global Factory Report generator — writes registry/runtime-dependency-report.json, registry/factory-runtime-report.json, registry/global-factory-report.json from the live globalFactoryRuntime.ts computation (npm run global-factory:build).",
      "purpose_th": "Real Global Factory Report generator — writes registry/runtime-dependency-report.json, registry/factory-runtime-report.json, registry/global-factory-report.json from the live globalFactoryRuntime.ts computation (npm run global-factory:build).",
      "exports": [],
      "status": "active"
    },
    "app/api/admin/ide/_lib/globalFactoryRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real Global Factory Runtime (Step 11) — aggregates Factory/Workspace/Capability/Package/Deployment/Monitoring/Incident/Recovery from already-real Runtimes only; computes the Runtime Dependency Graph mechanically from real import statements.",
      "purpose_th": "Real Global Factory Runtime (Step 11) — aggregates Factory/Workspace/Capability/Package/Deployment/Monitoring/Incident/Recovery from already-real Runtimes only; computes the Runtime Dependency Graph mechanically from real import statements.",
      "exports": [
        "DomainReport",
        "DomainStatus",
        "FactoryRuntimeReport",
        "GlobalFactoryReport",
        "RuntimeDependencyGraph",
        "RuntimeEdge",
        "RuntimeNode",
        "computeFactoryRuntimeReport",
        "computeGlobalFactoryReport",
        "computeRuntimeDependencyGraph"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/deploymentRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real Deployment Orchestration Runtime (Step 11) — computes Deployment Plan/Manifest/Gate/Rollback Plan/Approval from a real, already-READY Release Run; never triggers a real deploy, never calls Vercel/Supabase, never Git Push.",
      "purpose_th": "Real Deployment Orchestration Runtime (Step 11) — computes Deployment Plan/Manifest/Gate/Rollback Plan/Approval from a real, already-READY Release Run; never triggers a real deploy, never calls Vercel/Supabase, never Git Push.",
      "exports": [
        "DeploymentDecisionRecord",
        "DeploymentGateReport",
        "DeploymentGateResult",
        "DeploymentManifest",
        "DeploymentManifestEntry",
        "DeploymentPipelineError",
        "DeploymentPlan",
        "DeploymentPlanStatus",
        "RollbackPlan",
        "__debugDeploymentPlanCount",
        "buildDeploymentManifest",
        "buildRollbackPlan",
        "computeDeploymentGate",
        "createDeploymentPlan",
        "explainDeploymentDecision",
        "getDeploymentPlan",
        "listDeploymentPlans"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/deploymentRegistry.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real Deployment Orchestration — Deployment Target/Stage Registry (Step 11) — declares real, KNOWN external targets (Vercel/Supabase) all honestly integrationStatus NOT_IMPLEMENTED; never a real deploy integration.",
      "purpose_th": "Real Deployment Orchestration — Deployment Target/Stage Registry (Step 11) — declares real, KNOWN external targets (Vercel/Supabase) all honestly integrationStatus NOT_IMPLEMENTED; never a real deploy integration.",
      "exports": [
        "DEPLOYMENT_STAGE_REGISTRY",
        "DEPLOYMENT_TARGET_REGISTRY",
        "DeploymentEnvironment",
        "DeploymentProvider",
        "DeploymentStage",
        "DeploymentStageDefinition",
        "DeploymentTargetDefinition",
        "getDeploymentStageDefinition",
        "getDeploymentTargetDefinition",
        "listDeploymentStages",
        "listDeploymentTargets"
      ],
      "status": "active"
    },
    "scripts/deployment-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real Deployment Orchestration Runtime regression suite (Step 11) — npm run deployment:test.",
      "purpose_th": "Real Deployment Orchestration Runtime regression suite (Step 11) — npm run deployment:test.",
      "exports": [],
      "status": "active"
    },
    "scripts/global-factory-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real Global Factory Runtime regression suite (Step 11) — npm run global-factory:test.",
      "purpose_th": "Real Global Factory Runtime regression suite (Step 11) — npm run global-factory:test.",
      "exports": [],
      "status": "active"
    },
    "scripts/recovery-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real Recovery Runtime regression suite (Step 12) — npm run recovery:test.",
      "purpose_th": "Real Recovery Runtime regression suite (Step 12) — npm run recovery:test.",
      "exports": [],
      "status": "active"
    },
    "scripts/operations-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real Operations integration regression suite (Step 12) — Factory Completion/Global Factory/Problems Panel/auth integration — npm run operations:test.",
      "purpose_th": "Real Operations integration regression suite (Step 12) — Factory Completion/Global Factory/Problems Panel/auth integration — npm run operations:test.",
      "exports": [],
      "status": "active"
    },
    "scripts/monitoring-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real Monitoring Runtime regression suite (Step 12) — npm run monitoring:test.",
      "purpose_th": "Real Monitoring Runtime regression suite (Step 12) — npm run monitoring:test.",
      "exports": [],
      "status": "active"
    },
    "scripts/incident-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real Incident Runtime regression suite (Step 12) — npm run incident:test.",
      "purpose_th": "Real Incident Runtime regression suite (Step 12) — npm run incident:test.",
      "exports": [],
      "status": "active"
    },
    "app/api/admin/ide/_lib/recoveryRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real Recovery Runtime (Step 12) — Plan + evidence-based Verification only; never executes a real provider mutation, deploy, rollback, or restore.",
      "purpose_th": "Real Recovery Runtime (Step 12) — Plan + evidence-based Verification only; never executes a real provider mutation, deploy, rollback, or restore.",
      "exports": [
        "ApprovalStatus",
        "ExecutionStatus",
        "RecoveryError",
        "RecoveryEvent",
        "RecoveryPlan",
        "RecoveryPrerequisite",
        "RecoveryVerificationCheck",
        "RecoveryVerificationResult",
        "VerificationStatus",
        "__debugRecoveryPlanCount",
        "approveRecoveryPlan",
        "createRecoveryPlan",
        "getRecoveryPlan",
        "listRecoveryEvents",
        "listRecoveryPlans",
        "markExternallyExecuted",
        "verifyRecovery"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/recoveryRegistry.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real Recovery Type Registry (Step 12) — 12 real Recovery Types, every real mutating action honestly PLAN_ONLY or NOT_IMPLEMENTED.",
      "purpose_th": "Real Recovery Type Registry (Step 12) — 12 real Recovery Types, every real mutating action honestly PLAN_ONLY or NOT_IMPLEMENTED.",
      "exports": [
        "BUSINESS_STOP_CONDITION_RECOVERY",
        "MutationLevel",
        "RECOVERY_TYPE_REGISTRY",
        "RecoveryType",
        "RecoveryTypeDefinition",
        "RecoveryTypeStatus",
        "getBusinessStopConditionRecovery",
        "getRecoveryTypeDefinition",
        "listRecoveryTypes"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/monitoringRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real Monitoring Runtime (Step 12) — observe-only Signal collection across 18 real Signal Types from real, already-existing sources; never guesses HEALTHY.",
      "purpose_th": "Real Monitoring Runtime (Step 12) — observe-only Signal collection across 18 real Signal Types from real, already-existing sources; never guesses HEALTHY.",
      "exports": [
        "MonitoringError",
        "MonitoringEvent",
        "MonitoringStatus",
        "MonitoringSummary",
        "Severity",
        "SignalRecord",
        "__debugSignalCount",
        "collectAllSignals",
        "collectSignal",
        "computeMonitoringSummary",
        "getSignal",
        "listMonitoringEvents",
        "listSignals"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/monitoringRegistry.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real Monitoring Signal Type Registry (Step 12) — declares 18 real Signal Types with real source/evaluation policy.",
      "purpose_th": "Real Monitoring Signal Type Registry (Step 12) — declares 18 real Signal Types with real source/evaluation policy.",
      "exports": [
        "SIGNAL_TYPE_REGISTRY",
        "SignalType",
        "SignalTypeDefinition",
        "SignalTypeStatus",
        "getSignalTypeDefinition",
        "listSignalTypes"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/incidentRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real Incident Runtime (Step 12) — opens/correlates/tracks Incidents from real Monitoring findings only; never auto-closed, never a guessed root cause.",
      "purpose_th": "Real Incident Runtime (Step 12) — opens/correlates/tracks Incidents from real Monitoring findings only; never auto-closed, never a guessed root cause.",
      "exports": [
        "IncidentError",
        "IncidentEvent",
        "IncidentRecord",
        "IncidentStatus",
        "IncidentTimelineEntry",
        "__debugIncidentCount",
        "attachRecoveryPlan",
        "changeIncidentStatus",
        "getIncident",
        "listIncidentEvents",
        "listIncidents",
        "openIncidentFromSignal"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/incidentRegistry.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real Incident Type Registry (Step 12) — 19 real Incident Types, auto-close disabled for all.",
      "purpose_th": "Real Incident Type Registry (Step 12) — 19 real Incident Types, auto-close disabled for all.",
      "exports": [
        "INCIDENT_TYPE_REGISTRY",
        "IncidentType",
        "IncidentTypeDefinition",
        "IncidentTypeStatus",
        "getIncidentTypeDefinition",
        "listIncidentTypes"
      ],
      "status": "active"
    },
    "app/api/cron/operations-loop/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real, CRON_SECRET-gated Vercel Cron endpoint for the Continuous Operations Loop (Step 12.5) — Scheduler Adapter, unverified firing this Step (no real deploy occurs).",
      "purpose_th": "Real, CRON_SECRET-gated Vercel Cron endpoint for the Continuous Operations Loop (Step 12.5) — Scheduler Adapter, unverified firing this Step (no real deploy occurs).",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/restoreTestRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real Restore Test Runtime (Step 12.5) — dry-run/parser-based restore verification only, never restores to Production, always caps at PLAN_ONLY.",
      "purpose_th": "Real Restore Test Runtime (Step 12.5) — dry-run/parser-based restore verification only, never restores to Production, always caps at PLAN_ONLY.",
      "exports": [
        "RestoreTestError",
        "RestoreTestEvent",
        "RestoreTestOverallStatus",
        "RestoreTestRun",
        "RestoreTestStageResult",
        "StageStatus",
        "__debugRestoreTestCount",
        "getRestoreTest",
        "listRestoreTestEvents",
        "listRestoreTests",
        "runRestoreTest"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/restoreTestRegistry.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real Restore Test Stage Registry (Step 12.5) — 12 real stages, honestly discloses which are SKIPPED (no isolated database target exists).",
      "purpose_th": "Real Restore Test Stage Registry (Step 12.5) — 12 real stages, honestly discloses which are SKIPPED (no isolated database target exists).",
      "exports": [
        "RESTORE_TEST_STAGE_REGISTRY",
        "RestoreTestStage",
        "RestoreTestStageDefinition",
        "getRestoreTestStageDefinition",
        "listRestoreTestStages"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/continuousOperationsRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real Continuous Operations Runtime (Step 12.5) — manual-trigger Operations Loop tying Monitoring/Incident/Alert/Backup together, with real lock/concurrency protection.",
      "purpose_th": "Real Continuous Operations Runtime (Step 12.5) — manual-trigger Operations Loop tying Monitoring/Incident/Alert/Backup together, with real lock/concurrency protection.",
      "exports": [
        "LoopEvent",
        "LoopRunStatus",
        "LoopStepResult",
        "OperationsLoopError",
        "OperationsLoopRun",
        "__debugLoopRunCount",
        "getLoopRun",
        "listLoopEvents",
        "listLoopRuns",
        "runOperationsLoop"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/continuousOperationsRegistry.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real Continuous Operations Job Type Registry + Scheduler Contract/Adapter/Loop status declarations (Step 12.5).",
      "purpose_th": "Real Continuous Operations Job Type Registry + Scheduler Contract/Adapter/Loop status declarations (Step 12.5).",
      "exports": [
        "MutationLevel",
        "OPERATIONS_JOB_TYPE_REGISTRY",
        "OperationsJobStatus",
        "OperationsJobType",
        "OperationsJobTypeDefinition",
        "SchedulerContractStatus",
        "getOperationsJobTypeDefinition",
        "getSchedulerContractStatus",
        "listOperationsJobTypes"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/backupRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real Backup Runtime (Step 12.5) — discovers and deterministically verifies real, already-existing backups/*/_manifest.json output; never invokes scripts/backup.ts.",
      "purpose_th": "Real Backup Runtime (Step 12.5) — discovers and deterministically verifies real, already-existing backups/*/_manifest.json output; never invokes scripts/backup.ts.",
      "exports": [
        "BackupError",
        "BackupIntegrityReport",
        "BackupIntegrityStatus",
        "BackupManifest",
        "BackupPlan",
        "BackupRecord",
        "EXPECTED_BACKUP_TABLES",
        "IntegrityCheck",
        "discoverBackups",
        "getBackup",
        "listBackupPlan",
        "verifyBackupIntegrity"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/backupRegistry.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real Backup Scope Registry (Step 12.5) — 8 real scopes with honest status (SOURCE_MANIFEST via git VERIFIED; DATABASE_DATA STALE; others PARTIAL/NOT_IMPLEMENTED).",
      "purpose_th": "Real Backup Scope Registry (Step 12.5) — 8 real scopes with honest status (SOURCE_MANIFEST via git VERIFIED; DATABASE_DATA STALE; others PARTIAL/NOT_IMPLEMENTED).",
      "exports": [
        "BACKUP_SCOPE_REGISTRY",
        "BackupScope",
        "BackupScopeDefinition",
        "BackupScopeStatus",
        "getBackupScopeDefinition",
        "listBackupScopes"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/alertRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real Alert Runtime (Step 12.5) — deterministic dispatch from real Incidents only, via the real, single LINE gateway; DISPATCHED never implies DELIVERED.",
      "purpose_th": "Real Alert Runtime (Step 12.5) — deterministic dispatch from real Incidents only, via the real, single LINE gateway; DISPATCHED never implies DELIVERED.",
      "exports": [
        "AlertError",
        "AlertEvent",
        "AlertRecord",
        "AlertStatus",
        "ChannelDispatchResult",
        "__debugAlertCount",
        "acknowledgeAlert",
        "dispatchAlert",
        "getAlert",
        "listAlertEvents",
        "listAlerts"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/alertRegistry.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real Alert Channel/Policy Registry (Step 12.5) — 5 real channels with live-computed status.",
      "purpose_th": "Real Alert Channel/Policy Registry (Step 12.5) — 5 real channels with live-computed status.",
      "exports": [
        "AlertChannel",
        "AlertChannelDefinition",
        "AlertPolicy",
        "ChannelStatus",
        "DEFAULT_ALERT_POLICY",
        "getAlertChannelDefinition",
        "listAlertChannels"
      ],
      "status": "active"
    },
    "scripts/restore-test-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real Restore Test Runtime regression suite (Step 12.5) — npm run restore-test:test.",
      "purpose_th": "Real Restore Test Runtime regression suite (Step 12.5) — npm run restore-test:test.",
      "exports": [],
      "status": "active"
    },
    "scripts/operations-readiness-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real Operations Readiness integration regression suite (Step 12.5) — Factory Completion/Global Factory gate integration — npm run operations-readiness:test.",
      "purpose_th": "Real Operations Readiness integration regression suite (Step 12.5) — Factory Completion/Global Factory gate integration — npm run operations-readiness:test.",
      "exports": [],
      "status": "active"
    },
    "scripts/continuous-operations-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real Continuous Operations Runtime regression suite (Step 12.5) — npm run continuous-operations:test.",
      "purpose_th": "Real Continuous Operations Runtime regression suite (Step 12.5) — npm run continuous-operations:test.",
      "exports": [],
      "status": "active"
    },
    "scripts/backup-integrity-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real Backup Runtime regression suite (Step 12.5) — npm run backup-integrity:test.",
      "purpose_th": "Real Backup Runtime regression suite (Step 12.5) — npm run backup-integrity:test.",
      "exports": [],
      "status": "active"
    },
    "scripts/alerting-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real Alert Runtime regression suite (Step 12.5) — npm run alerting:test.",
      "purpose_th": "Real Alert Runtime regression suite (Step 12.5) — npm run alerting:test.",
      "exports": [],
      "status": "active"
    },
    "app/api/admin/ide/_lib/workerRegistry.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Worker Registry — declares the 10 real Worker Types (ANALYSIS/CODE/REVIEW/TEST/DOCUMENT/UI/SECURITY/DATA/HUMAN/TOOL) with honest status (ACTIVE/PARTIAL/COMPATIBILITY_ONLY/NOT_IMPLEMENTED); never hardcodes one AI provider as a permanent primary Worker.",
      "purpose_th": "ทะเบียนผู้ปฏิบัติงาน — ประกาศผู้ปฏิบัติงานจริง 10 ประเภท พร้อมสถานะที่ตรงความจริง (ใช้งานได้/บางส่วน/ใช้ได้เฉพาะกรณี/ยังไม่ได้สร้าง) ห้าม hardcode ผู้ให้บริการเอไอรายใดรายหนึ่งเป็นผู้ปฏิบัติงานหลักถาวร",
      "exports": [
        "CostClass",
        "ProviderSelectionCriteria",
        "WORKER_REGISTRY",
        "WorkerDefinition",
        "WorkerStatus",
        "WorkerType",
        "getWorkerDefinition",
        "listWorkers",
        "selectWorker"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/intentRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Intent Intake Runtime — captures the Owner's real intent as structured data (problem/desiredOutcome/requestedChange/constraints/acceptanceCriteria), never a raw prompt treated as ground truth; AI-proposed splits stay AI_PROPOSED until confirmed.",
      "purpose_th": "รันไทม์รับเจตนา — บันทึกเจตนาจริงของเจ้าของเป็นข้อมูลโครงสร้าง (ปัญหา/ผลลัพธ์ที่ต้องการ/การเปลี่ยนแปลงที่ขอ/ข้อจำกัด/เกณฑ์ยอมรับ) ไม่ใช่แค่ข้อความพรอมต์ ข้อเสนอจาก AI จะยังไม่ถือเป็นเจตนาจริงจนกว่าเจ้าของจะยืนยัน",
      "exports": [
        "IntentError",
        "IntentRecord",
        "StructuredIntent",
        "__debugIntentCount",
        "captureProposedIntent",
        "captureStructuredIntent",
        "confirmIntent",
        "getIntent",
        "listIntents",
        "proposeStructuredIntentFromRaw",
        "validateIntentCompleteness"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/factoryWorkspaceRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Factory Workspace Runtime — the central Workspace Session orchestrator tying Intent/Capability Resolver/Context Planner/AI Context/Worker Registry/Execution Plan into the real Change Set -> Review -> Test -> Build -> Release chain, with Owner Decision Gates and an honest Outcome Report.",
      "purpose_th": "รันไทม์พื้นที่ทำงานโรงงาน — ตัวประสานงานกลางของ Workspace Session ที่เชื่อมเจตนา/ตัวแก้ปัญหาความสามารถ/ตัววางแผนบริบท/บริบทเอไอ/ทะเบียนผู้ปฏิบัติงาน/แผนดำเนินการ เข้ากับสาย Change Set -> รีวิว -> ทดสอบ -> บิลด์ -> รีลีสจริง พร้อมจุดอนุมัติของเจ้าของและรายงานผลลัพธ์ที่ตรงความจริง",
      "exports": [
        "AutoOrchestrationOutcome",
        "AutoOrchestrationResult",
        "DecisionGate",
        "FactoryWorkspaceError",
        "OutcomeReport",
        "OwnerDecisionRecord",
        "ResultStatus",
        "VSCodeDependencyClass",
        "VSCodeDependencyReport",
        "VSCodeDependencyStep",
        "WorkspaceEvent",
        "WorkspaceEventType",
        "WorkspaceSession",
        "WorkspaceSessionStatus",
        "__debugSessionCount",
        "approveAndApplyWorkerProposal",
        "approveWorkspaceReview",
        "attachIntent",
        "beginExecution",
        "computeOutcomeReport",
        "computeVSCodeDependencyReport",
        "createWorkspaceSession",
        "decideGate",
        "generateWorkerProposal",
        "getWorkspaceSession",
        "listWorkspaceEvents",
        "listWorkspaceSessions",
        "recordCapabilityResolution",
        "recordContextApproval",
        "recordContextPlan",
        "recordExecutionPlan",
        "recordWorkerAssignment",
        "requestWorkspaceRelease",
        "resumeAfterProposalApproval",
        "runAutoOrchestration",
        "runCapabilityResolution",
        "runWorkspaceBuild",
        "runWorkspaceReview",
        "runWorkspaceTest"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/executionPlanRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Execution Plan Runtime — builds a real, ordered Execution Plan (analyze -> propose -> apply -> review -> test -> build -> release-candidate) from an approved Context Plan; EXTERNAL_MUTATION is always blocked.",
      "purpose_th": "รันไทม์แผนการดำเนินการ — สร้างแผนดำเนินการจริงตามลำดับ (วิเคราะห์ -> เสนอ -> ใช้จริง -> รีวิว -> ทดสอบ -> บิลด์ -> เตรียมรีลีส) จากแผนบริบทที่อนุมัติแล้ว การกลายพันธุ์ภายนอกถูกบล็อกเสมอ",
      "exports": [
        "ExecutionPlan",
        "ExecutionPlanError",
        "ExecutionStep",
        "ExecutionStepStatus",
        "MutationLevel",
        "__debugPlanCount",
        "approveExecutionPlan",
        "buildExecutionPlan",
        "getExecutionPlan",
        "listExecutionPlans",
        "updateStepStatus"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/contextPlannerRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Context Planner Runtime — selects only the real files a Worker actually needs (never the whole repo), reusing fsSecurity.ts's exclusion rules and architecture-book.json's real dependency edges for scope expansion.",
      "purpose_th": "รันไทม์ตัววางแผนบริบท — เลือกเฉพาะไฟล์จริงที่ Worker ต้องใช้เท่านั้น (ไม่ส่งทั้งโปรเจกต์) โดยใช้กฎการยกเว้นจาก fsSecurity.ts และกราฟการพึ่งพาจริงจาก architecture-book.json ในการขยายขอบเขต",
      "exports": [
        "ContextFileEntry",
        "ContextPlan",
        "ContextPlannerError",
        "RuntimeEvidenceClassification",
        "SemanticPreflight",
        "SemanticPreflightCapability",
        "SemanticPreflightDependency",
        "SemanticPreflightRuntimeEvidence",
        "__debugContextPlanCount",
        "approveContextPlan",
        "buildContextPlan",
        "buildMinimalContextPlan",
        "getContextPlan",
        "listContextPlans"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/capabilityResolverRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Capability Resolver Runtime — real, deterministic multi-factor search (domain/dependency/evidence/lifecycle) over the frozen 202-capability registry; never a name-only match, never auto-creates a new Capability.",
      "purpose_th": "รันไทม์ตัวแก้ปัญหาความสามารถ — ค้นหาความสามารถจริงแบบกำหนดผลได้จากทะเบียน 202 ความสามารถที่ล็อกไว้ ด้วยคะแนนหลายปัจจัย (โดเมน/การพึ่งพา/หลักฐาน/วงจรชีวิต) ห้ามจับคู่จากชื่อเพียงอย่างเดียว และห้ามสร้างความสามารถใหม่อัตโนมัติ",
      "exports": [
        "CapabilityMatch",
        "CapabilityResolutionReport",
        "MatchClass",
        "RegistryCapability",
        "__debugCapabilityRegistrySize",
        "resolveCapabilities"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/aiContextRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "AI Context Runtime — the provider-neutral middle layer between DNA OS and any AI Worker; builds a real Context Package from an approved Context Plan with a Context Fingerprint keyed to workspaceSessionId so context can never cross sessions.",
      "purpose_th": "รันไทม์บริบทเอไอ — ชั้นกลางที่เป็นกลางต่อผู้ให้บริการระหว่าง DNA OS กับ Worker เอไอ สร้างแพ็กเกจบริบทจริงจากแผนบริบทที่อนุมัติแล้ว พร้อมลายนิ้วมือบริบทที่ผูกกับรหัส Workspace Session เพื่อไม่ให้บริบทข้าม session กันได้",
      "exports": [
        "AIContextError",
        "AIContextPackage",
        "__debugPackageCount",
        "buildAIContextPackage",
        "getAIContextPackage",
        "listAIContextPackages",
        "recordAIContextResult"
      ],
      "status": "active"
    },
    "scripts/worker-assignment-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Regression suite for workerRegistry.ts — the 10 real Worker Types, honest status classification, no hardcoded provider monopoly, deterministic selectWorker().",
      "purpose_th": "ชุดทดสอบสำหรับ workerRegistry.ts — ผู้ปฏิบัติงานจริง 10 ประเภท การจัดสถานะที่ตรงความจริง ห้ามผูกขาดผู้ให้บริการ และการเลือกผู้ปฏิบัติงานแบบกำหนดผลได้",
      "exports": [],
      "status": "active"
    },
    "scripts/vscode-exit-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Regression suite for the real, per-session VS Code Dependency Measurement — proves FULL_EXIT is never claimed while CODE_WORKER remains COMPATIBILITY_ONLY.",
      "purpose_th": "ชุดทดสอบสำหรับการวัดการพึ่งพา VS Code ต่อ session จริง — พิสูจน์ว่าจะไม่มีการอ้างว่าออกจาก VS Code ได้เต็มรูปแบบตราบใดที่ CODE_WORKER ยังใช้ได้เฉพาะกรณี",
      "exports": [],
      "status": "active"
    },
    "scripts/native-factory-flow-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Regression suite proving one real, safe, scoped end-to-end task through the real production Intent->Capability->Context->Worker->Execution Plan->Change Set->Review->Test->Build->Release chain — never the test-only build bypass.",
      "purpose_th": "ชุดทดสอบที่พิสูจน์งานจริงหนึ่งชิ้นที่ปลอดภัยและมีขอบเขตชัดเจน ผ่านสายการผลิตจริงทั้งหมดตั้งแต่เจตนาถึงรีลีส โดยไม่ใช้ทางลัดสำหรับทดสอบเท่านั้น",
      "exports": [],
      "status": "active"
    },
    "scripts/factory-workspace-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Regression suite for factoryWorkspaceRuntime.ts — session creation, intent capture, status transitions, Owner Decision Gates, blockers, and Result Model honesty.",
      "purpose_th": "ชุดทดสอบสำหรับ factoryWorkspaceRuntime.ts — การสร้าง session, การรับเจตนา, การเปลี่ยนสถานะ, จุดอนุมัติของเจ้าของ, ตัวบล็อก และความถูกต้องของโมเดลผลลัพธ์",
      "exports": [],
      "status": "active"
    },
    "scripts/context-planner-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Regression suite for contextPlannerRuntime.ts — minimal scope, forbidden path exclusion, source fingerprint, dependency-graph expansion, workspace isolation.",
      "purpose_th": "ชุดทดสอบสำหรับ contextPlannerRuntime.ts — ขอบเขตน้อยที่สุด การยกเว้นเส้นทางต้องห้าม ลายนิ้วมือแหล่งที่มา การขยายผ่านกราฟการพึ่งพา และการแยกพื้นที่ทำงาน",
      "exports": [
        "contextPlannerFixture"
      ],
      "status": "active"
    },
    "scripts/capability-resolver-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Regression suite for capabilityResolverRuntime.ts — reuse scoring, no name-only matching, dependency scoring, unknown/new-capability honesty against the real 202-capability registry.",
      "purpose_th": "ชุดทดสอบสำหรับ capabilityResolverRuntime.ts — การให้คะแนนการใช้ซ้ำ ห้ามจับคู่จากชื่อเพียงอย่างเดียว การให้คะแนนการพึ่งพา และความตรงไปตรงมาต่อทะเบียนความสามารถ 202 รายการจริง",
      "exports": [],
      "status": "active"
    },
    "scripts/ai-context-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Regression suite for aiContextRuntime.ts — provider-neutral package building, cross-session isolation via Context Fingerprint, allowed tools, cost honesty.",
      "purpose_th": "ชุดทดสอบสำหรับ aiContextRuntime.ts — การสร้างแพ็กเกจที่เป็นกลางต่อผู้ให้บริการ การแยก session ผ่านลายนิ้วมือบริบท เครื่องมือที่อนุญาต และความตรงไปตรงมาเรื่องต้นทุน",
      "exports": [],
      "status": "active"
    },
    "scripts/code-worker-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Regression suite for codeWorkerRuntime.ts — real cap enforcement, real write-scope rejection, real Owner-approval-before-write, real end-to-end file application, using dependency-injected stub providers (no real API key needed).",
      "purpose_th": "ชุดทดสอบสำหรับ codeWorkerRuntime.ts — การบังคับจำกัดจำนวนครั้งจริง การปฏิเสธไฟล์นอกขอบเขตจริง การบังคับอนุมัติก่อนเขียนไฟล์จริง และการเขียนไฟล์จริงแบบครบวงจร โดยฉีดผู้ให้บริการจำลองแทนการเรียกจริง",
      "exports": [
        "codeWorkerFixture"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/codeWorkerRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Code Worker Runtime — the real, provider-neutral bridge letting DNA OS invoke CODE_WORKER programmatically (real code.generate call via services/ai/gateway.ts), capped at one real call per Execution Step, requiring a separate real Owner approval before any file is written.",
      "purpose_th": "รันไทม์ผู้ปฏิบัติงานเขียนโค้ด — สะพานเชื่อมจริงที่เป็นกลางต่อผู้ให้บริการ ให้ DNA OS เรียกใช้ CODE_WORKER แบบโปรแกรมได้จริง จำกัดไว้ที่หนึ่งครั้งจริงต่อขั้นตอนดำเนินการ และต้องผ่านการอนุมัติจริงของเจ้าของก่อนเขียนไฟล์ใด ๆ",
      "exports": [
        "CodeWorkerError",
        "CodeWorkerProposal",
        "ProposedFileChange",
        "ProposedOperation",
        "ProposedOperationType",
        "__debugProposalCount",
        "applyCodeWorkerProposal",
        "approveCodeWorkerProposal",
        "approveDestructiveOperations",
        "generateCodeWorkerProposal",
        "getCodeWorkerProposal",
        "listCodeWorkerProposals",
        "validateOperationScope"
      ],
      "status": "active"
    },
    "scripts/security-intelligence-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Regression suite for the Restricted Security Intelligence Runtime — Knowledge Isolation, Capability Restriction, Execution Gate, Target Validation, Evidence, Forbidden Execution, Public Visibility.",
      "purpose_th": "ชุดทดสอบสำหรับรันไทม์ข่าวกรองความปลอดภัยที่จำกัดสิทธิ์ — การแยกองค์ความรู้ การจำกัดความสามารถ จุดอนุมัติการดำเนินการ การตรวจสอบเป้าหมาย หลักฐาน การห้ามดำเนินการ และการมองไม่เห็นจากสาธารณะ",
      "exports": [],
      "status": "active"
    },
    "app/api/admin/ide/_lib/threatPatternRegistry.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Threat Pattern Registry — real taxonomy of 10 threat pattern classes (attack/exploit/malware/lateral movement etc.) for future, human-approved detection work — all honestly NOT_IMPLEMENTED.",
      "purpose_th": "ทะเบียนรูปแบบภัยคุกคาม — อนุกรมวิธานจริง 10 ประเภทรูปแบบภัยคุกคาม สำหรับงานตรวจจับในอนาคตที่ต้องผ่านการอนุมัติของมนุษย์ ยังไม่มีการใช้งานจริงในขั้นนี้",
      "exports": [
        "THREAT_PATTERN_REGISTRY",
        "ThreatPatternDefinition",
        "ThreatPatternId",
        "listThreatPatterns"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/securityTargetRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Security Target Runtime — real, deterministic Target declaration validation (Owner/Organization/Asset/Purpose/Authorization/ExpectedOutcome) — rejects incomplete Targets.",
      "purpose_th": "รันไทม์ตรวจสอบเป้าหมายความปลอดภัย — ตรวจสอบการประกาศเป้าหมายจริงแบบกำหนดผลได้ ปฏิเสธเป้าหมายที่ข้อมูลไม่ครบ",
      "exports": [
        "TargetDeclaration",
        "TargetValidationResult",
        "validateTarget"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/securityKnowledgeRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Security Knowledge Runtime — read-only accessor over the Knowledge Registry; exports zero execute/run/invoke function by construction, never imports the Execution Runtime.",
      "purpose_th": "รันไทม์องค์ความรู้ความปลอดภัย — ตัวเข้าถึงแบบอ่านอย่างเดียวของทะเบียนองค์ความรู้ ไม่มีฟังก์ชันสั่งงานใด ๆ โดยเจตนา",
      "exports": [
        "__debugKnowledgeCategoryCount",
        "queryKnowledge"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/securityKnowledgeRegistry.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Security Knowledge Registry — real taxonomy of 24 read-only Security Knowledge Categories (recon, network, firmware, hardware, forensics, etc.) — never exploit code or attack payloads.",
      "purpose_th": "ทะเบียนองค์ความรู้ความปลอดภัย — อนุกรมวิธานจริง 24 หมวดขององค์ความรู้ด้านความปลอดภัยแบบอ่านอย่างเดียว ไม่มีโค้ดโจมตีหรือ payload ใด ๆ",
      "exports": [
        "KnowledgeCategoryDefinition",
        "KnowledgeCategoryId",
        "SECURITY_KNOWLEDGE_REGISTRY",
        "getKnowledgeCategory",
        "listKnowledgeCategories"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/securityExecutionRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Security Execution Runtime — the real Execution Gate; evaluates the full real checklist and Target before ever considering ALLOWED, but no real offensive execution engine exists (every Capability status is DECLARED/PARTIAL/NOT_IMPLEMENTED).",
      "purpose_th": "รันไทม์การดำเนินการความปลอดภัย — จุดอนุมัติการดำเนินการจริง ตรวจสอบรายการตรวจสอบและเป้าหมายครบถ้วนก่อนพิจารณาอนุมัติ แต่ยังไม่มีเครื่องมือโจมตีจริงใด ๆ ในขั้นนี้",
      "exports": [
        "SecurityExecutionGateOutcome",
        "SecurityExecutionGateRecord",
        "SecurityExecutionGateRequest",
        "__debugGateRecordCount",
        "getSecurityExecutionGateRecord",
        "listSecurityExecutionGateRecords",
        "requestSecurityExecution"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/securityDefenseRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Security Defense Runtime — read-only aggregation over the real Monitoring/Incident/Recovery/Alert Runtimes; exports zero counter-attack/retaliation function by construction.",
      "purpose_th": "รันไทม์การป้องกันความปลอดภัย — การรวมข้อมูลแบบอ่านอย่างเดียวจากรันไทม์เฝ้าระวัง/เหตุการณ์/กู้คืน/แจ้งเตือนจริง ไม่มีฟังก์ชันโต้ตอบการโจมตีใด ๆ โดยเจตนา",
      "exports": [
        "DefenseSummary",
        "computeDefenseSummary",
        "listRealSignals"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/restrictedCapabilityRegistry.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Restricted Capability Registry — real taxonomy of 12 Owner-only Security Capability categories with real Risk Level/Authorization/Evidence/Scope/Worker fields — none is ACTIVE this Step.",
      "purpose_th": "ทะเบียนความสามารถที่จำกัดสิทธิ์ — อนุกรมวิธานจริง 12 หมวดความสามารถด้านความปลอดภัยที่เจ้าของเท่านั้นเรียกใช้ได้ ยังไม่มีหมวดใดใช้งานได้จริงในขั้นนี้",
      "exports": [
        "RESTRICTED_CAPABILITY_REGISTRY",
        "RestrictedCapabilityDefinition",
        "RestrictedCapabilityId",
        "RestrictedCapabilityStatus",
        "RiskLevel",
        "getRestrictedCapability",
        "listRestrictedCapabilities"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/digitalForensicsRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Digital Forensics Runtime — read-only forensic chain classification over the real, existing Artifact lineage (computeLineage) — never a second lineage store.",
      "purpose_th": "รันไทม์นิติวิทยาศาสตร์ดิจิทัล — การจัดประเภทสายโซ่หลักฐานแบบอ่านอย่างเดียวจากสายเชื่อมโยงอาร์ติแฟกต์จริงที่มีอยู่แล้ว ไม่มีคลังข้อมูลสายเชื่อมโยงที่สอง",
      "exports": [
        "ForensicChainType",
        "ForensicTimeline",
        "ForensicTimelineEntry",
        "buildForensicTimeline"
      ],
      "status": "active"
    },
    "scripts/worker-selector-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Regression suite for the real Worker Selector — capability match, privacy/local-only enforcement, owner preference, determinism.",
      "purpose_th": "ชุดทดสอบตัวเลือกผู้ปฏิบัติงานจริง",
      "exports": [],
      "status": "active"
    },
    "scripts/worker-security-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Regression suite for Worker Bridge security — no secret leak, no cross-workspace context, no provider-state-as-truth, auth, no deploy/git-push, HEAD unchanged.",
      "purpose_th": "ชุดทดสอบความปลอดภัยของสะพานเชื่อมผู้ปฏิบัติงานจริง",
      "exports": [],
      "status": "active"
    },
    "scripts/worker-fallback-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Regression suite for the real Fallback Chain — privacy enforcement on every hop, capability consistency, no LOCAL_ONLY-to-cloud escape.",
      "purpose_th": "ชุดทดสอบสายสำรองผู้ปฏิบัติงานจริง",
      "exports": [],
      "status": "active"
    },
    "scripts/worker-budget-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Regression suite for the real Execution Budget Runtime — call/token/cost/file/duration caps, STOP enforcement, isolation.",
      "purpose_th": "ชุดทดสอบรันไทม์งบประมาณการดำเนินการจริง",
      "exports": [],
      "status": "active"
    },
    "scripts/worker-adapter-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Regression suite for every real Worker Adapter — provider-neutral contract, availability, unsupported/not-configured honesty, structured response, health.",
      "purpose_th": "ชุดทดสอบ Adapter ผู้ปฏิบัติงานจริงทุกตัว",
      "exports": [],
      "status": "active"
    },
    "scripts/local-worker-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Regression suite for the real Local Model Worker Adapter — endpoint honesty, reachability injection, no cloud fallback.",
      "purpose_th": "ชุดทดสอบ Adapter ผู้ปฏิบัติงานโมเดลท้องถิ่นจริง",
      "exports": [],
      "status": "active"
    },
    "scripts/code-worker-bridge-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "End-to-end regression suite proving the real Universal Worker Bridge integrates with the real Native Factory Flow (Change Set/Review/Test lineage).",
      "purpose_th": "ชุดทดสอบครบวงจรพิสูจน์สะพานเชื่อมผู้ปฏิบัติงานสากลทำงานร่วมกับสายการผลิตจริง",
      "exports": [
        "bridgeFixture"
      ],
      "status": "active"
    },
    "scripts/cli-worker-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Regression suite for the real CLI Worker Adapter — binary detection, argv-safe execution, timeout, env isolation, envelope parsing; found and fixed a real hang bug.",
      "purpose_th": "ชุดทดสอบ Adapter ผู้ปฏิบัติงานผ่าน CLI จริง พบและแก้บั๊กค้างจริง",
      "exports": [],
      "status": "active"
    },
    "app/api/admin/ide/_lib/workerSettingsRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Owner Worker Settings Runtime — real, Owner-only settings over the Worker Bridge; never a Public Settings surface, never exposes a secret value, only real CONFIGURED/NOT_CONFIGURED status per provider.",
      "purpose_th": "รันไทม์การตั้งค่าผู้ปฏิบัติงานของเจ้าของ — การตั้งค่าจริงที่เจ้าของเท่านั้นเข้าถึงได้ ไม่ใช่หน้าตั้งค่าสาธารณะ ไม่เปิดเผยค่าลับใด ๆ",
      "exports": [
        "ApprovalMode",
        "FallbackPolicyMode",
        "LocalCloudPreference",
        "ProviderSettingsStatus",
        "SettingsStatus",
        "WorkerSettings",
        "computeProviderStatuses",
        "getWorkerSettings",
        "updateWorkerSettings"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/workerSelectorRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Worker Selector & Fallback Chain Runtime — real, deterministic, provider-neutral selection over the real Adapter Registry; enforces real privacy/capability/health-based ranking, never picks by provider name alone.",
      "purpose_th": "รันไทม์ตัวเลือกผู้ปฏิบัติงานและสายสำรอง — เลือกผู้ปฏิบัติงานจริงแบบกำหนดผลได้และเป็นกลางต่อผู้ให้บริการ บังคับใช้นโยบายความเป็นส่วนตัว/ความสามารถ/สุขภาพจริง",
      "exports": [
        "RankedCandidate",
        "WORKER_ADAPTER_REGISTRY",
        "WorkerSelectionOutcome",
        "WorkerSelectionResult",
        "getWorkerAdapter",
        "selectWorker"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/workerContract.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Universal Worker Contract — real, provider-neutral WorkerRequest/WorkerResponse types every Worker Adapter and Core Runtime speaks; Core code imports only this file, never a provider-specific shape.",
      "purpose_th": "สัญญาผู้ปฏิบัติงานสากล — ชนิดข้อมูลคำขอ/ผลลัพธ์ที่เป็นกลางต่อผู้ให้บริการจริง ที่ Adapter และ Core Runtime ทุกตัวใช้ร่วมกัน",
      "exports": [
        "ApprovalPolicy",
        "NetworkPolicy",
        "PrivacyLevel",
        "WorkerAdapterType",
        "WorkerRequest",
        "WorkerResponse",
        "WorkerResponseStatus",
        "WorkerToolCall"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/workerAdapter.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Worker Adapter Interface — the real interface every Adapter (API/CLI/MCP/Local/Remote/Human) implements: availability/capabilities/estimate/execute/health/limitations.",
      "purpose_th": "อินเทอร์เฟซผู้ปฏิบัติงาน — อินเทอร์เฟซจริงที่ Adapter ทุกประเภทต้องมี ได้แก่ ความพร้อมใช้งาน ความสามารถ การประมาณการ การทำงาน สุขภาพ และข้อจำกัด",
      "exports": [
        "AdapterCostClass",
        "WorkerAdapter",
        "WorkerAvailability",
        "WorkerCostEstimate",
        "WorkerHealthReport",
        "WorkerHealthStatus",
        "WorkerPreflightResult",
        "WorkerPreflightStatus"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/executionBudgetRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Execution Budget Runtime — real, per Workspace-Session/Execution-Step PRECHECK/RESERVE/RECORD/ENFORCE/STOP budget tracking; never reports a cost after the fact once a real limit is reached.",
      "purpose_th": "รันไทม์งบประมาณการดำเนินการ — ติดตามงบประมาณจริงต่อ session/ขั้นตอน ด้วยการตรวจสอบ-จอง-บันทึก-บังคับ-หยุด ไม่ปล่อยให้เกินขีดจำกัดแล้วค่อยรายงานทีหลัง",
      "exports": [
        "BudgetCheckResult",
        "BudgetUsage",
        "DEFAULT_EXECUTION_BUDGET",
        "ExecutionBudget",
        "__debugBudgetRecordCount",
        "enforceBudget",
        "getBudgetRecord",
        "initBudget",
        "precheckBudget",
        "recordActualUsage",
        "reserveBudget"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/workerAdapters/mcpWorkerAdapter.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "MCP Worker Adapter — honest FOUNDATION_ONLY; no real MCP client abstraction exists in this repo (only a real MCP server exists, the opposite direction).",
      "purpose_th": "ตัวปรับผู้ปฏิบัติงานผ่าน MCP — เป็นโครงพื้นฐานเท่านั้นตามจริง เพราะระบบนี้มีแค่ MCP server ไม่มี MCP client จริง",
      "exports": [
        "mcpWorkerAdapter"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/workerAdapters/localModelWorkerAdapter.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Local Model Worker Adapter — reuses the real, existing Ollama integration in services/ai/gateway.ts; honestly NOT_CONFIGURED in this environment (no real endpoint reachable).",
      "purpose_th": "ตัวปรับผู้ปฏิบัติงานโมเดลท้องถิ่น — ใช้การเชื่อมต่อ Ollama เดิมจาก gateway จริง รายงานตามจริงว่ายังไม่ได้ตั้งค่าในสภาพแวดล้อมนี้",
      "exports": [
        "ollamaLocalAdapter",
        "realOllamaReachabilityCheck"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/workerAdapters/humanWorkerAdapter.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Human Worker Adapter — a real Adapter (not a hidden fallback) that always honestly reports OWNER_ACTION_REQUIRED for any real action DNA OS itself did not perform.",
      "purpose_th": "ตัวปรับผู้ปฏิบัติงานมนุษย์ — Adapter จริงที่ไม่ใช่ทางเลือกซ่อนเร้น รายงานตรงไปตรงมาเสมอว่าต้องการการกระทำจากเจ้าของ",
      "exports": [
        "humanWorkerAdapter"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/workerAdapters/cliWorkerAdapter.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "CLI Worker Adapter — real, argv-safe invocation of the real, installed claude CLI binary via child_process.spawn; live-proven once during Step 13.6 development.",
      "purpose_th": "ตัวปรับผู้ปฏิบัติงานผ่าน CLI — เรียกใช้ไบนารี claude จริงที่ติดตั้งในเครื่องแบบปลอดภัยผ่าน argv พิสูจน์การทำงานจริงแล้วครั้งหนึ่งระหว่างการพัฒนา Step 13.6",
      "exports": [
        "CliSearchResult",
        "__debugResetCliAuthCache",
        "__debugResetCliHealth",
        "claudeCliAdapter",
        "realClaudeCliInvoke",
        "realClaudeCliSearchInvoke"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/workerAdapters/apiWorkerAdapter.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "API Worker Adapter — real, working Anthropic adapter reusing services/ai/gateway.ts; OpenAI/Gemini honestly NOT_SUPPORTED since no real, existing integration exists in this repo.",
      "purpose_th": "ตัวปรับผู้ปฏิบัติงานผ่าน API — Adapter จริงสำหรับ Anthropic ที่ใช้ gateway เดิม ส่วน OpenAI/Gemini รายงานตามจริงว่ายังไม่รองรับเพราะไม่มีการเชื่อมต่อจริงในระบบนี้",
      "exports": [
        "anthropicApiAdapter",
        "geminiApiAdapter",
        "openaiApiAdapter"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/domainAssetRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Domain Asset Registry Runtime — the real, Owner-only safety boundary for External Attack Surface Discovery (Step 13.7). Registration never auto-verifies; verification is a real, separate, explicit Owner action required before any domain may ever be scanned.",
      "purpose_th": "รันไทม์ทะเบียนโดเมนสินทรัพย์ — ขอบเขตความปลอดภัยที่เจ้าของระบบเท่านั้นควบคุมได้สำหรับการค้นหาพื้นผิวโจมตีภายนอก (Step 13.7) การลงทะเบียนไม่ยืนยันตัวตนอัตโนมัติ ต้องมีการยืนยันแยกต่างหากโดยเจ้าของก่อนโดเมนใด ๆ จะถูกสแกนได้",
      "exports": [
        "DomainAsset",
        "DomainAssetError",
        "__debugDomainAssetCount",
        "getDomainAsset",
        "listDomainAssets",
        "registerDomainAsset",
        "updateExpectedSubdomains",
        "verifyDomainAsset"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/externalDiscoveryAdapters/subfinderAdapter.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real, argv-safe wrapper around the real Subfinder CLI binary — fixed, hardcoded passive-only argv (-d, -silent, -oJ), never shell string concatenation. Honestly reports availability; never fabricates results if the real binary is missing.",
      "purpose_th": "ตัวห่อหุ้มที่ปลอดภัยสำหรับไบนารี Subfinder จริง — argv แบบพาสซีฟที่ตายตัว ไม่ต่อ string ผ่าน shell รายงานความพร้อมใช้งานตามจริง ไม่แต่งผลลัพธ์เมื่อไม่มีไบนารีจริง",
      "exports": [
        "SubfinderResult",
        "isSubfinderAvailable",
        "parseSubfinderJsonLines",
        "realSubfinderInvoke",
        "resolveSubfinderPath"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/externalDiscoveryAdapters/dnsVerificationRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real DNS verification using Node's built-in dns.promises module (no external binary) — independently resolves A/AAAA/CNAME per host, honestly distinguishing RESOLVED/NXDOMAIN/TIMEOUT/ERROR, never guessed.",
      "purpose_th": "การยืนยัน DNS จริงด้วยโมดูล dns.promises ในตัวของ Node (ไม่ต้องพึ่งไบนารีภายนอก) — ตรวจสอบ A/AAAA/CNAME ต่อโฮสต์อย่างอิสระ แยกแยะ RESOLVED/NXDOMAIN/TIMEOUT/ERROR ตามจริง ไม่เดา",
      "exports": [
        "DnsResolutionStatus",
        "DnsVerificationRecord",
        "resolveDnsForHost",
        "resolveDnsForHosts"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/externalDiscoveryAdapters/httpxAdapter.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real, argv-safe wrapper around the real httpx CLI binary — non-invasive HTTP/HTTPS verification only (status code, title, tech-detect, redirects, TLS), hosts piped via stdin, never includes -ports or any fuzz/wordlist flag.",
      "purpose_th": "ตัวห่อหุ้มที่ปลอดภัยสำหรับไบนารี httpx จริง — ตรวจสอบ HTTP/HTTPS แบบไม่รุกล้ำเท่านั้น (status code, title, เทคโนโลยี, redirect, TLS) ส่งโฮสต์ผ่าน stdin ไม่มีแฟล็ก -ports หรือ fuzz/wordlist ใด ๆ",
      "exports": [
        "HttpProbeResult",
        "isHttpxAvailable",
        "parseHttpxJsonLines",
        "realHttpxInvoke",
        "resolveHttpxPath"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/externalAttackSurfaceRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "External Attack Surface Discovery orchestrator (Step 13.7) — the real, deterministic controller over Subfinder/DNS/httpx: verifies the Domain Asset, checks the Security Execution Gate, runs discovery, and classifies every host as KNOWN/NEW/CHANGED/DISAPPEARED/UNREGISTERED/UNREACHABLE via a pure, non-AI classification function, comparing Source Code -> Registry -> DNS -> Public Internet.",
      "purpose_th": "ตัวควบคุมการค้นหาพื้นผิวโจมตีภายนอก (Step 13.7) — ตัวควบคุมจริงที่กำหนดแน่นอนเหนือ Subfinder/DNS/httpx ตรวจสอบโดเมนสินทรัพย์ ตรวจประตูอนุมัติการดำเนินการความปลอดภัย รันการค้นหา และจัดประเภทโฮสต์แต่ละตัวเป็น KNOWN/NEW/CHANGED/DISAPPEARED/UNREGISTERED/UNREACHABLE ด้วยฟังก์ชันจัดประเภทที่กำหนดแน่นอนไม่ใช้ AI เปรียบเทียบ Source Code -> ทะเบียน -> DNS -> อินเทอร์เน็ตสาธารณะ",
      "exports": [
        "ExternalAttackSurfaceError",
        "ExternalDriftReport",
        "HostClassification",
        "HostDriftEntry",
        "__debugClearPreviousRuns",
        "computeExternalDrift",
        "runExternalDiscovery"
      ],
      "status": "active"
    },
    "scripts/external-attack-surface-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Regression suite for the External Attack Surface Discovery & Verification Engine — Domain Asset registration/verification separation, passive/non-invasive argv safety, zero exploitation capability, real DNS resolution, and the deterministic 6-way drift classification engine.",
      "purpose_th": "ชุดทดสอบสำหรับเครื่องมือค้นหาและยืนยันพื้นผิวโจมตีภายนอก — การแยกการลงทะเบียน/ยืนยันโดเมนสินทรัพย์ ความปลอดภัยของ argv แบบพาสซีฟ/ไม่รุกล้ำ การไม่มีความสามารถโจมตี การยืนยัน DNS จริง และเครื่องมือจัดประเภทการเบี่ยงเบน 6 ประเภทที่กำหนดแน่นอน",
      "exports": [],
      "status": "active"
    },
    "app/api/admin/ide/_lib/executionContextRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Persistent Execution Context Runtime — real, file-backed (registry/EXECUTION_CONTEXT.json) source of truth for the Software Factory's current_step/last_completed_step/blockers/owner approvals, survives a dev-server restart, append-only checkpoint history (owner, 2026-08-07, /admin/ide Foundation).",
      "purpose_th": "รันไทม์บริบทการดำเนินการแบบถาวร — ทะเบียนสถานะจริงที่บันทึกลงไฟล์ (registry/EXECUTION_CONTEXT.json) เก็บ Step ปัจจุบัน/Step ล่าสุด/ตัวบล็อก/การอนุมัติของเจ้าของ อยู่รอดแม้ dev server รีสตาร์ท ประวัติ checkpoint แบบเพิ่มต่อท้ายเท่านั้น",
      "exports": [
        "BlockerSeverity",
        "CapabilityStateSnapshot",
        "ContextBlocker",
        "ContextDecision",
        "ExecutionContextCheckpoint",
        "ExecutionContextError",
        "ExecutionContextFile",
        "ExecutionContextPatch",
        "LiveSnapshotFields",
        "StepGateResult",
        "StepStatus",
        "WorkerStateSnapshot",
        "__debugContextCheckpointCount",
        "computeLiveSnapshotFields",
        "evaluateStepGate",
        "getCurrentExecutionContext",
        "listExecutionContextHistory",
        "readExecutionContextFile",
        "recordOwnerApproval",
        "writeExecutionContextCheckpoint"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/commandSurfaceRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Owner Command Surface Runtime — real, deterministic intent router for /admin/ide's typed command box (never freeform chat, never arbitrary shell text). Hydrates the real Execution Context, dispatches only into the existing Execution Runtime/Registry, never auto-starts a Step (owner, 2026-08-07, /admin/ide Foundation).",
      "purpose_th": "รันไทม์พื้นที่คำสั่งเจ้าของ — ตัวจัดเส้นทางเจตนาที่กำหนดแน่นอนสำหรับช่องคำสั่งใน /admin/ide (ไม่ใช่แชทอิสระ ไม่รันคำสั่ง shell ใด ๆ) ดึงบริบทการดำเนินการจริงก่อนเสมอ ส่งต่อเข้ารันไทม์การรันคำสั่งที่มีอยู่แล้วเท่านั้น ไม่เริ่ม Step เองอัตโนมัติ",
      "exports": [
        "CommandIntentType",
        "CommandInvocationResult",
        "CommandInvocationStatus",
        "handleOwnerCommand"
      ],
      "status": "active"
    },
    "scripts/seed-execution-context.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "One-off seed writing the first real Execution Context checkpoint (Step 13.7 DONE_VERIFIED, EXTERNAL_ATTACK_SURFACE_DISCOVERY=PARTIAL) — safe to re-run, append-only.",
      "purpose_th": "สคริปต์เริ่มต้นครั้งเดียวที่เขียน checkpoint บริบทการดำเนินการจริงตัวแรก (Step 13.7 ยืนยันเสร็จสมบูรณ์, EXTERNAL_ATTACK_SURFACE_DISCOVERY=PARTIAL) รันซ้ำได้อย่างปลอดภัย เพิ่มต่อท้ายเท่านั้น",
      "exports": [],
      "status": "active"
    },
    "scripts/execution-context-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Regression suite for the Persistent Execution Context Runtime — restart survival, append-only history, the real Step Gate, owner-approval separation.",
      "purpose_th": "ชุดทดสอบสำหรับรันไทม์บริบทการดำเนินการแบบถาวร — การอยู่รอดข้ามการรีสตาร์ท ประวัติแบบเพิ่มต่อท้าย ประตูอนุมัติ Step จริง การแยกการอนุมัติของเจ้าของ",
      "exports": [],
      "status": "active"
    },
    "scripts/command-surface-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Regression suite for the Owner Command Surface — real intent resolution for every recognized pattern, the real Owner-confirmation safety boundary, honest UNRECOGNIZED handling.",
      "purpose_th": "ชุดทดสอบสำหรับพื้นที่คำสั่งเจ้าของ — การแยกแยะเจตนาจริงสำหรับทุกรูปแบบที่รู้จัก ขอบเขตความปลอดภัยการอนุมัติของเจ้าของจริง การจัดการคำสั่งที่ไม่รู้จักอย่างซื่อสัตย์",
      "exports": [],
      "status": "active"
    },
    "app/api/admin/ide/_lib/factoryReadinessGateRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Factory Readiness Gate — real, live, evidence-based READY/NOT_READY verdict across the full Instruction->Release Gate closed loop; every stage computed from a live check (file existence, live worker health, live registry status), never hardcoded (owner, 2026-08-07, full-pipeline audit).",
      "purpose_th": "ประตูความพร้อมของโรงงาน — ตัดสิน READY/NOT_READY ตามหลักฐานจริงและสดตลอดวงจรปิดตั้งแต่คำสั่งจนถึงประตูปล่อยรุ่น ทุกขั้นคำนวณจากการตรวจสอบจริง ไม่มีการฮาร์ดโค้ด",
      "exports": [
        "FactoryReadinessReport",
        "FactoryStageId",
        "FactoryStageReport",
        "StageStatus",
        "computeFactoryReadinessReport",
        "recordFactoryReadinessEvidence"
      ],
      "status": "active"
    },
    "scripts/factory-readiness-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Regression suite for the Factory Readiness Gate — every stage backed by live evidence, honest WORKER/executionToMutation finding, Commit/Push reported as actively DENIED, Deploy stays NOT_IMPLEMENTED.",
      "purpose_th": "ชุดทดสอบสำหรับประตูความพร้อมของโรงงาน — ทุกขั้นมีหลักฐานสดรองรับ ผลตรวจ WORKER/executionToMutation ตามจริง Commit/Push รายงานว่าถูกปฏิเสธเชิงนโยบายจริง Deploy ยังคง NOT_IMPLEMENTED",
      "exports": [],
      "status": "active"
    },
    "engines/documents/types.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Document Engine shared types (DocType/DocData/DocItem/DocEvent/DOC_LABELS) — extracted from engine.ts (owner, 2026-08-07, Foundation Cleanup Pass) to fix a real circular dependency: engine.ts imports renderDocument from template.ts, and template.ts needed DocData from engine.ts. Neutral module neither engine imports from the other; engine.ts re-exports everything unchanged for full backward compatibility.",
      "purpose_th": "ชนิดข้อมูลที่ใช้ร่วมกันของเครื่องมือสร้างเอกสาร (DocType/DocData/DocItem/DocEvent/DOC_LABELS) — แยกออกจาก engine.ts เพื่อแก้ปัญหา circular dependency จริงที่พบ (engine.ts นำเข้า renderDocument จาก template.ts และ template.ts ต้องการ DocData จาก engine.ts) เป็นโมดูลกลางที่ทั้งสองฝั่งไม่นำเข้าจากกันเอง engine.ts ยัง re-export ทุกอย่างเหมือนเดิมเพื่อไม่ให้ผู้ใช้เดิมเสียหาย",
      "exports": [
        "DOC_LABELS",
        "DocType",
        "DocData",
        "DocItem",
        "DocEvent"
      ],
      "status": "active"
    },
    "services/data-boundary/dataBoundaryRuntime.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "DATA_BOUNDARY_INTEGRITY_GATE — canonical shared runtime that detects silent semantic corruption (unsafe long IDs, float money drift, undeclared Date/Map/Set/BigInt, undefined-as-patch, required-field loss) when data crosses a JSON/API/Queue/Worker/Storage boundary. Fails closed via DataIntegrityBoundaryFailure. Used by Worker Request/Response and Artifact/Evidence boundaries; ready for API/Event/Document-Finance boundaries.",
      "purpose_th": "ประตูตรวจสอบความถูกต้องของข้อมูลที่ข้ามขอบเขต JSON/API/Queue/Worker/Storage แบบรวมศูนย์ — ตรวจจับ ID จำนวนเต็มไม่ปลอดภัย, ความคลาดเคลื่อนของทศนิยมเงิน, Date/Map/Set/BigInt ที่ไม่ได้ประกาศ, undefined ที่แฝงความหมาย PATCH, และฟิลด์ที่หายไปหลัง round-trip แล้วปฏิเสธข้อมูลทันทีเมื่อพิสูจน์ความถูกต้องไม่ได้",
      "exports": [
        "BoundaryId",
        "BoundaryVerdict",
        "BoundaryEvidenceEntry",
        "DATA_INTEGRITY_BOUNDARY_FAILURE",
        "DataIntegrityBoundaryFailure",
        "BoundaryOutcome",
        "PatchState",
        "FieldContract",
        "parseJsonPreservingPrecision",
        "moneyStringToMinorUnits",
        "minorUnitsToMoneyString",
        "GateOptions",
        "decodeAtBoundary",
        "decodeParsedAtBoundary",
        "encodeAtBoundary",
        "encodeValueAtBoundary",
        "checkAtBoundary"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/workerTaskOrchestrator.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Job Contract dispatch core (owner, 2026-08-09, Software Factory Readiness gap fill; extended by MANAGER-07 this session). createJobContract()/runScopedWorkerJob() dispatch a scoped Job Contract to a real WorkerType Adapter with permittedReadScope/permittedWriteScope enforcement. This session added submitJobContractQuestion() (Rule 251's only Worker-facing entry point) and a real, deliberate refusal (NO_COMPATIBLE_WORKER) for workerRole=EDGE_FUNCTION_WORKER rather than silently misrouting it into CODE_WORKER.",
      "purpose_th": "แกนกลาง dispatch ของ Job Contract (owner, 2026-08-09, Software Factory Readiness; MANAGER-07 ต่อเติมใน session นี้) createJobContract()/runScopedWorkerJob() ส่งงานตาม Job Contract ที่จำกัดขอบเขตไปยัง Worker Adapter จริง session นี้เพิ่ม submitJobContractQuestion() และการปฏิเสธ EDGE_FUNCTION_WORKER อย่างจงใจแทนการส่งผิดไปที่ CODE_WORKER",
      "exports": [
        "AttemptRecord",
        "ConcurrentMutationEvidence",
        "JobContract",
        "JobContractUiScanConfig",
        "LiveAcceptanceProofOutcome",
        "WorkerJobResult",
        "WorkerJobStatus",
        "__debugResetWorkerAcceptanceProof",
        "createJobContract",
        "createUiWorkerJobContract",
        "getLastWorkerAcceptanceProof",
        "runLiveAcceptanceProofAndUpdateReadiness",
        "runScopedWorkerJob",
        "submitJobContractQuestion"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/acceptanceContractRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real deterministic criterion compiler/evaluator — compiles a Worker task real acceptance_criteria strings into typed CompiledCriterion entries (FILE_EXISTS, TEST_MUST_PASS, and more), then evaluates real evidence against them. Never a live LLM judgment call.",
      "purpose_th": "ตัวแปลและตรวจเงื่อนไขการยอมรับงานแบบกำหนดแน่นอน (ไม่ใช้ AI ตัดสิน) — แปลเงื่อนไขจริงของงาน (เช่น ไฟล์ต้องมีอยู่จริง, การทดสอบต้องผ่านจริง) แล้วตรวจหลักฐานจริงเทียบกับเงื่อนไขเหล่านั้น",
      "exports": [
        "AcceptanceEvidence",
        "CompiledCriterion",
        "CompiledCriterionKind",
        "CriterionResult",
        "UiScanEvidenceLike",
        "compileAcceptanceCriteria",
        "evaluateAcceptanceContract"
      ],
      "status": "active"
    },
    "app/admin/connectors/_lib/types.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Client-side mirror of catalog.ts's real CatalogEntry shape (manually kept in sync across the client/server route boundary) for the /admin/connectors page and the new /admin/ide Connections rail.",
      "purpose_th": "สำเนาชนิดข้อมูลจริงของรายการผู้ให้บริการที่ใช้ฝั่งหน้าเว็บ ให้ตรงกับข้อมูลจริงฝั่งเซิร์ฟเวอร์เสมอ",
      "exports": [
        "CatalogEntry",
        "ConnectPrepareResponse",
        "ConnectorFamily",
        "Direction",
        "FAMILY_LABELS",
        "ProviderDerivedValue",
        "ProviderDiscoveryEntry",
        "ProviderEvidenceRef",
        "ProviderFieldSpec",
        "ProvidersListResponse",
        "WorkerHealthStatus",
        "healthColor"
      ],
      "status": "active"
    },
    "app/api/admin/connectors/catalog/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real GET API serving the merged Connector Catalog (ADMIN_TIER auth required) — the one real endpoint both /admin/connectors and the new /admin/ide Connections rail fetch from.",
      "purpose_th": "API จริงสำหรับดึงรายการผู้ให้บริการภายนอกที่รวมแล้ว ต้องยืนยันตัวตนระดับ Admin เป็นจุดเดียวที่ทั้งหน้า Connectors และแท็บ Connections ใหม่ใน IDE เรียกใช้ร่วมกัน",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/admin/connectors/_lib/providerDescriptors.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Static, declared-only descriptive facts (name, capabilities, logo, permissions) for known providers — deliberately never contains status/health, which always comes from a real, live source.",
      "purpose_th": "ข้อมูลอธิบายผู้ให้บริการที่รู้จักแล้ว (ชื่อ, ความสามารถ, โลโก้) เป็นข้อมูลคงที่เท่านั้น ไม่มีสถานะการเชื่อมต่อปนอยู่ สถานะจริงมาจากแหล่งอื่นเสมอ",
      "exports": [
        "AI_WORKER_DESCRIPTORS",
        "KNOWN_PROVIDER_DESCRIPTORS",
        "ProviderDescriptor",
        "describeConnectorSlug"
      ],
      "status": "active"
    },
    "app/api/admin/connectors/_lib/catalog.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real, read-only 3-way join of DB connectors, the AI/Code Worker Adapter Registry, and Integration Gateway adapters into one Connector Catalog — every status/health field is copied verbatim from a real source or a static declared fact, never fabricated.",
      "purpose_th": "รวมข้อมูลผู้ให้บริการภายนอกจริงจาก 3 แหล่ง (ตัวเชื่อมต่อในฐานข้อมูล, ทะเบียน AI Worker, Integration Gateway) เป็นรายการเดียว ทุกสถานะมาจากของจริงเท่านั้น ไม่มีการมโนสถานะ",
      "exports": [
        "CatalogEntry",
        "ConnectorFamily",
        "Direction",
        "FunctionGroup",
        "buildConnectorCatalog",
        "groupByFamily",
        "groupByFunction"
      ],
      "status": "active"
    },
    "scripts/switch-based-orchestrator-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real acceptance suite for switchBasedOrchestratorRuntime.ts (Constitution Rule 252) — proves DROP on invalid/duplicate/no-evidence input, BLOCKED on unresolved dependency, honest DISPATCH_DENIED_UNREGISTERED against the real 0/6 Worker registration state, lock contention/independence, and the REPAIR-loop-never-asks-Owner-unless-Rule-255-criteria-match behavior. 22/22 passing.",
      "purpose_th": "ชุดทดสอบจริงของ switchBasedOrchestratorRuntime.ts (Constitution Rule 252) — พิสูจน์การ DROP เมื่อ input ไม่ถูกต้อง/ซ้ำ/ไม่มีหลักฐาน, BLOCKED เมื่อมี dependency ค้าง, การปฏิเสธ dispatch อย่างตรงไปตรงมาตามสถานะ Worker จริงที่ยัง 0/6 และ REPAIR loop ที่ไม่ถาม Owner จนกว่าจะเข้าเงื่อนไข Rule 255 จริง ผ่านจริง 22/22",
      "exports": [],
      "status": "active"
    },
    "scripts/manager-question-queue-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real acceptance suite for managerQuestionRuntime.ts (Constitution Rule 251) — proves 10-Worker question dedup into 1 real entry, registry-first auto-resolution across 2 independent shapes, single-Owner-answer fan-out including a late 11th asker, and a real whole-repo import scan (with an ALLOWED_FILES list for legitimate read-only verifiers) confirming only this module may expose Owner-facing functions. 21/21 passing.",
      "purpose_th": "ชุดทดสอบจริงของ managerQuestionRuntime.ts (Constitution Rule 251) — พิสูจน์การรวมคำถามซ้ำจาก Worker 10 ตัวเหลือ 1 รายการจริง, การตอบอัตโนมัติจาก Registry, การกระจายคำตอบของ Owner ไปยังผู้ถามทุกคน และสแกน import ทั้ง repo ยืนยันว่ามีเพียงไฟล์นี้เท่านั้นที่เข้าถึง Owner ได้ ผ่านจริง 21/21",
      "exports": [],
      "status": "active"
    },
    "scripts/execution-hand-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real acceptance suite for executionHandRuntime.ts (Constitution Rule 258) — proves Job Contract validation, all 10 gated operations, Cost Gate integration, the lock/evidence/STANDBY protocol, and all 5 structural negative guarantees (cannot ask Owner, cannot dispatch Workers, cannot read the full Registry/Constitution/CURRENT_STATE, cannot invent work, cannot self-declare PASS) each with a positive control. 37/37 passing.",
      "purpose_th": "ชุดทดสอบจริงของ executionHandRuntime.ts (Constitution Rule 258) — พิสูจน์การตรวจ Job Contract, ปฏิบัติการทั้ง 10 ประเภท, การต่อ Cost Gate, และข้อห้ามเชิงโครงสร้างทั้ง 5 ข้อ (อ่าน Registry เต็ม/ถาม Owner/dispatch Worker อื่น/สร้างงานเอง/ประกาศ PASS เอง) ผ่านจริง 37/37",
      "exports": [
        "ExecutionHandStatus",
        "WorkerJobStatus"
      ],
      "status": "active"
    },
    "scripts/execution-hand-dispatch-run.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Small, real, reusable CLI helper that calls executionHandRuntime.ts's real runExecutionHandJobFromInbox() to actually run a Job Contract sitting in workers/execution-hand/INBOX/ — built because no CLI entry point existed to run a single real Job Contract outside the acceptance suite (checked first, per Rule 101). Used to run the real TASK-009/018/044 backlog dispatches.",
      "purpose_th": "เครื่องมือ CLI เล็กๆ ที่เรียก runExecutionHandJobFromInbox() จริงของ executionHandRuntime.ts เพื่อรัน Job Contract ที่วางไว้ใน workers/execution-hand/INBOX/ จริง สร้างขึ้นเพราะยังไม่มีทางรันงานเดี่ยวนอกชุดทดสอบมาก่อน ใช้จริงกับ TASK-009/018/044",
      "exports": [],
      "status": "active"
    },
    "scripts/cost-gate-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real acceptance suite for costGateRuntime.ts (Constitution Rule 257) — proves FREE_LOCAL/PAID_EXTERNAL/UNKNOWN_COST classification, budget-based RELEASE/LOCK outcomes with real file-persisted bookkeeping, LOCK escalation landing in Rule 251's real Owner queue, and structural proof no Worker/Adapter can self-approve its own spend. 49/49 passing.",
      "purpose_th": "ชุดทดสอบจริงของ costGateRuntime.ts (Constitution Rule 257) — พิสูจน์การจัดประเภท FREE_LOCAL/PAID_EXTERNAL/UNKNOWN_COST, ผล RELEASE/LOCK ตามงบประมาณจริง, การ escalate LOCK ไปยังคิว Owner จริงของ Rule 251 ผ่านจริง 49/49",
      "exports": [],
      "status": "active"
    },
    "plugins/agent/server.ts": {
      "owner": "plugins",
      "layer": "plugins",
      "purpose": "Real, minimal, honestly-labeled NOT_IMPLEMENTED HTTP stub (TASK-018, DNA-000109) — fixes plugins/agent/start.sh's real startup crash (the file was registered in registry/services.json, port 7777, but genuinely did not exist on disk since the 2026-07-06 reorg). Listens on the one real, concrete value registry/services.json declares; every request gets an honest 501 NOT_IMPLEMENTED — no route/dispatch behavior is invented since none is specified anywhere in this repo.",
      "purpose_th": "HTTP stub ที่ตอบ NOT_IMPLEMENTED อย่างตรงไปตรงมา (TASK-018, DNA-000109) — แก้ปัญหา plugins/agent/start.sh สตาร์ทไม่ได้จริง (ไฟล์นี้ถูกลงทะเบียนใน services.json พอร์ต 7777 แต่ไม่มีอยู่จริงมาตั้งแต่การจัดโครงสร้างใหม่ 2026-07-06) ทุก request ได้รับคำตอบ 501 ตรงไปตรงมา ไม่มีการมโนพฤติกรรมที่ไม่มีสเปกจริง",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "app/api/admin/ide/_lib/switchBasedOrchestratorRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Switch-Based Orchestrator (Constitution Rule 252, Closed-Loop Factory Mode) — the real gate pipeline (VALIDATE->CLASSIFY->DEDUP->NOISE_FILTER->DEPENDENCY_CHECK->LOCK->ROUTE->WORKER->EVIDENCE->VERIFY) and 9-state work-item machine (BLOCKED/READY/LOCKED/RUNNING/VERIFYING/PASSED/REPAIR/REJECTED/DONE). MANAGER-07 only controls/routes/locks/schedules/observes here — never computes Worker-role content itself, proven structurally.",
      "purpose_th": "Switch-Based Orchestrator (Constitution Rule 252, Closed-Loop Factory Mode) — สายพาน gate จริง (VALIDATE->CLASSIFY->DEDUP->NOISE_FILTER->DEPENDENCY_CHECK->LOCK->ROUTE->WORKER->EVIDENCE->VERIFY) และ state machine 9 สถานะของงานแต่ละชิ้น MANAGER-07 ทำหน้าที่ควบคุม/ส่งงาน/ล็อกเท่านั้น ไม่คำนวณเนื้องานของ Worker เอง",
      "exports": [
        "CapabilityClassification",
        "DispatchOutcome",
        "DispatchOutcomeKind",
        "GateAuditEvent",
        "GateDropReason",
        "GateDropRecord",
        "GateInputSubmission",
        "GateIntakeResult",
        "OrchestratorError",
        "RepairAttempt",
        "VerificationHandlingResult",
        "VerificationOutcomeInput",
        "WorkItem",
        "WorkItemState",
        "__debugDropLogCount",
        "__debugForceRunning",
        "__debugReset",
        "__debugWorkItemCount",
        "attemptDispatch",
        "classifyCapability",
        "classifyEscalation",
        "getWorkItem",
        "listDrops",
        "listWorkItems",
        "reportVerificationOutcome",
        "submitGateInput"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/registryWriterRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "The one sanctioned writer for registry/FACTORY_CENTRAL_REGISTRY.json (GAP-1 Advisor exception). Never decides — every finding it writes lands as NEW or IMPLEMENTED_PENDING_MANAGER_VERIFY, never with MANAGER-07's own evaluation filled in.",
      "purpose_th": "ตัวเขียนข้อมูลตัวเดียวที่ได้รับอนุญาตจริงให้เขียน registry/FACTORY_CENTRAL_REGISTRY.json (ข้อยกเว้น GAP-1) ไม่ตัดสินใจแทนใคร — ทุกรายการที่เขียนจะมีสถานะเป็น 'ใหม่' หรือ 'รอ MANAGER-07 ตรวจสอบ' เท่านั้น ไม่ใส่ผลการประเมินของ MANAGER-07 เอง",
      "exports": [
        "FindingSource",
        "LockResult",
        "WriteFindingInput",
        "acquireLock",
        "releaseLock",
        "writeFinding"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/managerQuestionRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Manager Question Queue (Constitution Rule 251, Single Owner Inquiry Authority) — the only real, Owner-facing question surface in the Factory. submitWorkerQuestion() dedupes concurrent Workers' same underlying question (real keyword-overlap coefficient), does a real registry-first lookup across 5 mandated files before ever escalating, and getOwnerFacingQueue()/answerAggregatedQuestion() are the sole functions any code may import to reach the Owner — proven via a real, repo-wide import-graph scan with a positive control.",
      "purpose_th": "Manager Question Queue (Constitution Rule 251, สิทธิ์ถาม Owner โดยตรงมีเพียง Manager) — ช่องทางเดียวที่แท้จริงในการถาม Owner ของโรงงาน รวมคำถามซ้ำจาก Worker หลายตัวที่ถามเรื่องเดียวกัน ตรวจ Registry ก่อนเสมอก่อน escalate เป็นฟังก์ชันเดียวในระบบที่ได้รับอนุญาตให้ถึง Owner ได้จริง",
      "exports": [
        "AnswerAggregatedQuestionOutcome",
        "MANAGED_REGISTRY_FILES",
        "ManagerQuestionAuditEvent",
        "ManagerQuestionError",
        "ManagerQuestionRecord",
        "ManagerQuestionStatus",
        "OwnerFacingQuestion",
        "OwnerFacingQuestionAsker",
        "RegistryLookupHit",
        "SubmitWorkerQuestionInput",
        "SubmitWorkerQuestionOutcome",
        "WorkerQuestionAsk",
        "__debugGetQuestionRecord",
        "__debugQuestionCount",
        "__debugResetManagerQuestionQueue",
        "answerAggregatedQuestion",
        "extractKeywords",
        "getAnswerForAsk",
        "getOwnerFacingQueue",
        "overlapCoefficient",
        "submitWorkerQuestion"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/executionHandRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "EXECUTION_HAND (Constitution Rule 258) — minimal-context Back Office Execution Worker. Real Job Contract validation (10 required fields, BLOCKED on any missing, never inferred), 10 gated operation types, lock->allowed_paths-only->evidence->return->unlock->STANDBY protocol, terminal states EXECUTED/FAILED/BLOCKED only (never self-declares PASS). Cannot read the full Registry/Constitution/CURRENT_STATE, ask the Owner, or dispatch other Workers — proven structurally, not just by convention.",
      "purpose_th": "EXECUTION_HAND (Constitution Rule 258) — Worker ปฏิบัติการฝ่ายหลังบ้านที่จำกัดบริบทให้น้อยที่สุด ตรวจสอบ Job Contract จริง (10 ฟิลด์บังคับ ขาดฟิลด์ใดคืน BLOCKED ทันที ห้ามเดา) มี 10 ประเภทปฏิบัติการที่อนุญาต สถานะปลายทางมีเพียง EXECUTED/FAILED/BLOCKED เท่านั้น ห้ามประกาศ PASS เอง",
      "exports": [
        "EXECUTION_HAND_OPERATIONS",
        "ExecutionHandEvidenceItem",
        "ExecutionHandJobContract",
        "ExecutionHandOperation",
        "ExecutionHandResult",
        "ExecutionHandStatus",
        "JobContractValidationBlocked",
        "JobContractValidationOk",
        "LocalCriterionCheck",
        "PathScopeCheck",
        "ScopeLockResult",
        "__debugClearExecutionHandLock",
        "__debugClearOutboxAndEvidence",
        "acquireScopeLock",
        "evaluateLocalAcceptanceCriteria",
        "executeJobContract",
        "isPathWithinAllowedScope",
        "listInboxJobContracts",
        "readExecutionHandStatusMirror",
        "releaseScopeLock",
        "runExecutionHandJobFromInbox",
        "validateJobContract"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/evidenceCollectorRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GAP-1 Evidence Collector (one-time Advisor-role exception): validates that a real observation carries real, non-empty evidence[] before it can enter the Factory Central Registry pipeline — an observation with no evidence is rejected here, never reaches Normalization.",
      "purpose_th": "ตัวรับและตรวจสอบหลักฐานขั้นแรกของ GAP-1 (ข้อยกเว้นเฉพาะกิจที่ Owner อนุญาต) — ตรวจว่าข้อสังเกตแต่ละรายการมีหลักฐานจริงแนบมาก่อนเข้าสู่ระบบ ถ้าไม่มีหลักฐานจะถูกปฏิเสธตั้งแต่ขั้นนี้ ไม่ผ่านไปถึงขั้น Normalization",
      "exports": [
        "EvidenceItem",
        "EvidenceSourceType",
        "ObservationOrigin",
        "RawObservation",
        "ValidationResult",
        "collectEvidence",
        "validateObservation"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/costGateRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Execution Plane Cost Gate (Constitution Rule 257) — real cost_class classification (FREE/ESTIMATED_COST/PAID/UNKNOWN_COST per Worker, FREE_LOCAL/PAID_EXTERNAL/UNKNOWN_COST closed-allowlist per RUN_COMMAND/RUN_TEST/BUILD), checkCostGate()/grantCostBudget()/revokeCostBudget()/recordActualCost(). Gates every real dispatch path (codeWorkerRuntime.ts, switchBasedOrchestratorRuntime.ts, executionHandRuntime.ts) before a costed operation runs; LOCK escalates through Rule 251's real Owner queue tagged financial_approval_required.",
      "purpose_th": "Execution Plane Cost Gate (Constitution Rule 257) — จัดประเภทค่าใช้จ่ายจริง (FREE/ESTIMATED_COST/PAID/UNKNOWN_COST ต่อ Worker, FREE_LOCAL/PAID_EXTERNAL/UNKNOWN_COST แบบ allowlist ปิดสำหรับคำสั่ง RUN_COMMAND/RUN_TEST/BUILD) ตรวจก่อนทุกการ dispatch ที่มีค่าใช้จ่ายจริง LOCK จะส่งต่อผ่านคิว Owner ของ Rule 251 พร้อม tag financial_approval_required",
      "exports": [
        "CostBudgetEntry",
        "CostBudgetScope",
        "CostBudgetStatus",
        "CostClass",
        "CostGateOutcome",
        "CostGateOutcomeKind",
        "CostGateRequest",
        "CostLedgerEntry",
        "GrantCostBudgetInput",
        "OperationCostClass",
        "OperationCostClassification",
        "__debugClearBudgets",
        "checkCostGate",
        "classifyOperationCommand",
        "grantCostBudget",
        "listCostBudgets",
        "listCostLedgerEntries",
        "recordActualCost",
        "revokeCostBudget",
        "shouldRunLiveSection"
      ],
      "status": "active"
    },
    "scripts/gap-loop-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real acceptance suite for gapLoopRuntime.ts (Rule 255 amendment) — proves real classification of FCR-009/011/012's actual live description text, real duplicate detection reusing managerQuestionRuntime.ts's dedup, real NOT_STABLE computation against live repo state (WORKER_IDENTITIES.json, open findings), and structural proof of zero daemon/cron/auto-trigger code. 20/20 passing.",
      "purpose_th": "ชุดทดสอบจริงของ gapLoopRuntime.ts (ส่วนขยาย Rule 255) — พิสูจน์การจัดหมวดจริงของ FCR-009/011/012, การตรวจจับ Gap ซ้ำจริง, การคำนวณ NOT_STABLE จากสถานะจริงของระบบ และไม่มีโค้ด daemon/cron ใดๆ ผ่านจริง 20/20",
      "exports": [
        "extractKeywords",
        "overlapCoefficient"
      ],
      "status": "active"
    },
    "scripts/edge-function-worker-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real acceptance suite for edgeFunctionWorkerRuntime.ts (11th WorkerType) — proves selectWorker() registration, real Cost Gate ordering before any network call (structural + behavioral), URL/auth-header construction against real profile-refresh.ts/storage-threshold-watcher.ts precedent, and workerTaskOrchestrator.ts's real refusal to misroute this WorkerType. 20/20 passing, zero real money spent, zero real Edge Function invocations triggered.",
      "purpose_th": "ชุดทดสอบจริงของ edgeFunctionWorkerRuntime.ts (WorkerType ที่ 11) — พิสูจน์การลงทะเบียนจริง, ลำดับการตรวจ Cost Gate ก่อนเรียก network จริงเสมอ, และการปฏิเสธ misroute ของ workerTaskOrchestrator.ts ผ่านจริง 20/20 ไม่เสียเงินจริง ไม่เรียก Edge Function จริงเลย",
      "exports": [
        "__debugDispatchAfterRelease",
        "dispatchEdgeFunctionWorkerJob"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/gapLoopRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Factory Gap Loop (Constitution Rule 255 amendment) — classifyGap() over the real 10-category type_enum (CODE_GAP..OBSERVABILITY_GAP, never a forced guess), findDuplicateGap() reusing managerQuestionRuntime.ts's real keyword-overlap dedup to merge duplicate Gaps instead of creating a second Task, computeFactoryStatus() reading real, live state (WORKER_IDENTITIES.json registration count, open FACTORY_CENTRAL_REGISTRY.json findings) to produce an honest STABLE/NOT_STABLE verdict, never asserted.",
      "purpose_th": "Factory Gap Loop (ส่วนขยายของ Constitution Rule 255) — classifyGap() จัดหมวด Gap จริงตาม type_enum 10 หมวด (ไม่เดาถ้าไม่ชัด), findDuplicateGap() ใช้ตัวรวมคำถามซ้ำเดิมของ managerQuestionRuntime.ts เพื่อรวม Gap ซ้ำแทนสร้างงานใหม่ซ้ำ, computeFactoryStatus() อ่านสถานะจริงเพื่อสรุป STABLE/NOT_STABLE อย่างตรงไปตรงมา",
      "exports": [
        "DuplicateGapResult",
        "ExistingFindingForDedup",
        "FactoryStatusOptions",
        "FactoryStatusResult",
        "GAP_TYPES",
        "GapClassification",
        "GapType",
        "classifyGap",
        "computeFactoryStatus",
        "findDuplicateGap"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/edgeFunctionWorkerRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "EDGE_FUNCTION_WORKER (11th WorkerType, Owner-authorized exception to Rule 252, DNA-000082/083) — real dispatch bridge from Next.js server code into a Supabase Edge Function, reusing profile-refresh.ts's real fire-and-forget queue+fetch pattern. Real Cost Gate check (PAID/UNKNOWN_COST) before any network call; workerTaskOrchestrator.ts#runScopedWorkerJob() real-refuses this WorkerType rather than silently misrouting it into CODE_WORKER.",
      "purpose_th": "EDGE_FUNCTION_WORKER (WorkerType ที่ 11 ข้อยกเว้นที่ Owner อนุญาตต่อ Rule 252, DNA-000082/083) — สะพาน dispatch จริงจากโค้ด server ของ Next.js ไปยัง Supabase Edge Function ใช้รูปแบบ queue+fetch แบบ fire-and-forget เดิมจาก profile-refresh.ts ตรวจ Cost Gate จริงก่อนเรียก network ทุกครั้ง",
      "exports": [
        "AwaitedDeliveryOutcome",
        "DispatchEdgeFunctionWorkerJobOptions",
        "EdgeFunctionAuthMode",
        "EdgeFunctionDispatchResult",
        "EdgeFunctionDispatchStatus",
        "EdgeFunctionWorkerJobContract",
        "JobContractValidationBlocked",
        "JobContractValidationOk",
        "ResolvedAuthHeader",
        "__debugDispatchAfterRelease",
        "__setConnectorCredentialResolverForTest",
        "buildEdgeFunctionUrl",
        "createEdgeFunctionWorkerJobContract",
        "dispatchEdgeFunctionWorkerJob",
        "listDeployedEdgeFunctions",
        "resolveAuthHeader",
        "validateEdgeFunctionWorkerJobContract"
      ],
      "status": "active"
    },
    "scripts/system-reality-report-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real acceptance suite (10 cases) for ownerLanguage.ts — full-sweep (not spot-check) scan proving zero banned technical terms ever reach Owner-facing text, while the same real technical detail remains available in the drill-down layer.",
      "purpose_th": "ชุดทดสอบจริง 10 ข้อสำหรับ ownerLanguage.ts — สแกนข้อความทั้งหมด (ไม่ใช่สุ่มตรวจ) พิสูจน์ว่าไม่มีศัพท์เทคนิคต้องห้ามหลุดไปถึงเจ้าของเลย ในขณะที่รายละเอียดทางเทคนิคจริงยังคงอยู่ในชั้นเจาะลึกให้ตรวจสอบได้",
      "exports": [],
      "status": "active"
    },
    "scripts/system-reality-model-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real acceptance suite (26 cases) for systemRealityRuntime.ts — cross-checks every claimed capability status and connection gap against real, currently-live registry/architecture-book.json evidence, including a test-integrity check that its own cited findings still really exist.",
      "purpose_th": "ชุดทดสอบจริง 26 ข้อสำหรับ systemRealityRuntime.ts — ตรวจสอบสถานะและช่องว่างการเชื่อมต่อทุกรายการที่อ้างว่าพบ เทียบกับหลักฐานจริงปัจจุบันใน registry/architecture-book.json รวมถึงตรวจว่าหลักฐานที่อ้างถึงยังมีอยู่จริง",
      "exports": [],
      "status": "active"
    },
    "scripts/system-reality-gaploop-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real acceptance suite (17 cases) for gapLoopBridge.ts — proves it real-writes exactly one new finding, correctly detects duplicates on a second run, and is never wired into any auto-trigger anywhere in the repo; cleans up its own disposable test finding after running.",
      "purpose_th": "ชุดทดสอบจริง 17 ข้อสำหรับ gapLoopBridge.ts — พิสูจน์ว่าการเขียนข้อมูลจริงเกิดขึ้นครั้งเดียวตามที่ควร ตรวจจับรายการซ้ำได้ถูกต้องเมื่อรันซ้ำ และไม่ถูกเชื่อมให้ทำงานอัตโนมัติที่ไหนในระบบเลย พร้อมลบรายการทดสอบของตัวเองหลังรันเสร็จ",
      "exports": [],
      "status": "active"
    },
    "components/workspace/systemRealityPolling.ts": {
      "owner": "components",
      "layer": "components",
      "purpose": "Real 120s setInterval polling helper for the System Reality Report section, reusing the existing admin-dashboard polling convention rather than inventing a new one; genuine realtime was investigated and honestly rejected (no real Supabase subscription covers this data).",
      "purpose_th": "ตัวช่วย polling จริงทุก 120 วินาทีสำหรับส่วนรายงานสถานะระบบ ใช้รูปแบบเดิมที่มีอยู่แล้วในหน้า dashboard ไม่สร้างรูปแบบใหม่ ได้ตรวจสอบแล้วว่าไม่มีช่องทาง realtime จริงที่ครอบคลุมข้อมูลนี้ จึงไม่อ้างว่าเป็น realtime",
      "exports": [
        "SYSTEM_REALITY_POLL_INTERVAL_MS",
        "startSystemRealityPolling"
      ],
      "status": "active"
    },
    "components/workspace/SystemRealityReportSection.tsx": {
      "owner": "components",
      "layer": "components",
      "purpose": "The real 5-section client component rendering the Owner System Reality Report (SYSTEM STATUS / WORKING NOW / NOT WORKING / CONNECTION GAPS / NEXT SYSTEM ACTION) on the home page, including its own real polling for near-real-time updates.",
      "purpose_th": "หน้าจอจริง 5 ส่วนที่แสดงรายงานสถานะระบบให้เจ้าของบนหน้าแรก (สถานะระบบ / ที่ทำงานได้ / ที่ยังไม่ทำงาน / จุดที่ยังไม่เชื่อมต่อ / ขั้นตอนถัดไป) รวมถึงกลไก polling ของตัวเองเพื่ออัปเดตใกล้เคียงเวลาจริง",
      "exports": [
        "SystemRealityReportSection"
      ],
      "status": "active"
    },
    "app/api/admin/system-reality/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real GET route (ADMIN_TIER auth required) serving the Owner System Reality Report — the one real HTTP entrypoint the Owner-facing UI section fetches from.",
      "purpose_th": "จุดเชื่อมต่อ API จริง (ต้องยืนยันตัวตนระดับ Admin) สำหรับส่งรายงานสถานะจริงของระบบให้เจ้าของ — เป็นทางเข้าเดียวที่หน้าจอ Owner เรียกใช้จริง",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/admin/system-reality/_lib/ownerLanguage.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Owner-language translation layer: sanitizeOwnerText() mechanically strips TypeScript/Git/registry-filename/technical jargon from Owner-facing text (never via an LLM call), computeSystemStatus() and buildOwnerSystemRealityReport() assemble the 5-section Thai business report from the real System Reality Model.",
      "purpose_th": "ชั้นแปลงข้อความให้เจ้าของอ่านเข้าใจ — sanitizeOwnerText() ตัดศัพท์เทคนิค (TypeScript, Git, ชื่อไฟล์ registry) ออกด้วยกลไกจริง ไม่ใช้ AI สรุป ส่วน computeSystemStatus() และ buildOwnerSystemRealityReport() ประกอบรายงาน 5 หัวข้อภาษาไทยจากแบบจำลองสถานะจริงของระบบ",
      "exports": [
        "CONNECTION_STATE_LABELS",
        "OwnerCapabilityCard",
        "OwnerCapabilityDrilldown",
        "OwnerConnectionCard",
        "OwnerConnectionDrilldown",
        "OwnerNextAction",
        "OwnerSystemRealityReport",
        "OwnerSystemStatus",
        "STATUS_LABELS",
        "SystemStatusSummary",
        "buildOwnerSystemRealityReport",
        "computeSystemStatus",
        "containsHardBannedTerm",
        "sanitizeOwnerText"
      ],
      "status": "active"
    },
    "app/api/admin/system-reality/_lib/gapLoopBridge.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Deliberate, one-shot bridge from the Owner System Reality Report into the real Factory Gap Loop — writes a real finding via registryWriterRuntime.ts only when explicitly invoked, never auto-triggered by a page view; duplicate-detects against existing findings before writing.",
      "purpose_th": "สะพานเชื่อมจากรายงานสถานะจริงของ Owner เข้าสู่ Factory Gap Loop จริง — เขียนข้อมูลจริงผ่าน registryWriterRuntime.ts ก็ต่อเมื่อถูกสั่งอย่างชัดเจนเท่านั้น ไม่ทำงานอัตโนมัติเพียงเพราะมีคนเปิดดูหน้ารายงาน และตรวจสอบรายการซ้ำก่อนเขียนเสมอ",
      "exports": [
        "GapBridgeAction",
        "GapBridgeResult",
        "RunGapLoopBridgeOptions",
        "TRIGGER_STATUSES",
        "runGapLoopBridge"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/systemRealityRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Builds the real, evidence-only System Reality Model — one real fetch composes CapabilityStatus per real business capability from architecture-book.json's live reverse-dependency graph, FACTORY_CENTRAL_REGISTRY.json findings, and REALITY_INVENTORY_STEP1.md's cited research. Never hardcodes or fabricates a status; a capability with no real source is reported UNKNOWN, never guessed.",
      "purpose_th": "สร้างแบบจำลองสถานะจริงของระบบทั้งหมด (Owner System Reality) จากหลักฐานจริงเท่านั้น — อ่าน architecture-book.json, FACTORY_CENTRAL_REGISTRY.json และ REALITY_INVENTORY_STEP1.md มาประกอบเป็นสถานะแต่ละความสามารถทางธุรกิจ ห้ามเดาหรือมโนสถานะเด็ดขาด ถ้าไม่มีหลักฐานจริงจะรายงานว่า 'ไม่ทราบ' เท่านั้น",
      "exports": [
        "ArchNode",
        "ArchitectureBook",
        "CAPABILITY_STATUSES",
        "CapabilityRealityEntry",
        "CapabilityStatus",
        "ConnectionGapEntry",
        "ConnectionLinkState",
        "FcrFinding",
        "PATCH",
        "ReachabilityResult",
        "Step1State",
        "SystemRealityModel",
        "SystemRealityModelOptions",
        "__debugResetArchitectureBookCache",
        "buildSystemRealityModel",
        "computeLiveReachability",
        "isLiveProductionSurface",
        "loadArchitectureBook",
        "mapStep1State"
      ],
      "status": "active"
    },
    "scripts/dead-end-sweep-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real acceptance suite (24 cases) for deadEndSweepRuntime.ts — proves every finding cites real evidence, checks known real dead ends (engines/tax.ts, engines/vehicle-selector.ts) are found, and known-healthy modules are never falsely flagged.",
      "purpose_th": "ชุดทดสอบจริง 24 ข้อสำหรับ deadEndSweepRuntime.ts — พิสูจน์ว่าทุกรายการที่พบมีหลักฐานจริงอ้างอิง ตรวจพบจุดที่รู้อยู่แล้วว่าเป็น Dead End จริง (engines/tax.ts, engines/vehicle-selector.ts) และไม่ชี้ผิดว่าไฟล์ที่ทำงานปกติเป็น Dead End",
      "exports": [],
      "status": "active"
    },
    "scripts/architecture-summary-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real acceptance suite (18 cases) for architectureSummaryRuntime.ts — proves the 4-layer summary never fabricates content, correctly cites real sources, and honestly reports 'not yet documented' for genuinely undocumented files.",
      "purpose_th": "ชุดทดสอบจริง 18 ข้อสำหรับ architectureSummaryRuntime.ts — พิสูจน์ว่าไม่มีการมโนเนื้อหา อ้างอิงแหล่งข้อมูลจริงถูกต้อง และรายงานตรงๆ ว่า 'ยังไม่มีเอกสาร' สำหรับไฟล์ที่ยังไม่มีคำอธิบายจริง",
      "exports": [
        "getFolderSummary",
        "loadModuleRegistry"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/deadEndSweepRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Repo-wide Dead-End Sweep: classifies every real module/registry/worker-entry against 5 real dead-end patterns (Engine no caller / API no route / Registry no runtime / Worker no dispatcher / UI no consumer), reusing systemRealityRuntime.ts's reverse-dependency-graph technique rather than reimplementing it.",
      "purpose_th": "ตรวจสแกนทั้งระบบหาจุดที่สร้างไว้แต่ไม่มีใครเรียกใช้จริง (Dead End) 5 รูปแบบ — Engine ไม่มีผู้เรียก, API ไม่มี route, Registry ไม่มีตัวอ่านจริง, Worker ไม่มีตัวสั่งงาน, หน้าจอไม่มีผู้ใช้งาน — โดยใช้เทคนิค reverse-dependency graph เดิมจาก systemRealityRuntime.ts ไม่เขียนซ้ำ",
      "exports": [
        "DEAD_END_PATTERNS",
        "DeadEndFinding",
        "DeadEndPattern",
        "DeadEndSweepResult",
        "DeadEndSweepScopeCounts",
        "runDeadEndSweep"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/architectureSummaryRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "On-demand 4-layer file/folder summary builder (Computer/AI/Business/Owner language), composed purely from real, already-structured sources (module-registry.json, capability-roadmap.json, FCR evidence). Never runs a live LLM per file; a file with no real documentation honestly reports 'not yet documented'.",
      "purpose_th": "สร้างคำอธิบายไฟล์/โฟลเดอร์ 4 ชั้นภาษา (คอมพิวเตอร์/AI/ธุรกิจ/เจ้าของ) แบบเรียกตามต้องการ ประกอบจากข้อมูลจริงที่มีโครงสร้างอยู่แล้วเท่านั้น (module-registry.json, capability-roadmap.json, หลักฐาน FCR) ไม่เรียก AI สรุปสดทีละไฟล์ ไฟล์ที่ยังไม่มีคำอธิบายจริงจะรายงานตรงๆ ว่า 'ยังไม่มีเอกสาร'",
      "exports": [
        "AiLanguageLayer",
        "AiLanguageState",
        "BusinessLanguageCitation",
        "BusinessLanguageLayer",
        "BusinessLanguageSource",
        "ComputerLanguageLayer",
        "FileSummary",
        "FolderHealthCounts",
        "FolderPurposeExample",
        "FolderSummary",
        "GetFileSummaryOptions",
        "OwnerLanguageLayer",
        "getFileSummary",
        "getFolderSummary",
        "loadModuleRegistry"
      ],
      "status": "active"
    },
    "scripts/execution-planner-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real acceptance suite (11 cases) for executionPlannerRuntime.ts — proves the Owner's own worked example (8 ordered, dependency-chained steps) decomposes correctly, proves the isolation scope limit holds via a structural import-scan, and proves decomposition is genuinely input-driven (a non-matching command produces a different real plan).",
      "purpose_th": "ชุดทดสอบจริง 11 ข้อสำหรับตัวแตกคำสั่ง Execution Planner — พิสูจน์ว่าตัวอย่างจริงที่ Owner กำหนด (8 ขั้นตอนตามลำดับ) ถูกแตกออกมาถูกต้อง พิสูจน์ว่าขอบเขตการแยกเดี่ยวเป็นจริง และพิสูจน์ว่าการแตกงานขึ้นกับคำสั่งจริง ไม่ใช่จับคู่ข้อความตายตัว",
      "exports": [],
      "status": "active"
    },
    "app/api/admin/ide/_lib/executionPlannerRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real, pure Execution Planner — decomposes a raw Owner command plus a StructuredIntent into an ordered, dependency-chained TaskPlan of WorkItem-shaped draft steps (real keyword/regex classification, never a live LLM call). Deliberately isolated: never calls classifyCapability/submitGateInput/attemptDispatch or reads WORKER_IDENTITIES.json/TEAM_ORGANIZATION.json — produces a plan only, never dispatches.",
      "purpose_th": "ตัวแตกคำสั่ง Owner เป็นขั้นตอนงานตามลำดับจริง (ไม่ใช้ AI ตัดสิน ใช้การจับรูปแบบคำจริง) แต่ละขั้นเชื่อมโยงพึ่งพากันจริงตามลำดับ ถูกออกแบบให้แยกเดี่ยวจงใจ ไม่เรียกใช้ตัวจ่ายงานหรือข้อมูลทีม Worker ที่ยังไม่พร้อม — ทำหน้าที่แค่วางแผน ไม่สั่งงานเอง",
      "exports": [
        "CommandPatternKind",
        "PlannedWorkItem",
        "TaskPlan",
        "planExecution"
      ],
      "status": "active"
    },
    "scripts/dispatcher-execution-mode-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real acceptance suite (12 cases) for the Dispatcher executionMode branch (TASK-066) — proves classifyCapability is really exported, proves an ASYNCHRONOUS work item structurally reaches the real Integration Gateway publish() with a real, guard-validated GatewayEvent, and proves the SYNCHRONOUS/HUMAN_IN_LOOP path is byte-for-byte unchanged.",
      "purpose_th": "ชุดทดสอบจริง 12 ข้อสำหรับส่วนแยกเส้นทางงานแบบ ASYNCHRONOUS ในตัวจ่ายงาน — พิสูจน์ว่าฟังก์ชันจัดหมวดถูกเปิดให้เรียกจากภายนอกได้จริง งานแบบ ASYNCHRONOUS ไปถึงระบบเชื่อมต่อภายนอกจริงถูกต้อง และเส้นทางเดิม (SYNCHRONOUS) ไม่เปลี่ยนแปลงแม้แต่บรรทัดเดียว",
      "exports": [
        "classifyCapability"
      ],
      "status": "active"
    },
    "scripts/settings-real-wiring-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real acceptance suite (12 cases) for the /admin/ide Settings real-wiring build (TASK-068) — proves honest UNAVAILABLE status computation (never hardcoded ACTIVE), proves the checkbox-clickability gate is real, proves the Database Provider label reflects a live signal, and proves settings changes produce real, verifiable audit evidence.",
      "purpose_th": "ชุดทดสอบจริง 12 ข้อสำหรับการเชื่อมต่อหน้าตั้งค่า IDE ให้ใช้งานได้จริง — พิสูจน์ว่าสถานะ ใช้งานไม่ได้จริง คำนวณจากของจริงไม่ใช่ค่าตายตัว พิสูจน์ว่าช่องกาเครื่องหมายกดได้เฉพาะเมื่อมีระบบรองรับจริง และพิสูจน์ว่าทุกการเปลี่ยนค่ามีหลักฐานยืนยันจริง",
      "exports": [
        "computeSettingStatus"
      ],
      "status": "active"
    },
    "core/config/ide-settings.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Real IDE editor settings storage, mirroring core/config/company-settings.ts exactly — reuses the shared app_configs key-value mechanism (core/config-loader.ts). 3 real keys (auto-save/format-on-save/telemetry, all currently UNAVAILABLE since no runtime consumer exists yet) plus computeSettingStatus() for real, evidence-based per-item status.",
      "purpose_th": "ที่เก็บค่าตั้งค่าจริงของหน้าต่างแก้ไขโค้ดใน IDE ใช้กลไกเดิมที่มีอยู่แล้วร่วมกับข้อมูลบริษัท (ไม่สร้างระบบเก็บค่าใหม่) มี 3 ค่าจริง (บันทึกอัตโนมัติ/จัดรูปแบบอัตโนมัติ/การส่งข้อมูลใช้งาน) ซึ่งทั้งหมดยังแสดงสถานะ ใช้งานไม่ได้จริง อย่างตรงไปตรงมา เพราะยังไม่มีระบบใดใช้ค่านี้จริง",
      "exports": [
        "IDE_SETTINGS_KEYS",
        "IdeSettingStatus",
        "IdeSettings",
        "computeSettingStatus",
        "loadIdeSettings",
        "saveIdeSettings"
      ],
      "status": "active"
    },
    "scripts/autosave-runtime-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real acceptance suite (27 cases) for the Auto-save debounce runtime (TASK-069) — proves OFF never leaves a live timer, proves a fire-time re-check catches OFF-during-wait, proves LOCKED files are never scheduled, and proves real audit evidence is produced end to end.",
      "purpose_th": "ชุดทดสอบจริง 27 ข้อสำหรับตัวบันทึกไฟล์อัตโนมัติ — พิสูจน์ว่าปิดใช้งานแล้วไม่มีตัวจับเวลาค้างอยู่ พิสูจน์ว่าปิดระหว่างรอก็ยังตรวจจับได้ พิสูจน์ว่าไฟล์ที่ถูกล็อกจะไม่ถูกตั้งเวลาบันทึกเด็ดขาด และพิสูจน์ว่ามีหลักฐานการทำงานจริงครบทุกขั้นตอน",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/autoSaveRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Real, pure debounce scheduler for the Auto-save IDE setting — double-checks the live enabled state at both schedule time and fire time so turning Auto-save off can never leave a stale timer running. Fires into the exact same saveFile() path a manual Save uses, never a reimplementation of the write logic.",
      "purpose_th": "ตัวจับเวลาสำหรับบันทึกไฟล์อัตโนมัติจริง ตรวจสอบสถานะเปิด/ปิดสดทั้งตอนตั้งเวลาและตอนจะบันทึกจริง เพื่อไม่ให้มีการบันทึกค้างหลังปิดใช้งานแล้ว เมื่อถึงเวลาบันทึกจะเรียกกลไกบันทึกไฟล์เดียวกับปุ่มบันทึกด้วยมือทุกประการ ไม่มีทางลัด",
      "exports": [
        "AUTO_SAVE_DEBOUNCE_MS",
        "AutoSaveScheduler",
        "AutoSaveSchedulerOptions",
        "createAutoSaveScheduler"
      ],
      "status": "active"
    },
    "playwright.config.ts": {
      "owner": "playwright.config.ts",
      "layer": "playwright.config.ts",
      "purpose": "Real Playwright configuration for live, browser-driven interaction testing of /admin/ide (TASK-070, capability #62) — reuses the already-installed playwright package, zero new dependencies. Defines a real auth-setup project plus a no-auth project for unauthenticated route/redirect checks.",
      "purpose_th": "ค่าตั้งค่าจริงสำหรับการทดสอบคลิกจริงผ่านเบราว์เซอร์ ใช้แพ็กเกจที่มีอยู่แล้วในระบบ ไม่ได้เพิ่มของใหม่ กำหนดขั้นตอนเข้าสู่ระบบจริงแยกจากการทดสอบเส้นทางที่ไม่ต้องยืนยันตัวตน",
      "exports": [
        "default"
      ],
      "status": "active",
      "entry_point": true
    },
    "e2e/auth.setup.ts": {
      "owner": "e2e",
      "layer": "e2e",
      "purpose": "Real Playwright login flow — drives the actual /login form with real ADMIN_EMAIL/ADMIN_PASSWORD from .env.local (never a fabricated auth bypass) and saves the resulting real Supabase session for reuse by other e2e specs. Currently fails live: FCR-023, the on-file password is rejected by the real Supabase Auth backend.",
      "purpose_th": "ขั้นตอนเข้าสู่ระบบจริงสำหรับการทดสอบอัตโนมัติ ใช้แบบฟอร์มเข้าสู่ระบบจริงกับข้อมูลบัญชีจริงที่มีอยู่ ไม่ใช่ทางลัดปลอม ปัจจุบันล็อกอินไม่ผ่านจริง (FCR-023) เพราะรหัสผ่านที่บันทึกไว้ถูกปฏิเสธจากระบบยืนยันตัวตนจริง",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "scripts/register-github-oauth-connector.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real, idempotent GitHub OAuth connector registration script, mirroring the existing register-tiktok-connector.ts pattern — honestly SKIPs (no fake connector row) when GITHUB_OAUTH_CLIENT_ID/SECRET are not configured.",
      "purpose_th": "สคริปต์ลงทะเบียนการเชื่อมต่อ GitHub จริง ทำซ้ำได้อย่างปลอดภัย จะหยุดทำงานตรงไปตรงมา (ไม่สร้างข้อมูลปลอม) ถ้ายังไม่มีกุญแจเชื่อมต่อจริงตั้งค่าไว้",
      "exports": [],
      "status": "active"
    },
    "scripts/github-connector-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real acceptance suite (22 cases) for the GitHub Connections rail (TASK-073) — proves the Owner Command intent recognition, the GitHub-specific test check's honesty (rejects false positives), and the registration script's real, honest SKIP when uncredentialed.",
      "purpose_th": "ชุดทดสอบจริง 22 ข้อสำหรับส่วนเชื่อมต่อ GitHub ใหม่ — พิสูจน์ว่าคำสั่ง Owner จดจำได้ถูกต้อง การตรวจสอบเฉพาะ GitHub ไม่หลอกผลบวกปลอม และสคริปต์ลงทะเบียนหยุดทำงานอย่างตรงไปตรงมาเมื่อยังไม่มีกุญแจเชื่อมต่อจริง",
      "exports": [],
      "status": "active"
    },
    "scripts/ide-editor-overflow-verify.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real structural test (TASK-074) proving the FileEditor overflow/wrap-mode fix — a real >5000-character line does not break page layout, and the required overflow-containment CSS is really present in the source.",
      "purpose_th": "ชุดทดสอบจริงพิสูจน์ว่าการแก้ไขปัญหาบรรทัดยาวล้นจอได้ผลจริง — บรรทัดยาวเกิน 5,000 ตัวอักษรไม่ทำให้หน้าจอพัง และมีโค้ดจำกัดขอบเขตการเลื่อนจริงในไฟล์",
      "exports": [],
      "status": "active"
    },
    "scripts/registry-integrity-gate.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real, permanent Source<->Registry<->Git integrity gate (TASK-076/FCR-026) — classifies every module-registry.json entry into VALID/MOVED/DELETED/UNTRACKED/STALE/DUPLICATE/TYPE_MISMATCH/CASE_MISMATCH/UNKNOWN against real, current disk/git state. Currently NOT wired into the live pre-commit hook pending a scope fix (TASK-077).",
      "purpose_th": "เครื่องมือตรวจสอบความถูกต้องระหว่างไฟล์จริง/ทะเบียน/Git แบบถาวร จำแนกทุกรายการในทะเบียนตามสถานะจริง ยังไม่ต่อเข้าขั้นตอน commit จริงจนกว่าจะแก้ขอบเขตการตรวจให้ถูกต้องก่อน",
      "exports": [
        "Classification",
        "EntryVerdict",
        "GateContext",
        "GateOptions",
        "GateResult",
        "classifyEntry",
        "computeRelevantPaths",
        "formatReport",
        "runGate",
        "validateShape"
      ],
      "status": "active"
    },
    "scripts/registry-integrity-gate-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Real regression + synthetic acceptance suite (16 cases) for registry-integrity-gate.ts — reproduces both real bugs found this session and covers all 9 required synthetic scenarios (deleted/renamed/moved/untracked/duplicate/wrong-case/wrong-type/written-after-validation/concurrent-modification).",
      "purpose_th": "ชุดทดสอบจริง 16 ข้อสำหรับเครื่องมือตรวจสอบทะเบียน — จำลองบั๊กจริงที่เจอในเซสชันนี้ และครอบคลุมสถานการณ์จำลองที่กำหนดไว้ทั้ง 9 แบบ",
      "exports": [
        "content",
        "forSimilarity",
        "ok",
        "same"
      ],
      "status": "active"
    },
    "scripts/infrastructure-billing-layer-verify.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Verification script for the DigitalOcean infrastructure & billing layer (FCR-028) — checks real provider state against the declared infrastructure contract before acceptance.",
      "purpose_th": "สคริปต์ตรวจสอบชั้นโครงสร้างพื้นฐานและการเรียกเก็บเงิน DigitalOcean (FCR-028) — เทียบสถานะจริงของผู้ให้บริการกับสัญญาโครงสร้างพื้นฐานที่ประกาศไว้ก่อนยอมรับงาน",
      "exports": [],
      "status": "active"
    },
    "scripts/digitalocean-worker-router-proof.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Proof script for the DigitalOcean worker router — demonstrates real request routing through the worker deployment for the infrastructure layer.",
      "purpose_th": "สคริปต์พิสูจน์แนวคิดของ worker router บน DigitalOcean — สาธิตการ route request จริงผ่าน deployment ของ worker ในชั้นโครงสร้างพื้นฐาน",
      "exports": [],
      "status": "active"
    },
    "scripts/digitalocean-worker-live-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Live test against the real DigitalOcean worker deployment — exercises the worker endpoint with real requests and records real responses as acceptance evidence.",
      "purpose_th": "ทดสอบแบบ live กับ worker deployment จริงบน DigitalOcean — ยิง request จริงไปที่ endpoint และบันทึกผลตอบจริงเป็นหลักฐานการยอมรับ",
      "exports": [],
      "status": "active"
    },
    "scripts/digitalocean-infra-billing-submit-handoff.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Submit-handoff script packaging DigitalOcean infrastructure/billing evidence (FCR-028) into the registry/evidence flow for owner acceptance.",
      "purpose_th": "สคริปต์ส่งมอบงาน — แพ็กหลักฐานโครงสร้างพื้นฐาน/การเรียกเก็บเงิน DigitalOcean (FCR-028) เข้าสู่ flow ทะเบียน/หลักฐานเพื่อให้เจ้าของยอมรับ",
      "exports": [],
      "status": "active"
    },
    "scripts/digitalocean-connector-credential-resolution-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Test proving connector credential resolution works against DigitalOcean-hosted resources — validates the real credential lookup chain end-to-end.",
      "purpose_th": "ทดสอบยืนยันว่าการ resolve credential ของ connector ใช้งานได้จริงกับทรัพยากรที่ host บน DigitalOcean — ตรวจห่วงโซ่การค้นหา credential จริงตั้งแต่ต้นจนจบ",
      "exports": [],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/engines/profile.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Profile engine helper of the line-webhook-v2 Edge Function — resolves/updates LINE profile data used by webhook message handling.",
      "purpose_th": "ส่วน engine จัดการ profile ของ Edge Function line-webhook-v2 — resolve/อัปเดตข้อมูล profile LINE ที่ใช้ในการประมวลผลข้อความจาก webhook",
      "exports": [
        "LineProfile",
        "fetchLineProfile"
      ],
      "status": "active"
    },
    "app/api/internal/gmail/token/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "POST /api/internal/gmail/token — Edge-to-Node Gmail credential bridge (Phase 2): secret-gated internal route that resolves the single Gmail OAuth connector through the canonical connector loader, applies the requireConnector() Run gate, refreshes Google tokens when expired (persisting via the gateway writer) and returns only the short-lived access_token — never client_secret/refresh_token.",
      "purpose_th": "สะพาน Edge-to-Node สำหรับ credential Gmail (Phase 2): route ภายในที่ยืนยันด้วย internal secret, resolve Gmail OAuth connector เดียวผ่าน connector loader หลัก, บังคับ Run gate ด้วย requireConnector(), รีเฟรช token Google เมื่อหมดอายุ (บันทึกผ่าน gateway) และคืนเฉพาะ access_token อายุสั้น — ไม่เปิดเผย client_secret/refresh_token",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/usageMeterRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Admin IDE usage-meter runtime — aggregates real AI/worker usage events for the IDE admin surface.",
      "purpose_th": "รันไทม์มิเตอร์การใช้งานของ Admin IDE — รวบรวมเหตุการณ์การใช้ AI/worker จริงเพื่อแสดงบนหน้า IDE ฝั่งผู้ดูแล",
      "exports": [
        "UsageEventQuery",
        "UsageEventRecord",
        "listUsageEvents",
        "recordUsageEvent"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/providerRegistryRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Admin IDE provider-registry runtime — reads the live provider registry (including GMAIL_* mappings) for the IDE connections surface.",
      "purpose_th": "รันไทม์ทะเบียน provider ของ Admin IDE — อ่านทะเบียน provider จริง (รวม mapping GMAIL_*) สำหรับหน้า connections ของ IDE",
      "exports": [
        "CredentialStatus",
        "ENV_VAR_TO_PROVIDER",
        "NormalizedConnectionStatus",
        "NormalizedProvider",
        "ProviderEvidenceItem",
        "ProviderReconciliationEvent",
        "ProviderRegistryEntry",
        "ProviderType",
        "ProviderWorkerAdapterView",
        "ReconciliationStatus",
        "ServiceOwner",
        "listNormalizedProviders",
        "listProviderRegistry",
        "reconcileProviders",
        "resolveConnectorProvider"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/costLedgerViewRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Admin IDE cost-ledger view runtime — projects real cost-ledger data into the IDE admin view model.",
      "purpose_th": "รันไทม์มุมมองบัญชีต้นทุนของ Admin IDE — แปลงข้อมูลบัญชีต้นทุนจริงเป็น view model ของหน้า IDE",
      "exports": [
        "AccumulatedUsageSummary",
        "CostLedgerEntryWithMargin",
        "DEFAULT_MARGIN_RATE",
        "ProviderPayable",
        "UsageWithCost",
        "getAccumulatedUsageSummary",
        "listCostLedgerWithMargin",
        "listProviderPayables",
        "listUsageWithCost"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/computeResourceRegistryRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Admin IDE compute-resource registry runtime — tracks real compute resources (GPU/worker hosts) registered for the IDE surface.",
      "purpose_th": "รันไทม์ทะเบียนทรัพยากร compute ของ Admin IDE — ติดตามทรัพยากร compute จริง (GPU/worker host) ที่ลงทะเบียนไว้สำหรับหน้า IDE",
      "exports": [
        "ComputeResource",
        "listComputeResources",
        "listComputeResourcesByProvider",
        "upsertComputeResource"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/workerAdapters/digitalOceanWorkerAdapter.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "DigitalOcean worker adapter for the Admin IDE — adapts IDE worker commands to the DigitalOcean worker router contract.",
      "purpose_th": "อะแดปเตอร์ worker DigitalOcean ของ Admin IDE — แปลงคำสั่ง worker ของ IDE ให้ตรงกับ contract ของ worker router บน DigitalOcean",
      "exports": [
        "__resetCredentialCacheForTest",
        "__setListConnectorsForTest",
        "digitalOceanApiAdapter"
      ],
      "status": "active"
    },
    "scripts/railway-adapter-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Railway Deployment Adapter capability-parity acceptance test — proves the Railway observe adapter emits the same GatewayEvent contract as the Vercel adapter, that gateway/domains.ts exposes matching preview→token→execute actions, and that forged-token executes fail closed. Pure logic, no network/DB.",
      "purpose_th": "ทดสอบยอมรับ parity ของ Railway Deployment Adapter — พิสูจน์ว่า observe adapter ของ Railway ปล่อย GatewayEvent ตาม contract เดียวกับ Vercel adapter, gateway/domains.ts มี preview→token→execute ครบเหมือนกัน และ execute ด้วย token ปลอม fail-closed",
      "exports": [],
      "status": "active"
    },
    "engines/domains/railway-binding.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Railway GraphQL API client for adding/listing/verifying/removing a custom domain on the target service — capability parity with vercel-binding.ts; uses the canonical connector lifecycle (railway connector: secret.api_token + config.service_id/environment_id) like cloudflare.ts, never env vars.",
      "purpose_th": "client เรียก Railway GraphQL API สำหรับเพิ่ม/ลิสต์/ยืนยัน/ถอดโดเมนกำหนดเองของ service เป้าหมาย — parity กับ vercel-binding.ts แต่ใช้ connector lifecycle (connector railway: secret.api_token + config.service_id/environment_id) เหมือน cloudflare.ts ไม่อ่าน env",
      "exports": [
        "RailwayCustomDomain",
        "RailwayResourceNode",
        "addDomainToService",
        "discoverResources",
        "listDomains",
        "removeDomainFromService",
        "verifyDomain"
      ],
      "status": "active"
    },
    "engines/integration-gateway/adapters/railway.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Integration Gateway: normalizes real Railway deployment webhook payloads into GatewayEvent (Observe Channel only) — capability parity with the Vercel adapter under the same deployment.status.observed contract; Vercel is not removed.",
      "purpose_th": "Integration Gateway: แปลง Railway deployment webhook payload จริงเป็น GatewayEvent (Observe Channel เท่านั้น) — parity กับ Vercel adapter ภายใต้ contract deployment.status.observed เดียวกัน ไม่แทนที่ Vercel",
      "exports": [
        "RailwayDeploymentStatus",
        "RailwayRuntimeProviderConfig",
        "activateRailwayRelease",
        "isRailwayTerminalStatus",
        "normalizeRailwayWebhook",
        "observeRailwayConnectStatus",
        "observeRailwayRuntimeProviderStatus",
        "railwayExternalConnect",
        "railwayRuntimeProvider",
        "railwayRuntimeProviderStatus",
        "railwayWebhookTypeToStatus"
      ],
      "status": "active"
    },
    "app/api/gateway/observe/railway/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Railway webhook ingress for the Observe Channel — verifies the docs-prescribed secret-in-URL token (RAILWAY_WEBHOOK_SECRET, constant-time) fail-closed, then normalizes and publishes the event; same never-runs-anything pattern as the vercel/github observe routes.",
      "purpose_th": "ช่องทางรับ Railway webhook เข้า Observe Channel — ตรวจ secret ใน URL ตามที่ docs กำหนด (RAILWAY_WEBHOOK_SECRET, constant-time) แบบ fail-closed แล้ว normalize และ publish event ตาม pattern เดียวกับ observe route ของ vercel/github",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "scripts/line-credential-path-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "LINE Communication Gateway canonical-credential-path acceptance test — proves sendLineMessage() resolves the token only through the \"line\" connector Run gate (requireConnector), fails closed when the connector is missing, never leaks the token, and never falls back to LINE_CHANNEL_ACCESS_TOKEN env.",
      "purpose_th": "ทดสอบยอมรับเส้นทาง credential หลักของ LINE Communication Gateway — พิสูจน์ว่า sendLineMessage() หยิบ token จาก connector \"line\" ผ่าน Run gate (requireConnector) เท่านั้น, fail-closed เมื่อยังไม่มี connector, ไม่รั่ว token และไม่ fallback ไป env LINE_CHANNEL_ACCESS_TOKEN",
      "exports": [],
      "status": "active"
    },
    "app/api/admin/connectors/discover/[slug]/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Resource Discovery for the Connector Owner Surface — canonical requireAuth(ADMIN_TIER) + core/connector-loader getConnector(slug) + provider adapter discovery, returning a normalized resource list (projects/services/environments) so the owner selects instead of typing technical ids; providers without discovery honestly answer NOT_SUPPORTED.",
      "purpose_th": "Resource Discovery สำหรับ Owner Surface ของ Connector — ใช้ requireAuth(ADMIN_TIER) + connector-loader + discovery ของ adapter แต่ละตัว คืนรายการ resource แบบ normalized (project/service/environment) เพื่อให้ Owner \"เลือก\" แทนการพิมพ์ ID เอง; provider ที่ยังไม่มี discovery ตอบ NOT_SUPPORTED อย่างตรงไปตรงมา",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "supabase/functions/_shared/line-client.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Edge-side LINE credential access — replaces direct Deno.env LINE_CHANNEL_ACCESS_TOKEN reads with a call to the canonical internal bridge (DNA_OS_APP_URL/api/internal/line/token, secret-gated), which resolves the \"line\" connector through the Connector Lifecycle Run gate. Fail-closed: returns null when the bridge is unavailable so callers skip LINE honestly.",
      "purpose_th": "การเข้าถึง credential ฝั่ง Edge ของ LINE — แทนที่การอ่าน Deno.env LINE_CHANNEL_ACCESS_TOKEN ตรง ๆ ด้วยการเรียก internal bridge กลาง (secret-gated) ซึ่ง resolve connector \"line\" ผ่าน Run gate ของ Connector Lifecycle; fail-closed เมื่อ bridge ใช้ไม่ได้ (คืน null) เพื่อให้ caller ข้าม LINE อย่างตรงไปตรงมา",
      "exports": [
        "getLineChannelAccessToken"
      ],
      "status": "active"
    },
    "app/api/internal/line/token/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Internal Edge-to-Node bridge for LINE credentials (same pattern as /api/internal/gmail/token): authenticates Edge Functions via x-line-internal-secret, resolves the \"line\" connector through core/connector-loader requireConnector (the Run gate), and returns only the short-lived channel access token. Never returns or logs the credential; fails closed on missing/incorrect secret or a connector that is not connected+enabled.",
      "purpose_th": "สะพานภายใน Edge→Node สำหรับ credential ของ LINE (รูปแบบเดียวกับ /api/internal/gmail/token): ยืนยัน Edge Function ด้วย x-line-internal-secret, resolve connector \"line\" ผ่าน requireConnector (Run gate) แล้วคืนเฉพาะ channel access token อายุสั้น — ไม่คืน/ไม่ log credential, fail-closed เมื่อ secret ขาด/ผิด หรือ connector ยังไม่ connected+enabled",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "scripts/business-failure-bridge-test.ts": {
      "owner": "system",
      "layer": "scripts",
      "purpose": "Live proof suite for the Business → Infrastructure failure bridge (owner, 2026-09-19): a real business send through the real LINE credential path (api.line.me 401) must produce ONLY a normalized, credential-free business result while the failure is routed through the EXISTING infrastructure chain — connection identity, canonical Signal ingress, deduped Incident, one PLAN_ONLY Recovery Plan, work-session job, checksummed artifacts, Owner escalation. Proves one incident identity across retries, bounded recovery (bridge never retries the provider), and that business-data failures never open infrastructure incidents.",
      "purpose_th": "ชุดพิสูจน์สดของสะพานความล้มเหลว Business → Infrastructure (owner, 2026-09-19): การส่งจริงผ่าน credential path ของ LINE (api.line.me 401) ต้องให้ผลลัพธ์ normalized ที่ไม่มีข้อมูล credential กลับฝั่งธุรกิจเท่านั้น โดยความล้มเหลวถูกส่งเข้าห่วงโซ่ infrastructure เดิมทั้งหมด — connection identity, Signal ingress เดิม, Incident แบบ dedupe, Recovery Plan เดียวแบบ PLAN_ONLY, work-session job, artifact ตรวจสอบได้ และการแจ้งเตือน Owner — พิสูจน์ว่า incident identity เดียวกันครอบคลุมทุก retry, recovery มีขอบเขต (สะพานไม่ retry เอง), และ business-data failure ไม่เปิด incident โครงสร้างพื้นฐาน",
      "exports": [],
      "status": "active",
      "entry_point": true,
      "declared_callers": []
    },
    "app/api/admin/ide/_lib/businessFailureBridge.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Business Failure Bridge (owner, 2026-09-19) — the missing BUSINESS → INFRASTRUCTURE failure boundary. Routes real provider failures from business send paths through the EXISTING infrastructure systems only: connection identity (connector-loader/connectors table), canonical event ingress (monitoringRuntime collectSignal CONNECTOR_HEALTH), incident-remediation (incidentRuntime openIncidentFromSignal + recoveryRuntime createRecoveryPlan), work-session-state (queueRuntime Operations jobs), evidence (artifactRuntime + audit_logs), Owner escalation (alertRuntime dispatchAlert). Returns a deterministic, credential-free normalized business result; raw provider errors never reach Business UI. No new subsystem, no AI deciding technical truth, bounded recovery only.",
      "purpose_th": "สะพานความล้มเหลว Business → Infrastructure (owner, 2026-09-19) — ขอบเขตความล้มเหลวที่หายไประหว่างโลกธุรกิจกับโลกโครงสร้างพื้นฐาน ส่ง failure จริงจาก business send paths เข้าระบบ infrastructure เดิมที่มีอยู่เท่านั้น: connection identity (connectors table), event ingress เดิม (monitoringRuntime collectSignal CONNECTOR_HEALTH), incident-remediation เดิม (incidentRuntime + recoveryRuntime), work-session-state เดิม (queueRuntime), evidence เดิม (artifactRuntime + audit_logs), และการ escalate ถึง Owner เดิม (alertRuntime) คืนผลลัพธ์ normalized ที่ไม่มีข้อมูล credential กลับให้ธุรกิจเสมอ ห้าม raw provider error หลุดเข้า Business UI ไม่สร้าง subsystem ใหม่ ไม่ใช้ AI ตัดสินความจริงทางเทคนิค และ recovery แบบมีขอบเขตเท่านั้น",
      "exports": [
        "BusinessFailureInput",
        "NormalizedBusinessResult",
        "NormalizedFailureClass",
        "classifyProviderFailure",
        "failureFingerprint",
        "isProviderPushFailure",
        "normalizeGatewayResult",
        "normalizeSendResult",
        "readConnectionIdentity",
        "reportBusinessActionFailure"
      ],
      "status": "active"
    },
    "scripts/mcp-worker-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "MCP (DNA OS) worker adapter regression suite — verifies the real adapter against the real artifacts, never a mock of the artifact under test: preflight, live capability discovery compared to the real registry, read-only tool call, blocked write without Owner Approval, allowed write only with approvalPolicy=OWNER_APPROVAL_REQUIRED + permittedTools, declared request timeout, malformed response never parsed into a fabricated success, unavailable server reported honestly (never SUCCEEDED), no token leak in any response field, and no git/deploy path statically asserted against the real adapter source — plus a registry drift check that every registered capability exists in the real MCP server source. Run: npm run mcp-worker:test",
      "purpose_th": "ชุดทดสอบถดถอยของ Adapter ผู้ปฏิบัติงาน MCP (DNA OS) — ตรวจจริงกับไฟล์จริง ไม่ใช้ mock แทนของที่กำลังทดสอบ: preflight, ค้นหา capability สดแล้วเทียบกับ registry จริง, เรียกเครื่องมืออ่านข้อมูล, การเขียนที่ถูกบล็อกเมื่อไม่มี Owner Approval, การเขียนที่อนุญาต เฉพาะเมื่อมี approvalPolicy=OWNER_APPROVAL_REQUIRED และอยู่ใน permittedTools, timeout ตามที่ประกาศไว้, response ที่ผิดรูปแบบต้องไม่ถูกตีความเป็นความสำเร็จแบบกุขึ้น, เซิร์ฟเวอร์ไม่พร้อมต้องรายงานตามจริง (ไม่ใช่ SUCCEEDED), ไม่มี token รั่วในฟิลด์ใด ๆ ที่ส่งคืน และยืนยันเชิงสถิตกับซอร์สจริงว่าไม่มีเส้นทาง git/deploy พร้อมตรวจ drift ของ registry ว่า capability ที่ลงทะเบียนทุกตัวมีอยู่จริงในซอร์สของ MCP server. รันด้วย: npm run mcp-worker:test",
      "exports": [
        "RESOURCE_NAME",
        "RESOURCE_URI",
        "TOOL_NAME",
        "WorkerPreflightStatus",
        "mcpPreflight"
      ],
      "status": "active"
    },
    "app/api/admin/ide/_lib/workerAdapters/mcpDnaOsAdapter.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "DNA OS as a real MCP CLIENT (read-only by construction) — the second, complementary direction to mcpWorkerAdapter.ts, which stays FOUNDATION_ONLY and is deliberately left untouched. Spawns the real dna-os-mcp-server over stdio with shell:false and an explicit argv array (tsx by its real resolved path, never a shell string); the API token (DNA_OS_API_TOKEN) reaches the child through env only, never argv, and every value returned to a caller is redacted. Read-only tools need no approval; write-capable tools require approvalPolicy=OWNER_APPROVAL_REQUIRED plus membership in the request's permittedTools, and forbiddenTools always wins. Declares only new capabilities (mcp.registry.read, mcp.architecture.read, mcp.runtime.read, mcp.governance.read, mcp.proposal.write) and deliberately never code.generate, so it can never be selected in place of the existing code workers. No git/deploy/vercel/railway/supabase/delete/reset/restore code path exists in the file.",
      "purpose_th": "DNA OS ในบทบาท MCP client จริง (ออกแบบให้อ่านอย่างเดียวโดยโครงสร้าง) — เป็นทิศทางที่สองที่ เสริมกับ mcpWorkerAdapter.ts ซึ่งคงสถานะ FOUNDATION_ONLY และไม่ถูกแก้ไขโดยเจตนา เรียก dna-os-mcp-server จริงผ่าน stdio แบบ shell:false ด้วย argv ที่ชัดเจน (รัน tsx ด้วย path จริงที่ resolve ได้ ไม่มีการต่อสตริงเชลล์) ส่ง API token (DNA_OS_API_TOKEN) ให้โปรเซสลูกทาง env เท่านั้น ไม่ผ่าน argv และปิดบังทุกค่าที่ส่งคืน เครื่องมือที่อ่านข้อมูลไม่ต้องขออนุมัติ ส่วนเครื่องมือที่เขียนได้ต้องมี approvalPolicy=OWNER_APPROVAL_REQUIRED และอยู่ใน permittedTools ของคำขอนั้น โดย forbiddenTools ชนะเสมอ ประกาศ capability เฉพาะของใหม่ (mcp.registry.read, mcp.architecture.read, mcp.runtime.read, mcp.governance.read, mcp.proposal.write) และจงใจไม่ประกาศ code.generate จึงถูกเลือกแทน code worker เดิมไม่ได้ และภายในไฟล์ไม่มีเส้นทาง git/deploy/vercel/railway/supabase/delete/reset/restore เลย",
      "exports": [
        "MCP_DNA_OS_ADAPTER_ID",
        "McpDiscoveryResult",
        "McpToolCallSpec",
        "McpToolCallTransport",
        "McpToolEntry",
        "McpToolRegistry",
        "ToolPolicyDecision",
        "createMcpDnaOsAdapter",
        "createStdioTransport",
        "discoverMcpCapabilities",
        "evaluateToolPolicy",
        "executeMcpToolCall",
        "loadMcpToolRegistry",
        "mcpDnaOsAdapter",
        "mcpHealth",
        "mcpPreflight",
        "mcpToolRegistryPath",
        "parseToolCallSpec",
        "redactSecrets",
        "resolveBaseUrl",
        "resolveMcpServerEntrypoints",
        "tokenConfigured"
      ],
      "status": "active"
    },
    "engines/connectors/registry.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Connect Core — the single registry of provider contracts. findContract(providerId) is the only lookup central routes/gateways/UI use, so no layer branches on a provider name (same single-array pattern as WORKER_ADAPTER_REGISTRY). Imports only ./contract and ./providers/* — deliberately no engines -> gateway edge, so runtime wiring (connector summary + canonical Test) is injected by the caller's own layer.",
      "purpose_th": "ทะเบียนเดียวของ contract provider ทั้งหมดใน Connect Core — findContract(providerId) เป็นทางเดียวที่ route/gateway/UI กลางใช้ค้นหา จึงไม่มีชั้นใดต้อง branch ตามชื่อ provider (แพตเทิร์น array เดียวเหมือน WORKER_ADAPTER_REGISTRY) import เฉพาะ ./contract และ ./providers/* โดยเจตนาไม่มี edge engines → gateway ดังนั้นการ wiring ตอนรันจริง (สรุป connector + การ Test มาตรฐาน) จึงถูกฉีดเข้ามาจากชั้นของผู้เรียกเอง",
      "exports": [
        "CONNECT_CONTRACTS",
        "findContract",
        "listConnectContractIds"
      ],
      "status": "active"
    },
    "engines/connectors/contract.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Connect Core — the provider-neutral contract (TYPES only). Covers Discover/Identify/Prepare, resource discovery and Test delegation, and declares no provider behaviour: implementations live in engines/connectors/providers/* and are listed in engines/connectors/registry.ts. Secret-free by construction — credential presence travels as status plus FIELD NAMES (secret_keys / missing_field_keys), never values. AuthMode reuses the connectors table's own auth_type union; EvidenceRef and DiscoveredResource mirror shapes that already exist in providerRegistryRuntime.ts and engines/domains/railway-binding.ts. The lifecycle itself (Connect -> Register -> Test -> Enable -> Run) is untouched.",
      "purpose_th": "สัญญากลางแบบ provider-neutral ของ Connect Core (เฉพาะ type) ครอบ Discover/Identify/Prepare, การค้นหา resource และการ delegate การ Test โดยไม่มีพฤติกรรมของ provider ใดอยู่ ในไฟล์นี้ (implementation อยู่ที่ engines/connectors/providers/* และขึ้นทะเบียนที่ engines/connectors/registry.ts) ออกแบบให้ไม่ถือค่า secret: สถานะของ credential สื่อสารเป็นสถานะ + ชื่อฟิลด์ (secret_keys / missing_field_keys) เท่านั้น ไม่มีค่าจริง AuthMode ใช้ union เดียวกับ auth_type ของตาราง connectors และ EvidenceRef/DiscoveredResource ล้อ shape ที่มีอยู่แล้วใน providerRegistryRuntime.ts กับ engines/domains/railway-binding.ts โดย lifecycle เดิม (Connect → Register → Test → Enable → Run) ไม่ถูกแก้",
      "exports": [
        "ApprovalRequirement",
        "AuthMode",
        "CapabilityDirection",
        "CapabilityMetadata",
        "ConnectContract",
        "ConnectIntent",
        "ConnectPreparation",
        "ConnectRuntimeDeps",
        "ConnectTestResult",
        "ConnectorSummary",
        "CredentialStatus",
        "DerivedValue",
        "DetectDeps",
        "DiscoverResourcesResult",
        "DiscoveredResource",
        "EvidenceRef",
        "FieldSpec",
        "InspectionResult"
      ],
      "status": "active"
    },
    "engines/connectors/providers/railway.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Connect Core — Railway provider contract, the first proof provider. Every method delegates to code that already exists: resource discovery to engines/domains/railway-binding.ts#discoverResources (that function owns the Run gate), Test to the injected canonical gateway/connectors.ts#runConnectorTest, and evidence to real workspace artifacts plus the declared Integration Gateway observer. approvalRequirement=OWNER_REQUIRED follows the binding's own source statement that the API token cannot be minted by the system. No secret value is ever read or returned.",
      "purpose_th": "contract ของ provider railway — ตัวแรกที่ใช้พิสูจน์แกนกลาง ทุกเมธอด delegate ไปของเดิม: การค้นหา resource ใช้ engines/domains/railway-binding.ts#discoverResources (ฟังก์ชันนั้น ถือ Run gate เอง), การ Test ใช้ gateway/connectors.ts#runConnectorTest ที่ฉีดเข้ามา และ หลักฐานมาจากไฟล์จริงในโปรเจกต์บวก observer ที่ประกาศไว้ใน Integration Gateway กำหนด approvalRequirement=OWNER_REQUIRED ตามที่ซอร์สของ binding ระบุเองว่า API token นี้ระบบสร้างเองไม่ได้ และไม่มีการอ่านหรือคืนค่า secret ใด ๆ",
      "exports": [
        "railwayConnectContract"
      ],
      "status": "active"
    },
    "app/api/admin/connectors/providers/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Pre-Connect provider discovery surface (GET /api/admin/connectors/providers). Lists every provider this system can already see — identity, capabilities, connection/credential status and real evidence from providerRegistryRuntime.ts#listNormalizedProviders (6 evidence sources, including the existing dependency-discovery artifact) — joined by provider id to the Connect contract registry, so a provider is visible BEFORE any connectors row exists and no central route branches on a provider name. Read-only by design: reconcileProviders() (which persists a snapshot) is deliberately not called, and no secret value can appear in the response.",
      "purpose_th": "surface สำหรับค้นหา provider ก่อนถึงขั้น Connect (GET /api/admin/connectors/providers) — แสดง provider ทุกตัวที่ระบบมองเห็นได้แล้ว ทั้ง identity, capabilities, สถานะการเชื่อมต่อ/credential และหลักฐานจริงจาก providerRegistryRuntime.ts#listNormalizedProviders (6 แหล่ง หลักฐาน รวม artifact ของ dependency discovery ที่มีอยู่) แล้ว join ด้วย provider id เข้ากับ ทะเบียน contract ของ Connect จึงเห็น provider ได้ตั้งแต่ยังไม่มีแถวในตาราง connectors และ ไม่มี route กลางที่ต้อง branch ตามชื่อ provider ออกแบบให้อ่านเท่านั้นโดยเจตนา: ไม่เรียก reconcileProviders() (ซึ่งเขียน snapshot) และ response ไม่มีค่า secret ได้เลย",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/admin/connectors/_lib/connectRuntime.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Connect runtime wiring for the app layer. Builds DetectDeps (workspace file existence + environment variable NAMES only) and ConnectRuntimeDeps (this app's own origin, a read-only connector summary carrying status/enabled/config plus secret FIELD NAMES, and the canonical Test call gateway/connectors.ts#runConnectorTest) for engines/connectors contracts. It lives here because engines may not import gateway (registry/dependency-graph.json allowed_imports.engines = core/services/registry only), so the wiring sits in the one layer allowed to import both and is shared by every Connect route instead of being re-implemented per route. No secret value is ever exposed to a provider adapter.",
      "purpose_th": "การ wiring ตอนรันจริงของ Connect ที่ชั้น app — สร้าง DetectDeps (การมีอยู่ของไฟล์ในโปรเจกต์ + ชื่อ environment variable เท่านั้น) และ ConnectRuntimeDeps (origin ของแอปเอง, สรุป connector แบบอ่านเท่านั้นที่มี status/enabled/config พร้อมชื่อฟิลด์ secret และการเรียก Test มาตรฐาน gateway/connectors.ts#runConnectorTest) ให้ contract ใน engines/connectors ใช้งาน อยู่ที่นี่เพราะ engines import gateway ไม่ได้ (registry/dependency-graph.json allowed_imports.engines = core/services/registry เท่านั้น) การ wiring จึงอยู่ในชั้นเดียวที่ import ได้ทั้งสองฝั่ง และใช้ร่วมกันทุก route ของ Connect แทนการเขียนซ้ำในแต่ละ route โดยไม่เปิดเผยค่า secret ให้ adapter ใดเลย",
      "exports": [
        "appOrigin",
        "buildConnectRuntimeDeps",
        "buildDetectDeps",
        "getConnectorSummary"
      ],
      "status": "active"
    },
    "app/api/admin/connectors/providers/[providerId]/prepare/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Pre-Connect PREPARE endpoint for one provider (POST /api/admin/connectors/providers/[providerId]/prepare). Returns what the system fills in itself (read-only derived URLs plus non-secret defaults), which fields the owner still has to supply (secret field NAMES only), the provider's approval requirement, its declared capability metadata and the real evidence behind each answer — by calling that provider's own contract inspect()/prepareConnect() through the shared app-layer wiring. Provider-neutral: the provider is looked up in the one contract registry, never switched on by name. Read-only: creates no connector, runs no Test, reads no secret value; a provider without a contract answers NOT_SUPPORTED instead of inventing a field set.",
      "purpose_th": "ปลายทางขั้น PREPARE ก่อนถึง Connect ของ provider หนึ่งตัว (POST /api/admin/connectors/providers/[providerId]/prepare) — คืนค่าที่ระบบเติมเอง (URL ที่ derive แล้วแบบอ่านเท่านั้น + ค่า default ที่ไม่ใช่ความลับ), ฟิลด์ที่เฮียยังต้องกรอก (เฉพาะชื่อ ฟิลด์ secret), ข้อกำหนดการอนุมัติของ provider, capability metadata ที่ประกาศไว้ และหลักฐานจริง ที่รองรับคำตอบแต่ละข้อ โดยเรียก inspect()/prepareConnect() ของ contract provider นั้นผ่านการ wiring กลางของชั้น app — ไม่ผูกกับ provider ใดเป็นพิเศษเพราะค้นจากทะเบียน contract เดียว อ่านเท่านั้น: ไม่สร้าง connector, ไม่รัน Test, ไม่อ่านค่า secret และ provider ที่ยังไม่มี contract จะตอบ NOT_SUPPORTED แทนการเดา field set",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/connectors/providers/[providerId]/approval-request/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Connect Core Owner-approval REQUEST endpoint (POST /api/admin/connectors/providers/[providerId]/approval-request). Records a real 'connect.approval.requested' proposal on the SAME Integration Gateway Propose Channel every other proposal already uses (bus publish -> integration_gateway_events + integration_gateway_proposals) and is decided through the SAME route (POST /api/gateway/proposals/[id]/decide) — no second approval store and no second decide path. Idempotent: an already approved or already pending request returns that proposal instead of piling up duplicates, and a provider whose contract does not require approval answers approval_not_required. The evidence attached is the same real, secret-free evidence the PREPARE step shows (workspace artifacts + connector state), so the Owner decides on facts rather than on a prompt.",
      "purpose_th": "ปลายทางREQUEST การอนุมัติโดยเจ้าของของ Connect Core (POST /api/admin/connectors/providers/[providerId]/approval-request) — บันทึก proposal จริง ชื่อ 'connect.approval.requested' ลง Propose Channel เดิมของ Integration Gateway ที่ proposal อื่นใช้อยู่ (bus publish → integration_gateway_events + integration_gateway_proposals) และ ตัดสินผ่าน route เดิม (POST /api/gateway/proposals/[id]/decide) ไม่มีที่เก็บการอนุมัติหรือ เส้นทางตัดสินที่สอง ทำงานแบบ idempotent: ถ้ามีคำขอที่อนุมัติแล้วหรือรออยู่ จะคืน proposal นั้น แทนการสร้างซ้ำ และ provider ที่ contract ไม่ต้องอนุมัติจะตอบ approval_not_required หลักฐานที่แนบคือหลักฐานจริงที่ไม่มีความลับชุดเดียวกับที่ขั้น PREPARE แสดง เพื่อให้เจ้าของ ตัดสินจากข้อเท็จจริง",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "scripts/connect-core-acceptance-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Connect Core acceptance harness (npm run connect-core:test). Proves the core rules of the pre-Connect layer against the real code with no network and no live database (a local stub client answers the connector read, the same technique scripts/line-credential-path-test.ts uses; source assertions read the real files, the way scripts/mcp-worker-test.ts asserts properties of the adapter it tests). Rules covered: (1) DISCOVER BEFORE ROW — a provider with a Connect contract is visible before any connectors row exists; (2) IDENTITY IS DECLARED — a connector's provider is never guessed from a display name (declared value wins, legacy slug identity is the documented fallback); (3) NO SECRET LEAK — a canary planted in the environment never appears in detect()/inspect()/prepareConnect() output, only FIELD NAMES do; (4) APPROVAL IS A TRUST BOUNDARY — railway requires Owner approval and the Connect route fails closed with OWNER_APPROVAL_REQUIRED; (5) THE LIFECYCLE IS UNCHANGED — exactly its 5 locked stages, and the Run gate still rejects missing/unproven/not-enabled connectors; (6) NO PROVIDER SWITCH — the central discovery route resolves providers through the contract registry, never a hardcoded map. Exits non-zero on any failure.",
      "purpose_th": "ชุดทดสอบยอมรับของ Connect Core (npm run connect-core:test) — พิสูจน์กติกาแกนกลางของชั้น ก่อน Connect กับโค้ดจริง โดยไม่ใช้เครือข่ายและไม่ใช้ฐานข้อมูลจริง (stub client ตอบการอ่าน connector เหมือน scripts/line-credential-path-test.ts และตรวจ source ของไฟล์จริงแบบเดียวกับ scripts/mcp-worker-test.ts) ครอบคลุม: (1) เห็น provider ก่อนมีแถว connector (2) provider ถูกประกาศ ไม่ถูกเดาจากชื่อที่แสดง (ค่าที่ประกาศชนะ, slug เดิมเป็น fallback ที่ระบุไว้) (3) ไม่มีค่า secret รั่ว — canary ที่ใส่ใน environment ไม่โผล่ในผลของ detect()/inspect()/prepareConnect() มีแต่ชื่อฟิลด์ (4) การอนุมัติเป็นขอบเขตความเชื่อถือจริง — railway ต้องอนุมัติ โดยเจ้าของ และ route Connect ปฏิเสธแบบ fail-closed ด้วย OWNER_APPROVAL_REQUIRED (5) lifecycle เดิมไม่ถูกแก้ — ยังมี 5 ขั้นที่ล็อกไว้ และ Run gate ยังปฏิเสธ connector ที่ไม่มี/ไม่ผ่าน Test/ไม่ Enable (6) ไม่มี provider switch — route ค้นหา provider ผ่านทะเบียน contract ไม่ใช่ map hardcode ออกด้วย exit code ที่ไม่ใช่ 0 เมื่อมีข้อใดล้มเหลว",
      "exports": [],
      "status": "active"
    },
    "engines/connectors/providers/github.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Connect Core — GitHub provider contract (the second provider; STEP 8's provider-neutrality proof). Every method delegates to code that already exists: detect() reads real workspace artifacts (the idempotent OAuth registration script, the webhook normalizer, the observe ingress, the generic OAuth routes and the tester's own GitHub-shaped check); inspect() reads the live connector row through injected deps (status/enabled/config plus secret FIELD NAMES only); prepareConnect() declares the exact field set the existing registration script writes plus the callback URL the system derives once the row exists (nothing invented before that); discoverResources() answers NOT_SUPPORTED honestly because no GitHub resource-listing implementation exists in this repo; test() uses the injected canonical Test stage. approvalRequirement=NONE because GitHub's own consent screen already requires the Owner to authorize personally (no credential automation, ADMIN_TIER-gated), unlike Railway's provider-minted API token. Adding this provider required no change to any central route, gateway, catalog or UI file — only this adapter and one line in engines/connectors/registry.ts.",
      "purpose_th": "contract ของ provider GitHub (provider ตัวที่สอง — หลักฐาน provider-neutrality ของ STEP 8) ทุกเมธอด delegate ไปของเดิม: detect() อ่านไฟล์จริงในโปรเจกต์ (สคริปต์ลงทะเบียน OAuth แบบ idempotent, ตัว normalize webhook, ingress observe, OAuth route กลาง และการเช็ค GitHub-shaped ใน tester) · inspect() อ่านแถว connector จริงผ่าน deps ที่ฉีดเข้ามา (status/enabled/config พร้อมชื่อฟิลด์ secret เท่านั้น) · prepareConnect() ประกาศชุดฟิลด์ตามที่สคริปต์ลงทะเบียนเดิมเขียน บวก callback URL ที่ระบบ derive เองเมื่อมีแถวแล้วเท่านั้น (ไม่ประดิษฐ์ขึ้นก่อน) · discoverResources() ตอบ NOT_SUPPORTED ตามจริงเพราะโปรเจกต์นี้ยังไม่มีตัวค้น resource ของ GitHub · test() ใช้ canonical Test ที่ฉีดเข้ามา โดย approvalRequirement=NONE เพราะหน้าขอ consent ของ GitHub บังคับให้เจ้าของ authorize เองอยู่แล้ว (ไม่มี credential automation และติด ADMIN_TIER) ต่างจาก Railway ที่ token ออกโดยผู้ให้บริการเอง การเพิ่ม provider นี้ไม่ต้องแก้ route/gateway/catalog/UI กลางใดเลย ใช้แค่ adapter ไฟล์นี้และหนึ่งบรรทัดใน engines/connectors/registry.ts",
      "exports": [
        "githubConnectContract"
      ],
      "status": "active"
    },
    "services/canonical/read-model.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "Canonical financial/read-model primitives (v1.1 contract): persisted money ladder, receivable basis, completeness flag.",
      "purpose_th": "primitive ของ read model/การเงินตามสัญญา canonical v1.1 — บันไดตัวเลขที่บันทึกจริง ฐานของ receivable และธงความครบถ้วน",
      "exports": [
        "CanonicalDocumentRef",
        "CanonicalFinancials",
        "CanonicalTransactionDetail",
        "CanonicalDocumentDetail",
        "DocumentKind",
        "canonicalFinancials"
      ],
      "status": "active"
    },
    "services/canonical/payments.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "Canonical payment/debt readers over payment_allocations + the canonical views (allocation is the single truth).",
      "purpose_th": "ตัวอ่านการจ่ายเงิน/หนี้ตาม canonical จาก payment_allocations และ view — allocation คือความจริงเดียว",
      "exports": [
        "CanonicalPaymentAllocation",
        "getCanonicalAllocations",
        "getCanonicalAllocationsForDocuments",
        "getCanonicalCompanyDebt"
      ],
      "status": "active"
    },
    "services/canonical/transaction-detail.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "TransactionDetail read model — composes company/site/project/group/documents/payments/debt/evidence for one transaction.",
      "purpose_th": "read model ของรายละเอียดธุรกรรม — ประกอบบริษัท/ไซต์/โครงการ/กลุ่มงาน/เอกสาร/การจ่าย/หนี้/หลักฐานของธุรกรรมหนึ่งรายการ",
      "exports": [
        "getTransactionDetail"
      ],
      "status": "active"
    },
    "services/canonical/document-detail.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "DocumentDetail read model — persisted version snapshot, line items, tax snapshot, source lineage, artifacts, allocations.",
      "purpose_th": "read model ของรายละเอียดเอกสาร — snapshot ของ version ที่บันทึกไว้ รายการสินค้า snapshot ภาษี สายที่มา artifact และการจัดสรรเงิน",
      "exports": [
        "getDocumentDetail"
      ],
      "status": "active"
    },
    "services/canonical/transaction-list.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "Transaction list money summary from document_canonical + invoice_payment_summary (no recomputation in routes).",
      "purpose_th": "สรุปตัวเลขของรายการธุรกรรมจาก document_canonical + invoice_payment_summary (ไม่คำนวณซ้ำใน route)",
      "exports": [
        "TransactionMoneySummary",
        "getTransactionMoneySummaries"
      ],
      "status": "active"
    },
    "services/canonical/document-list.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "Document list canonical rows — persisted financials, receivable basis, completeness and current version per document.",
      "purpose_th": "แถว canonical ของรายการเอกสาร — ตัวเลขที่บันทึกจริง ฐาน receivable ความครบถ้วน และ version ปัจจุบันของเอกสาร",
      "exports": [
        "CanonicalListRow",
        "getCanonicalDocumentRows",
        "getRecentAccountDocuments"
      ],
      "status": "active"
    },
    "engines/canonical/audit.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Canonical audit writer — the single audit vocabulary (actor/time/entity/evidence) every canonical write records through.",
      "purpose_th": "ตัวเขียน audit ตาม canonical — คำศัพท์ audit ชุดเดียว (ผู้กระทำ/เวลา/เอนทิตี/หลักฐาน) ที่ทุกการเขียน canonical ต้องผ่าน",
      "exports": [
        "CANONICAL_AUDIT_ACTIONS",
        "CanonicalAuditAction",
        "CanonicalAuditInput",
        "CanonicalAuditRecord",
        "recordCanonicalAudit"
      ],
      "status": "active"
    },
    "engines/canonical/document-write.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Canonical document write service — create/update/issue/void + version chain + real line items using the existing v1.1 money ladder.",
      "purpose_th": "บริการเขียนเอกสารตาม canonical — สร้าง/แก้/ออก/ยกเลิก พร้อม version chain และรายการสินค้าจริง โดยใช้บันไดตัวเลข v1.1 เดิม",
      "exports": [
        "WriteDocumentKind",
        "DocumentLineItem",
        "WriteDocumentInput",
        "WriteDocumentResult",
        "computeCanonicalTotals",
        "createDocument",
        "createVersion",
        "updateDocumentDraft",
        "issueDocument",
        "voidDocument"
      ],
      "status": "active"
    },
    "engines/canonical/transaction-write.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Canonical transaction write model — full-chain creation (company→site→project→group→order) and validated document linking, no half chains.",
      "purpose_th": "โมเดลเขียนธุรกรรมตาม canonical — สร้างสายครบ (บริษัท→ไซต์→โครงการ→กลุ่มเอกสาร→งาน) และผูกเอกสารแบบตรวจสอบได้ ไม่มีสายครึ่งเดียว",
      "exports": [
        "ChainValidation",
        "LinkResolution",
        "TransactionContext",
        "changeTransactionStatus",
        "createTransaction",
        "linkDocumentToTransaction",
        "linkDocumentWithValidation",
        "orderNoFor",
        "resolveOrderForDocument",
        "validateTransactionChain"
      ],
      "status": "active"
    },
    "engines/canonical/payment-write.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Canonical payment write service — allocation rows are the truth; invoice/receipt/debt projections are refreshed from them; partial and many-to-many supported.",
      "purpose_th": "บริการเขียนการจ่ายเงินตาม canonical — แถว allocation คือความจริง และ projection ของใบแจ้งหนี้/สลิป/หนี้ถูกคำนวณใหม่จากมัน รองรับจ่ายบางส่วนและหลายต่อหลาย",
      "exports": [
        "AllocationTarget",
        "AllocationTargetIds",
        "ConfirmPaymentInput",
        "ConfirmPaymentResult",
        "InvoiceAllocationGuardInput",
        "PaymentAllocationInput",
        "__setPaymentWriteClientForTest",
        "allocationTargetIds",
        "assertInvoiceAllocationAllowed",
        "assertReceiptAllocationTotal",
        "confirmPayment",
        "mapPaymentRpcError",
        "reallocatePayment"
      ],
      "status": "active"
    },
    "engines/canonical/debt-write.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Canonical debt write model — debt_events is the ledger (source of truth); debt_snapshots is a projection recomputed from the ledger only.",
      "purpose_th": "โมเดลเขียนหนี้ตาม canonical — debt_events คือ ledger (แหล่งความจริง) และ debt_snapshots เป็น projection ที่คำนวณใหม่จาก ledger เท่านั้น",
      "exports": [
        "DEBT_EVENT_TYPES",
        "DebtEventType",
        "AppendDebtEventInput",
        "DebtSnapshotProjection",
        "appendDebtEvent",
        "refreshDebtSnapshotFromLedger"
      ],
      "status": "active"
    },
    "engines/canonical/inbound-write.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Canonical inbound source write model — normalises LINE/upload/email/bank into receipt_documents (media+extraction+evidence) with real provenance, never guessed.",
      "purpose_th": "โมเดลเขียนต้นฉบับขาเข้าตาม canonical — normalize LINE/อัปโหลด/อีเมล/ธนาคารเข้า receipt_documents (ไฟล์+ผลสกัด+หลักฐาน) พร้อม provenance จริง ไม่เดา",
      "exports": [
        "InboundChannel",
        "InboundReceiptStatus",
        "InboundSourceInput",
        "InboundSourceResult",
        "linkInboundSource",
        "recordInboundSource"
      ],
      "status": "active"
    },
    "engines/canonical/artifact-write.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Canonical generated-artifact writer — version → storage → sha256/size/mime → audit, with rollback so storage and DB never disagree.",
      "purpose_th": "ตัวเขียนไฟล์ที่ระบบสร้างตาม canonical — version → storage → sha256/size/mime → audit พร้อม rollback ไม่ให้ storage กับ DB ขัดกัน",
      "exports": [
        "PersistArtifactInput",
        "PersistArtifactResult",
        "sha256Of",
        "persistGeneratedArtifact",
        "signedArtifactUrl"
      ],
      "status": "active"
    },
    "scripts/canonical-phase-c-acceptance-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Canonical model v1.1 Phase C8 acceptance harness — read-only live proof of the canonical read model (transaction trace, version snapshot, legacy LEGACY_PARTIAL, original file, payment→debt, totals untouched).",
      "purpose_th": "harness ยอมรับของ canonical v1.1 เฟส C8 — พิสูจน์สดแบบอ่านอย่างเดียวของ read model (สายธุรกรรม snapshot ของ version เอกสารเก่าแบบ LEGACY_PARTIAL ไฟล์ต้นฉบับ การจ่าย→หนี้ และยอดเดิมไม่เปลี่ยน)",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "scripts/canonical-phase-d-acceptance-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Phase D10 acceptance harness — real-data proof of the canonical write model (create→items→version→artifact→issue→void, payment guard, debt projection).",
      "purpose_th": "harness ยอมรับของ Phase D10 — พิสูจน์ด้วยข้อมูลจริงของ write model (สร้าง→รายการสินค้า→version→ไฟล์ที่สร้าง→ออก→ยกเลิก, guard การจ่าย, projection หนี้)",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "scripts/canonical-finance-acceptance-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Canonical finance harness (Phase E4/E5) — READ-ONLY audit of VAT/WHT/discount, void/quotation exclusion, VAT input, payment allocations, debt projection, tax traceability and the legacy→canonical reconciliation.",
      "purpose_th": "harness การเงินตาม canonical (Phase E4/E5) — ตรวจแบบอ่านอย่างเดียวเรื่อง VAT/WHT/ส่วนลด การตัดเอกสาร void/ใบเสนอราคาออกจากรายได้ VAT ซื้อ การจัดสรรเงิน โครงการหนี้ การย้อนรอยภาษี และการกระทบยอด legacy→canonical",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "scripts/state-reconcile.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Auto main state reconcile — on a push to main it detects changed modules, runs the existing verification gates, recomputes the reality model, updates current state/next step/handoff and renders MASTER_EXECUTION_STATE.md; no state change is a no-op.",
      "purpose_th": "auto reconcile สถานะ main — เมื่อมี push เข้า main จะตรวจโมดูลที่เปลี่ยน รัน gate เดิมที่เกี่ยวข้อง คำนวณ reality ใหม่ อัปเดต current state/next step/handoff และ render MASTER_EXECUTION_STATE.md; ถ้าไม่มีอะไรเปลี่ยนจะไม่ทำอะไรเลย",
      "exports": [
        "ReconcileInputs"
      ],
      "status": "active",
      "entry_point": true
    },
    "scripts/job-contract-declare-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "PASS 1 DECLARE verifier (G6+G7) — reads registry/CANONICAL_JOB_CONTRACT.json + AI_REGISTRY + AI_SESSIONS and proves every scope dimension, mapped system, agent ceiling and field-backing path really exists; writes nothing.",
      "purpose_th": "ตัวตรวจ PASS 1 (DECLARE) ของสัญญางานกลาง — อ่านกฎที่ประกาศไว้แล้วพิสูจน์ว่าทุกมิติของ scope ระบบที่ถูก map เพดานของ AI ทุกตัว และพาธอ้างอิงทุกจุดมีอยู่จริง ไม่เขียนอะไรเลย",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "engines/jobs/business-job-adapter.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Business job adapter (control envelope, IntegrPASS2/G1) — validates a CANONICAL_JOB_CONTRACT envelope against the declared business capabilities and calls the existing canonical writer as the business executor; holds no DB client and never writes business truth.",
      "purpose_th": "อะแดปเตอร์งานธุรกิจ (ซองควบคุม PASS2/G1) — ตรวจซองงานตามสัญญากลางกับ capability ที่ประกาศไว้ แล้วเรียก canonical writer เดิมเป็นตัวทำงานจริง ไม่มี DB client และไม่เขียนความจริงทางธุรกิจเอง",
      "exports": [
        "AcceptanceRunner",
        "BuildBusinessJobInput",
        "BusinessCapabilityDeclaration",
        "BusinessExecutor",
        "BusinessJobControlRecord",
        "BusinessJobEnvelope",
        "BusinessJobExecOutcome",
        "BusinessJobExecution",
        "BusinessJobStatus",
        "ExecuteBusinessJobOptions",
        "buildBusinessJob",
        "declaredBusinessCapabilities",
        "executeBusinessJob",
        "findBusinessCapability",
        "validateBusinessJobEnvelope"
      ],
      "status": "active",
      "entry_point": false
    },
    "scripts/job-contract-wrap-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "PASS 2 WRAP verifier (G1) — proves the business job object is a control envelope: adapter has no DB/SQL, imports nothing from the control plane, every declared capability maps to a real module+export and real schema tables, and refusals happen before the executor runs.",
      "purpose_th": "ตัวตรวจ PASS 2 (WRAP) — พิสูจน์ว่างานธุรกิจเป็นเพียงซองควบคุม: อะแดปเตอร์ไม่มี DB/SQL ไม่ดึงของ control plane มาใช้ ทุก capability ชี้โมดูล/export จริงและตารางมีจริง และการปฏิเสธเกิดก่อนเรียกตัวทำงาน",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "engines/jobs/approval-evidence.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Approval evidence normalizer (IntegrPASS3/G5) — reads the five real approval sources (owner passkey, pending authorizations, connector proposals, destructive-action gate, audit log) and restates them in one shared evidence language; SELECT-only, never an approval authority.",
      "purpose_th": "ตัวปรับหลักฐานการอนุมัติให้เป็นภาษาเดียว (PASS3/G5) — อ่านแหล่งอนุมัติจริง 5 แหล่งแล้วแปลงเป็นหลักฐานรูปแบบเดียว อ่านเท่านั้น ไม่เป็นผู้อนุมัติเอง",
      "exports": [
        "ApprovalSource",
        "ApprovalVerificationState",
        "NormalizedApprovalEvidence",
        "hasVerifiedApproval",
        "resolveApprovalEvidence"
      ],
      "status": "active",
      "entry_point": false
    },
    "app/api/admin/ide/_lib/businessAcceptanceRuntime.ts": {
      "owner": "app/api/admin/ide",
      "layer": "api",
      "purpose": "Business acceptance runtime (IntegrPASS3/G3) — verifies business acceptance ids against real business truth (document versions, canonical revenue vs raw SQL, FK orphans, VOID/quotation revenue rules) and delegates file-shaped criteria to the existing acceptanceContractRuntime compiler.",
      "purpose_th": "ตัวตรวจ acceptance ของงานธุรกิจ (PASS3/G3) — ตรวจ acceptance จากความจริงในฐานข้อมูล และมอบเกณฑ์แบบไฟล์ให้ compiler เดิม",
      "exports": [
        "AcceptanceOutcome",
        "AcceptanceRunContext",
        "runBusinessAcceptance",
        "verifiableBusinessAcceptanceIds"
      ],
      "status": "active",
      "entry_point": false
    },
    "scripts/job-contract-verify-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "PASS 3 VERIFY verifier (G3+G5) — proves acceptance uses real verifiers/evidence, all five approval sources are normalized without becoming authority, the single real call site runs through the envelope with unchanged business payload/error semantics, acceptance failure yields EXECUTED_REQUIRES_REVIEW without rollback, and control→domain import direction holds.",
      "purpose_th": "ตัวตรวจ PASS 3 — พิสูจน์ว่า acceptance ใช้ตัวตรวจและหลักฐานจริง แหล่งอนุมัติทั้ง 5 ถูก normalize โดยไม่กลายเป็นผู้อนุมัติ call site จริงเส้นเดียวรันผ่านซองโดย payload/error เดิม และทิศทางการ import เป็น control → domain",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "app/api/admin/ide/_lib/businessJobProgressRuntime.ts": {
      "owner": "app/api/admin/ide",
      "layer": "api",
      "purpose": "Business job progress (IntegrPASS4/G8) — maps a business job's control record onto the EXISTING checkpoint chain via writeExecutionContextCheckpoint; explicitly control-plane only (business truth stays in the canonical writer's rows) and supports dry-run.",
      "purpose_th": "ความคืบหน้าของงานธุรกิจ (PASS4/G8) — บันทึกสถานะงานลงห่วงโซ่ checkpoint เดิม ระบุชัดว่าเป็นชั้นควบคุมเท่านั้น ความจริงทางธุรกิจอยู่ในแถวข้อมูลที่ canonical writer เขียน และรองรับ dry-run",
      "exports": [
        "BusinessJobProgressInput",
        "BusinessJobProgressResult",
        "recordBusinessJobProgress"
      ],
      "status": "active",
      "entry_point": false
    },
    "engines/jobs/job-recovery.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Job recovery decision (IntegrPASS5/G4) — pure, DB-free resolver that maps a business stop condition to a bounded recovery policy (retry/waits/review/owner-only/escalate) from the approved contract; refuses to retry when the caller did not observe checkpoint/business truth/evidence/cost gate.",
      "purpose_th": "ตัวตัดสิน recovery ของงาน (PASS5/G4) — บริสุทธิ์ ไม่แตะ DB แปลง stop condition เป็นนโยบายกู้คืนแบบมีขอบเขต และปฏิเสธการ retry ถ้าผู้เรียกยังไม่ได้ตรวจ checkpoint/ความจริงธุรกิจ/หลักฐาน/cost gate",
      "exports": [
        "RecoveryAction",
        "RecoveryContext",
        "RecoveryDecision",
        "RecoveryPolicy",
        "describeRecoverySemantics",
        "findRecoveryPolicy",
        "isPaidRetryAllowed",
        "recoveryPolicies",
        "resolveRecoveryDecision"
      ],
      "status": "active",
      "entry_point": false
    },
    "app/api/admin/ide/_lib/jobRecoveryRuntime.ts": {
      "owner": "app/api/admin/ide",
      "layer": "api",
      "purpose": "Job recovery preflight (IntegrPASS5/G4) — read-only gathering of the owner-required prerequisites (checkpoint, business truth re-read, acceptance evidence, approval state, cost already consumed, paid-retry cost gate) before any retry/resume, then delegates the decision to the pure resolver.",
      "purpose_th": "preflight การกู้คืนงาน (PASS5/G4) — อ่านเงื่อนไขที่ owner กำหนดก่อน retry/resume (checkpoint, ความจริงธุรกิจ, หลักฐาน acceptance, สถานะอนุมัติ, ค่าใช้จ่ายที่ใช้ไป, cost gate) แล้วส่งให้ตัวตัดสินบริสุทธิ์ ไม่เขียนอะไรเลย",
      "exports": [
        "RecoveryPreflightInput",
        "RecoveryPreflightResult",
        "assessRecoveryPrerequisites"
      ],
      "status": "active",
      "entry_point": false
    },
    "scripts/job-contract-recover-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "PASS 5 RECOVER verifier (G4) — proves the six required recovery cases, bounded retry, no duplicate business write, checkpoint-based preflight, paid-retry cost gate, owner-only destructive rule, and that no new recovery engine/queue exists and canonical writers know no recovery runtime.",
      "purpose_th": "ตัวตรวจ PASS 5 — พิสูจน์ 6 เคส recovery ที่กำหนด, retry มีขอบเขต, ไม่เขียนความจริงธุรกิจซ้ำ, preflight อ่าน checkpoint จริง, paid retry ผ่าน cost gate, destructive เป็น owner-only และไม่มี engine/queue ใหม่",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "app/api/admin/ide/_lib/canonicalJobTransportRuntime.ts": {
      "owner": "app/api/admin/ide",
      "layer": "api",
      "purpose": "Cross-runtime canonical job transport (IntegrPASS6/G2) — validates an Edge/Deno transport envelope, performs the idempotency lookup against real business truth before anything runs, checks approval evidence, runs the job through the SAME adapter and canonical executor, and answers with the declared response contract.",
      "purpose_th": "transport งานข้ามรันไทม์ (PASS6/G2) — ตรวจซองงานจาก Edge/Deno กันการทำซ้ำด้วยการอ่านความจริงจริงก่อนรัน ตรวจหลักฐานการอนุมัติ แล้วรันผ่าน adapter และ canonical executor ตัวเดิม",
      "exports": [
        "CANONICAL_RUNTIME_EXECUTORS",
        "CrossRuntimeEnvelope",
        "CrossRuntimeExecutors",
        "CrossRuntimeResponse",
        "HandleOptions",
        "handleCanonicalJobRequest"
      ],
      "status": "active",
      "entry_point": false
    },
    "app/api/internal/canonical/jobs/route.ts": {
      "owner": "app/api/admin",
      "layer": "api",
      "purpose": "Internal canonical job transport endpoint (IntegrPASS6/G2) — secret-gated POST that hands the envelope to the transport runtime; reuses the existing internal-secret header pattern and echoes only the response contract.",
      "purpose_th": "ปลายทางภายในสำหรับรับงาน canonical (PASS6/G2) — POST ที่ตรวจ secret แล้วส่งซองงานให้ transport runtime ใช้รูปแบบ internal secret เดิมของระบบ",
      "exports": [
        "POST"
      ],
      "status": "active",
      "entry_point": true
    },
    "supabase/functions/_shared/canonicalTransport.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Edge/Deno canonical transport client (IntegrPASS6/G2) — CHANNEL-role only: builds the transport envelope, sends it with the existing internal secret, carries no business logic, and reports an unknown write outcome honestly instead of retrying a writer.",
      "purpose_th": "client transport ฝั่ง Edge/Deno (PASS6/G2) — ทำหน้าที่ช่องทางเท่านั้น สร้างซองงาน ส่งด้วย secret เดิม ไม่มี logic ธุรกิจ และรายงานตามจริงเมื่อไม่รู้ผลการเขียน",
      "exports": [
        "CanonicalJobRequest",
        "CanonicalJobResponse",
        "idempotencyKeyFor",
        "requestCanonicalJob"
      ],
      "status": "active",
      "entry_point": false
    },
    "scripts/job-contract-cross-runtime-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "PASS 6 CROSS-RUNTIME verifier (G2) — proves the Phase A inventory, the pilot bypass removal, the transport path, executor ownership, no duplicated Deno logic, reused auth, secret hygiene, real idempotency replay, timeout safety, approval blocking, response contract and the control→domain direction.",
      "purpose_th": "ตัวตรวจ PASS 6 — พิสูจน์ inventory, การตัด direct write ของ pilot, เส้น transport, เจ้าของ executor, ไม่มี logic ซ้ำใน Deno, auth เดิม, idempotency จริง, timeout ไม่ retry, approval block, response contract และทิศทาง control → domain",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "presentation/viewer/Viewer.tsx": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "kind=\"image\" — URL ที่ผู้เรียก resolve มาแล้ว",
      "purpose_th": "kind=\"image\" — URL ที่ผู้เรียก resolve มาแล้ว",
      "exports": [
        "Viewer",
        "ViewerKind",
        "ViewerProps"
      ],
      "status": "active"
    },
    "presentation/viewer/MapView.tsx": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "UIKit — MapView",
      "purpose_th": "UIKit — MapView",
      "exports": [
        "MapMarker",
        "MapView"
      ],
      "status": "active"
    },
    "presentation/viewer/FlexPreview.tsx": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "Renders real LINE Flex Message JSON (the same object actually sent via",
      "purpose_th": "Renders real LINE Flex Message JSON (the same object actually sent via",
      "exports": [
        "FlexPreview"
      ],
      "status": "active"
    },
    "presentation/table/DataTable.tsx": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "อ่านค่าจาก `sort` + เรียก `onSortChange` — primitive ไม่เรียงข้อมูลเอง",
      "purpose_th": "อ่านค่าจาก `sort` + เรียก `onSortChange` — primitive ไม่เรียงข้อมูลเอง",
      "exports": [
        "DataTable",
        "DataTableColumn",
        "DataTableProps",
        "DataTableSort"
      ],
      "status": "active"
    },
    "presentation/shell/TemplateShell.tsx": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "Business Workspace Template — STRUCTURE ONLY (presentation reset, owner-directed).",
      "purpose_th": "Business Workspace Template — STRUCTURE ONLY (presentation reset, owner-directed).",
      "exports": [
        "Panel",
        "StatusPill",
        "TemplateShell"
      ],
      "status": "active"
    },
    "presentation/shell/PortalShell.tsx": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "Portal Shell — Canonical shell for standalone Portal / Capability pages",
      "purpose_th": "Portal Shell — Canonical shell for standalone Portal / Capability pages",
      "exports": [
        "PortalId",
        "PortalShell",
        "PortalShellProps"
      ],
      "status": "active"
    },
    "presentation/shell/AppShell.tsx": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "UIKit — AppShell",
      "purpose_th": "UIKit — AppShell",
      "exports": [
        "AppShell"
      ],
      "status": "active"
    },
    "presentation/form/FormField.tsx": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "ต้องตรงกับ id ของ control ที่ส่งมาใน children (ใช้ผูก label/error)",
      "purpose_th": "ต้องตรงกับ id ของ control ที่ส่งมาใน children (ใช้ผูก label/error)",
      "exports": [
        "FormField",
        "FormFieldProps"
      ],
      "status": "active"
    },
    "presentation/form/FormActions.tsx": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "ตำแหน่งปุ่มในแถว — ค่าเริ่มต้นคือชิดขวาแบบ form ทั่วไป",
      "purpose_th": "ตำแหน่งปุ่มในแถว — ค่าเริ่มต้นคือชิดขวาแบบ form ทั่วไป",
      "exports": [
        "FormActions",
        "FormActionsProps"
      ],
      "status": "active"
    },
    "presentation/panels/Window.tsx": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "UIKit — Window",
      "purpose_th": "UIKit — Window",
      "exports": [
        "Window",
        "WindowProps"
      ],
      "status": "active"
    },
    "presentation/panels/Inspector.tsx": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "UIKit — Inspector",
      "purpose_th": "UIKit — Inspector",
      "exports": [
        "Inspector",
        "InspectorField"
      ],
      "status": "active"
    },
    "presentation/panels/ActionBar.tsx": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "UIKit — ActionBar",
      "purpose_th": "UIKit — ActionBar",
      "exports": [
        "ActionBar",
        "ActionBarItem"
      ],
      "status": "active"
    },
    "presentation/feedback/EmptyState.tsx": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "UIKit — EmptyState",
      "purpose_th": "UIKit — EmptyState",
      "exports": [
        "EmptyState"
      ],
      "status": "active"
    },
    "presentation/feedback/CopyButton.tsx": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "Small reusable copy-to-clipboard button. Kept as its own tiny Client Component",
      "purpose_th": "Small reusable copy-to-clipboard button. Kept as its own tiny Client Component",
      "exports": [
        "CopyButton"
      ],
      "status": "active"
    },
    "presentation/feedback/CapabilitySkeleton.tsx": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "Shared loading skeleton for capability pages (Products/Solutions/Marketplace/",
      "purpose_th": "Shared loading skeleton for capability pages (Products/Solutions/Marketplace/",
      "exports": [
        "CapabilitySkeleton"
      ],
      "status": "active"
    },
    "presentation/assets/manifest.ts": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "DNA OS — presentation/assets",
      "purpose_th": "DNA OS — presentation/assets",
      "exports": [
        "PresentationAsset",
        "presentationAssets"
      ],
      "status": "active"
    },
    "presentation/documents/FileUpload.tsx": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "Reusable file-attachment widget — uploads through /api/admin/upload (the one",
      "purpose_th": "Reusable file-attachment widget — uploads through /api/admin/upload (the one",
      "exports": [
        "FileUpload",
        "UploadedFile"
      ],
      "status": "active"
    },
    "presentation/ai/ResultCard.tsx": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "ผลลัพธ์คำตอบของ playground — การ์ดแสดง label + ข้อความ (presentation เท่านั้น ไม่มี business logic)",
      "purpose_th": "ผลลัพธ์คำตอบของ playground — การ์ดแสดง label + ข้อความ (presentation เท่านั้น ไม่มี business logic)",
      "exports": [
        "ResultCard"
      ],
      "status": "active"
    },
    "presentation/ai/ConfirmationPreview.tsx": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "Shown for requires_confirmation:true intents. There is deliberately no",
      "purpose_th": "Shown for requires_confirmation:true intents. There is deliberately no",
      "exports": [
        "ConfirmationPreview"
      ],
      "status": "active"
    },
    "presentation/ai/ClarifyingChoice.tsx": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "ตัวเลือกตอบคำถามกลับของ playground — แสดง prompt + options และส่ง index ที่ผู้ใช้เลือกกลับ (presentation เท่านั้น)",
      "purpose_th": "ตัวเลือกตอบคำถามกลับของ playground — แสดง prompt + options และส่ง index ที่ผู้ใช้เลือกกลับ (presentation เท่านั้น)",
      "exports": [
        "ClarifyingChoice"
      ],
      "status": "active"
    },
    "presentation/ai/ChatMessageList.tsx": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "เรนเดอร์รายการข้อความบทสนทนาของ playground จาก ChatMessage (presentation เท่านั้น)",
      "purpose_th": "เรนเดอร์รายการข้อความบทสนทนาของ playground จาก ChatMessage (presentation เท่านั้น)",
      "exports": [
        "ChatMessageList",
        "ClarifyMeta"
      ],
      "status": "active"
    },
    "presentation/ai/ChatInput.tsx": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "ช่องพิมพ์ข้อความของ playground + ชิปตัวอย่างคำสั่ง (presentation เท่านั้น ไม่เรียก API เอง)",
      "purpose_th": "ช่องพิมพ์ข้อความของ playground + ชิปตัวอย่างคำสั่ง (presentation เท่านั้น ไม่เรียก API เอง)",
      "exports": [
        "ChatInput"
      ],
      "status": "active"
    },
    "presentation/shell/workspace/NotImplementedBoard.tsx": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "Honest placeholder — Business/Finance/Partner/Mobile Board (Phase 4 Steps",
      "purpose_th": "Honest placeholder — Business/Finance/Partner/Mobile Board (Phase 4 Steps",
      "exports": [
        "NotImplementedBoard"
      ],
      "status": "active"
    },
    "presentation/shell/workspace/DashboardBoard.tsx": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "Dashboard Board (Phase 4, Step 4) — a generic renderer of whatever",
      "purpose_th": "Dashboard Board (Phase 4, Step 4) — a generic renderer of whatever",
      "exports": [
        "DashboardBoard"
      ],
      "status": "active"
    },
    "presentation/shell/navigation/ListColumn.tsx": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "UIKit — ListColumn",
      "purpose_th": "UIKit — ListColumn",
      "exports": [
        "ListColumn",
        "ListColumnItem",
        "ListColumnWidth"
      ],
      "status": "active"
    },
    "presentation/shell/navigation/IconRail.tsx": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "UIKit — IconRail",
      "purpose_th": "UIKit — IconRail",
      "exports": [
        "IconRail",
        "IconRailItem"
      ],
      "status": "active"
    },
    "presentation/foundation/tokens/typography.ts": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "Design Tokens — Typography",
      "purpose_th": "Design Tokens — Typography",
      "exports": [
        "fontWeight",
        "typography"
      ],
      "status": "active"
    },
    "presentation/foundation/tokens/spacing.ts": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "Design Tokens — Spacing",
      "purpose_th": "Design Tokens — Spacing",
      "exports": [
        "spacing"
      ],
      "status": "active"
    },
    "presentation/foundation/tokens/semantic-colors.ts": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "Design Tokens — Semantic Colors",
      "purpose_th": "Design Tokens — Semantic Colors",
      "exports": [
        "SemanticTone",
        "semanticColors"
      ],
      "status": "active"
    },
    "presentation/foundation/tokens/index.tsx": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "Design Tokens — barrel + Theme Provider",
      "purpose_th": "Design Tokens — barrel + Theme Provider",
      "exports": [
        "ThemeProvider",
        "ThemeToggle",
        "colors",
        "elevation",
        "fontWeight",
        "semanticColors",
        "spacing",
        "type SemanticTone",
        "typography",
        "useTheme"
      ],
      "status": "active"
    },
    "presentation/foundation/tokens/elevation.ts": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "Design Tokens — Elevation",
      "purpose_th": "Design Tokens — Elevation",
      "exports": [
        "elevation"
      ],
      "status": "active"
    },
    "presentation/foundation/tokens/colors.ts": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "Design Tokens — Colors",
      "purpose_th": "Design Tokens — Colors",
      "exports": [
        "Theme",
        "colors"
      ],
      "status": "active"
    },
    "core/auth/devReviewAccess.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "LOCAL UI REVIEW — dev-only allowance for Owner UI review (owner directive 2026-09-22).",
      "purpose_th": "LOCAL UI REVIEW — dev-only allowance for Owner UI review (owner directive 2026-09-22).",
      "exports": [
        "LOCAL_UI_REVIEW_HEADER",
        "LOCAL_UI_REVIEW_PREFIX",
        "LOCAL_UI_REVIEW_PREFIXES",
        "isLocalReviewPath",
        "isLocalReviewRequest",
        "isLocalUiGalleryReviewPath",
        "isLocalUiGalleryReviewRequest",
        "isLoopbackHost"
      ],
      "status": "active"
    },
    "app/workspace/_lib/businessTools.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "BUSINESS WORKSPACE — tool registry + เนื้อหาซ้าย/ขวา (หน้าจอจริง /workspace)",
      "purpose_th": "BUSINESS WORKSPACE — tool registry + เนื้อหาซ้าย/ขวา (หน้าจอจริง /workspace)",
      "exports": [
        "BusinessTool",
        "HIDDEN_DEV_TOOLS",
        "OPEN_TARGETS",
        "OpenTarget",
        "TOOLS"
      ],
      "status": "active"
    },
    "app/api/admin/capability-boxes/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET /api/admin/capability-boxes",
      "purpose_th": "GET /api/admin/capability-boxes",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/admin/capability-boxes/_lib/boxCatalog.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Capability Box Catalog — read-only join ของระบบที่มีอยู่จริงเท่านั้น",
      "purpose_th": "Capability Box Catalog — read-only join ของระบบที่มีอยู่จริงเท่านั้น",
      "exports": [
        "BoxCapabilityLink",
        "BoxCatalogSummary",
        "BoxConnectLink",
        "BoxKind",
        "BoxMappingStatus",
        "BoxQueryConstraint",
        "CapabilityBox",
        "CapabilityBoxCatalog",
        "buildCapabilityBoxCatalog",
        "findBox"
      ],
      "status": "active"
    },
    "app/api/admin/capability-boxes/run/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "POST /api/admin/capability-boxes/run",
      "purpose_th": "POST /api/admin/capability-boxes/run",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "scripts/lib/deterministicOutput.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "ตัวช่วยกลางของ canonical generators — ทำให้ rerun บน source เดิมได้ไฟล์เดิม (idempotent)",
      "purpose_th": "ตัวช่วยกลางของ canonical generators — ทำให้ rerun บน source เดิมได้ไฟล์เดิม (idempotent)",
      "exports": [
        "canonicalJson",
        "stableGeneratedAt"
      ],
      "status": "active"
    },
    "scripts/place-discovery-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Regression test for engines/place-discovery.ts.",
      "purpose_th": "Regression test for engines/place-discovery.ts.",
      "exports": [],
      "status": "active"
    },
    "engines/place-discovery.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "External place discovery for construction-material suppliers.",
      "purpose_th": "External place discovery for construction-material suppliers.",
      "exports": [
        "DiscoveredPlace",
        "GooglePlacesDiscoveryOptions",
        "KHON_KAEN_MATERIAL_DISCOVERY_QUERIES",
        "PlaceDiscoveryResult",
        "discoverKhonKaenMaterialPlaces",
        "searchGooglePlaces"
      ],
      "status": "active"
    },
    "core/navigation/resolveCapabilityAccess.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Central Authority — Business Capability Access resolver (SLICE-1 of the",
      "purpose_th": "Central Authority — Business Capability Access resolver (SLICE-1 of the",
      "exports": [
        "isCapabilityAllowed",
        "resolveAllowedCapabilities"
      ],
      "status": "active"
    },
    "scripts/workspace-capability-access-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Regression test for the /workspace CENTRAL AUTHORITY (SLICE-1, owner decision",
      "purpose_th": "Regression test for the /workspace CENTRAL AUTHORITY (SLICE-1, owner decision",
      "exports": [],
      "status": "active"
    },
    "scripts/workspace-job-path-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Regression test for SLICE-2 — the JOB path into the NEW Business Workspace.",
      "purpose_th": "Regression test for SLICE-2 — the JOB path into the NEW Business Workspace.",
      "exports": [],
      "status": "active"
    },
    "app/workspace/_lib/jobDisplayModel.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "BUSINESS WORKSPACE — JOB list → BusinessDisplayModel (SLICE-2)",
      "purpose_th": "BUSINESS WORKSPACE — JOB list → BusinessDisplayModel (SLICE-2)",
      "exports": [
        "JOB_TABLE_TARGET_ID",
        "buildJobListModel",
        "buildJobTargets",
        "loadJobWorkspace"
      ],
      "status": "active"
    },
    "scripts/job-live-path-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Regression test for the JOB LIVE PATH reconciliation (2026-09-23).",
      "purpose_th": "Regression test for the JOB LIVE PATH reconciliation (2026-09-23).",
      "exports": [
        "getJobs"
      ],
      "status": "active"
    },
    "scripts/document-source-rewire-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Regression test for B-01 / B-02 — document source rewire (2026-09-23).",
      "purpose_th": "Regression test for B-01 / B-02 — document source rewire (2026-09-23).",
      "exports": [
        "buildDraftFromDocument",
        "buildDraftFromPartner"
      ],
      "status": "active"
    },
    "scripts/payment-preview-rewire-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Regression test for B-03 — payment preview / canonical financial read",
      "purpose_th": "Regression test for B-03 — payment preview / canonical financial read",
      "exports": [],
      "status": "active"
    },
    "scripts/canonical-payment-invariant-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Canonical payment invariant tests — B-04R (2026-09-23).",
      "purpose_th": "Canonical payment invariant tests — B-04R (2026-09-23).",
      "exports": [
        "ConfirmPaymentInput",
        "ConfirmPaymentResult"
      ],
      "status": "active"
    },
    "scripts/payment-atomic-boundary-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "B-04R2 — atomic payment commit boundary: structural checks + LOCAL database proof.",
      "purpose_th": "B-04R2 — atomic payment commit boundary: structural checks + LOCAL database proof.",
      "exports": [],
      "status": "active"
    },
    "scripts/payment-rpc-adapter-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "B-04R3 — canonical payment RPC adapter tests (F1–F8).",
      "purpose_th": "B-04R3 — canonical payment RPC adapter tests (F1–F8).",
      "exports": [],
      "status": "active"
    },
    "scripts/payment-legacy-rewire-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "B-04C — complete payment reconciliation: gateway → canonical writer, legacy removed.",
      "purpose_th": "B-04C — complete payment reconciliation: gateway → canonical writer, legacy removed.",
      "exports": [
        "executePayment"
      ],
      "status": "active"
    },
    "scripts/connect-inbound-boundary-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Capability A — provider receive/webhook boundary test (2026-09-23).",
      "purpose_th": "Capability A — provider receive/webhook boundary test (2026-09-23).",
      "exports": [],
      "status": "active"
    },
    "supabase/functions/_shared/connect-forward.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Provider boundary → DNA OS main path (capability A, 2026-09-23).",
      "purpose_th": "Provider boundary → DNA OS main path (capability A, 2026-09-23).",
      "exports": [
        "forwardLineInbound"
      ],
      "status": "active"
    },
    "engines/integration-gateway/adapters/line.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Integration Gateway — LINE Adapter (capability A, 2026-09-23).",
      "purpose_th": "Integration Gateway — LINE Adapter (capability A, 2026-09-23).",
      "exports": [
        "EVIDENCE_KEYS",
        "capabilityForInboundEvent",
        "normalizeLineWebhook",
        "verifyLineSignature"
      ],
      "status": "active"
    },
    "engines/connectors/providers/line.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Connect Core — LINE provider contract (capability A, 2026-09-23).",
      "purpose_th": "Connect Core — LINE provider contract (capability A, 2026-09-23).",
      "exports": [
        "lineConnectContract"
      ],
      "status": "active"
    },
    "app/api/gateway/observe/line/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "POST /api/gateway/observe/line — inbound LINE webhook ingress for the",
      "purpose_th": "POST /api/gateway/observe/line — inbound LINE webhook ingress for the",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "scripts/connect-identity-model-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Capability C (slice 1) — canonical Connect identity model test (2026-09-23).",
      "purpose_th": "Capability C (slice 1) — canonical Connect identity model test (2026-09-23).",
      "exports": [],
      "status": "active"
    },
    "engines/connect/identity.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Connect — canonical external identity (capability C, owner decision D4, 2026-09-23).",
      "purpose_th": "Connect — canonical external identity (capability C, owner decision D4, 2026-09-23).",
      "exports": [
        "ExternalIdentity",
        "linkExternalIdentity",
        "listProviderIdentities",
        "resolveExternalIdentities",
        "resolveExternalIdentity",
        "resolveIdentity",
        "resolveProviderSubjectsByRole",
        "resolveProviderSubjectsForCompany"
      ],
      "status": "active"
    },
    "engines/connect/accounts.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Connect — external accounts / channels + credential accessor",
      "purpose_th": "Connect — external accounts / channels + credential accessor",
      "exports": [
        "ExternalAccount",
        "ExternalAccountCredential",
        "resolveExternalAccount",
        "resolveExternalAccountCredential"
      ],
      "status": "active"
    },
    "supabase/functions/_shared/connect-identity.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Connect identity — Deno-side reader of the canonical model (capability C, 2026-09-23).",
      "purpose_th": "Connect identity — Deno-side reader of the canonical model (capability C, 2026-09-23).",
      "exports": [
        "ExternalIdentity",
        "LineEventProvenance",
        "listProviderIdentities",
        "resolveAccountCredential",
        "resolveCompanyForSubject",
        "resolveExternalIdentity",
        "resolveLineEventProvenance",
        "resolveSubjectsByRole",
        "resolveSubjectsForCompany"
      ],
      "status": "active"
    },
    "scripts/business-event-authority-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Capability D — Business Event canonical authority test (2026-09-23).",
      "purpose_th": "Capability D — Business Event canonical authority test (2026-09-23).",
      "exports": [
        "BusinessEventSource",
        "createBusinessEvent",
        "enrichBusinessEvent",
        "linkBusinessEventTransaction",
        "transitionBusinessEvent"
      ],
      "status": "active"
    },
    "engines/canonical/event-write.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "DNA OS — canonical Business Event writer (capability D, owner decision D5, 2026-09-23).",
      "purpose_th": "DNA OS — canonical Business Event writer (capability D, owner decision D5, 2026-09-23).",
      "exports": [
        "BUSINESS_EVENT_STATES",
        "BusinessEventSource",
        "CreateBusinessEventInput",
        "WriteResult",
        "createBusinessEvent",
        "enrichBusinessEvent",
        "linkBusinessEventTransaction",
        "transitionBusinessEvent"
      ],
      "status": "active"
    },
    "supabase/functions/_shared/connect-event.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Connect event transport (capability D, 2026-09-23) — the Deno side's only way",
      "purpose_th": "Connect event transport (capability D, 2026-09-23) — the Deno side's only way",
      "exports": [
        "CONNECT_PROVIDER",
        "ConnectEventCommand",
        "ConnectEventResult",
        "sendConnectEventCommand"
      ],
      "status": "active"
    },
    "app/api/internal/connect/event/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "POST /api/internal/connect/event — DNA OS Connect transport boundary for",
      "purpose_th": "POST /api/internal/connect/event — DNA OS Connect transport boundary for",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "dna-os-contractor/src/lease/leaseClient.ts": {
      "owner": "dna-os-contractor",
      "layer": "dna-os-contractor",
      "purpose": "DNA OS Contractor — Lease Client (NEW-3).",
      "purpose_th": "DNA OS Contractor — Lease Client (NEW-3).",
      "exports": [
        "AcquireResult",
        "LeaseHandle",
        "LockEntry",
        "LockLedger",
        "ReleaseResult",
        "acquire",
        "heldBy",
        "isExpired",
        "isLockedByOther",
        "readLedger",
        "release",
        "sweepExpired",
        "writeLedgerAtomic"
      ],
      "status": "active"
    },
    "dna-os-mcp-server/src/tools/contractorTaskClaim.ts": {
      "owner": "dna-os-mcp-server",
      "layer": "dna-os-mcp-server",
      "purpose": "contractor.task.claim — contractor task intake over MCP (NEW-1, App-side half",
      "purpose_th": "contractor.task.claim — contractor task intake over MCP (NEW-1, App-side half",
      "exports": [
        "ContractorTaskClaimInput",
        "TOOL_NAME",
        "runContractorTaskClaim"
      ],
      "status": "active",
      "entry_point": true,
      "entry_point_note": "entry_point:true here means 'outside the main app import-graph scan root', not 'a process entrypoint' — dna-os-mcp-server is a standalone npm package (own tsconfig/node_modules), so scripts/build-arch-book.ts's import scanner cannot see server.ts importing this tool file. Real caller: dna-os-mcp-server/src/server.ts (TOOL_DEFINITIONS + the CallToolRequestSchema switch). Same pattern as the other 11 files in this package."
    },
    "dna-os-mcp-server/src/tools/contractorStatus.ts": {
      "owner": "dna-os-mcp-server",
      "layer": "dna-os-mcp-server",
      "purpose": "contractor.status — contractor job status over MCP (NEW-1; App-side half is",
      "purpose_th": "contractor.status — contractor job status over MCP (NEW-1; App-side half is",
      "exports": [
        "ContractorStatusInput",
        "TOOL_NAME",
        "runContractorStatus"
      ],
      "status": "active",
      "entry_point": true,
      "entry_point_note": "entry_point:true here means 'outside the main app import-graph scan root', not 'a process entrypoint' — dna-os-mcp-server is a standalone npm package (own tsconfig/node_modules), so scripts/build-arch-book.ts's import scanner cannot see server.ts importing this tool file. Real caller: dna-os-mcp-server/src/server.ts (TOOL_DEFINITIONS + the CallToolRequestSchema switch). Same pattern as the other 11 files in this package."
    },
    "dna-os-mcp-server/src/tools/contractorEvidenceSubmit.ts": {
      "owner": "dna-os-mcp-server",
      "layer": "dna-os-mcp-server",
      "purpose": "contractor.evidence.submit — contractor result/evidence intake over MCP",
      "purpose_th": "contractor.evidence.submit — contractor result/evidence intake over MCP",
      "exports": [
        "ContractorEvidenceSubmitInput",
        "TOOL_NAME",
        "runContractorEvidenceSubmit"
      ],
      "status": "active",
      "entry_point": true,
      "entry_point_note": "entry_point:true here means 'outside the main app import-graph scan root', not 'a process entrypoint' — dna-os-mcp-server is a standalone npm package (own tsconfig/node_modules), so scripts/build-arch-book.ts's import scanner cannot see server.ts importing this tool file. Real caller: dna-os-mcp-server/src/server.ts (TOOL_DEFINITIONS + the CallToolRequestSchema switch). Same pattern as the other 11 files in this package."
    },
    "app/api/v1/mcp/contractor/task-claim/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "POST /api/v1/mcp/contractor/task-claim — contractor task intake (NEW-1, 2026-09-23).",
      "purpose_th": "POST /api/v1/mcp/contractor/task-claim — contractor task intake (NEW-1, 2026-09-23).",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/v1/mcp/contractor/status/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET /api/v1/mcp/contractor/status?ownerId=… — contractor job status (NEW-1, 2026-09-23).",
      "purpose_th": "GET /api/v1/mcp/contractor/status?ownerId=… — contractor job status (NEW-1, 2026-09-23).",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/v1/mcp/contractor/evidence-submit/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "POST /api/v1/mcp/contractor/evidence-submit — contractor result/evidence intake",
      "purpose_th": "POST /api/v1/mcp/contractor/evidence-submit — contractor result/evidence intake",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "dna-os-contractor/src/adapters/freebuffPullAdapter.ts": {
      "owner": "dna-os-contractor",
      "layer": "dna-os-contractor",
      "purpose": "DNA OS Contractor — Freebuff PULL adapter (NEW-2, 2026-09-23).",
      "purpose_th": "DNA OS Contractor — Freebuff PULL adapter (NEW-2, 2026-09-23).",
      "exports": [
        "PULL_PROTOCOL",
        "SubmittedResult",
        "TaskOffer",
        "listOpenOffers",
        "publishTaskOffer",
        "readSubmittedResult",
        "readTaskOffer",
        "withdrawTaskOffer"
      ],
      "status": "active"
    },
    "scripts/api-token-scope-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "API token scope issuer test (2026-09-23).",
      "purpose_th": "API token scope issuer test (2026-09-23).",
      "exports": [],
      "status": "active"
    },
    "scripts/workspace-tool-bindings-test.tsx": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Workspace tool-bindings regression test (owner, 2026-09-23) — verifies TOOL_BINDINGS covers every tool key exactly, orderGrantedTools honours grant + owner order (duplicates/unknown ignored), every binding/settings route is an existing guarded /admin screen on disk, a granted-but-unconnected tool renders the pending state with no sample fallback, a denied account sees neither Settings nor any /admin link, liveModels/liveTargets dispatch real rows, and routed tools open their existing screen. Run via `npx tsx scripts/workspace-tool-bindings-test.tsx`.",
      "purpose_th": "ชุดทดสอบ regression ของ workspace tool bindings (owner, 2026-09-23) — ตรวจว่า TOOL_BINDINGS ครบทุก tool key, orderGrantedTools เคารพสิทธิ์ที่ได้รับ + ลำดับที่ Owner จัด (ทับซ้ำ/ไม่รู้จักถูกข้าม), ทุก route ที่ binding ระบุเป็นจอ /admin ที่มีจริงและมี guard ของตัวเอง, เครื่องมือที่ยังไม่ต่อกลับเป็นสถานะรอเชื่อมโดยไม่แสดงข้อมูลตัวอย่าง, บัญชีที่ไม่ได้รับสิทธิ์ไม่เห็นทั้ง Settings และลิงก์ /admin, liveModels/liveTargets ส่งแถวจริงเข้า renderer และเครื่องมือที่มี route เปิดจอเดิมที่มีอยู่ รันด้วย `npx tsx scripts/workspace-tool-bindings-test.tsx`",
      "exports": [],
      "status": "active"
    },
    "app/workspace/_lib/toolBindings.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Presentation bindings only. Routes keep their own server authority checks.",
      "purpose_th": "Presentation bindings only. Routes keep their own server authority checks.",
      "exports": [
        "SETTINGS_BOXES",
        "TOOL_BINDINGS",
        "ToolBinding",
        "orderGrantedTools"
      ],
      "status": "active"
    },
    "scripts/ai-resolver-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "AI Resolver / Adapter contract tests (PHASE A4–A5, owner 2026-09-23).",
      "purpose_th": "AI Resolver / Adapter contract tests (PHASE A4–A5, owner 2026-09-23).",
      "exports": [
        "extractStructuredEntitiesWithGemini",
        "resolveAddressToCoordinates"
      ],
      "status": "active"
    },
    "services/ai/resolver.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "DNA OS — AI Resolver (PHASE A5, owner 2026-09-23). The SINGLE logical",
      "purpose_th": "DNA OS — AI Resolver (PHASE A5, owner 2026-09-23). The SINGLE logical",
      "exports": [
        "AiAdapterConstraint",
        "AiAdapterDescription",
        "AiResolverOptions",
        "AiSelection",
        "describeAiAdapterFor",
        "getPrimaryAiAdapterDeclaration",
        "invokeSelectedAdapter",
        "listDeclaredCapabilities",
        "loadAiAdapterRegistry",
        "selectAiAdapter"
      ],
      "status": "active"
    },
    "services/ai/geminiCredential.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "Resolve the enabled, connected system Gemini Connector credential for AI Gateway calls.",
      "purpose_th": "Resolve the enabled, connected system Gemini Connector credential for AI Gateway calls.",
      "exports": [
        "findUsableSystemGeminiConnectors",
        "resolveGeminiConnectorKey"
      ],
      "status": "active"
    },
    "services/ai/adapters.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "DNA OS — AI adapter implementations (PHASE A4/A5, owner 2026-09-23).",
      "purpose_th": "DNA OS — AI adapter implementations (PHASE A4/A5, owner 2026-09-23).",
      "exports": [
        "AI_ADAPTER_IMPLEMENTATIONS",
        "ANTHROPIC_MODEL",
        "GEMINI_DEFAULT_MODEL",
        "OLLAMA_DEFAULT_MODEL",
        "OLLAMA_TIMEOUT_MS",
        "OPENAI_DEFAULT_MODEL",
        "anthropicAdapter",
        "geminiAdapter",
        "ollamaAdapter",
        "openaiAdapter"
      ],
      "status": "active"
    },
    "services/ai/adapterContract.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "DNA OS — AI Adapter Contract (PHASE A4, owner 2026-09-23).",
      "purpose_th": "DNA OS — AI Adapter Contract (PHASE A4, owner 2026-09-23).",
      "exports": [
        "AiAdapter",
        "AiAdapterDeclaration",
        "AiAdapterId",
        "AiAdapterInvokeContext",
        "AiAdapterInvokeRequest",
        "AiAdapterRegistryFile",
        "AiAdapterStatus",
        "AiCapability",
        "AiEffect",
        "AiEvidenceEvent",
        "AiGatewayImage",
        "AiGatewayRequest",
        "AiGatewayResult",
        "AiProvenance",
        "AiProviderName",
        "AiRuntimeKind",
        "AiSelectionFailureCode"
      ],
      "status": "active"
    },
    "scripts/ai-caller-cutover-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "A6 — direct-provider caller cutover tests (owner, 2026-09-23).",
      "purpose_th": "A6 — direct-provider caller cutover tests (owner, 2026-09-23).",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "scripts/ai-deno-cutover-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "A7 — Deno AI provider decoupling tests (owner, 2026-09-23).",
      "purpose_th": "A7 — Deno AI provider decoupling tests (owner, 2026-09-23).",
      "exports": [],
      "status": "active"
    },
    "supabase/functions/_shared/ai/runtime.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "DNA OS — Deno AI capability runtime (PHASE A7). An implementation of the same",
      "purpose_th": "DNA OS — Deno AI capability runtime (PHASE A7). An implementation of the same",
      "exports": [
        "DenoAiAdapterReadiness",
        "DenoAiInvokeRequest",
        "DenoAiSelection",
        "describeDenoAiReadiness",
        "emitAiEvidence",
        "runAiCapability",
        "selectDenoAiAdapter"
      ],
      "status": "active"
    },
    "supabase/functions/_shared/ai/contract.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "DNA OS — Deno AI capability contract (PHASE A7, owner 2026-09-23).",
      "purpose_th": "DNA OS — Deno AI capability contract (PHASE A7, owner 2026-09-23).",
      "exports": [
        "DENO_AI_DECLARATIONS",
        "DENO_AI_POLICY",
        "DenoAiAdapterDeclaration",
        "DenoAiCapability",
        "DenoAiResult"
      ],
      "status": "active"
    },
    "scripts/ai-device-cutover-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "A8 — Device/Watcher AI decoupling tests (owner, 2026-09-23).",
      "purpose_th": "A8 — Device/Watcher AI decoupling tests (owner, 2026-09-23).",
      "exports": [],
      "status": "active"
    },
    "scripts/connect-boundary-census-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "CONNECT BOUNDARY CENSUS (T1/T2/T4/T12 — LINE provider-retreat Phase-1 §9).",
      "purpose_th": "CONNECT BOUNDARY CENSUS (T1/T2/T4/T12 — LINE provider-retreat Phase-1 §9).",
      "exports": [
        "scanSource"
      ],
      "status": "active"
    },
    "engines/canonical/receipt-confirm-flow.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Canonical receipt-confirm flow — ONE sequence, TWO callers",
      "purpose_th": "Canonical receipt-confirm flow — ONE sequence, TWO callers",
      "exports": [
        "ReceiptConfirmOutcome",
        "confirmReceiptPayment"
      ],
      "status": "active"
    },
    "supabase/functions/_shared/connect-payment.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Connect payment-confirmation transport (LINE financial-edge removal P4 ·",
      "purpose_th": "Connect payment-confirmation transport (LINE financial-edge removal P4 ·",
      "exports": [
        "ConnectPaymentConfirmResult",
        "sendConnectPaymentConfirm"
      ],
      "status": "active"
    },
    "app/api/internal/connect/payment-confirm/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "POST /api/internal/connect/payment-confirm — Connect money bridge",
      "purpose_th": "POST /api/internal/connect/payment-confirm — Connect money bridge",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "supabase/functions/_shared/connect-inbound.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Connect inbound-source transport (LINE financial-edge removal P4b ·",
      "purpose_th": "Connect inbound-source transport (LINE financial-edge removal P4b ·",
      "exports": [
        "ConnectInboundPayload",
        "ConnectInboundResult",
        "sendConnectInboundSource"
      ],
      "status": "active"
    },
    "app/api/internal/connect/inbound-source/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "POST /api/internal/connect/inbound-source — Connect inbound-evidence bridge",
      "purpose_th": "POST /api/internal/connect/inbound-source — Connect inbound-evidence bridge",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "engines/canonical/expense-write.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Canonical expense/payable write model (D3 deferred work landed, owner 2026-09-24).",
      "purpose_th": "Canonical expense/payable write model (D3 deferred work landed, owner 2026-09-24).",
      "exports": [
        "CompanyExpenseResult",
        "PartnerPayableResult",
        "PayableTransitionTarget",
        "RecordCompanyExpenseInput",
        "RequestPartnerPayableInput",
        "TransitionPartnerPayableInput",
        "recordCompanyExpense",
        "requestPartnerPayable",
        "transitionPartnerPayable"
      ],
      "status": "active"
    },
    "supabase/functions/_shared/connect-expense.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Connect money-OUT transport (LINE financial-edge removal · D3 deferred work",
      "purpose_th": "Connect money-OUT transport (LINE financial-edge removal · D3 deferred work",
      "exports": [
        "ConnectExpenseCommand",
        "ConnectExpenseResult",
        "sendConnectExpenseCommand"
      ],
      "status": "active"
    },
    "app/api/internal/connect/expense/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "POST /api/internal/connect/expense — Connect money-OUT bridge",
      "purpose_th": "POST /api/internal/connect/expense — Connect money-OUT bridge",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "scripts/provider-credentials-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "provider-credentials-test.ts — Connections & Credentials (Provider Settings",
      "purpose_th": "provider-credentials-test.ts — Connections & Credentials (Provider Settings",
      "exports": [],
      "status": "active"
    },
    "components/admin/ConnectionsCredentialsBoard.tsx": {
      "owner": "components",
      "layer": "components",
      "purpose": "Connections & Credentials board — THE shared provider-card renderer.",
      "purpose_th": "Connections & Credentials board — THE shared provider-card renderer.",
      "exports": [
        "ConnectionsCredentialsBoard"
      ],
      "status": "active"
    },
    "app/api/admin/provider-settings/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET /api/admin/provider-settings — the ONE aggregate read the Connections &",
      "purpose_th": "GET /api/admin/provider-settings — the ONE aggregate read the Connections &",
      "exports": [
        "GET",
        "dynamic"
      ],
      "status": "active"
    },
    "app/api/admin/provider-settings/_lib/providerCredentialMeta.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Provider Credentials metadata layer — the shared read/write helpers behind",
      "purpose_th": "Provider Credentials metadata layer — the shared read/write helpers behind",
      "exports": [
        "CredentialEventInput",
        "MutationGate",
        "RequirementRow",
        "SettingsRow",
        "assertProviderMutationAllowed",
        "insertEvent",
        "isEnvironment",
        "loadRecentEvents",
        "loadRequirements",
        "loadSettings",
        "splitFieldsByRequirements",
        "upsertSettings"
      ],
      "status": "active"
    },
    "app/api/admin/provider-settings/[providerId]/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "PUT /api/admin/provider-settings/[providerId] — save one provider card:",
      "purpose_th": "PUT /api/admin/provider-settings/[providerId] — save one provider card:",
      "exports": [
        "PUT"
      ],
      "status": "active"
    },
    "app/api/admin/provider-settings/[providerId]/request-approval/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "POST /api/admin/provider-settings/[providerId]/request-approval — the Owner",
      "purpose_th": "POST /api/admin/provider-settings/[providerId]/request-approval — the Owner",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/provider-settings/[providerId]/rotate/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "POST /api/admin/provider-settings/[providerId]/rotate — PHASE 6.15.",
      "purpose_th": "POST /api/admin/provider-settings/[providerId]/rotate — PHASE 6.15.",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "scripts/relationships-ui-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "relationships-ui-test.ts — /admin/relationships display-layer replacement",
      "purpose_th": "relationships-ui-test.ts — /admin/relationships display-layer replacement",
      "exports": [],
      "status": "active"
    },
    "scripts/pwa-install-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "pwa-install-test.ts — install/update path integrity (2026-09-24).",
      "purpose_th": "pwa-install-test.ts — install/update path integrity (2026-09-24).",
      "exports": [],
      "status": "active"
    },
    "scripts/auth-access-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "auth-access-test.ts — login/permission/redirect integrity (2026-09-24).",
      "purpose_th": "auth-access-test.ts — login/permission/redirect integrity (2026-09-24).",
      "exports": [],
      "status": "active"
    },
    "components/pwa/PwaRegistration.tsx": {
      "owner": "components",
      "layer": "components",
      "purpose": "PWA lifecycle (2026-09-24): registers public/sw.js and announces updates.",
      "purpose_th": "PWA lifecycle (2026-09-24): registers public/sw.js and announces updates.",
      "exports": [
        "PwaRegistration"
      ],
      "status": "active"
    },
    "app/install/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "วิธีติดตั้งแอป (PWA) — หน้าช่วยติดตั้งสาธารณะ (ไม่มีข้อมูลบัญชี/ความลับใด ๆ)",
      "purpose_th": "วิธีติดตั้งแอป (PWA) — หน้าช่วยติดตั้งสาธารณะ (ไม่มีข้อมูลบัญชี/ความลับใด ๆ)",
      "exports": [
        "InstallHelpPage",
        "metadata"
      ],
      "status": "active"
    },
    "app/app/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "PWA start_url bounce (2026-09-24, step: ทางติดตั้งเว็บแอป) — the ONE",
      "purpose_th": "PWA start_url bounce (2026-09-24, step: ทางติดตั้งเว็บแอป) — the ONE",
      "exports": [
        "AppStartPage"
      ],
      "status": "active"
    },
    "scripts/device-connector-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "device-connector-test.ts — step1 inventory + step3/5 contract proof for the",
      "purpose_th": "device-connector-test.ts — step1 inventory + step3/5 contract proof for the",
      "exports": [],
      "status": "active"
    },
    "app/admin/devices/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Devices (2026-09-25) — the admin surface for paired user-machine executors:",
      "purpose_th": "Devices (2026-09-25) — the admin surface for paired user-machine executors:",
      "exports": [
        "DevicesPage"
      ],
      "status": "active"
    },
    "app/admin/devices/DevicesBoard.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Devices board (2026-09-25) — admin surface for paired device executors.",
      "purpose_th": "Devices board (2026-09-25) — admin surface for paired device executors.",
      "exports": [
        "DevicesBoard"
      ],
      "status": "active"
    },
    "app/api/admin/devices/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET  /api/admin/devices — list paired devices (metadata only; token hash",
      "purpose_th": "GET  /api/admin/devices — list paired devices (metadata only; token hash",
      "exports": [
        "GET",
        "POST",
        "dynamic"
      ],
      "status": "active"
    },
    "app/api/internal/device/pair/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "POST /api/internal/device/pair { code, health? } — the machine exchanges a",
      "purpose_th": "POST /api/internal/device/pair { code, health? } — the machine exchanges a",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/internal/device/health/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "POST /api/internal/device/health — device heartbeat (header:",
      "purpose_th": "POST /api/internal/device/health — device heartbeat (header:",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/devices/_lib/deviceRegistry.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Device Registry metadata layer (2026-09-25) — the ONE read/write path for",
      "purpose_th": "Device Registry metadata layer (2026-09-25) — the ONE read/write path for",
      "exports": [
        "DEVICE_COMMANDS",
        "DEVICE_GRANTS",
        "DeviceAuth",
        "DeviceCommand",
        "DeviceGrant",
        "DeviceRow",
        "HealthInput",
        "PairResult",
        "authenticateDevice",
        "createPairingCode",
        "isMissingTable",
        "loadDevices",
        "pairDevice",
        "queueDeviceProbe",
        "recordDeviceHealth",
        "revokeDevice",
        "sha256Hex"
      ],
      "status": "active"
    },
    "app/api/admin/devices/[id]/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "DELETE /api/admin/devices/[id] — REVOKE a device: token stops",
      "purpose_th": "DELETE /api/admin/devices/[id] — REVOKE a device: token stops",
      "exports": [
        "DELETE"
      ],
      "status": "active"
    },
    "app/api/admin/devices/[id]/probe/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "POST /api/admin/devices/[id]/probe { kind } — queue a server→device command.",
      "purpose_th": "POST /api/admin/devices/[id]/probe { kind } — queue a server→device command.",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "scripts/tool-scope-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "tool-scope-test.ts — owner steps2/4/6/7/8 (2026-09-26).",
      "purpose_th": "tool-scope-test.ts — owner steps2/4/6/7/8 (2026-09-26).",
      "exports": [],
      "status": "active"
    },
    "scripts/access-path-survey-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "access-path-survey-test.ts (owner step1+5,2026-09-26) — THE scope-vulnerability",
      "purpose_th": "access-path-survey-test.ts (owner step1+5,2026-09-26) — THE scope-vulnerability",
      "exports": [],
      "status": "active"
    },
    "core/policy/scope.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Tool Scope Policy — the ONE deny-by-default evaluator for \"may this subject",
      "purpose_th": "Tool Scope Policy — the ONE deny-by-default evaluator for \"may this subject",
      "exports": [
        "GrantRow",
        "SCOPE_ACTIONS",
        "ScopeAction",
        "ScopeDecision",
        "ScopeRequest",
        "ScopeSubject",
        "evaluateScope",
        "isGrantorRole"
      ],
      "status": "active"
    },
    "app/api/internal/device/commands/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "POST /api/internal/device/commands { op:\"pull\" } — header:",
      "purpose_th": "POST /api/internal/device/commands { op:\"pull\" } — header:",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/devices/grants/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Scoped Grants — the owner-controlled permission rows (deny-by-default data",
      "purpose_th": "Scoped Grants — the owner-controlled permission rows (deny-by-default data",
      "exports": [
        "GET",
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/devices/commands/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET  /api/admin/devices/commands — latest command rows (owner view: งานใดกำลังทำ).",
      "purpose_th": "GET  /api/admin/devices/commands — latest command rows (owner view: งานใดกำลังทำ).",
      "exports": [
        "GET",
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/devices/_lib/deviceCommands.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Device Command lifecycle (owner step7,2026-09-26) — command_id, expiry,",
      "purpose_th": "Device Command lifecycle (owner step7,2026-09-26) — command_id, expiry,",
      "exports": [
        "AckResult",
        "COMMAND_KINDS",
        "CmdFail",
        "CommandKind",
        "CompleteResult",
        "CreateResult",
        "DeviceCommandRow",
        "ackCommand",
        "completeCommand",
        "createDeviceCommand",
        "pullDeviceCommands",
        "requeueCommand"
      ],
      "status": "active"
    },
    "app/api/internal/device/commands/[cmdId]/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "POST /api/internal/device/commands/[cmdId] — header: x-dnaos-device-token.",
      "purpose_th": "POST /api/internal/device/commands/[cmdId] — header: x-dnaos-device-token.",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/devices/commands/[cmdId]/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "POST /api/admin/devices/commands/[cmdId] { op: \"cancel\" | \"requeue\" }",
      "purpose_th": "POST /api/admin/devices/commands/[cmdId] { op: \"cancel\" | \"requeue\" }",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "scripts/receipt-upload-ocr-e2e.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "receipt-upload-ocr-e2e.ts — E2E: image upload → Apple Vision OCR →",
      "purpose_th": "receipt-upload-ocr-e2e.ts — E2E: image upload → Apple Vision OCR →",
      "exports": [],
      "status": "active"
    },
    "scripts/login-autofill-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "login-autofill-test.ts — browser autofill semantics of /login (2026-09-24).",
      "purpose_th": "login-autofill-test.ts — browser autofill semantics of /login (2026-09-24).",
      "exports": [],
      "status": "active"
    },
    "scripts/identity-layer-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "identity-layer-test.ts — central Identity Layer invariants (2026-09-24).",
      "purpose_th": "identity-layer-test.ts — central Identity Layer invariants (2026-09-24).",
      "exports": [
        "extractLinkedIdentities",
        "resolveIdentityContext"
      ],
      "status": "active"
    },
    "scripts/auth-single-flow-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "auth-single-flow-test.ts — ONE authentication flow invariant (2026-09-24).",
      "purpose_th": "auth-single-flow-test.ts — ONE authentication flow invariant (2026-09-24).",
      "exports": [],
      "status": "active"
    },
    "core/identity/identity.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Identity Layer — the ONE central module (owner, 2026-09-24).",
      "purpose_th": "Identity Layer — the ONE central module (owner, 2026-09-24).",
      "exports": [
        "CanonicalProfile",
        "EmailVerification",
        "IdentityContext",
        "LinkedIdentity",
        "ProfileLookup",
        "extractLinkedIdentities",
        "isConfirmedEmail",
        "resolveIdentityContext"
      ],
      "status": "active"
    },
    "app/auth/verify/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Email-template entry alias (owner, 2026-09-24): Supabase's default mailer",
      "purpose_th": "Email-template entry alias (owner, 2026-09-24): Supabase's default mailer",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "scripts/debt-patch-freeze-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "DEBT PATCH FREEZE — negative control (Owner decision ⑤a-B, 2026-09-24).",
      "purpose_th": "DEBT PATCH FREEZE — negative control (Owner decision ⑤a-B, 2026-09-24).",
      "exports": [
        "appendDebtEvent",
        "createDebtTracking",
        "refreshDebtSnapshotFromLedger",
        "updateDebtTracking"
      ],
      "status": "active"
    },
    "app/workspace/WorkspaceFrame.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "WORKSPACE FRAME — BUSINESS UI SHELL ใหม่ตาม reference ของ Owner",
      "purpose_th": "WORKSPACE FRAME — BUSINESS UI SHELL ใหม่ตาม reference ของ Owner",
      "exports": [
        "WorkspaceFrame",
        "WorkspaceToolNavigation"
      ],
      "status": "active"
    },
    "presentation/ai/RichText.tsx": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "RichText — ข้อความธรรมดาของคำตอบ: wrap ตามพื้นที่จริง เก็บย่อหน้า + ขึ้น",
      "purpose_th": "RichText — ข้อความธรรมดาของคำตอบ: wrap ตามพื้นที่จริง เก็บย่อหน้า + ขึ้น",
      "exports": [
        "RichText"
      ],
      "status": "active"
    },
    "presentation/panels/PartnerTimeline.tsx": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "Partner timeline/summary — สกัดออกจาก app/admin/partners/[id]/page.tsx",
      "purpose_th": "Partner timeline/summary — สกัดออกจาก app/admin/partners/[id]/page.tsx",
      "exports": [
        "PartnerSummaryCard",
        "PartnerTimelineList"
      ],
      "status": "active"
    },
    "app/api/chat/_lib/resultContract.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "buildChatResult — RESPONSE CONTRACT (owner spec 2026-09-25 BUSINESS RESULT",
      "purpose_th": "buildChatResult — RESPONSE CONTRACT (owner spec 2026-09-25 BUSINESS RESULT",
      "exports": [
        "FinanceSummaryResponse",
        "accountListCommand",
        "accountListResult",
        "buildChatResult",
        "directReadResult",
        "dispatcherTableResult",
        "documentIntentType",
        "documentNumberFromMessage",
        "documentResult",
        "financeResult",
        "messageInboxResult",
        "partnerDossierIntentName",
        "renderCanonicalDetailHtml",
        "timelineResult"
      ],
      "status": "active"
    },
    "app/api/chat/_lib/chatResultTypes.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "RESULT CONTRACT (owner spec 2026-09-25 — BUSINESS RESULT PRESENTATION):",
      "purpose_th": "RESULT CONTRACT (owner spec 2026-09-25 — BUSINESS RESULT PRESENTATION):",
      "exports": [
        "ChatResult",
        "ResultField",
        "ResultSectionLike",
        "ResultTable",
        "sectionsToBlocks"
      ],
      "status": "active"
    },
    "scripts/ui-baseline-guard.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "ui-baseline-guard.ts — ONE NAVIGATION canonical lock",
      "purpose_th": "ui-baseline-guard.ts — ONE NAVIGATION canonical lock",
      "exports": [],
      "status": "active"
    },
    "engines/integration-gateway/adapters/meta.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Integration Gateway — Meta adapter (Facebook Messenger + Instagram messaging receive, owner channel-expansion 2026-10-07).",
      "purpose_th": "Integration Gateway — Meta adapter (Facebook Messenger + Instagram messaging receive, owner channel-expansion 2026-10-07).",
      "exports": [
        "EVIDENCE_KEYS",
        "capabilityForMetaMessage",
        "metaVerifyChallenge",
        "normalizeMetaWebhook",
        "verifyMetaSignature"
      ],
      "status": "active"
    },
    "app/api/gateway/observe/meta/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "POST/GET /api/gateway/observe/meta — Meta (Facebook Messenger + Instagram",
      "purpose_th": "POST/GET /api/gateway/observe/meta — Meta (Facebook Messenger + Instagram",
      "exports": [
        "GET",
        "POST"
      ],
      "status": "active"
    },
    "scripts/verify-accounting-financial-statements-http.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "HTTP smoke verification for the finance-summary financial_statements payload — probes the live route and asserts P&L / position / cash-basis keys are present and numeric.",
      "purpose_th": "ยืนยัน payload financial_statements ของ finance-summary บน HTTP จริง — ยิง route ที่ live แล้วตรวจว่า P&L / ฐานะการเงิน / กระแสเงินสด ครบและเป็นตัวเลข",
      "exports": [],
      "status": "active"
    },
    "scripts/accounting-financial-statements-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Contract test for buildFinancialStatements — asserts P&L / position / cash-basis math from known totals.",
      "purpose_th": "ทดสอบ engine buildFinancialStatements — ตรวจสมการกำไร-ขาดทุน ฐานะการเงิน และกระแสเงินสดจาก totals ที่กำหนด",
      "exports": [],
      "status": "active"
    },
    "engines/accounting/financial-statements.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Pure financial-statements engine — derives P&L, statement of financial position and cash-basis figures from canonical finance-summary totals (no queries, no side effects).",
      "purpose_th": "engine การเงินล้วน — คำนวณงบกำไรขาดทุน งบฐานะการเงิน และงบกระแสเงินสดจาก totals canonical ของ finance-summary (ไม่ query ฐานข้อมูล ไม่มีผลข้างเคียง)",
      "exports": [
        "FinanceStatementInputs",
        "FinancialStatements",
        "buildFinancialStatements"
      ],
      "status": "active"
    },
    "scripts/permission-policy-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "CORE.PERMISSION_POLICY — permission layer contract test (owner directive",
      "purpose_th": "CORE.PERMISSION_POLICY — permission layer contract test (owner directive",
      "exports": [
        "ADMIN_TIER"
      ],
      "status": "active"
    },
    "scripts/owner-verification-decide-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Owner-verification gate — acceptance test for plan step 2.",
      "purpose_th": "Owner-verification gate — acceptance test for plan step 2.",
      "exports": [],
      "status": "active"
    },
    "scripts/owner-authority-contract-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "CORE.OWNER_AUTHORIZATION — authority contract test (owner directive",
      "purpose_th": "CORE.OWNER_AUTHORIZATION — authority contract test (owner directive",
      "exports": [],
      "status": "active"
    },
    "scripts/impact-verdict-contract-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "CORE.VERIFICATION_TEST -> CORE.APPROVAL / CORE.DEPLOYMENT_GATE —",
      "purpose_th": "CORE.VERIFICATION_TEST -> CORE.APPROVAL / CORE.DEPLOYMENT_GATE —",
      "exports": [],
      "status": "active"
    },
    "scripts/core-chain-execution-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "CORE_CHAIN — execution-chain contract test (owner directive 2026-09-22).",
      "purpose_th": "CORE_CHAIN — execution-chain contract test (owner directive 2026-09-22).",
      "exports": [],
      "status": "active"
    },
    "scripts/capability-router-wiring-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "CORE.COMMAND_ROUTER -> CORE.CAPABILITY_ROUTER — wiring test (owner directive",
      "purpose_th": "CORE.COMMAND_ROUTER -> CORE.CAPABILITY_ROUTER — wiring test (owner directive",
      "exports": [],
      "status": "active"
    },
    "core/owner-verification-client.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Owner-verification bridge client — business repo side.",
      "purpose_th": "Owner-verification bridge client — business repo side.",
      "exports": [
        "DEFAULT_INFRA_ORIGIN",
        "INFRA_ORIGIN_ENV",
        "OWNER_COMMAND_SECRET_ENV",
        "OWNER_VERIFICATION_PATH",
        "OwnerVerificationClientOptions",
        "OwnerVerificationVerdict",
        "verifyOwnerArtifact"
      ],
      "status": "active"
    },
    "scripts/runtime-provider-router-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Contract test for selectRuntimeProvider — ranking, capability/latency gates, unapproved-paid-provider continuation and failover behaviour of the Railway/Vercel runtime providers.",
      "purpose_th": "ทดสอบ selectRuntimeProvider — การจัดอันดับ เงื่อนไข capability/latency การข้ามผู้ให้บริการแบบ paid ที่ยังไม่ได้รับอนุมัติ และ failover ของผู้ให้บริการ Railway/Vercel",
      "exports": [],
      "status": "active"
    },
    "engines/integration-gateway/runtime-router.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Runtime-provider router — selectRuntimeProvider ranks the configured adapters (Railway/Vercel) by availability, health, latency and owner-approved cost, returning the chosen provider or a typed rejection.",
      "purpose_th": "router ผู้ให้บริการ runtime — selectRuntimeProvider เลือก adapter (Railway/Vercel) จาก availability/health/latency/ค่าใช้จ่ายที่เจ้าของอนุมัติ แล้วคืน provider ที่เลือกหรือ rejection แบบมีชนิด",
      "exports": [
        "selectRuntimeProvider"
      ],
      "status": "active"
    },
    "engines/integration-gateway/contracts/runtime-provider.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Runtime-provider status contract — RuntimeProviderStatus shape (availability/health/latency/cost/capabilities) plus DNA_OS_RUNTIME_STATE_BOUNDARY: business state authority stays in DNA OS, providers only render/display.",
      "purpose_th": "สัญญา status ของ runtime provider — รูป RuntimeProviderStatus (availability/health/latency/ค่าใช้จ่าย/capabilities) + DNA_OS_RUNTIME_STATE_BOUNDARY: อำนาจข้อมูลธุรกิจอยู่กับ DNA OS เสมอ provider มีหน้าที่ render/display เท่านั้น",
      "exports": [
        "DNA_OS_RUNTIME_STATE_BOUNDARY",
        "RuntimeProviderAdapter",
        "RuntimeProviderAvailability",
        "RuntimeProviderCostStatus",
        "RuntimeProviderHealth",
        "RuntimeProviderId",
        "RuntimeProviderRejection",
        "RuntimeProviderRejectionReason",
        "RuntimeProviderStateBoundary",
        "RuntimeProviderStatus",
        "RuntimeTargetRequest",
        "RuntimeTargetSelection"
      ],
      "status": "active"
    },
    "engines/integration-gateway/connect-failover.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Failover activation gate — activateStandbyConnect promotes a standby external connect (e.g. Railway standby) through the external-connect contract only after status/capability checks pass.",
      "purpose_th": "gate เปิดใช้งาน failover — activateStandbyConnect ยก standby connect ภายนอก (เช่น Railway standby) ผ่านสัญญา external-connect เท่านั้น เมื่อผ่านการตรวจ status/capability แล้ว",
      "exports": [
        "activateStandbyConnect"
      ],
      "status": "active"
    },
    "engines/integration-gateway/contracts/external-connect.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "External-connect contract — status/activation/failover shapes (ExternalConnectStatus, ExternalConnectAdapter, ExternalConnectActivation*, ExternalConnectFailover*) shared by the Railway/Vercel connect adapters.",
      "purpose_th": "สัญญา external-connect — รูป status/activation/failover (ExternalConnectStatus, ExternalConnectAdapter, ExternalConnectActivation*, ExternalConnectFailover*) ที่ adapter connect ของ Railway/Vercel ใช้ร่วมกัน",
      "exports": [
        "ExternalConnectActivationRequest",
        "ExternalConnectActivationResult",
        "ExternalConnectAdapter",
        "ExternalConnectFailoverRequest",
        "ExternalConnectFailoverResult",
        "ExternalConnectFailureCode",
        "ExternalConnectStatus"
      ],
      "status": "active"
    },
    "scripts/external-connect-failover-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Contract test for the external-connect failover gate — runs under plain CJS (d15ea86) and asserts activateStandbyConnect's eligibility checks, typed rejection codes and activation outcome without any network.",
      "purpose_th": "ทดสอบ failover gate ของ external-connect — รันบน CJS ล้วน (d15ea86) ตรวจ eligibility, รหัส rejection และผล activation ของ activateStandbyConnect โดยไม่ยิงเครือข่ายจริง",
      "exports": [],
      "status": "active"
    },
    "core/owner-runtime/client.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Owner conversation runtime client — workspace side.",
      "purpose_th": "Owner conversation runtime client — workspace side.",
      "exports": [
        "DEFAULT_OWNER_RUNTIME_ORIGIN",
        "OWNER_RUNTIME_IDENTITY_ENV",
        "OWNER_RUNTIME_ORIGIN_ENV",
        "OwnerRuntimeAnswer",
        "OwnerRuntimeAskRequest",
        "OwnerRuntimeDocumentContext",
        "askOwnerRuntime",
        "resolveOwnerRuntimeIdentity",
        "resolveOwnerRuntimeInstruction"
      ],
      "status": "active"
    },
    "scripts/resource-transaction-write-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Resource-transaction canonical path test (BATCH 20 — offline, no DB).",
      "purpose_th": "Resource-transaction canonical path test (BATCH 20 — offline, no DB).",
      "exports": [],
      "status": "active"
    },
    "engines/canonical/resource-transaction-write.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Canonical resource-transaction write model (KIS machinery hours — BATCH 19/20).",
      "purpose_th": "Canonical resource-transaction write model (KIS machinery hours — BATCH 19/20).",
      "exports": [
        "MachineryRatesConfig",
        "ResourceTransactionDeps",
        "ResourceTransactionInput",
        "ResourceTransactionResult",
        "defaultDeps",
        "readConfigAuthorities",
        "recordResourceTransaction"
      ],
      "status": "active"
    },
    "app/api/internal/connect/resource-transaction/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "POST /api/internal/connect/resource-transaction — machinery/resource bridge",
      "purpose_th": "POST /api/internal/connect/resource-transaction — machinery/resource bridge",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "scripts/connect-identity-cutover-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Connect identity authority cutover test (BATCH 28).",
      "purpose_th": "Connect identity authority cutover test (BATCH 28).",
      "exports": [],
      "status": "active"
    },
    "scripts/receipt-company-assign-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Receipt debtor assignment path test (BATCH 33).",
      "purpose_th": "Receipt debtor assignment path test (BATCH 33).",
      "exports": [],
      "status": "active"
    },
    "app/api/admin/receipt-documents/[id]/company/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Receipt debtor assignment (BATCH 33) — the ONE approved write path for",
      "purpose_th": "Receipt debtor assignment (BATCH 33) — the ONE approved write path for",
      "exports": [
        "PATCH"
      ],
      "status": "active"
    },
    "scripts/batch35-anchor-correction.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "BATCH 35 (owner 2026-10-08) — one-off, idempotent ledger correction for the",
      "purpose_th": "BATCH 35 (owner 2026-10-08) — one-off, idempotent ledger correction for the",
      "exports": [],
      "status": "active"
    },
    "scripts/document-delivery-ledger-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Document delivery ledger test (BATCH 38).",
      "purpose_th": "Document delivery ledger test (BATCH 38).",
      "exports": [],
      "status": "active"
    },
    "scripts/payment-acknowledgement-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Payment acknowledgement test (BATCH 40).",
      "purpose_th": "Payment acknowledgement test (BATCH 40).",
      "exports": [],
      "status": "active"
    },
    "gateway/payment-acknowledgement.ts": {
      "owner": "gateway",
      "layer": "gateway",
      "purpose": "Payment acknowledgement (BATCH 40 — owner 2026-10-08).",
      "purpose_th": "Payment acknowledgement (BATCH 40 — owner 2026-10-08).",
      "exports": [
        "AckSummary",
        "AcknowledgeResult",
        "acknowledgePayment"
      ],
      "status": "active"
    },
    "app/api/admin/receipt-documents/[id]/acknowledge/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Payment acknowledgement (BATCH 40) — manual/retry trigger for the",
      "purpose_th": "Payment acknowledgement (BATCH 40) — manual/retry trigger for the",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "scripts/batch42-payment-reminder-e2e-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Batch 42 — payment acknowledgement + reminder loop E2E proof.",
      "purpose_th": "Batch 42 — payment acknowledgement + reminder loop E2E proof.",
      "exports": [],
      "status": "active"
    },
    "scripts/line-auto-reply-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "LINE auto-reply restoration test (owner mission 2026-10-10).",
      "purpose_th": "LINE auto-reply restoration test (owner mission 2026-10-10).",
      "exports": [
        "answerDeterministic"
      ],
      "status": "active"
    },
    "supabase/functions/line-webhook-v2/engines/deterministic-response.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Deterministic Response Engine (owner mission 2026-10-10: \"ข้อความทั่วไป:",
      "purpose_th": "Deterministic Response Engine (owner mission 2026-10-10: \"ข้อความทั่วไป:",
      "exports": [
        "answerDeterministic"
      ],
      "status": "active"
    },
    "scripts/document-preview-compare.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "T4 visual compare — stored ORIGINAL png vs fresh PREVIEW png (same document).",
      "purpose_th": "T4 visual compare — stored ORIGINAL png vs fresh PREVIEW png (same document).",
      "exports": [],
      "status": "active"
    },
    "scripts/document-image-preview-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "DOCUMENT IMAGE & PREVIEW contract tests (owner mission 2026-10-10).",
      "purpose_th": "DOCUMENT IMAGE & PREVIEW contract tests (owner mission 2026-10-10).",
      "exports": [
        "createDocumentArtifacts"
      ],
      "status": "active"
    },
    "app/api/admin/line-customers/[lineUserId]/document-preview/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "DOCUMENT IMAGE & PREVIEW (owner mission 2026-10-10) — PREVIEW ONLY.",
      "purpose_th": "DOCUMENT IMAGE & PREVIEW (owner mission 2026-10-10) — PREVIEW ONLY.",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "scripts/document-artifact-recovery-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "CANONICAL DOCUMENT ARTIFACT RECOVERY contract tests (owner mission 2026-10-10).",
      "purpose_th": "CANONICAL DOCUMENT ARTIFACT RECOVERY contract tests (owner mission 2026-10-10).",
      "exports": [
        "buildDocDataFromRecord",
        "loadDocFromRecord",
        "wrapSvgText"
      ],
      "status": "active"
    },
    "app/api/admin/documents/_lib/docDataFromRecord.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "เอกสารอยู่ใน 2 ตาราง (ไม่มีตารางรวม) — ลองทั้งสองแบบเดียวกับ /api/admin/documents/[id]",
      "purpose_th": "เอกสารอยู่ใน 2 ตาราง (ไม่มีตารางรวม) — ลองทั้งสองแบบเดียวกับ /api/admin/documents/[id]",
      "exports": [
        "DocTable",
        "LoadedDoc",
        "buildDocDataFromRecord",
        "findDocumentTable",
        "loadDocFromRecord"
      ],
      "status": "active"
    },
    "app/api/admin/documents/[id]/artifact-recover/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "CANONICAL DOCUMENT ARTIFACT RECOVERY (owner mission 2026-10-10, PHASE 5).",
      "purpose_th": "CANONICAL DOCUMENT ARTIFACT RECOVERY (owner mission 2026-10-10, PHASE 5).",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "engines/documents/qa.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "DETERMINISTIC DOCUMENT Q&A (owner mission 2026-10-10, LINE BUSINESS AI).",
      "purpose_th": "DETERMINISTIC DOCUMENT Q&A (owner mission 2026-10-10, LINE BUSINESS AI).",
      "exports": [
        "answerDocumentQuestion"
      ],
      "status": "active"
    },
    "app/admin/documents/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "DOCUMENTS workspace (owner mission 2026-10-10, FINANCIAL DOCUMENT MANAGEMENT).",
      "purpose_th": "DOCUMENTS workspace (owner mission 2026-10-10, FINANCIAL DOCUMENT MANAGEMENT).",
      "exports": [
        "DocumentsPage"
      ],
      "status": "active"
    },
    "app/api/admin/documents/_lib/listDocuments.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "DOCUMENT LIST + SEARCH (owner mission 2026-10-10, FINANCIAL DOCUMENT MANAGEMENT).",
      "purpose_th": "DOCUMENT LIST + SEARCH (owner mission 2026-10-10, FINANCIAL DOCUMENT MANAGEMENT).",
      "exports": [
        "handleDocumentList"
      ],
      "status": "active"
    },
    "app/api/admin/documents/[id]/recover-helpers.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Shared stored-file lookup (owner mission 2026-10-10) — single copy ใช้ร่วมกัน",
      "purpose_th": "Shared stored-file lookup (owner mission 2026-10-10) — single copy ใช้ร่วมกัน",
      "exports": [
        "StoredFileSet",
        "findStoredFiles"
      ],
      "status": "active"
    },
    "app/api/admin/documents/[id]/file/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "DOCUMENT FILE ACCESS (owner mission 2026-10-10) — เปิด/ดาวน์โหลดต้นฉบับ PDF/PNG",
      "purpose_th": "DOCUMENT FILE ACCESS (owner mission 2026-10-10) — เปิด/ดาวน์โหลดต้นฉบับ PDF/PNG",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "scripts/finance-doc-intelligence-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "FINANCIAL DOCUMENT & INTELLIGENCE RECOVERY — contract test (owner mission 2026-10-10)",
      "purpose_th": "FINANCIAL DOCUMENT & INTELLIGENCE RECOVERY — contract test (owner mission 2026-10-10)",
      "exports": [
        "answerDocumentQuestion",
        "findStoredFiles",
        "openaiAdapter"
      ],
      "status": "active"
    },
    "scripts/payment-integrity-recovery-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "CANONICAL PAYMENT INTEGRITY & RECOVERY — T01–T20 regression suite.",
      "purpose_th": "CANONICAL PAYMENT INTEGRITY & RECOVERY — T01–T20 regression suite.",
      "exports": [],
      "status": "active"
    },
    "supabase/functions/_shared/bank-evidence.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Shared bank-evidence helpers for incoming-payment verification",
      "purpose_th": "Shared bank-evidence helpers for incoming-payment verification",
      "exports": [
        "StatementCandidateRow",
        "StatementEvidenceOutcome",
        "claimStatementRow",
        "descriptionMatchesSender",
        "evaluateStatementEvidence",
        "normalizeBankName",
        "releaseStatementClaim"
      ],
      "status": "active"
    },
    "scripts/finance-admin-ui-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Finance Admin UI contract test (UNIFIED FINANCE ADMIN mission, 2026-10-11)",
      "purpose_th": "Finance Admin UI contract test (UNIFIED FINANCE ADMIN mission, 2026-10-11)",
      "exports": [
        "FinancePage"
      ],
      "status": "active"
    },
    "components/finance/UnifiedListTab.tsx": {
      "owner": "components",
      "layer": "components",
      "purpose": "UnifiedListTab (UNIFIED FINANCE ADMIN mission, 2026-10-11) — รายการการเงิน",
      "purpose_th": "UnifiedListTab (UNIFIED FINANCE ADMIN mission, 2026-10-11) — รายการการเงิน",
      "exports": [
        "UnifiedListTab"
      ],
      "status": "active"
    },
    "components/finance/SummaryTab.tsx": {
      "owner": "components",
      "layer": "components",
      "purpose": "Finance Summary tab (เดิมคือหน้า /admin/finance ทั้งหน้า — owner request",
      "purpose_th": "Finance Summary tab (เดิมคือหน้า /admin/finance ทั้งหน้า — owner request",
      "exports": [
        "SummaryTab"
      ],
      "status": "active"
    },
    "components/finance/PayablesPanel.tsx": {
      "owner": "components",
      "layer": "components",
      "purpose": "PayablesPanel (UNIFIED FINANCE ADMIN mission, 2026-10-11) — คำขอจ่ายเงิน",
      "purpose_th": "PayablesPanel (UNIFIED FINANCE ADMIN mission, 2026-10-11) — คำขอจ่ายเงิน",
      "exports": [
        "PayablesPanel"
      ],
      "status": "active"
    },
    "components/finance/IncomeEntryTab.tsx": {
      "owner": "components",
      "layer": "components",
      "purpose": "Income entry tab (UNIFIED FINANCE ADMIN mission, 2026-10-11) — ฟอร์มกรอกเงิน",
      "purpose_th": "Income entry tab (UNIFIED FINANCE ADMIN mission, 2026-10-11) — ฟอร์มกรอกเงิน",
      "exports": [
        "IncomeEntryTab"
      ],
      "status": "active"
    },
    "components/finance/FinanceWorkspace.tsx": {
      "owner": "components",
      "layer": "components",
      "purpose": "FinanceWorkspace (UNIFIED FINANCE ADMIN mission, 2026-10-11) — หน้าจอการเงิน",
      "purpose_th": "FinanceWorkspace (UNIFIED FINANCE ADMIN mission, 2026-10-11) — หน้าจอการเงิน",
      "exports": [
        "FinanceWorkspace"
      ],
      "status": "active"
    },
    "components/finance/ExpenseEntryTab.tsx": {
      "owner": "components",
      "layer": "components",
      "purpose": "Expense entry tab (UNIFIED FINANCE ADMIN mission, 2026-10-11) — ฟอร์มกรอก",
      "purpose_th": "Expense entry tab (UNIFIED FINANCE ADMIN mission, 2026-10-11) — ฟอร์มกรอก",
      "exports": [
        "ExpenseEntryTab"
      ],
      "status": "active"
    },
    "components/finance/DocumentsTab.tsx": {
      "owner": "components",
      "layer": "components",
      "purpose": "DocumentsTab (UNIFIED FINANCE ADMIN mission, 2026-10-11) — เอกสารการเงิน",
      "purpose_th": "DocumentsTab (UNIFIED FINANCE ADMIN mission, 2026-10-11) — เอกสารการเงิน",
      "exports": [
        "DocumentsTab"
      ],
      "status": "active"
    },
    "components/finance/AuditTab.tsx": {
      "owner": "components",
      "layer": "components",
      "purpose": "AuditTab (UNIFIED FINANCE ADMIN mission, 2026-10-11) — ประวัติการดำเนินงาน",
      "purpose_th": "AuditTab (UNIFIED FINANCE ADMIN mission, 2026-10-11) — ประวัติการดำเนินงาน",
      "exports": [
        "AuditTab"
      ],
      "status": "active"
    },
    "services/finance/unified-list.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "Unified financial list model (UNIFIED FINANCE ADMIN mission, 2026-10-11).",
      "purpose_th": "Unified financial list model (UNIFIED FINANCE ADMIN mission, 2026-10-11).",
      "exports": [
        "AllocationInput",
        "ExpenseInput",
        "IncomeEvidenceInput",
        "PayableInput",
        "UnifiedDirection",
        "UnifiedFilters",
        "UnifiedKind",
        "UnifiedRow",
        "applyUnifiedFilters",
        "normalizeAllocation",
        "normalizeExpense",
        "normalizeIncomeEvidence",
        "normalizePayable"
      ],
      "status": "active"
    },
    "app/api/admin/payables/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Admin payable workflow (UNIFIED FINANCE ADMIN mission, 2026-10-11) — คำขอจ่าย",
      "purpose_th": "Admin payable workflow (UNIFIED FINANCE ADMIN mission, 2026-10-11) — คำขอจ่าย",
      "exports": [
        "GET",
        "PATCH",
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/company-expenses/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "ชนิดเอกสารค่าใช้จ่ายที่ระบบมีจริงใน production (ค่าจาก company_expenses เดิม)",
      "purpose_th": "ชนิดเอกสารค่าใช้จ่ายที่ระบบมีจริงใน production (ค่าจาก company_expenses เดิม)",
      "exports": [
        "GET",
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/finance/transactions/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Unified financial transaction list (UNIFIED FINANCE ADMIN mission, 2026-10-11):",
      "purpose_th": "Unified financial transaction list (UNIFIED FINANCE ADMIN mission, 2026-10-11):",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/admin/finance/audit/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Financial audit trail (UNIFIED FINANCE ADMIN mission, 2026-10-11) — อ่าน",
      "purpose_th": "Financial audit trail (UNIFIED FINANCE ADMIN mission, 2026-10-11) — อ่าน",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/chat/_lib/localAiBridge.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Local AI intent bridge (LOCAL AI RUNTIME mission, 2026-10-11).",
      "purpose_th": "Local AI intent bridge (LOCAL AI RUNTIME mission, 2026-10-11).",
      "exports": [
        "LOCAL_AI_COMMAND_VOCABULARY",
        "LocalAiCommand",
        "translateLocalAiCommand"
      ],
      "status": "active"
    },
    "scripts/owner-company-routing-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Owner company-routing regression tests (owner business routing fix, 2026-10-11)",
      "purpose_th": "Owner company-routing regression tests (owner business routing fix, 2026-10-11)",
      "exports": [
        "answerCompanyInfoQuestion",
        "runCognitivePipeline"
      ],
      "status": "active"
    },
    "scripts/semantic-preflight-package-integration-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Package-to-Core integration regression. The package receives no registry,",
      "purpose_th": "Package-to-Core integration regression. The package receives no registry,",
      "exports": [],
      "status": "active"
    },
    "scripts/revenue-metering-audit-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "REVENUE / METERING AUDIT TEST (WAVE 4, 2026-10-25) — offline only.",
      "purpose_th": "REVENUE / METERING AUDIT TEST (WAVE 4, 2026-10-25) — offline only.",
      "exports": [],
      "status": "active"
    },
    "scripts/public-catalog-publish-e2e.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "public-catalog-e2e — ONE real price, from its source row to the public reader.",
      "purpose_th": "public-catalog-e2e — ONE real price, from its source row to the public reader.",
      "exports": [],
      "status": "active"
    },
    "scripts/public-catalog-policy-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "public-catalog-policy:test — OFFLINE policy tests, no database, no network.",
      "purpose_th": "public-catalog-policy:test — OFFLINE policy tests, no database, no network.",
      "exports": [
        "invalidatePublicCatalog"
      ],
      "status": "active"
    },
    "scripts/public-catalog-authority-audit.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "public-catalog-authority-audit — READ-ONLY inspection of the REAL database.",
      "purpose_th": "public-catalog-authority-audit — READ-ONLY inspection of the REAL database.",
      "exports": [],
      "status": "active"
    },
    "scripts/internal-credit-evidence-integration-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Isolated contract test. It validates orchestration, not DB/Storage persistence.",
      "purpose_th": "Isolated contract test. It validates orchestration, not DB/Storage persistence.",
      "exports": [],
      "status": "active"
    },
    "scripts/ai-data-scope-live-check.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "STEP 5 — LIVE READ-ONLY CHECK (2026-10-25).",
      "purpose_th": "STEP 5 — LIVE READ-ONLY CHECK (2026-10-25).",
      "exports": [],
      "status": "active"
    },
    "app/sitemap.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "/sitemap.xml — server-rendered (Next.js MetadataRoute), no database read.",
      "purpose_th": "/sitemap.xml — server-rendered (Next.js MetadataRoute), no database read.",
      "exports": [
        "dynamic",
        "sitemap"
      ],
      "status": "active",
      "entry_point": true
    },
    "app/robots.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "/robots.txt — server-rendered (Next.js MetadataRoute).",
      "purpose_th": "/robots.txt — server-rendered (Next.js MetadataRoute).",
      "exports": [
        "dynamic",
        "robots"
      ],
      "status": "active",
      "entry_point": true
    },
    "services/public-catalog/reader.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "Public catalog reader — the ONLY server-side path that turns business rows",
      "purpose_th": "Public catalog reader — the ONLY server-side path that turns business rows",
      "exports": [
        "PUBLIC_CACHE_SECONDS",
        "PublicCatalogQuery",
        "PublicCatalogResult",
        "allowRequest",
        "invalidatePublicCatalog",
        "readPublicCatalog",
        "readPublicItem"
      ],
      "status": "active"
    },
    "engines/canonical/material-price-write.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Central material-price authority (WAVE 2, extended WAVE 3 2026-10-25).",
      "purpose_th": "Central material-price authority (WAVE 2, extended WAVE 3 2026-10-25).",
      "exports": [
        "ApplyMaterialPriceInput",
        "ApplyMaterialPriceResult",
        "ApplyPriceAtomicInput",
        "ApplyPriceAtomicResult",
        "PriceWriteDeps",
        "SellerOfferAtomicInput",
        "SellerOfferAtomicResult",
        "SellerOfferInput",
        "SellerOfferResult",
        "applyMaterialPrice",
        "recordSellerOffer"
      ],
      "status": "active"
    },
    "engines/canonical/internal-credit-evidence.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Credit evidence orchestration. It does not write payment/debt authority.",
      "purpose_th": "Credit evidence orchestration. It does not write payment/debt authority.",
      "exports": [
        "CreditAgreementInput",
        "CreditAgreementRecord",
        "CreditEvidenceDocumentResult",
        "CreditSlipClassification",
        "InternalCreditEvidenceDeps",
        "ReviewStatus",
        "StoredDocumentArtifacts",
        "createCreditAgreement",
        "createInternalCreditEvidenceDocument"
      ],
      "status": "active"
    },
    "engines/authority/session-scope.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "DataScope resolution for the two real actor kinds (STEP 1, 2026-10-25):",
      "purpose_th": "DataScope resolution for the two real actor kinds (STEP 1, 2026-10-25):",
      "exports": [
        "ownerBridgeDataScope",
        "resolveSessionDataScope",
        "resolveTokenDataScope"
      ],
      "status": "active"
    },
    "engines/authority/load.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Authority context loader (WAVE 3, 2026-10-25 · STEP 1 hardening, 2026-10-25)",
      "purpose_th": "Authority context loader (WAVE 3, 2026-10-25 · STEP 1 hardening, 2026-10-25)",
      "exports": [
        "AuthorityLoaderDb",
        "AuthorityQueryChain",
        "AuthorityQueryResult",
        "LoadedAuthority",
        "OrganizationDecision",
        "OrganizationMembership",
        "OrganizationScopeReason",
        "SessionAuthorityInput",
        "assertRequestedOrganizationAllowed",
        "loadAuthorityContext",
        "loadOrganizationIds",
        "loadOrganizationMembership",
        "loadResourceOrganizationId",
        "loadScopeGrants"
      ],
      "status": "active"
    },
    "components/public/PublicPriceTable.tsx": {
      "owner": "components",
      "layer": "components",
      "purpose": "Public price table (2026-10-24) — columns required by the owner:",
      "purpose_th": "Public price table (2026-10-24) — columns required by the owner:",
      "exports": [
        "PublicPriceTable",
        "PublicPriceTableProps"
      ],
      "status": "active"
    },
    "components/public/LineContactButton.tsx": {
      "owner": "components",
      "layer": "components",
      "purpose": "LINE OA contact button (2026-10-24 public entry pass).",
      "purpose_th": "LINE OA contact button (2026-10-24 public entry pass).",
      "exports": [
        "LineContactButton",
        "LineContactButtonProps"
      ],
      "status": "active"
    },
    "core/public-catalog/structured-data.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "JSON-LD builder for public catalog items — PURE, no I/O.",
      "purpose_th": "JSON-LD builder for public catalog items — PURE, no I/O.",
      "exports": [
        "buildCatalogJsonLd"
      ],
      "status": "active"
    },
    "core/public-catalog/policy.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Public catalog policy — PURE functions, no I/O, no database access.",
      "purpose_th": "Public catalog policy — PURE functions, no I/O, no database access.",
      "exports": [
        "CatalogFacet",
        "CatalogFacets",
        "CatalogType",
        "DEFAULT_CURRENCY",
        "PLATFORM_OWNER",
        "ProcurementMode",
        "PublicCatalogItem",
        "PublicCatalogView",
        "PublicField",
        "PublicPrice",
        "PublicationRecord",
        "PublicationStatus",
        "SourceFacts",
        "SourceTable",
        "buildFacets",
        "hasField",
        "isLive",
        "matchesArea",
        "matchesQuery",
        "ownerAccepted",
        "pitOwnerKey",
        "sortByNewest",
        "toPublicItem",
        "toPublicView"
      ],
      "status": "active"
    },
    "core/public-catalog/geography.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Province / district resolution from the supplier's own address text — PURE.",
      "purpose_th": "Province / district resolution from the supplier's own address text — PURE.",
      "exports": [
        "ParsedArea",
        "matchesParsedArea",
        "parseAreaFromAddress"
      ],
      "status": "active"
    },
    "core/public-catalog/authority.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Public catalog authority — WHO may publish WHAT. Pure functions, no I/O.",
      "purpose_th": "Public catalog authority — WHO may publish WHAT. Pure functions, no I/O.",
      "exports": [
        "ADMIN_TIER_ROLES",
        "OperatorRole",
        "OwnershipRule",
        "RESOURCE_OWNERSHIP",
        "ResourceWitness",
        "VerifiedIdentity",
        "WriterDecision",
        "WriterDenial",
        "identityIsLinkedOwner",
        "ownershipCensus",
        "publicSlugFor",
        "publicationOwnerAccepted",
        "resolveWriter",
        "witnessForPitMaterial",
        "witnessWithoutOwner"
      ],
      "status": "active"
    },
    "core/authority/rights.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Four SEPARATE data rights (owner directive 2026-10-25, STEP 4).",
      "purpose_th": "Four SEPARATE data rights (owner directive 2026-10-25, STEP 4).",
      "exports": [
        "DATA_RIGHTS",
        "DataRight",
        "DataRightInput",
        "RightActor",
        "RightDecision",
        "RightFieldSet",
        "RightResource",
        "resolveDataRight",
        "resolveDiscoveryRight",
        "resolveInternalReadRight",
        "resolvePricePublicationRight",
        "resolveTransactionRight",
        "rightEvidence",
        "scopeGrantsRight"
      ],
      "status": "active"
    },
    "core/authority/resolve.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Central authority resolver (WAVE 2, 2026-10-25) — PURE, no I/O.",
      "purpose_th": "Central authority resolver (WAVE 2, 2026-10-25) — PURE, no I/O.",
      "exports": [
        "AUTHORITY_ACTIONS",
        "ActorContext",
        "AuthorityAction",
        "AuthorityDecision",
        "ResolveAuthorityInput",
        "ResourceKind",
        "ResourceRef",
        "ScopeGrant",
        "authorityEvidence",
        "resolveAuthority"
      ],
      "status": "active"
    },
    "core/authority/data-scope.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Data access scope — WHO a server-side data read is allowed to see.",
      "purpose_th": "Data access scope — WHO a server-side data read is allowed to see.",
      "exports": [
        "DataScope",
        "DataScopeMode",
        "NO_DATA_SCOPE",
        "PLATFORM_ROLES",
        "TENANT_SCOPED_READ_COMMANDS",
        "isTenantScopedRead",
        "organizationDataScope",
        "platformDataScope",
        "resolveDataScope",
        "scopeCanReadTenantData",
        "scopeCoversOrganization"
      ],
      "status": "active"
    },
    "core/authority/data-scope-context.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Request-scoped data access scope (STEP 1, 2026-10-25).",
      "purpose_th": "Request-scoped data access scope (STEP 1, 2026-10-25).",
      "exports": [
        "currentDataScope",
        "runWithDataScope"
      ],
      "status": "active"
    },
    "app/register/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "PUBLIC REGISTRATION (required re-add, 2026-10-24): the system is now",
      "purpose_th": "PUBLIC REGISTRATION (required re-add, 2026-10-24): the system is now",
      "exports": [
        "RegisterPage"
      ],
      "status": "active"
    },
    "supabase/functions/_shared/connect-price.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Connect price-offer transport (WAVE 2, 2026-10-25) — the provider tier's ONLY",
      "purpose_th": "Connect price-offer transport (WAVE 2, 2026-10-25) — the provider tier's ONLY",
      "exports": [
        "ConnectSellerOfferResult",
        "sendConnectSellerOffer"
      ],
      "status": "active"
    },
    "app/products/catalog/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "/products/catalog — public listing, SERVER RENDERED, no login.",
      "purpose_th": "/products/catalog — public listing, SERVER RENDERED, no login.",
      "exports": [
        "PublicCatalogPage",
        "metadata",
        "revalidate"
      ],
      "status": "active"
    },
    "app/products/catalog/loading.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Loading skeleton for the public product catalog page (six cards).",
      "purpose_th": "Loading skeleton for the public product catalog page (six cards).",
      "exports": [
        "Loading"
      ],
      "status": "active"
    },
    "app/products/[slug]/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "/products/[slug] — public detail page, SERVER RENDERED, no login.",
      "purpose_th": "/products/[slug] — public detail page, SERVER RENDERED, no login.",
      "exports": [
        "PublicProductPage",
        "generateMetadata",
        "revalidate"
      ],
      "status": "active"
    },
    "app/admin/operations/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Owner Control Center — relocated (2026-10-24, unified public entry pass).",
      "purpose_th": "Owner Control Center — relocated (2026-10-24, unified public entry pass).",
      "exports": [
        "AdminOperationsPage",
        "dynamic"
      ],
      "status": "active"
    },
    "app/api/public/products/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET /api/public/products — public, read-only, no login.",
      "purpose_th": "GET /api/public/products — public, read-only, no login.",
      "exports": [
        "GET",
        "OPTIONS"
      ],
      "status": "active"
    },
    "app/api/chat/_lib/clineWorker.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Cline worker bridge (OWNER WORKSPACE AI TOOL INTEGRATION, 2026-10-11).",
      "purpose_th": "Cline worker bridge (OWNER WORKSPACE AI TOOL INTEGRATION, 2026-10-11).",
      "exports": [
        "ClineWorkerReply",
        "ClineWorkerTransport",
        "__getClineSessionsForTest",
        "__setClineSessionForTest",
        "extractClineJson",
        "parseClineRunOutput",
        "resolveClineBin",
        "runOwnerRequestViaCline",
        "sanitizeClineResult"
      ],
      "status": "active"
    },
    "app/api/chat/_lib/clineTaskQueue.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Railway task-queue client (DNA-000218, RAILWAY NATIVE CLINE RUNTIME).",
      "purpose_th": "Railway task-queue client (DNA-000218, RAILWAY NATIVE CLINE RUNTIME).",
      "exports": [
        "__resetClineQueueFailuresForTest",
        "runOwnerRequestViaRailwayTaskQueue"
      ],
      "status": "active"
    },
    "app/api/admin/publications/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "POST/GET /api/admin/publications — per-item publication permission.",
      "purpose_th": "POST/GET /api/admin/publications — per-item publication permission.",
      "exports": [
        "GET",
        "POST",
        "dynamic"
      ],
      "status": "active"
    },
    "app/api/admin/_lib/read-scope.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Admin-route read scope (STEP 1b, owner 2026-10-25).",
      "purpose_th": "Admin-route read scope (STEP 1b, owner 2026-10-25).",
      "exports": [
        "AdminReadScope",
        "denyUnscoped",
        "filterRowsByCompany",
        "isCompanyVisible",
        "isOwnerVisible",
        "notFound",
        "requireAdminReadScope",
        "resolveAdminReadScope"
      ],
      "status": "active"
    },
    "app/api/public/products/[slug]/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET /api/public/products/:slug — public detail, read-only, no login.",
      "purpose_th": "GET /api/public/products/:slug — public detail, read-only, no login.",
      "exports": [
        "GET",
        "OPTIONS"
      ],
      "status": "active"
    },
    "app/api/internal/connect/material-price/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "POST /api/internal/connect/material-price — Connect price boundary (WAVE 2).",
      "purpose_th": "POST /api/internal/connect/material-price — Connect price boundary (WAVE 2).",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/v1/mcp/business/dispatch/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET/POST /api/v1/mcp/business/dispatch — THE missing connection reported by",
      "purpose_th": "GET/POST /api/v1/mcp/business/dispatch — THE missing connection reported by",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "scripts/test-kbank-oauth.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Manual one-off test for the KBank OAuth2 client (Phase 1).",
      "purpose_th": "Manual one-off test for the KBank OAuth2 client (Phase 1).",
      "exports": [],
      "status": "active"
    },
    "core/webhook-signature.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Webhook signature header — shared rule for the two sides of the gateway:",
      "purpose_th": "Webhook signature header — shared rule for the two sides of the gateway:",
      "exports": [
        "normalizeSignatureHeader",
        "requireSignatureHeader"
      ],
      "status": "active"
    },
    "services/kbank/__tests__/kapi-oauth.test.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "Unit tests for the KBank K API OAuth2 client (token cache, signature headers).",
      "purpose_th": "ชุดทดสอบของ KBank K API OAuth2 client (token cache และ signature header)",
      "exports": [],
      "status": "active"
    },
    "services/kbank/kapi-oauth.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "KBank K API OAuth2 client (sandbox).",
      "purpose_th": "KBank K API OAuth2 client (sandbox).",
      "exports": [
        "clearKBankTokenCache",
        "getKBankAccessToken",
        "getKBankOAuthConfig",
        "isTokenValid"
      ],
      "status": "active"
    },
    "app/api/internal/kbank/token/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "KBank Token Bridge (internal API).",
      "purpose_th": "KBank Token Bridge (internal API).",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/connectors/webhook/kbank/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "KBank Webhook Receiver Skeleton.",
      "purpose_th": "KBank Webhook Receiver Skeleton.",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/connectors/webhook/[slug]/_lib/webhookGate.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Webhook Gate — the single place that decides whether an inbound webhook is",
      "purpose_th": "Webhook Gate — the single place that decides whether an inbound webhook is",
      "exports": [
        "MAX_WEBHOOK_BODY_BYTES",
        "WebhookGateConnector",
        "WebhookGateInput",
        "WebhookGateResult",
        "WebhookRejectReason",
        "deriveEventKey",
        "evaluateWebhookRequest",
        "readPath",
        "requireSignatureHeader",
        "verifySignature"
      ],
      "status": "active"
    },
    "engines/integration-gateway/adapters/kbank.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "\\",
      "purpose_th": "\\",
      "exports": [
        "KBANK_EVIDENCE_KEYS",
        "capabilityForKBankEvent",
        "normalizeKBankWebhook"
      ],
      "status": "active"
    },
    "engines/integration-gateway/workers/reconciler.ts": {
      "owner": "engines",
      "layer": "engines",
      "entry_point": true,
      "purpose": "Integration Gateway — Reconciliation Worker (Phase 2, worker).",
      "purpose_th": "Integration Gateway — Reconciliation Worker (Phase 2, worker).",
      "exports": [
        "ReconciliationResult",
        "reconcileKBankPayments"
      ],
      "status": "active"
    },
    "engines/integration-gateway/workers/payout-worker.ts": {
      "owner": "engines",
      "layer": "engines",
      "entry_point": true,
      "purpose": "Integration Gateway — KBank Payout Worker (Phase 3, worker).",
      "purpose_th": "Integration Gateway — KBank Payout Worker (Phase 3, worker).",
      "exports": [
        "PayoutWorkerOptions",
        "executeApprovedPayout",
        "processOrderPayout",
        "reconcilePayouts",
        "requestPayoutApproval"
      ],
      "status": "active"
    },
    "engines/integration-gateway/workers/order-translator.ts": {
      "owner": "engines",
      "layer": "engines",
      "entry_point": true,
      "purpose": "Integration Gateway — Inbound Translator (Phase 1, worker).",
      "purpose_th": "Integration Gateway — Inbound Translator (Phase 1, worker).",
      "exports": [
        "LineOrderFields",
        "OrderAnchors",
        "OrderTranslatorOptions",
        "buildOrderNo",
        "confirmOrder",
        "extractLineOrderFields",
        "resolveOrderAnchors",
        "translateLineMessageEvents"
      ],
      "status": "active"
    },
    "services/kbank/kapi-payout.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "KBank Payout API Client.",
      "purpose_th": "KBank Payout API Client.",
      "exports": [
        "Distribution",
        "DistributionPartner",
        "KBankPaymentEntry",
        "KBankPayoutPayload",
        "PartnerId",
        "PayoutOptions",
        "buildPayoutPayload",
        "sendPayout"
      ],
      "status": "active"
    },
    "services/kbank/kapi-refund.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "KBank Refund API Client.",
      "purpose_th": "KBank Refund API Client.",
      "exports": [
        "KBankRefundEntry",
        "KBankRefundPayload",
        "RefundOptions",
        "buildRefundPayload",
        "sendRefund"
      ],
      "status": "active"
    },
    "services/finance/cancellation-policy.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "Cancellation policy — fault-based refund routing.",
      "purpose_th": "Cancellation policy — fault-based refund routing.",
      "exports": [
        "CancellationReasonType",
        "DeliveryStage",
        "RefundResult",
        "STAGE_DEDUCTIONS",
        "StageDeduction",
        "computeCancellationRefund"
      ],
      "status": "active"
    },
    "engines/integration-gateway/workers/cancellation-worker.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Integration Gateway — Fault-based Cancellation Worker (2026-11-09).",
      "purpose_th": "Integration Gateway — Fault-based Cancellation Worker (2026-11-09).",
      "exports": [
        "CancellationEvidenceRow",
        "CancellationWorkerOptions",
        "cancelOrderWithRefund"
      ],
      "status": "active"
    },
    "engines/integration-gateway/workers/truck-tracker.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Integration Gateway — Real-time Truck Tracking Worker (2026-11-09).",
      "purpose_th": "Integration Gateway — Real-time Truck Tracking Worker (2026-11-09).",
      "exports": [
        "EVENT_TYPE_BY_STATUS",
        "TRUCK_EVENT_TYPES",
        "TRUCK_JOB_STATUSES",
        "TruckEventMetadata",
        "TruckEventType",
        "TruckJobRow",
        "TruckJobStatus",
        "TruckTrackerOptions",
        "acceptJob",
        "broadcastJob",
        "updateJobStatus"
      ],
      "status": "active"
    },
    "app/api/driver/tracking/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Driver tracking API (2026-11-09).",
      "purpose_th": "Driver tracking API (2026-11-09).",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/cron/gateway-workers/route.ts": {
      "owner": "app",
      "layer": "app",
      "entry_point": true,
      "purpose": "Gateway Worker Scheduler — GET /api/cron/gateway-workers, the consumer the Integration Gateway has been missing: runs translateLineMessageEvents, reconcileKBankPayments and reconcilePayouts (approval request only) in isolated phases; never cancellation-worker and never executeApprovedPayout.",
      "purpose_th": "ตัวตั้งเวลาของ Integration Gateway — GET /api/cron/gateway-workers คือ consumer ที่ Gateway ขาดไป: รัน translateLineMessageEvents, reconcileKBankPayments และ reconcilePayouts (แค่ขออนุมัติ ไม่จ่ายเงิน) แยกเฟสกัน ไม่เรียก cancellation-worker และไม่เรียก executeApprovedPayout เด็ดขาด",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "engines/integration-gateway/workers/order-dispatcher.ts": {
      "owner": "engines",
      "layer": "engines",
      "entry_point": false,
      "purpose": "Integration Gateway — Order Dispatcher (2026-11-09): turns a PAID order into exactly one BROADCASTED truck job (one dedicated truck per order) and scans the PAID pool for orders that still have no active job; the DB enforces the same rule with a partial unique index.",
      "purpose_th": "Integration Gateway — Order Dispatcher (2026-11-09): เปลี่ยนออเดอร์ที่ชำระเงินแล้ว (PAID) ให้เป็นงานรถหนึ่งงานที่สถานะ BROADCASTED (หนึ่งออเดอร์ = หนึ่งคัน) และสแกนออเดอร์ PAID ที่ยังไม่มีงานรถ ฐานข้อมูลบังคับกฎเดียวกันด้วย partial unique index",
      "exports": [
        "DispatchPendingResult",
        "DispatchResult",
        "OrderDispatcherOptions",
        "dispatchOrder",
        "dispatchPendingOrders"
      ],
      "status": "active",
      "declared_callers": [
        "app/api/cron/gateway-workers/route.ts",
        "app/api/admin/orders/[orderId]/dispatch/route.ts"
      ]
    },
    "app/api/driver/available-jobs/route.ts": {
      "owner": "app",
      "layer": "app",
      "entry_point": true,
      "purpose": "GET /api/driver/available-jobs — the driver job board: BROADCASTED truck jobs, newest first, limit 50, behind the shared driver token check; what a driver browses before accepting.",
      "purpose_th": "GET /api/driver/available-jobs — กระดานงานของคนขับ: งานรถที่ยัง BROADCASTED เรียงใหม่สุดก่อน จำกัด 50 รายการ ผ่านการตรวจ driver token ตัวเดียวกับ tracking; เป็นหน้าที่คนขับดูก่อนกดรับงาน",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/driver/_lib/driver-auth.ts": {
      "owner": "app",
      "layer": "app",
      "entry_point": false,
      "purpose": "The single driver token check (x-driver-token vs DRIVER_TRACKING_SECRET, sha256 + timingSafeEqual, 503 when unconfigured) shared by POST /api/driver/tracking and GET /api/driver/available-jobs so the two driver surfaces cannot drift apart.",
      "purpose_th": "จุดเดียวที่ตรวจ driver token (x-driver-token เทียบ DRIVER_TRACKING_SECRET, sha256 + timingSafeEqual, 503 เมื่อยังไม่ตั้งค่า) ใช้ร่วมกันโดย POST /api/driver/tracking และ GET /api/driver/available-jobs เพื่อไม่ให้สอง endpoint ของคนขับแตกต่างกัน",
      "exports": [
        "DriverAuthResult",
        "requireDriverToken"
      ],
      "status": "active"
    },
    "app/api/admin/orders/[orderId]/dispatch/route.ts": {
      "owner": "app",
      "layer": "app",
      "entry_point": true,
      "purpose": "POST /api/admin/orders/[orderId]/dispatch — admin manual truck dispatch for one order, behind the canonical requireAuth(ADMIN_TIER) gate; dispatched:false (not PAID / already dispatched) is a 200 no-op, only a missing order is 404.",
      "purpose_th": "POST /api/admin/orders/[orderId]/dispatch — ให้แอดมินสั่งปล่อยรถสำหรับออเดอร์เดียวด้วยมือ ผ่านด่าน requireAuth(ADMIN_TIER) เดิม; dispatched:false (ยังไม่ PAID หรือปล่อยรถไปแล้ว) ตอบ 200 แบบไม่ทำอะไร มีแค่กรณีไม่พบออเดอร์ที่เป็น 404",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "engines/commission.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Single reader for the platform-commission rate from app_configs.pricing-markup-percent; returns a fraction, fails closed on missing/invalid values, never falls back to a hardcoded rate.",
      "purpose_th": "อ่านอัตรา Platform Commission เดียวของระบบจาก app_configs.pricing-markup-percent (คืนเป็นเศษส่วน 0.25) — อ่านไม่ได้/ค่าไม่ถูกต้อง = ปฏิเสธการคิดราคา (fail closed) ห้าม fallback เป็นอัตราคงที่ — ดู docs/PRICING_DOMAIN.md §4-§5",
      "exports": [
        "COMMISSION_CONFIG_KEY",
        "readCommissionRate"
      ],
      "status": "active"
    },
    "core/party/platform-company.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Party identity — the ONE place that knows which `companies` row is DNA OS.",
      "purpose_th": "Party identity — the ONE place that knows which `companies` row is DNA OS.",
      "exports": [
        "PLATFORM_COMPANY_ID",
        "PartyKind",
        "partyKindFromCompanyType"
      ],
      "status": "active"
    },
    "app/admin/payouts/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Admin payout approvals page: lists customer_orders stuck in PAYOUT_PENDING_APPROVAL so a human can approve the payout. Amount is not stored on the order (customer_orders has no amount column), so the column shows n/a.",
      "purpose_th": "Admin payout approvals page: lists customer_orders stuck in PAYOUT_PENDING_APPROVAL so a human can approve the payout. Amount is not stored on the order (customer_orders has no amount column), so the column shows n/a.",
      "exports": [
        "AdminPayoutsPage",
        "dynamic"
      ],
      "status": "active"
    },
    "app/admin/payouts/PayoutApprovalList.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Client list for /admin/payouts: keeps the admin secret in memory only, POSTs /api/admin/payouts/[orderId]/approve with the X-Admin-Secret header, and shows the returned HTTP status and JSON.",
      "purpose_th": "Client list for /admin/payouts: keeps the admin secret in memory only, POSTs /api/admin/payouts/[orderId]/approve with the X-Admin-Secret header, and shows the returned HTTP status and JSON.",
      "exports": [
        "PayoutApprovalList"
      ],
      "status": "active"
    },
    "app/api/admin/payouts/[orderId]/approve/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Local/admin-only approval gate. Money moves only when this route is called",
      "purpose_th": "Local/admin-only approval gate. Money moves only when this route is called",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/payouts/[orderId]/reject/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Admin-only reject gate: a human says \"no\" to a payout. Metadata only — no",
      "purpose_th": "Admin-only reject gate: a human says \"no\" to a payout. Metadata only — no",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "sim/run.ts": {
      "owner": "sim",
      "layer": "sim",
      "purpose": "sim/run.ts — play one scenario against the REAL running system and print a",
      "purpose_th": "sim/run.ts — play one scenario against the REAL running system and print a",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "sim/reset.ts": {
      "owner": "sim",
      "layer": "sim",
      "purpose": "sim/reset.ts — remove anything a run created.",
      "purpose_th": "sim/reset.ts — remove anything a run created.",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "sim/http.ts": {
      "owner": "sim",
      "layer": "sim",
      "purpose": "Raw HTTP transport for the players. One place, no retries, no interpretation:",
      "purpose_th": "Raw HTTP transport for the players. One place, no retries, no interpretation:",
      "exports": [
        "HttpResult",
        "RequestSpec",
        "oneLine",
        "send"
      ],
      "status": "active"
    },
    "sim/env.ts": {
      "owner": "sim",
      "layer": "sim",
      "purpose": "Simulator environment loader.",
      "purpose_th": "Simulator environment loader.",
      "exports": [
        "BASE_URL",
        "SECRET_NAMES",
        "dbHost",
        "loadEnv",
        "secret",
        "secretState"
      ],
      "status": "active"
    },
    "sim/db.ts": {
      "owner": "sim",
      "layer": "sim",
      "purpose": "Read-mostly view of the database THE APP ACTUALLY USES.",
      "purpose_th": "Read-mostly view of the database THE APP ACTUALLY USES.",
      "exports": [
        "SIM_MARK",
        "Snapshot",
        "TableState",
        "deleteSimRows",
        "diff",
        "selectRows",
        "snapshot",
        "tableState"
      ],
      "status": "active"
    },
    "sim/clock.ts": {
      "owner": "sim",
      "layer": "sim",
      "purpose": "Clock actor — the scheduler firing the gateway worker pipeline.",
      "purpose_th": "Clock actor — the scheduler firing the gateway worker pipeline.",
      "exports": [
        "fireGatewayWorkers"
      ],
      "status": "active"
    },
    "app/opengraph-image.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "/opengraph-image — default social preview for every route that does not",
      "purpose_th": "/opengraph-image — default social preview for every route that does not",
      "exports": [
        "Image",
        "alt",
        "contentType",
        "size"
      ],
      "status": "active",
      "entry_point": true
    },
    "sim/scenarios/01-happy-path.ts": {
      "owner": "sim",
      "layer": "sim",
      "purpose": "Scenario 01 — one order, end to end, fake money.",
      "purpose_th": "Scenario 01 — one order, end to end, fake money.",
      "exports": [
        "ScenarioResult",
        "StepRecord",
        "Verdict",
        "play"
      ],
      "status": "active"
    },
    "sim/actors/partner.ts": {
      "owner": "sim",
      "layer": "sim",
      "purpose": "Partner actor — the supplier who must answer with a price / accept the order.",
      "purpose_th": "Partner actor — the supplier who must answer with a price / accept the order.",
      "exports": [
        "replyPrice"
      ],
      "status": "active"
    },
    "sim/actors/driver.ts": {
      "owner": "sim",
      "layer": "sim",
      "purpose": "Driver actor — the truck driver's phone.",
      "purpose_th": "Driver actor — the truck driver's phone.",
      "exports": [
        "STAGES",
        "acceptJob",
        "advance",
        "listJobs"
      ],
      "status": "active"
    },
    "sim/actors/customer.ts": {
      "owner": "sim",
      "layer": "sim",
      "purpose": "Customer actor — a real LINE user sending a real webhook to the real ingress.",
      "purpose_th": "Customer actor — a real LINE user sending a real webhook to the real ingress.",
      "exports": [
        "LineMessageInput",
        "buildLinePayload",
        "sendLineMessage"
      ],
      "status": "active"
    },
    "sim/actors/bank.ts": {
      "owner": "sim",
      "layer": "sim",
      "purpose": "Bank actor — KBank sending a payment webhook.",
      "purpose_th": "Bank actor — KBank sending a payment webhook.",
      "exports": [
        "PaymentInput",
        "buildKBankPayload",
        "sendPayment"
      ],
      "status": "active"
    },
    "sim/actors/admin.ts": {
      "owner": "sim",
      "layer": "sim",
      "purpose": "Admin actor — the human who approves a payout.",
      "purpose_th": "Admin actor — the human who approves a payout.",
      "exports": [
        "approvalPath",
        "approvePayout",
        "readPayoutQueue"
      ],
      "status": "active"
    },
    "sim/actors/_shared.ts": {
      "owner": "sim",
      "layer": "sim",
      "purpose": "Shared actor plumbing: every actor observes the DB before and after its own",
      "purpose_th": "Shared actor plumbing: every actor observes the DB before and after its own",
      "exports": [
        "ActorRequest",
        "ActorResult",
        "act"
      ],
      "status": "active"
    },
    "components/public/LineContactButtonClient.tsx": {
      "owner": "components",
      "layer": "components",
      "purpose": "Thin click-tracking wrapper for the SERVER-rendered LINE CTA.",
      "purpose_th": "Thin click-tracking wrapper for the SERVER-rendered LINE CTA.",
      "exports": [
        "LineContactButtonClient",
        "LineContactButtonClientProps"
      ],
      "status": "active"
    },
    "app/register/layout.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Server-only metadata for this segment: the page file is \"use client\" and",
      "purpose_th": "Server-only metadata for this segment: the page file is \"use client\" and",
      "exports": [
        "SegmentLayout",
        "metadata"
      ],
      "status": "active"
    },
    "app/login/layout.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Server-only metadata for this segment: the page file is \"use client\" and",
      "purpose_th": "Server-only metadata for this segment: the page file is \"use client\" and",
      "exports": [
        "SegmentLayout",
        "metadata"
      ],
      "status": "active"
    },
    "core/analytics.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Client-side analytics helper.",
      "purpose_th": "Client-side analytics helper.",
      "exports": [
        "trackEvent"
      ],
      "status": "active"
    },
    "scripts/identity-session-ownership-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "identity-session-ownership-test.ts — P0 identity/session/ownership invariants",
      "purpose_th": "identity-session-ownership-test.ts — P0 identity/session/ownership invariants",
      "exports": [
        "GET",
        "resolveActorProfileId"
      ],
      "status": "active"
    },
    "services/supabase/tenantAuthority.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "TENANT AUTHORITY — DB-backed adapter (Phase · SOFTWARE PLATFORM — MULTI-TENANT COMPLETION)",
      "purpose_th": "TENANT AUTHORITY — DB-backed adapter (Phase · SOFTWARE PLATFORM — MULTI-TENANT COMPLETION)",
      "exports": [
        "TenantScope",
        "WriteScopeCheckInput",
        "WriteScopeCheckResult",
        "assertWriteScope",
        "fetchOrgMemberships",
        "fetchOrganizationName",
        "throwIfScopeDenied"
      ],
      "status": "active"
    },
    "services/plugins/toolPermissions.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "Tool permission policies — I/O boundary (services) สำหรับตาราง",
      "purpose_th": "Tool permission policies — I/O boundary (services) สำหรับตาราง",
      "exports": [
        "ToolPermissionOverride",
        "listToolPermissionOverrides",
        "setToolPermissionOverride"
      ],
      "status": "active"
    },
    "engines/documents/a4-master.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "DNA OS — A4 master renderer",
      "purpose_th": "DNA OS — A4 master renderer",
      "exports": [
        "A4Field",
        "A4Value",
        "A4Values",
        "A4_MASTER_URL",
        "A4_PAGE",
        "a4ItemRowHtml",
        "a4ValuesFromDoc",
        "countA4Sheets",
        "fillA4Master",
        "loadA4Master",
        "renderA4Document",
        "renderA4FromStored"
      ],
      "status": "active"
    },
    "core/plugins/toolPermissionPolicy.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Tool permission policy — the ONE 3-state gate between a capability action and",
      "purpose_th": "Tool permission policy — the ONE 3-state gate between a capability action and",
      "exports": [
        "TOOL_PERMISSIONS",
        "ToolExecutionDecision",
        "ToolPermission",
        "decideToolExecution",
        "defaultToolPermission",
        "isToolPermission"
      ],
      "status": "active"
    },
    "core/auth/orgScope.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "TENANT CORE V1 — org-scope authority (Layer 2 core · owner mission 2026-10-18).",
      "purpose_th": "TENANT CORE V1 — org-scope authority (Layer 2 core · owner mission 2026-10-18).",
      "exports": [
        "OrgMembership",
        "OrgRole",
        "TENANT_AUDIT_ACTIONS",
        "TenantAction",
        "TenantDecision",
        "TenantDecisionInput",
        "TenantDenialCode",
        "assertTenantScope",
        "resolveTenantDecision"
      ],
      "status": "active"
    },
    "core/auth/orgContext.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "WORKSPACE ORG CONTEXT — pure layer (Layer 2 · MULTITENANT phase)",
      "purpose_th": "WORKSPACE ORG CONTEXT — pure layer (Layer 2 · MULTITENANT phase)",
      "exports": [
        "ORG_CONTEXT_COOKIE",
        "OrgContextDecision",
        "decideWorkspaceOrg",
        "sanitizeOrgCookie"
      ],
      "status": "active"
    },
    "app/workspace/OrgContextProvider.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "WORKSPACE ORG CONTEXT PROVIDER (STEP 3)",
      "purpose_th": "WORKSPACE ORG CONTEXT PROVIDER (STEP 3)",
      "exports": [
        "OrgContextProvider",
        "WorkspaceOrg",
        "useWorkspaceOrg"
      ],
      "status": "active"
    },
    "app/workspace/OrgContextControl.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "OrgContextControl — ปลายทางหน้าจอของท่อ tenant (socket S3)",
      "purpose_th": "OrgContextControl — ปลายทางหน้าจอของท่อ tenant (socket S3)",
      "exports": [
        "OrgContextControl"
      ],
      "status": "active"
    },
    "app/workspace/plugins/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "/workspace/plugins — หน้า \"ปลั๊กอิน\" (2026-11-29)",
      "purpose_th": "/workspace/plugins — หน้า \"ปลั๊กอิน\" (2026-11-29)",
      "exports": [
        "WorkspacePluginsPage",
        "dynamic"
      ],
      "status": "active"
    },
    "app/workspace/plugins/PluginsScreen.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "PluginsScreen — หน้าจอ \"ปลั๊กอิน\" ของ workspace (ไดเรกทอรี + สิทธิ์เครื่องมือ)",
      "purpose_th": "PluginsScreen — หน้าจอ \"ปลั๊กอิน\" ของ workspace (ไดเรกทอรี + สิทธิ์เครื่องมือ)",
      "exports": [
        "PluginCard",
        "PluginsScreen"
      ],
      "status": "active"
    },
    "app/workspace/capability/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "/workspace/capability — Unified Workspace Runtime STEP 1 (owner directive 2026-10-15)",
      "purpose_th": "/workspace/capability — Unified Workspace Runtime STEP 1 (owner directive 2026-10-15)",
      "exports": [
        "WorkspaceCapabilityPage",
        "dynamic"
      ],
      "status": "active"
    },
    "app/workspace/capability/MaterialsHost.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "MaterialsCapabilityHost — STEP 1 ของ Unified Workspace Runtime (owner directive 2026-10-15)",
      "purpose_th": "MaterialsCapabilityHost — STEP 1 ของ Unified Workspace Runtime (owner directive 2026-10-15)",
      "exports": [
        "MaterialsCapabilityHost"
      ],
      "status": "active"
    },
    "app/workspace/capability/_lib/contract.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "CAPABILITY MATCH — ค่าคงที่ของ contract (ไม่มี \"use client\" โดยเจตนา)",
      "purpose_th": "CAPABILITY MATCH — ค่าคงที่ของ contract (ไม่มี \"use client\" โดยเจตนา)",
      "exports": [
        "CAPABILITY_MATERIALS"
      ],
      "status": "active"
    },
    "app/api/workspace/org-context/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET/POST /api/workspace/org-context — บริบทองค์กรของ workspace",
      "purpose_th": "GET/POST /api/workspace/org-context — บริบทองค์กรของ workspace",
      "exports": [
        "GET",
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/plugins/permissions/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET/POST /api/admin/plugins/permissions — สิทธิ์ระดับเครื่องมือ (3 สถานะ)",
      "purpose_th": "GET/POST /api/admin/plugins/permissions — สิทธิ์ระดับเครื่องมือ (3 สถานะ)",
      "exports": [
        "GET",
        "POST"
      ],
      "status": "active"
    },
    "core/auth/oauthState.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "oauthState — ผูก OAuth `state` กับผู้เริ่มรายการ (auth user) + connector",
      "purpose_th": "oauthState — ผูก OAuth `state` กับผู้เริ่มรายการ (auth user) + connector",
      "exports": [
        "OAUTH_RETURN_ALLOWED_PREFIXES",
        "OAUTH_RETURN_COOKIE",
        "OAUTH_STATE_COOKIE",
        "OAUTH_STATE_TTL_SECONDS",
        "OAuthStateCookie",
        "OAuthStateFailure",
        "OAuthStateVerdict",
        "createOAuthState",
        "formatOAuthState",
        "isAllowedOAuthReturnPath",
        "peekOAuthState",
        "verifyOAuthState"
      ],
      "status": "active"
    },
    "vite.config.ts": {
      "owner": "vite.config.ts",
      "layer": "vite.config.ts",
      "purpose": "Root Vite + Cloudflare (Vinext) config for the Next.js app (vinext worker config).",
      "purpose_th": "Root Vite + Cloudflare (Vinext) config for the Next.js app (vinext worker config).",
      "exports": [
        "default"
      ],
      "status": "active",
      "entry_point": true
    },
    "cloudflare.config.ts": {
      "owner": "cloudflare.config.ts",
      "layer": "cloudflare.config.ts",
      "purpose": "Cloudflare cf config for dnaos-core-runtime (vinext entrypoint, Assets + KV bindings).",
      "purpose_th": "Cloudflare cf config for dnaos-core-runtime (vinext entrypoint, Assets + KV bindings).",
      "exports": [
        "default"
      ],
      "status": "active",
      "entry_point": true
    },
    "sim/_owner-session.ts": {
      "owner": "sim",
      "layer": "sim",
      "purpose": "sim/_owner-session.ts — obtain a REAL Supabase session for the owner's own",
      "purpose_th": "sim/_owner-session.ts — obtain a REAL Supabase session for the owner's own",
      "exports": [
        "OwnerSession",
        "ownerSession"
      ],
      "status": "active",
      "entry_point": true
    },
    "sim/_inventory.ts": {
      "owner": "sim",
      "layer": "sim",
      "purpose": "sim/_inventory.ts — READ-ONLY schema/data inventory for scenario design.",
      "purpose_th": "sim/_inventory.ts — READ-ONLY schema/data inventory for scenario design.",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "sim/_browser_identity_test.ts": {
      "owner": "sim",
      "layer": "sim",
      "purpose": "Browser identity probe: opens Chrome, completes a real email OTP login, then probes selected endpoints.",
      "purpose_th": "Browser identity probe: opens Chrome, completes a real email OTP login, then probes selected endpoints.",
      "exports": [],
      "status": "active",
      "entry_point": true
    },
    "scripts/workspace-recovery-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "WORKSPACE RECOVERY-01/02/03 — local runtime acceptance (2026-12-07)",
      "purpose_th": "WORKSPACE RECOVERY-01/02/03 — local runtime acceptance (2026-12-07)",
      "exports": [],
      "status": "active"
    },
    "scripts/kodchat-adapter-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Kodchat adapter contract probe: verifies webhook signature normalization and event mapping against the real kodchat payload shape.",
      "purpose_th": "Kodchat adapter contract probe: verifies webhook signature normalization and event mapping against the real kodchat payload shape.",
      "exports": [],
      "status": "active"
    },
    "scripts/kodchat-account-scope-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Kob Chat account-scope checks (no network, no database writes).",
      "purpose_th": "Kob Chat account-scope checks (no network, no database writes).",
      "exports": [],
      "status": "active"
    },
    "scripts/channel-identity-lifecycle-test.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "CHANNEL IDENTITY & LIFECYCLE — local runtime acceptance (2026-12-07)",
      "purpose_th": "CHANNEL IDENTITY & LIFECYCLE — local runtime acceptance (2026-12-07)",
      "exports": [],
      "status": "active"
    },
    "scripts/_test-rpc-join-gap.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Diagnostic probe: reads conversations rows via Supabase and compares with the RPC contract.",
      "purpose_th": "Diagnostic probe: reads conversations rows via Supabase and compares with the RPC contract.",
      "exports": [],
      "status": "active"
    },
    "scripts/_test-messages-gap.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Diagnostic probe: reads messages rows via Supabase and compares with the RPC contract.",
      "purpose_th": "Diagnostic probe: reads messages rows via Supabase and compares with the RPC contract.",
      "exports": [],
      "status": "active"
    },
    "scripts/_test-conversation-gap.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "เทียบกับ conversations ที่มี",
      "purpose_th": "เทียบกับ conversations ที่มี",
      "exports": [],
      "status": "active"
    },
    "scripts/_test-connect-crash.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Test scenario — ไม่แก้อะไร แค่ทดสอบว่า runtime crash จริงไหม",
      "purpose_th": "Test scenario — ไม่แก้อะไร แค่ทดสอบว่า runtime crash จริงไหม",
      "exports": [],
      "status": "active"
    },
    "scripts/_reverse-rpc.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Diagnostic probe: reads raw messages rows via Supabase and compares with the RPC contract.",
      "purpose_th": "Diagnostic probe: reads raw messages rows via Supabase and compares with the RPC contract.",
      "exports": [],
      "status": "active"
    },
    "scripts/_probe-question-plan.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "TEMPORARY LOCAL PROBE (read-only, deleted after inspection).",
      "purpose_th": "TEMPORARY LOCAL PROBE (read-only, deleted after inspection).",
      "exports": [],
      "status": "active"
    },
    "scripts/_inspect-partner-resolution.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "group by line_user_id → partner_id",
      "purpose_th": "group by line_user_id → partner_id",
      "exports": [],
      "status": "active"
    },
    "scripts/_inspect-line-gap.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Diagnostic probe: inspects line_events rows for the LINE profile gap.",
      "purpose_th": "Diagnostic probe: inspects line_events rows for the LINE profile gap.",
      "exports": [],
      "status": "active"
    },
    "scripts/_final-verify.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "ลอง select owner_user_id ตรงๆ",
      "purpose_th": "ลอง select owner_user_id ตรงๆ",
      "exports": [],
      "status": "active"
    },
    "scripts/_dump-rpc.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "ใช้ service role query pg_proc",
      "purpose_th": "ใช้ service role query pg_proc",
      "exports": [],
      "status": "active"
    },
    "scripts/_debug-33-rows.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "unique line_user_id ใน 33 rows",
      "purpose_th": "unique line_user_id ใน 33 rows",
      "exports": [],
      "status": "active"
    },
    "scripts/_confirm-date-filter.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Diagnostic probe: confirms date range filtering on the messages table.",
      "purpose_th": "Diagnostic probe: confirms date range filtering on the messages table.",
      "exports": [],
      "status": "active"
    },
    "scripts/_close-case.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Diagnostic probe: counts messages for a case and prints the breakdown.",
      "purpose_th": "Diagnostic probe: counts messages for a case and prints the breakdown.",
      "exports": [],
      "status": "active"
    },
    "scripts/_check-profile-source.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Diagnostic probe: reads line_events profile source rows.",
      "purpose_th": "Diagnostic probe: reads line_events profile source rows.",
      "exports": [],
      "status": "active"
    },
    "scripts/_check-line-data.ts": {
      "owner": "scripts",
      "layer": "scripts",
      "purpose": "Diagnostic probe: counts rows in a set of tables.",
      "purpose_th": "Diagnostic probe: counts rows in a set of tables.",
      "exports": [],
      "status": "active"
    },
    "components/HostCanonicalizer.tsx": {
      "owner": "components",
      "layer": "components",
      "purpose": "SINGLE SESSION: 127.0.0.1 และ localhost เป็นคนละ host → cookie/session ไม่ใช่ตัวเดียวกัน",
      "purpose_th": "SINGLE SESSION: 127.0.0.1 และ localhost เป็นคนละ host → cookie/session ไม่ใช่ตัวเดียวกัน",
      "exports": [
        "HostCanonicalizer"
      ],
      "status": "active"
    },
    "app/forbidden.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "403 — ผู้ใช้ล็อกอินอยู่แต่ไม่มีสิทธิ์ในหน้านี้",
      "purpose_th": "403 — ผู้ใช้ล็อกอินอยู่แต่ไม่มีสิทธิ์ในหน้านี้",
      "exports": [
        "Forbidden"
      ],
      "status": "active",
      "entry_point": true
    },
    "workers/stock-ingest/vite.config.ts": {
      "owner": "workers",
      "layer": "workers",
      "purpose": "Vite and Cloudflare plugin configuration for building the stock-ingest Worker.",
      "purpose_th": "Vite and Cloudflare plugin configuration for building the stock-ingest Worker.",
      "exports": [
        "default"
      ],
      "status": "active",
      "entry_point": true
    },
    "workers/stock-ingest/index.ts": {
      "owner": "workers",
      "layer": "workers",
      "purpose": "Gateway-only stock ingestion Worker; validates adapter identity and delegates tenant authorization to the existing database RPC.",
      "purpose_th": "Gateway-only stock ingestion Worker; validates adapter identity and delegates tenant authorization to the existing database RPC.",
      "exports": [
        "default"
      ],
      "status": "active",
      "entry_point": true
    },
    "workers/stock-ingest/cloudflare.config.ts": {
      "owner": "workers",
      "layer": "workers",
      "purpose": "Cloudflare service configuration for the stock-ingest Worker.",
      "purpose_th": "Cloudflare service configuration for the stock-ingest Worker.",
      "exports": [
        "stockWorker"
      ],
      "status": "active"
    },
    "workers/shared/workerIdentity.ts": {
      "owner": "workers",
      "layer": "workers",
      "purpose": "Shared adapter and service-principal validation helpers for Gateway-only ingestion Workers.",
      "purpose_th": "Shared adapter and service-principal validation helpers for Gateway-only ingestion Workers.",
      "exports": [
        "AdapterPrincipal",
        "BoundaryError",
        "UUID_RE",
        "WorkerDatabaseEnv",
        "callServiceRpc",
        "digestReference",
        "recordAuthorizationRejection",
        "requireGatewayPrincipal",
        "rpcReasonCode",
        "rpcStatus",
        "safeFailureLog"
      ],
      "status": "active"
    },
    "workers/shared/gatewayTrace.ts": {
      "owner": "workers",
      "layer": "workers",
      "purpose": "Request-scoped audit trace fields and safe structured event logging for the DNA OS Gateway.",
      "purpose_th": "Request-scoped audit trace fields and safe structured event logging for the DNA OS Gateway.",
      "exports": [
        "GATEWAY_TRACE",
        "GatewayTrace",
        "traceEvent",
        "verifiedRpcContext"
      ],
      "status": "active"
    },
    "workers/line-observe/next-server.ts": {
      "owner": "workers",
      "layer": "workers",
      "purpose": "Minimal `next/server` surface for the standalone Cloudflare artifact.",
      "purpose_th": "Minimal `next/server` surface for the standalone Cloudflare artifact.",
      "exports": [
        "NextRequest",
        "NextResponse"
      ],
      "status": "active"
    },
    "workers/line-observe/index.ts": {
      "owner": "workers",
      "layer": "workers",
      "purpose": "Cloudflare artifact for ONE capability: POST /api/gateway/observe/line.",
      "purpose_th": "Cloudflare artifact for ONE capability: POST /api/gateway/observe/line.",
      "exports": [
        "Env"
      ],
      "status": "active",
      "entry_point": true
    },
    "workers/dnaos-auth-entry/workspace-session.ts": {
      "owner": "workers",
      "layer": "workers",
      "purpose": "Supabase SSR session cookie helpers for the auth-entry worker (createWorkspaceSession).",
      "purpose_th": "Supabase SSR session cookie helpers for the auth-entry worker (createWorkspaceSession).",
      "exports": [
        "WorkspaceSession",
        "createWorkspaceSession"
      ],
      "status": "active"
    },
    "workers/dnaos-auth-entry/index.ts": {
      "owner": "workers",
      "layer": "workers",
      "purpose": "Public auth-only surface. The business Gateway is never exposed by this Worker.",
      "purpose_th": "Public auth-only surface. The business Gateway is never exposed by this Worker.",
      "exports": [
        "default"
      ],
      "status": "active",
      "entry_point": true
    },
    "workers/demand-ingest/vite.config.ts": {
      "owner": "workers",
      "layer": "workers",
      "purpose": "Vite and Cloudflare plugin configuration for building the demand-ingest Worker.",
      "purpose_th": "Vite and Cloudflare plugin configuration for building the demand-ingest Worker.",
      "exports": [
        "default"
      ],
      "status": "active",
      "entry_point": true
    },
    "workers/demand-ingest/index.ts": {
      "owner": "workers",
      "layer": "workers",
      "purpose": "Gateway-only demand ingestion Worker; validates adapter identity and delegates tenant authorization to the existing database RPC.",
      "purpose_th": "Gateway-only demand ingestion Worker; validates adapter identity and delegates tenant authorization to the existing database RPC.",
      "exports": [
        "default"
      ],
      "status": "active",
      "entry_point": true
    },
    "workers/demand-ingest/cloudflare.config.ts": {
      "owner": "workers",
      "layer": "workers",
      "purpose": "Cloudflare service configuration for the demand-ingest Worker.",
      "purpose_th": "Cloudflare service configuration for the demand-ingest Worker.",
      "exports": [
        "demandWorker"
      ],
      "status": "active"
    },
    "workers/api-gateway/index.ts": {
      "owner": "workers",
      "layer": "workers",
      "purpose": "DNA OS — edge route map for the existing runtime.",
      "purpose_th": "DNA OS — edge route map for the existing runtime.",
      "exports": [
        "Env"
      ],
      "status": "active",
      "entry_point": true
    },
    "workers/business-onboarding/vite.config.ts": {
      "owner": "workers",
      "layer": "workers",
      "purpose": "Vite and Cloudflare plugin configuration for building the DNA OS Gateway Worker.",
      "purpose_th": "Vite and Cloudflare plugin configuration for building the DNA OS Gateway Worker.",
      "exports": [
        "default"
      ],
      "status": "active",
      "entry_point": true
    },
    "workers/business-onboarding/landing-page.ts": {
      "owner": "workers",
      "layer": "workers",
      "purpose": "Public explanation surface. Diagrams are illustrative, never live telemetry.",
      "purpose_th": "Public explanation surface. Diagrams are illustrative, never live telemetry.",
      "exports": [
        "landingPage"
      ],
      "status": "active"
    },
    "workers/business-onboarding/index.ts": {
      "owner": "workers",
      "layer": "workers",
      "purpose": "DNA OS authentication and command Gateway: verifies Supabase OTP sessions, checks authorized scope, traces requests, and routes approved capabilities.",
      "purpose_th": "DNA OS authentication and command Gateway: verifies Supabase OTP sessions, checks authorized scope, traces requests, and routes approved capabilities.",
      "exports": [
        "default"
      ],
      "status": "active"
    },
    "workers/business-onboarding/entry-page.ts": {
      "owner": "workers",
      "layer": "workers",
      "purpose": "Same-origin entry surface. No database client, access token or third-party script.",
      "purpose_th": "Same-origin entry surface. No database client, access token or third-party script.",
      "exports": [
        "entryPage"
      ],
      "status": "active"
    },
    "workers/business-onboarding/connections-page.ts": {
      "owner": "workers",
      "layer": "workers",
      "purpose": "Integration workbench: documented data pipes, not provider connection telemetry.",
      "purpose_th": "Integration workbench: documented data pipes, not provider connection telemetry.",
      "exports": [
        "connectionsPage"
      ],
      "status": "active"
    },
    "workers/business-onboarding/cloudflare.config.ts": {
      "owner": "workers",
      "layer": "workers",
      "purpose": "Cloudflare bindings and service configuration for the DNA OS authentication and command Gateway.",
      "purpose_th": "Cloudflare bindings and service configuration for the DNA OS authentication and command Gateway.",
      "exports": [
        "default"
      ],
      "status": "active",
      "entry_point": true
    },
    "workers/fulfillment-ingest/vite.config.ts": {
      "owner": "workers",
      "layer": "workers",
      "purpose": "Vite and Cloudflare plugin configuration for building the fulfillment-ingest Worker.",
      "purpose_th": "Vite and Cloudflare plugin configuration for building the fulfillment-ingest Worker.",
      "exports": [
        "default"
      ],
      "status": "active",
      "entry_point": true
    },
    "workers/fulfillment-ingest/index.ts": {
      "owner": "workers",
      "layer": "workers",
      "purpose": "Gateway-only fulfillment ingestion Worker; validates adapter identity and delegates reservation and tenant authorization to the existing database RPC.",
      "purpose_th": "Gateway-only fulfillment ingestion Worker; validates adapter identity and delegates reservation and tenant authorization to the existing database RPC.",
      "exports": [
        "default"
      ],
      "status": "active",
      "entry_point": true
    },
    "workers/fulfillment-ingest/cloudflare.config.ts": {
      "owner": "workers",
      "layer": "workers",
      "purpose": "Cloudflare service configuration for the fulfillment-ingest Worker.",
      "purpose_th": "Cloudflare service configuration for the fulfillment-ingest Worker.",
      "exports": [
        "fulfillmentWorker"
      ],
      "status": "active"
    },
    "services/usage/accountMeter.ts": {
      "owner": "services",
      "layer": "services",
      "purpose": "An account id is supplied only after the calling route resolves ownership.",
      "purpose_th": "An account id is supplied only after the calling route resolves ownership.",
      "exports": [
        "MeteredOperation",
        "meteredAccountJson",
        "recordAccountRequest"
      ],
      "status": "active"
    },
    "presentation/ai/conversationState.ts": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "Types + pure helpers for the console's per-session state. The actual",
      "purpose_th": "Types + pure helpers for the console's per-session state. The actual",
      "exports": [
        "ChatMessage",
        "EntityType",
        "PendingAwaitEntityKeyword",
        "PendingAwaitKeyword",
        "PendingClarifyCommand",
        "PendingClarifyEntity",
        "PendingState",
        "ResolvedEntity"
      ],
      "status": "active"
    },
    "presentation/business-display/partnerDossier.ts": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "partnerDossier — ประกอบ BusinessDisplayModel ของ \"บุคคล/คู่ค้ารายเดียวกัน\"",
      "purpose_th": "partnerDossier — ประกอบ BusinessDisplayModel ของ \"บุคคล/คู่ค้ารายเดียวกัน\"",
      "exports": [
        "DossierDebtRow",
        "DossierDocumentRow",
        "DossierLocationRow",
        "DossierMediaRef",
        "DossierMessageRow",
        "DossierPartnerRow",
        "DossierPaymentRow",
        "PartnerDossierInput",
        "partnerDossierModel"
      ],
      "status": "active"
    },
    "presentation/business-display/businessDisplayModel.ts": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "ค่าเดิม → ค่าใหม่ (ใช้กับ diff ได้)",
      "purpose_th": "ค่าเดิม → ค่าใหม่ (ใช้กับ diff ได้)",
      "exports": [
        "BadgeItem",
        "BusinessDisplayModel",
        "DiffItem",
        "DisplayBlock",
        "DisplayItem",
        "FieldRow",
        "GroupItem",
        "MapMarkerItem",
        "MediaBlockItem",
        "ProblemItem",
        "ReferenceItem",
        "SearchHitItem",
        "SeparatorItem",
        "TextLine",
        "Tone",
        "TreeItem"
      ],
      "status": "active"
    },
    "presentation/business-display/BusinessDisplayRenderer.tsx": {
      "owner": "presentation",
      "layer": "presentation",
      "purpose": "BusinessDisplayRenderer — ตัวแสดงผลเดียวของ BusinessDisplayModel",
      "purpose_th": "BusinessDisplayRenderer — ตัวแสดงผลเดียวของ BusinessDisplayModel",
      "exports": [
        "BusinessDisplayRenderer"
      ],
      "status": "active"
    },
    "engines/rules/types.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Rules engine — shared types.",
      "purpose_th": "Rules engine — shared types.",
      "exports": [
        "BusinessEvent",
        "EventRule",
        "NETWORK_ROLE_CODES",
        "NetworkRoleCode",
        "Recipient",
        "RuleAction",
        "RuleChannel",
        "RuleRunOutcome",
        "RuleRunResult"
      ],
      "status": "active"
    },
    "engines/rules/recipients.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Rules engine — recipient resolution.",
      "purpose_th": "Rules engine — recipient resolution.",
      "exports": [
        "RecipientResolution",
        "resolveRecipients"
      ],
      "status": "active"
    },
    "engines/rules/matching.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Rules engine — condition matching.",
      "purpose_th": "Rules engine — condition matching.",
      "exports": [
        "explainMatch",
        "matchesEvent",
        "readPath"
      ],
      "status": "active"
    },
    "engines/rules/index.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Rules engine — public surface.",
      "purpose_th": "Rules engine — public surface.",
      "exports": [
        "explainMatch",
        "matchesEvent",
        "readPath",
        "renderTemplate",
        "resolveRecipients",
        "runRulesForEvent"
      ],
      "status": "active"
    },
    "engines/rules/dispatch.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Rules engine — dispatch.",
      "purpose_th": "Rules engine — dispatch.",
      "exports": [
        "DispatchOptions",
        "LineSender",
        "SendResult",
        "renderTemplate",
        "runRulesForEvent"
      ],
      "status": "active"
    },
    "engines/integration-gateway/coreQueue.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Enqueue normalized inbound events through the Cloudflare thin-edge ingress.",
      "purpose_th": "Enqueue normalized inbound events through the Cloudflare thin-edge ingress.",
      "exports": [
        "enqueueCoreEvents"
      ],
      "status": "active"
    },
    "engines/canonical/partner-binding-write.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Canonical partner binding write model (Layer 3 identity overlay).",
      "purpose_th": "Canonical partner binding write model (Layer 3 identity overlay).",
      "exports": [
        "BindLinePartnerInput",
        "CreateCustomerPartnerProfileInput",
        "CreatedPartnerProfile",
        "PartnerBindingResult",
        "bindLineChannelToPartner",
        "createCustomerPartnerProfile"
      ],
      "status": "active"
    },
    "engines/connect/platformAccounts.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Account-scoped platform connections (Connect).",
      "purpose_th": "Account-scoped platform connections (Connect).",
      "exports": [
        "PlatformAccount",
        "PlatformCredentialRecord",
        "canManageOAuthConnector",
        "connectorLinkedToAnotherAccount",
        "connectorSlugFromCredentialRef",
        "getAccountOwningConnector",
        "getOwnedPlatformAccount",
        "getPlatformAccountByExternalId",
        "getPlatformAccountForConnector",
        "listOwnedPlatformAccounts",
        "platformCredentialRef",
        "resolvePlatformCredential",
        "verifiedGmailIdentity"
      ],
      "status": "active"
    },
    "engines/connect/kodchatAccounts.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Kob Chat — account-scoped connections.",
      "purpose_th": "Kob Chat — account-scoped connections.",
      "exports": [
        "KODCHAT_PROVIDER",
        "KodchatAccount",
        "KodchatCredential",
        "connectorLinkedToAnotherAccount",
        "connectorSlugFromCredentialRef",
        "getKodchatAccountByExternalId",
        "getKodchatAccountForConnector",
        "getOwnedKodchatAccount",
        "kodchatCredentialRef",
        "listOwnedKodchatAccounts",
        "resolveKodchatCredential"
      ],
      "status": "active"
    },
    "engines/connect/contactState.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Channel contact lifecycle + the ONE send permission check (Node side).",
      "purpose_th": "Channel contact lifecycle + the ONE send permission check (Node side).",
      "exports": [
        "ContactLifecycleEntry",
        "ContactStatus",
        "LineSendAccount",
        "SendPermission",
        "contactStatusLabel",
        "getChannelSendPermission",
        "getContactLifecycleHistory",
        "getLineSendPermission",
        "getOwnedLineAccountsForContact",
        "listOwnedLineAccounts",
        "resolveLineAccountForSend"
      ],
      "status": "active"
    },
    "dna-os-mcp-server/src/test-browser-login.ts": {
      "owner": "dna-os-mcp-server",
      "layer": "dna-os-mcp-server",
      "purpose": "This executable is for the local acceptance run only.",
      "purpose_th": "This executable is for the local acceptance run only.",
      "exports": [],
      "status": "active"
    },
    "dna-os-mcp-server/src/oauth.ts": {
      "owner": "dna-os-mcp-server",
      "layer": "dna-os-mcp-server",
      "purpose": "OAuth 2.0 authentication middleware for Remote MCP server.",
      "purpose_th": "OAuth 2.0 authentication middleware for Remote MCP server.",
      "exports": [
        "OAuthConfig",
        "generateAuthorizationUrl",
        "getOAuthMetadata",
        "handleAuthorizeRequest",
        "handleTokenRequest",
        "loadOAuthConfig",
        "mountOAuthEndpoints",
        "startTokenCleanup",
        "validateAccessToken"
      ],
      "status": "active"
    },
    "dna-os-mcp-server/src/index-https.ts": {
      "owner": "dna-os-mcp-server",
      "layer": "dna-os-mcp-server",
      "purpose": "HTTPS version of the Streamable HTTP transport entrypoint.",
      "purpose_th": "HTTPS version of the Streamable HTTP transport entrypoint.",
      "exports": [
        "startHttpsServer"
      ],
      "status": "active",
      "entry_point": true
    },
    "core/public-surface/catalog.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "PUBLIC SURFACE CATALOG — ตัว projector เดียวที่แปลงทะเบียนจริงของระบบ",
      "purpose_th": "PUBLIC SURFACE CATALOG — ตัว projector เดียวที่แปลงทะเบียนจริงของระบบ",
      "exports": [
        "PublicCatalog",
        "PublicCommand",
        "RouteMapEntry",
        "TierId",
        "buildPublicCatalog",
        "buildRouteMap"
      ],
      "status": "active"
    },
    "core/config/workspace-tool-settings.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "อ่านรายการเครื่องมือของบัญชีนี้ (คืน [] เมื่อยังไม่เคยบันทึก/อ่านไม่ได้)",
      "purpose_th": "อ่านรายการเครื่องมือของบัญชีนี้ (คืน [] เมื่อยังไม่เคยบันทึก/อ่านไม่ได้)",
      "exports": [
        "WORKSPACE_TOOL_SELECTION_PREFIX",
        "loadWorkspaceToolSelection",
        "saveWorkspaceToolSelection",
        "workspaceToolSelectionKey"
      ],
      "status": "active"
    },
    "core/auth/workspaceOwner.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "Workspace owner predicate: checks the env-provided owner profile id against the authenticated user.",
      "purpose_th": "Workspace owner predicate: checks the env-provided owner profile id against the authenticated user.",
      "exports": [
        "isWorkspaceOwner"
      ],
      "status": "active"
    },
    "core/auth/tenantApiPolicy.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "TENANT API POLICY — pure gate สำหรับ Admin API ที่อ่าน/เขียนข้อมูลธุรกิจ",
      "purpose_th": "TENANT API POLICY — pure gate สำหรับ Admin API ที่อ่าน/เขียนข้อมูลธุรกิจ",
      "exports": [
        "TenantApiDecision",
        "decideTenantApi",
        "isBusinessApiPath"
      ],
      "status": "active"
    },
    "core/auth/surfacePolicy.ts": {
      "owner": "core",
      "layer": "core",
      "purpose": "SURFACE / CAPABILITY-ACTION POLICY — the API + runtime half of the",
      "purpose_th": "SURFACE / CAPABILITY-ACTION POLICY — the API + runtime half of the",
      "exports": [
        "SURFACE_COOKIE",
        "SandboxDefinition",
        "SandboxId",
        "SurfaceDecision",
        "SurfaceId",
        "decideSandboxCommand",
        "decideSurfaceAction",
        "resolveSurface",
        "surfaceForPagePath"
      ],
      "status": "active"
    },
    "components/finance/BankStatementTab.tsx": {
      "owner": "components",
      "layer": "components",
      "purpose": "BankStatementTab (DNAOS-FINANCE-001 — bank_statement_only)",
      "purpose_th": "BankStatementTab (DNAOS-FINANCE-001 — bank_statement_only)",
      "exports": [
        "BankStatementTab"
      ],
      "status": "active"
    },
    "app/workspace/systemRuns.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "One stored pipeline event, read back from the existing business_events log.",
      "purpose_th": "One stored pipeline event, read back from the existing business_events log.",
      "exports": [
        "SYSTEM_STEP_LABEL",
        "SystemRun",
        "SystemRunEvent",
        "threadsFromSystemRuns"
      ],
      "status": "active"
    },
    "app/workspace/inbox.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "UNIFIED INBOX — INTERFACE CONTRACT (UI-only)",
      "purpose_th": "UNIFIED INBOX — INTERFACE CONTRACT (UI-only)",
      "exports": [
        "ContactLifecycleStatus",
        "HeldLinePhoto",
        "INBOX_CHANNELS",
        "InboxChannel",
        "InboxChannelId",
        "InboxMessage",
        "InboxSeenMap",
        "InboxSourceEvent",
        "InboxThread",
        "StoredInboxConversation",
        "StoredInboxMessage",
        "WORKSPACE_HISTORY_DAYS",
        "contactStatusLabel",
        "currentLinePhoto",
        "formatInboxTime",
        "formatMessageTime",
        "lineContactKey",
        "loadWorkspaceHistory",
        "readInboxSeen",
        "storedInboxMessage",
        "storedInboxThread",
        "threadsFromEvents",
        "totalUnread",
        "unreadCount",
        "workspaceHistoryWindow",
        "writeInboxSeen"
      ],
      "status": "active"
    },
    "app/workspace/Tooltip.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Tooltip มาตรฐานกลางของ Workspace (owner 2026-12-02)",
      "purpose_th": "Tooltip มาตรฐานกลางของ Workspace (owner 2026-12-02)",
      "exports": [
        "TOOLTIP_CSS",
        "TooltipLayer"
      ],
      "status": "active"
    },
    "app/workspace/ToolPanel.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "ToolPanel — กรอบมาตรฐานของ \"พื้นที่แสดงผลเครื่องมือ\" (Plugin) ที่เปิดภายใน Workspace",
      "purpose_th": "ToolPanel — กรอบมาตรฐานของ \"พื้นที่แสดงผลเครื่องมือ\" (Plugin) ที่เปิดภายใน Workspace",
      "exports": [
        "TOOL_SURFACE_CSS",
        "ToolCloseButton",
        "ToolPanel"
      ],
      "status": "active"
    },
    "app/workspace/SettingsSidebar.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "SettingsSidebar — หน้าตั้งค่าของ Workspace เดียว",
      "purpose_th": "SettingsSidebar — หน้าตั้งค่าของ Workspace เดียว",
      "exports": [
        "SettingsSidebar",
        "WorkspaceAccountProfile"
      ],
      "status": "active"
    },
    "app/workspace/InboxSidebar.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "InboxSidebar — Sidebar ด้านซ้ายของ Workspace (UI-only)",
      "purpose_th": "InboxSidebar — Sidebar ด้านซ้ายของ Workspace (UI-only)",
      "exports": [
        "InboxSidebar"
      ],
      "status": "active"
    },
    "app/workspace/DesktopWorkspaceShell.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Presentation-only macOS desktop workspace. Business pages continue to run",
      "purpose_th": "Presentation-only macOS desktop workspace. Business pages continue to run",
      "exports": [
        "DesktopWorkspaceShell"
      ],
      "status": "active"
    },
    "app/workspace/BusinessSidebar.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "BusinessSidebar — ฝั่งขวาของ Workspace เดียว",
      "purpose_th": "BusinessSidebar — ฝั่งขวาของ Workspace เดียว",
      "exports": [
        "BusinessSidebar"
      ],
      "status": "active"
    },
    "app/plugins/workspaceTools.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "WORKSPACE TOOL REGISTRY — รายการเครื่องมือภายใน DNA OS (static, UI-only)",
      "purpose_th": "WORKSPACE TOOL REGISTRY — รายการเครื่องมือภายใน DNA OS (static, UI-only)",
      "exports": [
        "WORKSPACE_TOOLS",
        "WORKSPACE_TOOL_GROUPS",
        "WorkspaceTool",
        "WorkspaceToolGroup",
        "WorkspaceToolGroupId",
        "WorkspaceToolIcon"
      ],
      "status": "active"
    },
    "app/plugins/toolSelection.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Per-account Workspace tool selection.",
      "purpose_th": "Per-account Workspace tool selection.",
      "exports": [
        "TOOL_SELECTION_EVENT",
        "fetchSelectedTools",
        "readSelectedTools",
        "saveSelectedTools",
        "toolSelectionKey"
      ],
      "status": "active"
    },
    "app/plugins/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "/plugins — DNA OS Business & Economic Plugin Directory (สาธารณะ)",
      "purpose_th": "/plugins — DNA OS Business & Economic Plugin Directory (สาธารณะ)",
      "exports": [
        "PluginsDirectoryPage",
        "metadata"
      ],
      "status": "active"
    },
    "app/plugins/catalog.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "BUSINESS & ECONOMIC PLUGIN DIRECTORY — ข้อมูลแค็ตตาล็อก (static, UI-only)",
      "purpose_th": "BUSINESS & ECONOMIC PLUGIN DIRECTORY — ข้อมูลแค็ตตาล็อก (static, UI-only)",
      "exports": [
        "BUSINESS_DIRECTORY",
        "BusinessDirectoryEntry",
        "CATEGORY_BY_ID",
        "ConnectionChannel",
        "DIRECTORY_CATEGORIES",
        "DirectoryCategory",
        "DirectoryDocLink",
        "PluginCategoryId"
      ],
      "status": "active"
    },
    "app/plugins/BusinessDirectory.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "BusinessDirectory — UI ของ DNA OS Plugin Directory (สาธารณะ)",
      "purpose_th": "BusinessDirectory — UI ของ DNA OS Plugin Directory (สาธารณะ)",
      "exports": [
        "BusinessDirectory"
      ],
      "status": "active"
    },
    "app/ai-shop/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "AI Shop page (Next.js page) — renders the AiShopConversation component.",
      "purpose_th": "AI Shop page (Next.js page) — renders the AiShopConversation component.",
      "exports": [
        "AiShopPage"
      ],
      "status": "active"
    },
    "app/ai-shop/AiShopConversation.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "AI Shop conversation client component (listings and orders).",
      "purpose_th": "AI Shop conversation client component (listings and orders).",
      "exports": [
        "AiShopConversation"
      ],
      "status": "active"
    },
    "supabase/functions/_shared/line-send.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "The ONE LINE Messaging API send path for every Edge engine.",
      "purpose_th": "The ONE LINE Messaging API send path for every Edge engine.",
      "exports": [
        "LineSendOptions",
        "LineSendResult",
        "sendLineNotify",
        "sendLinePush",
        "sendLineReply"
      ],
      "status": "active"
    },
    "supabase/functions/_shared/core-event.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Provider-neutral event envelope for the DNA OS core queue (schema 1.0.0).",
      "purpose_th": "Provider-neutral event envelope for the DNA OS core queue (schema 1.0.0).",
      "exports": [
        "CoreEventEnvelope",
        "isCoreEventEnvelope"
      ],
      "status": "active"
    },
    "supabase/functions/_shared/contact-state.ts": {
      "owner": "supabase",
      "layer": "supabase",
      "purpose": "Deno half of the channel contact lifecycle / send gate.",
      "purpose_th": "Deno half of the channel contact lifecycle / send gate.",
      "exports": [
        "ContactStatus",
        "LineSendAccount",
        "SendPermission",
        "applyContactState",
        "contactStatusLabel",
        "getChannelSendPermission",
        "getLineSendPermission",
        "resolveLineAccountForSend"
      ],
      "status": "active"
    },
    "engines/integration-gateway/adapters/kodchat.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Kod Chat Bot API v1 adapter. Provider contract verified against",
      "purpose_th": "Kod Chat Bot API v1 adapter. Provider contract verified against",
      "exports": [
        "KodChatAdapterResponse",
        "KodChatCredentials",
        "KodChatErrorCode",
        "KodChatRecipient",
        "KodChatSendConfig",
        "KodChatWebhookConfig",
        "KodChatWebhookRegistrationConfig",
        "kodChatCoreEvents",
        "normalizeKodChatWebhook",
        "registerKobChatWebhook",
        "sendMessage",
        "verifyKodChatWebhookSignature"
      ],
      "status": "active"
    },
    "engines/connectors/providers/kodchat.ts": {
      "owner": "engines",
      "layer": "engines",
      "purpose": "Connect Core contract for Kod Chat.",
      "purpose_th": "Connect Core contract for Kod Chat.",
      "exports": [
        "kodchatConnectContract"
      ],
      "status": "active"
    },
    "app/workspace/usage/usageContract.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "USAGE REGISTRY — INTERFACE CONTRACT (UI-only, 2026-12-02)",
      "purpose_th": "USAGE REGISTRY — INTERFACE CONTRACT (UI-only, 2026-12-02)",
      "exports": [
        "USAGE_CATEGORY_LABEL",
        "USAGE_COLUMNS",
        "USAGE_PRIVACY_RULES",
        "UsageColumn",
        "UsageMetric",
        "UsageRecord",
        "UsageServiceCategory",
        "UsageSnapshot",
        "emptyUsage",
        "formatBytes",
        "formatCompute",
        "formatDuration",
        "formatThb",
        "formatTokens",
        "sumMeasurements",
        "summarizeUsage"
      ],
      "status": "active"
    },
    "app/workspace/usage/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "/workspace/usage — ประวัติการใช้งานและปริมาณทรัพยากรของแต่ละบัญชี",
      "purpose_th": "/workspace/usage — ประวัติการใช้งานและปริมาณทรัพยากรของแต่ละบัญชี",
      "exports": [
        "UsagePage",
        "dynamic"
      ],
      "status": "active"
    },
    "app/workspace/usage/accountUsage.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Account usage reader: reads attachment files, account usage and usage snapshots for the usage contract.",
      "purpose_th": "Account usage reader: reads attachment files, account usage and usage snapshots for the usage contract.",
      "exports": [
        "readAccountUsage"
      ],
      "status": "active"
    },
    "app/workspace/usage/UsageScreen.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "UsageScreen — ประวัติการใช้งานและปริมาณทรัพยากรของแต่ละบัญชี (UI-only)",
      "purpose_th": "UsageScreen — ประวัติการใช้งานและปริมาณทรัพยากรของแต่ละบัญชี (UI-only)",
      "exports": [
        "UsageScreen"
      ],
      "status": "active"
    },
    "app/workspace/plugins/platformSpecs.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Connection settings — field requirements per messaging platform.",
      "purpose_th": "Connection settings — field requirements per messaging platform.",
      "exports": [
        "ACCOUNT_SETTINGS_PROVIDERS",
        "AccountSettingsProvider",
        "CONNECTION_FIELDS",
        "ConnectionFieldSpec",
        "KOB_CHAT_DOCS",
        "LINE_CONSOLE",
        "LINE_WEBHOOK_DOCS",
        "META_APPS",
        "PLATFORM_LABEL",
        "PLATFORM_NOTES",
        "PLATFORM_SETUP",
        "PLATFORM_WEBHOOK_PATH",
        "PlatformId",
        "TIKTOK_DEVELOPERS"
      ],
      "status": "active"
    },
    "app/workspace/plugins/gmailSpecs.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Gmail plugin — คำอธิบายการเชื่อมต่อ/ขอบเขตข้อมูล/เส้นทางประมวลผล (UI + route ใช้ร่วมกัน)",
      "purpose_th": "Gmail plugin — คำอธิบายการเชื่อมต่อ/ขอบเขตข้อมูล/เส้นทางประมวลผล (UI + route ใช้ร่วมกัน)",
      "exports": [
        "GMAIL_DOWNSTREAM",
        "GMAIL_NOTES",
        "GMAIL_PROCESSING",
        "GMAIL_PROVIDER",
        "GMAIL_SCOPES",
        "GMAIL_SETUP_STEPS",
        "GMAIL_SILOS",
        "GmailConnectionView",
        "GmailDataScope",
        "GmailDownstream",
        "GmailOAuthAppConfig",
        "GmailProcessingStage",
        "GmailSiloTarget"
      ],
      "status": "active"
    },
    "app/workspace/plugins/connectionGuides.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Connection guides data: guide entries (labels, actions, steps) for each integration.",
      "purpose_th": "Connection guides data: guide entries (labels, actions, steps) for each integration.",
      "exports": [
        "ConnectionGuide",
        "PLATFORM_CONNECTION_USE",
        "WORK_GUIDES"
      ],
      "status": "active"
    },
    "app/workspace/plugins/PlatformConnectionForm.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Owner-scoped settings form for Facebook Page / TikTok.",
      "purpose_th": "Owner-scoped settings form for Facebook Page / TikTok.",
      "exports": [
        "PlatformConnectionForm"
      ],
      "status": "active"
    },
    "app/workspace/plugins/LineOAForm.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Line OA form component (LINE out-of-app connection form).",
      "purpose_th": "Line OA form component (LINE out-of-app connection form).",
      "exports": [
        "LineOAForm"
      ],
      "status": "active"
    },
    "app/workspace/plugins/KodchatForm.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Kodchat form component (Kob Chat connection form).",
      "purpose_th": "Kodchat form component (Kob Chat connection form).",
      "exports": [
        "KodchatForm"
      ],
      "status": "active"
    },
    "app/workspace/plugins/GmailConnectionForm.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Gmail plugin settings (Workspace) — ใช้ OAuth/Connector lifecycle เดิมทั้งหมด",
      "purpose_th": "Gmail plugin settings (Workspace) — ใช้ OAuth/Connector lifecycle เดิมทั้งหมด",
      "exports": [
        "GmailConnectionForm"
      ],
      "status": "active"
    },
    "app/workspace/plugins/ConnectionActions.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Connection actions: CopyConnectionValue button component.",
      "purpose_th": "Connection actions: CopyConnectionValue button component.",
      "exports": [
        "CheckMapCoordinates",
        "CopyConnectionValue",
        "ErpReadCheck"
      ],
      "status": "active"
    },
    "app/workspace/account/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Workspace account page (Next.js page wrapping the account data surface).",
      "purpose_th": "Workspace account page (Next.js page wrapping the account data surface).",
      "exports": [
        "WorkspaceAccountPage",
        "dynamic"
      ],
      "status": "active"
    },
    "app/workspace/account/DocumentLibrary.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Document library client component (document list with viewer and preview).",
      "purpose_th": "Document library client component (document list with viewer and preview).",
      "exports": [
        "DocumentLibrary"
      ],
      "status": "active"
    },
    "app/api/ai-shop/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "The preview uses the isolated Supabase stack, including its buyer auth.",
      "purpose_th": "The preview uses the isolated Supabase stack, including its buyer auth.",
      "exports": [
        "GET",
        "POST"
      ],
      "status": "active"
    },
    "app/account/settings/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Account settings page (Next.js page with auth gate).",
      "purpose_th": "Account settings page (Next.js page with auth gate).",
      "exports": [
        "AccountSettingsPage"
      ],
      "status": "active"
    },
    "app/account/settings/BusinessSettingsForm.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Business settings form client component.",
      "purpose_th": "Business settings form client component.",
      "exports": [
        "BusinessSettingsForm"
      ],
      "status": "active"
    },
    "app/account/settings/AccountSettingsForm.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Account settings form client component.",
      "purpose_th": "Account settings form client component.",
      "exports": [
        "AccountSettingsForm"
      ],
      "status": "active"
    },
    "app/account/notifications/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Account notifications page (wraps the admin notifications page).",
      "purpose_th": "Account notifications page (wraps the admin notifications page).",
      "exports": [
        "AccountNotificationsPage"
      ],
      "status": "active"
    },
    "app/account/line-oa/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "/account/line-oa — LINE OA Settings ของบัญชีที่กำลังใช้งาน (read-only)",
      "purpose_th": "/account/line-oa — LINE OA Settings ของบัญชีที่กำลังใช้งาน (read-only)",
      "exports": [
        "LineOaSettingsPage"
      ],
      "status": "active"
    },
    "app/account/finance/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "/account/finance — เปิดหน้าจอการเงินเดิม (FinanceWorkspace) ผ่านบัญชีปัจจุบัน",
      "purpose_th": "/account/finance — เปิดหน้าจอการเงินเดิม (FinanceWorkspace) ผ่านบัญชีปัจจุบัน",
      "exports": [
        "AccountFinancePage"
      ],
      "status": "active"
    },
    "app/account/roles/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "/account/roles — เปิดหน้าจอ Role Mapping เดิมผ่านบัญชีปัจจุบัน",
      "purpose_th": "/account/roles — เปิดหน้าจอ Role Mapping เดิมผ่านบัญชีปัจจุบัน",
      "exports": [
        "AccountRolesPage"
      ],
      "status": "active"
    },
    "app/account/partners/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Account partners page (wraps the admin partners page).",
      "purpose_th": "Account partners page (wraps the admin partners page).",
      "exports": [
        "AccountPartnersPage"
      ],
      "status": "active"
    },
    "app/account/documents/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Account documents page (wraps the admin documents page).",
      "purpose_th": "Account documents page (wraps the admin documents page).",
      "exports": [
        "AccountDocumentsPage"
      ],
      "status": "active"
    },
    "app/account/debt-tracking/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "/account/debt-tracking — เปิดหน้าจอติดตามหนี้เดิม (DebtTrackingManager) ผ่าน",
      "purpose_th": "/account/debt-tracking — เปิดหน้าจอติดตามหนี้เดิม (DebtTrackingManager) ผ่าน",
      "exports": [
        "AccountDebtTrackingPage"
      ],
      "status": "active"
    },
    "app/admin/rules/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "/admin/rules — EVENT-DRIVEN RULES ENGINE (owner, 2026-11-10).",
      "purpose_th": "/admin/rules — EVENT-DRIVEN RULES ENGINE (owner, 2026-11-10).",
      "exports": [
        "RulesPage"
      ],
      "status": "active"
    },
    "app/account/create-document/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Account create-document page (wraps DocumentBuilder create mode).",
      "purpose_th": "Account create-document page (wraps DocumentBuilder create mode).",
      "exports": [
        "Page"
      ],
      "status": "active"
    },
    "app/admin/roles/page.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "/admin/roles — USER ROLE MAPPING (owner, 2026-11-10).",
      "purpose_th": "/admin/roles — USER ROLE MAPPING (owner, 2026-11-10).",
      "exports": [
        "RolesPage"
      ],
      "status": "active"
    },
    "app/admin/pits/layout.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "OWNER LOCK — VERIFIED UI",
      "purpose_th": "OWNER LOCK — VERIFIED UI",
      "exports": [
        "PitsLayout"
      ],
      "status": "active"
    },
    "app/admin/documents/layout.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "OWNER LOCK — VERIFIED UI",
      "purpose_th": "OWNER LOCK — VERIFIED UI",
      "exports": [
        "DocumentsLayout"
      ],
      "status": "active"
    },
    "app/admin/finance/layout.tsx": {
      "owner": "app",
      "layer": "app",
      "purpose": "Admin finance layout (Next.js layout with CSS scope rules).",
      "purpose_th": "Admin finance layout (Next.js layout with CSS scope rules).",
      "exports": [
        "FinanceLayout"
      ],
      "status": "active"
    },
    "app/api/workspace/system-runs/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Workspace system-runs route (Next.js route handler).",
      "purpose_th": "Workspace system-runs route (Next.js route handler).",
      "exports": [
        "GET",
        "POST",
        "dynamic",
        "runtime"
      ],
      "status": "active"
    },
    "app/api/workspace/send/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Workspace send route (Next.js route handler for the LINE send action).",
      "purpose_th": "Workspace send route (Next.js route handler for the LINE send action).",
      "exports": [
        "POST",
        "dynamic",
        "runtime"
      ],
      "status": "active"
    },
    "app/api/workspace/messages/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Workspace messages route (Next.js route handler).",
      "purpose_th": "Workspace messages route (Next.js route handler).",
      "exports": [
        "GET",
        "dynamic",
        "runtime"
      ],
      "status": "active"
    },
    "app/api/workspace/messages/legacyLineArchive.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "The owner confirmed DNAOS was the only LINE OA receiving this historical dataset.",
      "purpose_th": "The owner confirmed DNAOS was the only LINE OA receiving this historical dataset.",
      "exports": [
        "hasLegacyArchiveInboundEvidence",
        "readCurrentLineAvatar",
        "readLegacyLineArchive",
        "resolveCanonicalLineRecipient"
      ],
      "status": "active"
    },
    "app/api/workspace/media/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Workspace media route (Next.js route handler).",
      "purpose_th": "Workspace media route (Next.js route handler).",
      "exports": [
        "GET",
        "dynamic",
        "runtime"
      ],
      "status": "active"
    },
    "app/api/workspace/document-library/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "preview image and PDF resolve from the SAME document_version_id",
      "purpose_th": "preview image and PDF resolve from the SAME document_version_id",
      "exports": [
        "GET",
        "dynamic",
        "runtime"
      ],
      "status": "active"
    },
    "app/api/workspace/recent/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Workspace recent route (Next.js route handler).",
      "purpose_th": "Workspace recent route (Next.js route handler).",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/workspace/account-file/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Opens one stored object only if the authenticated session user provably owns",
      "purpose_th": "Opens one stored object only if the authenticated session user provably owns",
      "exports": [
        "GET",
        "dynamic",
        "runtime"
      ],
      "status": "active"
    },
    "app/api/workspace/account-data/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "ACCOUNT-DATA-BINDING",
      "purpose_th": "ACCOUNT-DATA-BINDING",
      "exports": [
        "GET",
        "dynamic",
        "runtime"
      ],
      "status": "active"
    },
    "app/api/v1/route-map/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET /api/v1/route-map",
      "purpose_th": "GET /api/v1/route-map",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/v1/discovery/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET /api/v1/discovery",
      "purpose_th": "GET /api/v1/discovery",
      "exports": [
        "GET"
      ],
      "status": "active"
    },
    "app/api/identity/link/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "PATCH /api/identity/link",
      "purpose_th": "PATCH /api/identity/link",
      "exports": [
        "PATCH"
      ],
      "status": "active"
    },
    "app/api/chat/_lib/systemInfoResult.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "SYSTEM INFO RESULT — คำถาม \"เกี่ยวกับ DNA OS เอง\" (questionFrame topic = \"system-info\")",
      "purpose_th": "SYSTEM INFO RESULT — คำถาม \"เกี่ยวกับ DNA OS เอง\" (questionFrame topic = \"system-info\")",
      "exports": [
        "systemInfoResult"
      ],
      "status": "active"
    },
    "app/api/chat/_lib/systemGuideResult.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "SYSTEM GUIDE RESULT — คำถาม \"DNA OS คือระบบอะไร / ระบบทำอะไรได้บ้าง / ตั้งค่าที่ไหน\"",
      "purpose_th": "SYSTEM GUIDE RESULT — คำถาม \"DNA OS คือระบบอะไร / ระบบทำอะไรได้บ้าง / ตั้งค่าที่ไหน\"",
      "exports": [
        "SYSTEM_GUIDE_TEXT",
        "systemGuideResult"
      ],
      "status": "active"
    },
    "app/api/chat/_lib/questionPlan.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "QUESTION PLAN — ประสานหลายเครื่องยนต์เดิมสำหรับคำถามที่มีหลายองค์ประกอบ",
      "purpose_th": "QUESTION PLAN — ประสานหลายเครื่องยนต์เดิมสำหรับคำถามที่มีหลายองค์ประกอบ",
      "exports": [
        "ComponentRead",
        "ComponentStatus",
        "CoverageReport",
        "PlanContext",
        "runQuestionPlan"
      ],
      "status": "active"
    },
    "app/api/chat/_lib/questionFrame.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "QUESTION FRAME — แกะความหมายทั้งประโยคก่อนเลือก capability (owner 2026-12-09):",
      "purpose_th": "QUESTION FRAME — แกะความหมายทั้งประโยคก่อนเลือก capability (owner 2026-12-09):",
      "exports": [
        "CapabilityVerdict",
        "ParsedQuestion",
        "QuestionComponent",
        "QuestionFrame",
        "QuestionTopic",
        "capabilityCanAnswer",
        "hasQuestionPhrase",
        "isFinanceFrame",
        "looksLikeSystemQuestion",
        "parseQuestion",
        "parseQuestionFrame",
        "splitQuestionClauses"
      ],
      "status": "active"
    },
    "app/api/chat/_lib/partnerDossierResult.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "partnerDossierResult — ผู้เรียก/ตัวประกอบ (producer) เพียงตัวเดียวของ",
      "purpose_th": "partnerDossierResult — ผู้เรียก/ตัวประกอบ (producer) เพียงตัวเดียวของ",
      "exports": [
        "AllocationReadRow",
        "DebtReadRow",
        "PartnerDossierResultInput",
        "RelationshipReadPayload",
        "partnerDossierFromReads"
      ],
      "status": "active"
    },
    "app/api/chat/_lib/entityLookup.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "ENTITY LOOKUP (non-AI) — ตอบคำถามสั้น ๆ ที่เป็นชื่อบุคคล/นิติบุคคล/ชื่อ LINE/",
      "purpose_th": "ENTITY LOOKUP (non-AI) — ตอบคำถามสั้น ๆ ที่เป็นชื่อบุคคล/นิติบุคคล/ชื่อ LINE/",
      "exports": [
        "entityLookupResult"
      ],
      "status": "active"
    },
    "app/api/chat/_lib/connectionPanelResult.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "connectionPanelResult — คำถามเรื่อง \"เชื่อมต่อ / ตั้งค่า / วิธีใช้บริการ\" ใน",
      "purpose_th": "connectionPanelResult — คำถามเรื่อง \"เชื่อมต่อ / ตั้งค่า / วิธีใช้บริการ\" ใน",
      "exports": [
        "connectionPanelBlocks"
      ],
      "status": "active"
    },
    "app/api/chat/_lib/businessCommand.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "BUSINESS COMMAND (non-AI) — คำสั่งธุรกิจที่เดิมพาผู้ใช้ ออกจาก Workspace ไปยัง",
      "purpose_th": "BUSINESS COMMAND (non-AI) — คำสั่งธุรกิจที่เดิมพาผู้ใช้ ออกจาก Workspace ไปยัง",
      "exports": [
        "businessCommandResult"
      ],
      "status": "active"
    },
    "app/api/chat/_lib/accountFinance.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "ACCOUNT FINANCE READER (Workspace chat, owner 2026-12-09) — อ่านข้อมูลการเงิน",
      "purpose_th": "ACCOUNT FINANCE READER (Workspace chat, owner 2026-12-09) — อ่านข้อมูลการเงิน",
      "exports": [
        "AccountFinanceOutcome",
        "accountFinanceResult"
      ],
      "status": "active"
    },
    "app/api/admin/rules/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "/api/admin/rules — EVENT-DRIVEN RULES.",
      "purpose_th": "/api/admin/rules — EVENT-DRIVEN RULES.",
      "exports": [
        "GET",
        "PATCH",
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/roles/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "/api/admin/roles — USER ROLE MAPPING.",
      "purpose_th": "/api/admin/roles — USER ROLE MAPPING.",
      "exports": [
        "DELETE",
        "GET",
        "PATCH",
        "POST"
      ],
      "status": "active"
    },
    "app/api/account/settings/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Account settings route (Next.js route handler).",
      "purpose_th": "Account settings route (Next.js route handler).",
      "exports": [
        "GET",
        "PATCH"
      ],
      "status": "active"
    },
    "app/api/account/line/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "GET /api/account/line — อ่านการตั้งค่า LINE OA ที่ผูกกับบัญชีปัจจุบัน",
      "purpose_th": "GET /api/account/line — อ่านการตั้งค่า LINE OA ที่ผูกกับบัญชีปัจจุบัน",
      "exports": [
        "GET",
        "POST"
      ],
      "status": "active"
    },
    "app/api/account/tool-selection/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "รายการเครื่องมือที่บัญชีนี้เลือกเปิดใช้ — เก็บใน app_configs",
      "purpose_th": "รายการเครื่องมือที่บัญชีนี้เลือกเปิดใช้ — เก็บใน app_configs",
      "exports": [
        "GET",
        "PUT"
      ],
      "status": "active"
    },
    "app/api/account/avatar/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Owner-scoped avatar storage for /account/settings.",
      "purpose_th": "Owner-scoped avatar storage for /account/settings.",
      "exports": [
        "DELETE",
        "GET",
        "POST"
      ],
      "status": "active"
    },
    "app/api/account/identity/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Account identity route (Next.js route handler).",
      "purpose_th": "Account identity route (Next.js route handler).",
      "exports": [
        "GET",
        "PATCH"
      ],
      "status": "active"
    },
    "app/api/workspace/system-runs/_lib/systemRunStore.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "DNA OS system-run log.",
      "purpose_th": "DNA OS system-run log.",
      "exports": [
        "SYSTEM_RUN_EVENT_TYPE",
        "SYSTEM_RUN_TITLE_PREFIX",
        "SystemRun",
        "SystemRunEvent",
        "SystemRunEventInput",
        "SystemRunStatus",
        "SystemRunStep",
        "appendSystemRunEvent",
        "listSystemRuns",
        "newSystemRunId",
        "setSystemRunState"
      ],
      "status": "active"
    },
    "app/api/workspace/system-runs/_lib/runQuotationProcess.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "ONE real process: a received material request → resource match → price →",
      "purpose_th": "ONE real process: a received material request → resource match → price →",
      "exports": [
        "runQuotationProcess"
      ],
      "status": "active"
    },
    "app/api/workspace/document-library/_lib/documentTypes.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "DOCUMENT LIBRARY — type-name resolution only.",
      "purpose_th": "DOCUMENT LIBRARY — type-name resolution only.",
      "exports": [
        "resolveDocumentTypeLabel"
      ],
      "status": "active"
    },
    "app/api/workspace/connectors/kodchat/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Per-account callback: one URL per connected bot, so the signature check and",
      "purpose_th": "Per-account callback: one URL per connected bot, so the signature check and",
      "exports": [
        "GET",
        "POST",
        "dynamic",
        "runtime"
      ],
      "status": "active"
    },
    "app/api/workspace/connections/gmail/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Read or reuse the existing Gmail connector owned by the signed-in account.",
      "purpose_th": "Read or reuse the existing Gmail connector owned by the signed-in account.",
      "exports": [
        "GET",
        "POST",
        "dynamic",
        "runtime"
      ],
      "status": "active"
    },
    "app/api/workspace/connections/[provider]/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Workspace connections dynamic route handler.",
      "purpose_th": "Workspace connections dynamic route handler.",
      "exports": [
        "GET",
        "POST",
        "dynamic",
        "runtime"
      ],
      "status": "active"
    },
    "app/api/gateway/observe/kodchat/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "POST /api/gateway/observe/kodchat?account=<external_account_id>",
      "purpose_th": "POST /api/gateway/observe/kodchat?account=<external_account_id>",
      "exports": [
        "POST",
        "dynamic",
        "runtime"
      ],
      "status": "active"
    },
    "app/api/admin/rules/run/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "/api/admin/rules/run — evaluate the rulebook for ONE event.",
      "purpose_th": "/api/admin/rules/run — evaluate the rulebook for ONE event.",
      "exports": [
        "POST"
      ],
      "status": "active"
    },
    "app/api/admin/connectors/[id]/kodchat-webhook/route.ts": {
      "owner": "app",
      "layer": "app",
      "purpose": "Register DNA OS's Kod Chat callback URL on a connected/enabled bot.",
      "purpose_th": "Register DNA OS's Kod Chat callback URL on a connected/enabled bot.",
      "exports": [
        "POST"
      ],
      "status": "active"
    }
  },
  "excluded": [
    "next-env.d.ts"
  ],
  "retired": [
    {
      "path": "components/documents/FileUpload.tsx",
      "retired_at": "2026-09-22T20:51:04.335Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "stale",
      "purpose_th": "วิดเจ็ตแนบไฟล์ใช้ซ้ำได้ — อัปโหลดผ่าน /api/admin/upload"
    },
    {
      "path": "components/landing/CapabilityPageShell.tsx",
      "retired_at": "2026-09-22T20:51:04.335Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "stale",
      "purpose_th": "Shell ส่วนหัว/ท้ายที่ใช้ร่วมกันในหน้า capability สาธารณะ"
    },
    {
      "path": "components/landing/CapabilitySkeleton.tsx",
      "retired_at": "2026-09-22T20:51:04.335Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "stale",
      "purpose_th": "Skeleton โหลดร่วมที่ทุกหน้า capability เรียกใช้"
    },
    {
      "path": "components/landing/CopyButton.tsx",
      "retired_at": "2026-09-22T20:51:04.335Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "stale",
      "purpose_th": "ปุ่ม copy-to-clipboard เล็กๆ ใช้ซ้ำได้ แยกออกมาให้หน้าแม่เป็น Server Component ได้"
    },
    {
      "path": "components/portal/PortalShell.tsx",
      "retired_at": "2026-09-22T20:51:04.335Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "stale",
      "purpose_th": "Shell กลางที่ทุก Portal ใช้ร่วมกัน — ต่างกันแค่ config ใน portals.json"
    },
    {
      "path": "components/ui-kit/IconRail.tsx",
      "retired_at": "2026-09-22T20:51:04.335Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "stale",
      "purpose_th": "แถบไอคอนซ้ายสุดแบบแอป LINE เลือกได้ทีละ 1 — layout primitive ใหม่ของ AppShell"
    },
    {
      "path": "components/ui-kit/ListColumn.tsx",
      "retired_at": "2026-09-22T20:51:04.335Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "stale",
      "purpose_th": "คอลัมน์รายการกลางแบบแอป LINE (ค้นหา+รายชื่อ+badge) — layout primitive ของ AppShell"
    },
    {
      "path": "components/ui-kit/AppShell.tsx",
      "retired_at": "2026-09-22T20:51:04.335Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "stale",
      "purpose_th": "ประกอบ IconRail+ListColumn+เนื้อหาหลักเป็นโครง 3 คอลัมน์ถาวรแบบ LINE — หน้าจริงหน้าแรกที่ใช้: line-customers"
    },
    {
      "path": "components/ui-kit/index.ts",
      "retired_at": "2026-09-22T20:51:04.335Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "stale",
      "purpose_th": "จุด export รวมของ UIKit — Window/Dock/AppShell/IconRail/ListColumn/ChatPanel ฯลฯ ธีมสว่างทั้งหมด รับข้อมูลผ่าน props ไม่ hardcode"
    },
    {
      "path": "components/ui-kit/EmptyState.tsx",
      "retired_at": "2026-09-22T20:51:04.335Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "stale",
      "purpose_th": "ส่วนหนึ่งของ UIKit — Shared empty-state placeholder used by every ui-kit content component"
    },
    {
      "path": "components/ui-kit/Inspector.tsx",
      "retired_at": "2026-09-22T20:51:04.335Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "stale",
      "purpose_th": "ส่วนหนึ่งของ UIKit — Key/value inspector panel, light theme"
    },
    {
      "path": "components/ui-kit/MapView.tsx",
      "retired_at": "2026-09-22T20:51:04.335Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "stale",
      "purpose_th": "ส่วนหนึ่งของ UIKit — Provider-agnostic marker grid, light theme"
    },
    {
      "path": "components/ui-kit/Window.tsx",
      "retired_at": "2026-09-22T20:51:04.335Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "stale",
      "purpose_th": "ส่วนหนึ่งของ UIKit — Shared frame every ui-kit content component wraps in — added variant window|panel 2026-07-11 for AppShell"
    },
    {
      "path": "components/ui-kit/ActionBar.tsx",
      "retired_at": "2026-09-22T20:51:04.335Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "stale",
      "purpose_th": "แถบปุ่มด้านล่างกระทู้แชต (GPS/เอกสาร/โทร/แนบไฟล์/ถาม AI) — ซ่อนตาราง Events/Documents ไว้หลังปุ่มตามที่เฮียขอ"
    },
    {
      "path": "styles/tokens/colors.ts",
      "retired_at": "2026-09-22T20:51:04.336Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "stale",
      "purpose_th": "Design Token สี — palette ดิบสำหรับธีม Enterprise Light / Developer Dark ใช้ผ่าน elevation.ts/typography.ts/semantic-colors.ts เท่านั้น"
    },
    {
      "path": "styles/tokens/elevation.ts",
      "retired_at": "2026-09-22T20:51:04.336Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "stale",
      "purpose_th": "Design Token ระบบชั้นความสูง (elevation) 5 ชั้น เป็น Tailwind class สำเร็จรูปต่อธีม"
    },
    {
      "path": "styles/tokens/semantic-colors.ts",
      "retired_at": "2026-09-22T20:51:04.336Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "stale",
      "purpose_th": "Design Token สีสถานะ (success/warning/error/info) โทน enterprise ต่อธีม แทนสีสดแบบ dashboard เกม"
    },
    {
      "path": "styles/tokens/typography.ts",
      "retired_at": "2026-09-22T20:51:04.336Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "stale",
      "purpose_th": "Design Token ตัวอักษร — สี heading/body/description และน้ำหนักฟอนต์ต่อธีม"
    },
    {
      "path": "styles/tokens/spacing.ts",
      "retired_at": "2026-09-22T20:51:04.336Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "stale",
      "purpose_th": "Design Token ระยะห่าง — จังหวะแนวตั้งและความกว้าง container ที่ใช้ร่วมกัน"
    },
    {
      "path": "styles/tokens/index.tsx",
      "retired_at": "2026-09-22T20:51:04.336Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "stale",
      "purpose_th": "Barrel export ของ Design Tokens พร้อม ThemeProvider/useTheme/ThemeToggle สลับธีม Enterprise Light / Developer Dark เก็บค่าไว้ที่ localStorage"
    },
    {
      "path": "components/workspace/boards/DashboardBoard.tsx",
      "retired_at": "2026-09-22T20:51:04.336Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "stale",
      "purpose_th": "Board แบบทั่วไป — แสดงผล RenderModel ใดก็ได้ที่ได้รับ ไม่รู้เนื้อหาธุรกิจ"
    },
    {
      "path": "components/workspace/boards/NotImplementedBoard.tsx",
      "retired_at": "2026-09-22T20:51:04.336Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "stale",
      "purpose_th": "Placeholder ที่บอกตรง ๆ ว่ายังไม่มี Presenter จริง — ไม่ปลอมเนื้อหา"
    },
    {
      "path": "components/nav/AppHeader.tsx",
      "retired_at": "2026-09-22T20:51:04.336Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "stale",
      "purpose_th": "Component กลางของ header หน้าเว็บ (Navigation redesign, 2026-07-16/17): เป็นเจ้าของปุ่ม Back/Home และลำดับมาตรฐาน (Back | Home | ชื่อหน้า | ปุ่มเฉพาะโมดูล) — แต่ละหน้าแอดมินส่งแค่ชื่อหน้ากับปุ่มของตัวเองเข้ามา แยกความรับผิดชอบ Navigation ออกจากเนื้อหาของโมดูลโดยโครงสร้าง"
    },
    {
      "path": "components/ui-kit/FlexPreview.tsx",
      "retired_at": "2026-09-22T20:51:04.336Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "stale",
      "purpose_th": "สร้างใหม่ 2026-07-24 (ไฟล์จริงเคย archive เป็น AK-018 หลัง session ก่อนลบทิ้งโดยไม่แก้ผู้เรียกใช้ — ดู registry/existence.json#archived_knowledge) แปลง LINE Flex JSON จริง (bubble/box/text/separator/button) เป็นการ์ดที่เห็นในหน้าจอควบคุม เหมือนที่ลูกค้าเห็นทุกประการ — owner ขอ: \"อยากให้มันเป็นรูปแบบเดียวกัน...การ์ด Template เดียวกัน ข้อมูลเดียวกัน\""
    },
    {
      "path": "components/nav/HomeBackBar.tsx",
      "retired_at": "2026-09-22T20:51:04.336Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "stale",
      "purpose_th": "แถบนำทางย้อนกลับ/หน้าหลัก (owner, 2026-07-30) — ความจำเป็นจริงที่เจอตอนห่อแอป admin เป็นหน้าต่าง Tauri (src-tauri/): ต่างจากแท็บเบราว์เซอร์ตรงที่ Tauri webview ไม่มีปุ่มย้อนกลับ ไม่มีแถบที่อยู่เว็บ ไม่มีอะไรให้กดนำทางเลยนอกจากที่หน้านั้นๆ มีเอง ความพยายามก่อนหน้า (2026-07-16) ใช้ overlay ลอยแล้วถูกยกเลิกวันเดียวกันเพราะบังเนื้อหาจริง (ดูประวัติใน app/admin/layout.tsx) ตัวนี้เรนเดอร์แบบ normal document flow (ไม่ลอย/absolute) กินพื้นที่จริงแล้วดันเนื้อหาลง จึงไม่มีทางไปบังอะไรได้เลย เชื่อมเข้า app/admin/layout.tsx ครั้งเดียว ทุกหน้า admin ได้แถบนี้หมด"
    },
    {
      "path": "app/playground/_components/ResultCard.tsx",
      "retired_at": "2026-09-22T20:51:04.336Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "stale",
      "purpose_th": "แสดงผลลัพธ์คำสั่งแบบอ่านง่าย"
    },
    {
      "path": "app/playground/_components/ConfirmationPreview.tsx",
      "retired_at": "2026-09-22T20:51:04.336Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "stale",
      "purpose_th": "preview คำสั่งที่ต้องยืนยัน Rule 72 พร้อมลิงก์ไปหน้า admin ไม่มีปุ่มยิงคำสั่ง"
    },
    {
      "path": "app/playground/_components/ClarifyingChoice.tsx",
      "retired_at": "2026-09-22T20:51:04.336Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "stale",
      "purpose_th": "แสดงตัวเลือกเมื่อระบบไม่แน่ใจ (ชื่อคนเท่านั้น ไม่แสดง UUID)"
    },
    {
      "path": "app/playground/_components/ChatMessageList.tsx",
      "retired_at": "2026-09-22T20:51:04.336Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "stale",
      "purpose_th": "แสดงประวัติข้อความแชทของ Playground"
    },
    {
      "path": "app/playground/_components/ChatInput.tsx",
      "retired_at": "2026-09-22T20:51:04.336Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "stale",
      "purpose_th": "ช่องพิมพ์ข้อความของ Playground"
    },
    {
      "path": "_b04c_e2e.ts",
      "retired_at": "2026-09-23T10:55:10.143Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "B-04C — gateway → canonical payment path, end-to-end over the real HTTP API (C01–C10)."
    },
    {
      "path": "_b04c_c08.ts",
      "retired_at": "2026-09-23T10:55:10.144Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "B-04C C08 — RPC unavailable must fail closed through the gateway (no legacy fallback)."
    },
    {
      "path": "scripts/lib/directDbMutationCensus.ts",
      "retired_at": "2026-09-23T15:14:22.214Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Direct-DB mutation census (BLOCK-1, owner 2026-09-23)."
    },
    {
      "path": "tmp/legacy-writer-scan.ts",
      "retired_at": "2026-09-24T06:10:27.420Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "TEMP discovery: multiline scan for direct WRITES to the two legacy identity tables"
    },
    {
      "path": "tmp/e2e-ocr/layer1.ts",
      "retired_at": "2026-09-24T13:17:37.492Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "E2E layer 1 (safe/local): fixture image → REAL window-executor Vision OCR →"
    },
    {
      "path": "tmp/cap-probe/generate-probe.ts",
      "retired_at": "2026-09-24T13:17:37.493Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "READ-ONLY capability probe: does generateDependencyGraph() write anything?"
    },
    {
      "path": "app/admin/architecture/page.tsx",
      "retired_at": "2026-09-25T06:24:20.626Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "หน้าแสดงรายการโมดูลทั้งหมดพร้อมสถานะ จาก module-registry.json — เครื่องมือนักพัฒนา"
    },
    {
      "path": "app/admin/build/page.tsx",
      "retired_at": "2026-09-25T06:24:20.627Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "หน้าแสดงสถานะ build ล่าสุด — เครื่องมือนักพัฒนา"
    },
    {
      "path": "app/admin/graph/page.tsx",
      "retired_at": "2026-09-25T06:24:20.627Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "หน้า redirect ไป /admin/system ตามแผนรวม 3 หน้าเป็นหน้าเดียว"
    },
    {
      "path": "app/admin/graph/ForceGraph3DView.tsx",
      "retired_at": "2026-09-25T06:24:20.627Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "มุมมองกราฟแรง 3 มิติของสถาปัตยกรรม (three.js) — แสดงกราฟความสัมพันธ์ของโมดูลจริงบนหน้า graph ของผู้ดูแล"
    },
    {
      "path": "app/admin/graph/GraphView.tsx",
      "retired_at": "2026-09-25T06:24:20.628Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "แสดงผลกราฟสถาปัตยกรรม (ForceGraph3DView) + inspector รายละเอียด node — เป็น implementation เดียวกับที่ app/admin/system/page.tsx เรียกใช้ ไม่ใช่กราฟตัวที่สอง"
    },
    {
      "path": "app/admin/system/page.tsx",
      "retired_at": "2026-09-25T06:24:20.628Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "หน้ารวม Build/Graph/Telemetry เป็นหน้าเดียว — canonical route ใหม่"
    },
    {
      "path": "app/admin/telemetry/page.tsx",
      "retired_at": "2026-09-25T06:24:20.629Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "หน้าจอ Real-Time 3D Telemetry เต็มจอ — เชื่อม Supabase Realtime (ai_tasks) ข้อมูลพังจริงจาก /api/governance และ latency จริง เปิดมาเจอเลยไม่ต้องคลิก/มีเมนูบัง"
    },
    {
      "path": "app/admin/system/page 2.tsx",
      "retired_at": "2026-09-25T06:24:20.630Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "ไฟล์สำเนาซ้ำของ macOS ('page 2') จาก app/admin/system/page.tsx — เก็บไว้ตามนโยบายห้ามลบใน registry/existence.json (AK-026) ไม่ถูก Next.js ใช้เป็นเส้นทางจริง (ชื่อไฟล์มีช่องว่าง)"
    },
    {
      "path": "app/workspace/_lib/partnerDisplayModel.ts",
      "retired_at": "2026-09-25T06:55:51.168Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "BUSINESS WORKSPACE — Company/Partner master → BusinessDisplayModel (SLICE-1)"
    },
    {
      "path": "app/workspace/_lib/connectDisplayModel.ts",
      "retired_at": "2026-09-25T06:55:51.169Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "BUSINESS WORKSPACE — Connect capabilities → BusinessDisplayModel"
    },
    {
      "path": "components/admin/SecretaryChat.tsx",
      "retired_at": "2026-09-25T16:37:52.644Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "คอมโพเนนต์แชทเลขา — หน้าแชทจริงที่ backed ด้วย AI gateway สำหรับฟีเจอร์เลขาฝั่งผู้ดูแล"
    },
    {
      "path": "app/admin/dashboard/page.tsx",
      "retired_at": "2026-09-25T16:37:52.645Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "แดชบอร์ดธุรกิจจริง — รายได้วันนี้/งานที่ทำอยู่/เอกสารค้าง (หน้าแรกที่ /admin redirect มา)"
    },
    {
      "path": "presentation/shell/navigation/HomeBackBar.tsx",
      "retired_at": "2026-10-06T09:04:33.062Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Owner request (2026-07-30): once wrapped in a native Tauri window, there's"
    },
    {
      "path": "presentation/shell/navigation/AppHeader.tsx",
      "retired_at": "2026-10-06T09:04:33.063Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Module name — owned by the module, not by Navigation (e.g. \"ข้อความ\", \"การเงิน\", \"ใบแจ้งหนี้\")."
    },
    {
      "path": "app/workspace/BusinessWorkspace.tsx",
      "retired_at": "2026-10-06T09:04:33.063Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "BUSINESS WORKSPACE — หน้าจอใช้งานจริงเพียงหน้าจอเดียว (/workspace)"
    },
    {
      "path": "presentation/shell/ide/TabStrip.tsx",
      "retired_at": "2026-10-06T09:04:33.063Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "IDE Primitives — TabStrip (EXTRACTED, source-preserving)"
    },
    {
      "path": "app/workspace/WorkspaceSettings.tsx",
      "retired_at": "2026-10-06T09:04:33.063Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Navigation to existing guarded screens only; mounting does not run services."
    },
    {
      "path": "app/workspace/_lib/workspaceAppearance.ts",
      "retired_at": "2026-10-06T09:04:33.063Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Owner-editable presentation only. Keep bindings and authority out of here."
    },
    {
      "path": "app/workspace/InboxIndicator.tsx",
      "retired_at": "2026-10-06T09:04:33.063Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "กล่องรับเข้า — ขวาบนของ Workspace (handoff workspace-reference.html:"
    },
    {
      "path": "supabase/functions/kis-webhook/index.ts",
      "retired_at": "2026-10-08T06:36:44.861Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Real Supabase Edge Function receiving real KIS (banking/payment) webhook events."
    },
    {
      "path": "supabase/functions/_shared/kis-inbound-core.ts",
      "retired_at": "2026-10-08T06:36:44.863Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "KIS inbound core — pure logic shared by the edge function (Deno) and the"
    },
    {
      "path": "app/products/loading.tsx",
      "retired_at": "2026-10-25T00:36:38.296Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "skeleton ระหว่างโหลดหน้า Products"
    },
    {
      "path": "lib/analytics.ts",
      "retired_at": "2026-11-09T20:08:55.687Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Client-side analytics helper."
    },
    {
      "path": "app/observer/page.tsx",
      "retired_at": "2026-12-11T16:23:03.457Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "ท่อเชื่อม AI ภายนอก: วาง URL /observer ใน Gemini/ChatGPT/Claude เพื่ออ่านโครงสร้างระบบ"
    },
    {
      "path": "app/observer.json/route.ts",
      "retired_at": "2026-12-11T16:23:03.458Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "ท่อหลักสำหรับ AI: JSON ครบทั้งระบบ มี _links ไป spec/modules/workflows/constitution/capabilities/drivers"
    },
    {
      "path": "app/examples/page.tsx",
      "retired_at": "2026-12-11T16:23:03.458Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "แสดงว่าแต่ละหน้าจอต้องใช้ command อะไร — สำหรับ UI designer ที่เริ่มต้น"
    },
    {
      "path": "app/playground/page.tsx",
      "retired_at": "2026-12-11T16:23:03.458Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "ทดลองเรียก command ผ่านเบราว์เซอร์ด้วย token — เห็นผลจริงทันที"
    },
    {
      "path": "app/api/admin/backup/route.ts",
      "retired_at": "2026-12-11T16:23:03.458Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET /api/admin/backup — เฉพาะ super admin ดึงข้อมูลทุกแถวของตารางธุรกิจหลัก (companies, invoices, orders, debts ฯลฯ) ออกมาเป็น JSON เพื่อสำรองข้อมูล"
    },
    {
      "path": "app/api/admin/system-config/route.ts",
      "retired_at": "2026-12-11T16:23:03.458Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET /api/admin/system-config — รวมข้อมูลสถานะการตั้งค่าจริงของระบบเป็นก้อนเดียวสำหรับหน้า System Configuration Center"
    },
    {
      "path": "app/admin/api-explorer/page.tsx",
      "retired_at": "2026-12-11T16:23:03.458Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "หน้ารายการ API route ทั้งหมดของระบบจริง สีตาม method — เครื่องมือนักพัฒนา"
    },
    {
      "path": "app/admin/backup/page.tsx",
      "retired_at": "2026-12-11T16:23:03.458Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "หน้าแสดงสถิติการสำรองข้อมูลล่าสุด — เครื่องมือฝั่ง ops"
    },
    {
      "path": "app/admin/system-config/page.tsx",
      "retired_at": "2026-12-11T16:23:03.458Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "ศูนย์รวมการตั้งค่าของ DNA OS หน้าเดียว แบ่งตามหมวด ไม่ต้องแก้ .env"
    },
    {
      "path": "app/admin/deploy/page.tsx",
      "retired_at": "2026-12-11T16:23:03.458Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "หน้าแสดงข้อมูล deploy ปัจจุบัน (git commit, Vercel project) — เครื่องมือ ops"
    },
    {
      "path": "app/admin/traces/page.tsx",
      "retired_at": "2026-12-11T16:23:03.458Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "หน้าแสดง trace การทำงานของ request แต่ละครั้ง แยกตาม layer — เครื่องมือนักพัฒนา"
    },
    {
      "path": "app/observer/layout.tsx",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Layout ของหน้า Observer (สำหรับ AI ภายนอกอ่านสถาปัตยกรรมแบบ read-only)"
    },
    {
      "path": "app/api/admin/schema-audit/route.ts",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "อ่านประวัติการเปลี่ยนแปลงโครงสร้างฐานข้อมูล บันทึกโดย Postgres event trigger จับได้แม้เชื่อมต่อฐานข้อมูลตรง"
    },
    {
      "path": "app/admin/schema-audit/page.tsx",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "หน้าแอดมินแสดงประวัติการเปลี่ยนแปลงโครงสร้างฐานข้อมูล"
    },
    {
      "path": "app/workspace-preview/WorkspacePreviewClient.tsx",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "โหลดหรือสร้าง Workspace layout ล่าสุดจาก localStorage แล้ว mount Canvas"
    },
    {
      "path": "app/workspace-preview/apps/[appId]/OpenInCanvasButton.tsx",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "สร้าง Workspace Template ของ Application แล้วส่งต่อไปยัง Canvas editor"
    },
    {
      "path": "app/workspace-preview/presentationGatewayDeps.ts",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Phase 2.3A: จ่าย implementation จริงของ service/engine (getOpenDebts, getPartners, getWorkflow ฯลฯ) แบบ inject ให้ core/workspace/gateway/presentationGateway.ts ใช้ร่วมกันทุกหน้าใน app/workspace-preview"
    },
    {
      "path": "app/workspace-preview/page.tsx",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "หน้าเข้าของ Visual Workspace Preview Environment (Phase 2) จำกัดสิทธิ์เฉพาะ ADMIN_TIER เพราะเปิดเผยข้อมูล module ภายใน แสดง WorkspacePreviewClient"
    },
    {
      "path": "app/workspace-preview/workflow/page.tsx",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "หน้า server แสดง widget workflow: presentationGateway.getWorkflowSummary() → workflowPresenter.toRenderModel() → DashboardBoard"
    },
    {
      "path": "app/workspace-preview/transport/page.tsx",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "หน้า server แสดง widget transport: presentationGateway.getTransportSummary() → transportPresenter.toRenderModel() → DashboardBoard"
    },
    {
      "path": "app/workspace-preview/partner/page.tsx",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "หน้า server แสดง widget partner: presentationGateway.getPartnerSummary() → partnerPresenter.toRenderModel() → DashboardBoard"
    },
    {
      "path": "app/workspace-preview/order/page.tsx",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "หน้า order ของ workspace preview — พื้นที่พรีวิว flow คำสั่งซื้อภายในส่วน workspace preview"
    },
    {
      "path": "app/workspace-preview/material/page.tsx",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "หน้า server แสดง widget material: presentationGateway.getMaterialSummary() → materialPresenter.toRenderModel() → DashboardBoard"
    },
    {
      "path": "app/workspace-preview/invoice/page.tsx",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "หน้า server แสดง widget invoice: presentationGateway.getInvoiceSummary() → invoicePresenter.toRenderModel() → DashboardBoard"
    },
    {
      "path": "app/workspace-preview/debt-widget/page.tsx",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "vertical slice จริงตัวแรกของ Visual Workspace (Phase 4B): Business Engine (getOpenDebts) → Presentation Gateway (ตรวจสิทธิ์ + เรียก Supabase จุดเดียว) → Debt Presenter → RenderModel → DashboardBoard ทำงานฝั่ง server ทั้งหมด"
    },
    {
      "path": "app/workspace-preview/document/page.tsx",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "หน้า server แสดง widget document (getDocumentSummary → documentPresenter → DashboardBoard) พร้อม mount DocumentEngineRuntimeRegistration เพื่อลงทะเบียน Document Engine ตอน runtime"
    },
    {
      "path": "app/workspace-preview/apps/[appId]/page.tsx",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "สาธิต Application Composition (Phase 5) — Application Registry → Application Router ที่เช็คสิทธิ์แล้ว → Presentation Gateway/Presenter pipeline เดิม → DashboardBoard ประกอบจากของที่มีอยู่แล้วเท่านั้น"
    },
    {
      "path": "app/workspace-preview/document/DocumentEngineRuntimeRegistration.tsx",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "component ฝั่ง client (SDRN-P3) — จุดแรกในแอปที่เรียก register() ของ core/workspace/runtimeRegistry.ts จริง พิสูจน์ว่า registry ที่ไม่เคยถูกใช้มาก่อนทำงานได้จริงบน route ที่ใช้งานอยู่จริง"
    },
    {
      "path": "app/admin/engine-explorer/page.tsx",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "หน้าสำรวจ engines ของผู้ดูแล — เรียกดู engines ที่ลงทะเบียนจริงพร้อมข้อมูล metadata"
    },
    {
      "path": "app/admin/infrastructure/page.tsx",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "หน้าจอค่าใช้จ่าย/โครงสร้างพื้นฐาน — แสดง registry/infrastructure.json (cost/status/quota จริงต่อ service) และช่องงานวิจัยตัววัดค่า (การเงิน/ความฉลาด/ฮาร์ดแวร์) สำหรับ Cloud GPU แบบ Dynamic Trigger ที่ยังไม่ได้สมัคร แสดงตรงๆ ว่า \"ยังไม่มีข้อมูลจริง\" จนกว่าจะมี telemetry จริง"
    },
    {
      "path": "app/api/admin/infrastructure/route.ts",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET route ส่งข้อมูล registry/infrastructure.json ให้หน้าแดชบอร์ดค่าใช้จ่าย ผ่าน requireAuth(ADMIN_TIER)"
    },
    {
      "path": "app/playground/_lib/resultFormatters.ts",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "จุดเดียวที่แปลผลลัพธ์ดิบเป็นข้อความอ่านง่าย"
    },
    {
      "path": "app/playground/_lib/intentRouter.ts",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "จับคู่ข้อความภาษาคนกับคำสั่งจริง — deterministic ก่อน แล้วค่อยใช้ ai.translate เมื่อความมั่นใจต่ำ"
    },
    {
      "path": "app/playground/_lib/entityResolver.ts",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "resolve ชื่อคนเป็น ID ผ่านคำสั่ง *.find เดิม ไม่แสดง UUID ให้ผู้ใช้เห็น"
    },
    {
      "path": "app/playground/_lib/conversationState.ts",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "type และ helper สำหรับ state การสนทนาแบบ in-memory เท่านั้น"
    },
    {
      "path": "app/playground/_lib/commandCorpus.ts",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "จัดกลุ่มคำสั่งสำหรับ Playground (read/write-intent) แบบ UI-only ไม่แตะ command-registry.json"
    },
    {
      "path": "app/playground/_lib/apiClient.ts",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "จุดเดียวที่ Playground เรียก /api/v1/query"
    },
    {
      "path": "app/admin/storage/page.tsx",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "หน้า UI (client component) ของ Storage Intelligence — ปุ่มควบคุม scan → classify+verify → สร้างแผน reclaim (dry-run) → ย้ายไฟล์ SAFE ไป Trash → ตรวจสอบ Docker ทั้งหมดผ่าน POST ไปยัง /api/admin/storage-intelligence แสดงตาราง SAFE/BLOCKED/UNKNOWN พร้อมขนาด/ประเภท/confidence/เหตุผล หน้านี้ไม่แตะ filesystem โดยตรง และการย้ายไฟล์จริงต้องยืนยันผ่าน confirm() ภาษาไทยก่อนเสมอ"
    },
    {
      "path": "app/admin/dev-loop/page.tsx",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "หน้า dashboard ของ Dev Loop Pipeline (/admin/dev-loop) — ตรวจสิทธิ์ด้วย requireAuthPage(ADMIN_TIER) แล้ว render DevLoopDashboard"
    },
    {
      "path": "app/admin/dev-loop/DevLoopDashboard.tsx",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "คอมโพเนนต์แดชบอร์ด Dev Loop — แสดงผล dev_loop_check_results / ข้อเสนอทะเบียนจริงเพื่อให้เจ้าของพิจารณา"
    },
    {
      "path": "app/api/admin/dev-loop/approve/route.ts",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "POST /api/admin/dev-loop/approve — จุดเดียวที่เขียน dev_loop_registry_proposals.status (approved/rejected) ตรวจสิทธิ์ด้วย requireAuth(ADMIN_TIER) ไม่เคยเขียน patch ลง module-registry.json เอง"
    },
    {
      "path": "app/api/admin/dev-loop/problem-report/route.ts",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Route GET แบบอ่านอย่างเดียวสำหรับ widget แจ้งเตือน owner ใน Dev Loop dashboard — ต้องมีสิทธิ์ ADMIN_TIER อ่านแถวเดียวใน system_health_status ที่ service_key เป็น dna_os_dev_loop คืนค่า detail/status/last_check_at/last_alert_at (ค่าเริ่มต้น healthy หากไม่พบแถว)"
    },
    {
      "path": "app/admin/settings/page.tsx",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Integrated Development Workspace shell — หน้า Settings จริง (เฮีย, 2026-08-05) อ่าน registry/permissions.json (roles), config/system-links.ts (SYSTEM_LINKS), และชื่อตัวแปรจาก .env.local.example เทียบกับ process.env ว่ามี/ไม่มี — ไม่เคยอ่านหรือแสดงค่าจริงของตัวแปร"
    },
    {
      "path": "app/admin/ide/page.tsx",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "route /admin/ide — จุดตรวจสิทธิ์ (requireAuthPage(ADMIN_TIER)) ให้ IDEWorkspace.tsx เป็นการเพิ่มเข้ามาเท่านั้น ไม่ได้แทนที่หรือลบหน้าเดิม"
    },
    {
      "path": "app/api/admin/ide/tree/route.ts",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET /api/admin/ide/tree — แสดงโครงไฟล์จริงทีละโฟลเดอร์ (lazy) ให้ Explorer ของ /admin/ide อ่านอย่างเดียว ไม่มีการเขียน/ลบ/สร้างไฟล์"
    },
    {
      "path": "app/api/admin/ide/file/route.ts",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET/PUT /api/admin/ide/file — อ่าน/เขียนไฟล์จริงแบบมี conflict check (hash+mtime), เขียนแบบ atomic, รักษา BOM/newline เดิม, ปฏิเสธ binary/mixed-newline/ไฟล์เกิน 1MB, ไม่มี create/delete/rename"
    },
    {
      "path": "app/api/admin/ide/search/route.ts",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET /api/admin/ide/search — ค้นข้อความจริงในไฟล์ทั้ง workspace แบบ read-only ไม่ใช้ shell/exec จำกัดผลลัพธ์/จำนวนไฟล์/เวลา หยุดทันทีเมื่อถึง limit ไม่ log ตัว query"
    },
    {
      "path": "app/api/admin/ide/git/status/route.ts",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET /api/admin/ide/git/status — สถานะ git จริงแบบ read-only ให้ Source Control panel"
    },
    {
      "path": "app/api/admin/ide/git/diff/route.ts",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET /api/admin/ide/git/diff — diff จริงของไฟล์เดียวแบบ read-only ตรวจ path ก่อนส่งเข้า git ทุกครั้ง"
    },
    {
      "path": "app/api/admin/ide/fs/trash/route.ts",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "POST ย้ายไฟล์/โฟลเดอร์จริงเข้าถังขยะ workspace ผ่าน trashEntry() / GET แสดงรายการถังขยะปัจจุบันผ่าน listTrash() (เฉพาะข้อมูลที่ปลอดภัย ไม่มี absolute path) ผ่าน auth gate เดียวกับ /admin/ide route อื่น"
    },
    {
      "path": "app/api/admin/ide/fs/restore/route.ts",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "POST คืนไฟล์/โฟลเดอร์จากถังขยะกลับ path เดิมผ่าน restoreEntry() ตรวจ path security ใหม่ทุกครั้ง ปฏิเสธถ้ามีของใหม่อยู่แล้ว (ไม่ overwrite) และรายงาน CORRUPT_TRASH_ENTRY ถ้า metadata เสีย ผ่าน auth gate เดียวกับ /admin/ide route อื่น"
    },
    {
      "path": "app/api/admin/ide/fs/rename/route.ts",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "POST เปลี่ยนชื่อไฟล์/โฟลเดอร์จริงผ่าน renameEntry() (fs.rename จริง เปลี่ยนเฉพาะชื่อภายใน parent เดิม) ผ่าน auth gate เดียวกับ /admin/ide route อื่น"
    },
    {
      "path": "app/api/admin/ide/fs/create/route.ts",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "POST สร้างไฟล์ว่างหรือโฟลเดอร์เดี่ยวจริงผ่าน createFile()/createFolder() (parent ต้องมีอยู่จริง ไม่ recursive ไม่ overwrite) ผ่าน auth gate เดียวกับ /admin/ide route อื่น"
    },
    {
      "path": "app/api/admin/ide/fs/move/route.ts",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "POST ย้ายไฟล์/โฟลเดอร์จริงไปยัง directory อื่นผ่าน moveEntryToDirectory() (fs.rename จริง คงชื่อเดิม เปลี่ยน parent ปฏิเสธการย้าย directory เข้าตัวเอง) ผ่าน auth gate เดียวกับ /admin/ide route อื่น"
    },
    {
      "path": "app/api/admin/ide/execution/runs/route.ts",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET รายการ execution run ของ session ปัจจุบันเท่านั้นผ่าน listRuns() ผ่าน auth gate เดียวกับ /admin/ide route อื่น"
    },
    {
      "path": "app/api/admin/ide/execution/run/route.ts",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "POST เริ่ม execution run จริงผ่าน startRun() client ส่งได้แค่ commandId+args ที่ typed เท่านั้น executable/argv ตัดสินใจฝั่ง server ทั้งหมด ownership มาจาก auth session จริง ผ่าน auth gate เดียวกับ /admin/ide route อื่น"
    },
    {
      "path": "app/api/admin/ide/execution/commands/route.ts",
      "retired_at": "2026-12-11T16:23:03.459Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET รายการคำสั่งที่ลงทะเบียนจริง (เฉพาะ id/label/description/category ไม่มี executable/argv) สำหรับ command selector จริงใน UI ผ่าน auth gate เดียวกับ /admin/ide route อื่น"
    },
    {
      "path": "app/api/admin/ide/execution/stream/[id]/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET สตรีม event จริงของ run ผ่าน Server-Sent Events (ReadableStream ธรรมดา ไม่มี WebSocket) replay ประวัติก่อนแล้วค่อยสตรีมสด ปิดสตรีมเองเมื่อ run จบ ตรวจ ownership ก่อน subscribe ผ่าน auth gate เดียวกับ /admin/ide route อื่น"
    },
    {
      "path": "app/api/admin/ide/execution/run/[id]/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET ข้อมูล run เดี่ยวปัจจุบันผ่าน getRun() ตรวจ ownership ฝั่ง server ผ่าน auth gate เดียวกับ /admin/ide route อื่น"
    },
    {
      "path": "app/api/admin/ide/execution/cancel/[id]/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "POST ยกเลิก run จริงผ่าน cancelRun() ส่ง SIGTERM ให้ child process ที่ runtime สร้างเองเท่านั้น รอ grace period แล้วค่อย SIGKILL ตรวจ ownership ฝั่ง server ผ่าน auth gate เดียวกับ /admin/ide route อื่น"
    },
    {
      "path": "app/api/admin/ide/classification/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET จัดประเภทไฟล์จริง (category+risk) ของทุกไฟล์ในโฟลเดอร์เดียว ผ่าน classifyFile() รูปแบบเดียวกับ tree endpoint (โหลดทีละระดับ) ผ่าน auth gate เดียวกับ /admin/ide route อื่น"
    },
    {
      "path": "app/api/admin/ide/standards/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET รายการ External Standards Registry จริงผ่าน listStandards() เพื่อให้ระบบอื่นตรวจสอบที่มาของ citation เช่น WCAG/DNA_Constitution ได้ ผ่าน auth gate เดียวกับ /admin/ide route อื่น"
    },
    {
      "path": "app/api/admin/ide/problems/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET รายการ Problem Registry จริงผ่าน listProblems() — ปัญหาจริงที่แต่ละ capability แก้ ไม่ใช่ feature list ผ่าน auth gate เดียวกับ /admin/ide route อื่น"
    },
    {
      "path": "app/api/admin/ide/decisions/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET รายการ Decision Registry จริงผ่าน listDecisions() — เหตุผล หลักฐาน และทางเลือกที่ถูกปฏิเสธของแต่ละการตัดสินใจออกแบบจริง ผ่าน auth gate เดียวกับ /admin/ide route อื่น"
    },
    {
      "path": "app/api/admin/ide/queue/jobs/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET รายการ Job จริงของ session ปัจจุบันเท่านั้นผ่าน listJobs() ผ่าน auth gate เดียวกับ /admin/ide route อื่น"
    },
    {
      "path": "app/api/admin/ide/queue/clear/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "POST ล้าง Job ที่จบแล้วของตัวเองออกจาก Queue ที่กำลังดูอยู่ผ่าน clearFinishedJobs() ไม่แตะไฟล์จริง ไม่กระทบ owner อื่น ผ่าน auth gate เดียวกับ /admin/ide route อื่น"
    },
    {
      "path": "app/api/admin/ide/queue/types/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET รายการ Job Type Registry จริงผ่าน listJobTypes() รวมสถานะว่า implement แล้วหรือยัง ผ่าน auth gate เดียวกับ /admin/ide route อื่น"
    },
    {
      "path": "app/api/admin/ide/queue/retry/[id]/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "POST สร้าง Job ใหม่จริงเพื่อรัน command เดิมของ job ที่ FAILED/CANCELLED/REJECTED ซ้ำผ่าน retryJob() ไม่แก้ job เดิม ตรวจ ownership ฝั่ง server ผ่าน auth gate เดียวกับ /admin/ide route อื่น"
    },
    {
      "path": "app/api/admin/ide/queue/job/[id]/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET ข้อมูล Job เดี่ยวพร้อมประวัติ event จริงผ่าน getJob()/getJobEvents() ตรวจ ownership ฝั่ง server ผ่าน auth gate เดียวกับ /admin/ide route อื่น"
    },
    {
      "path": "app/api/admin/ide/queue/cancel/[id]/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "POST ยกเลิก Job จริงผ่าน cancelJob() สำหรับ job ที่ผูกกับ command จะส่งสัญญาณยกเลิกจริงผ่าน cancelRun() เดียวกับปุ่ม Cancel ของ Terminal และ Job จะจบสถานะก็ต่อเมื่อ process จริงจบแล้วเท่านั้น ตรวจ ownership ฝั่ง server ผ่าน auth gate เดียวกับ /admin/ide route อื่น"
    },
    {
      "path": "app/api/admin/ide/inspection/run/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "POST /api/admin/ide/inspection/run (Step 4) — เริ่ม Inspection จริง รับเฉพาะ inspectionType + targetPath ห้ามรับ executable/คำสั่งดิบ/cwd/env จาก client ต้องผ่าน auth และผูก owner"
    },
    {
      "path": "app/api/admin/ide/inspection/list/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET /api/admin/ide/inspection/list (Step 4) — รายการ Inspection Record จริงของ owner พร้อม stale flag จริง ไม่มี mock data"
    },
    {
      "path": "app/api/admin/ide/inspection/[inspectionId]/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET /api/admin/ide/inspection/[inspectionId] (Step 4) — รายละเอียด Inspection Record จริงพร้อม event และ stale flag จริง เฉพาะ owner"
    },
    {
      "path": "app/api/admin/ide/inspection/job/[jobId]/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET /api/admin/ide/inspection/job/[jobId] (Step 4) — Inspection Record จริงที่ผูกกับ jobId ของ SAVE_FILE/RUN_COMMAND เฉพาะ owner"
    },
    {
      "path": "app/api/admin/ide/inspection/[inspectionId]/cancel/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "POST /api/admin/ide/inspection/[inspectionId]/cancel (Step 4) — ยกเลิก Inspection จริง เฉพาะ owner มีผลจริงกับ TYPE_DIAGNOSTIC ที่มี process จริงอยู่เบื้องหลัง ไม่ force-finalize ก่อน process จบจริง"
    },
    {
      "path": "app/api/admin/ide/governance/verify/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "POST /api/admin/ide/governance/verify (Step 4.5) — ตรวจ Governance จริงทุก Rule แบบ live และสร้าง Event จริง ไม่แก้ไฟล์"
    },
    {
      "path": "app/api/admin/ide/governance/summary/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET /api/admin/ide/governance/summary (Step 4.5) — สรุป Coverage จริงแบบ live พร้อม filter ตามสถานะและ ghost findings จริง"
    },
    {
      "path": "app/api/admin/ide/governance/rules/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET /api/admin/ide/governance/rules (Step 4.5) — รายการ Rule จริงทั้งหมดพร้อม filter สถานะ/แหล่งที่มา"
    },
    {
      "path": "app/api/admin/ide/governance/factories/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET /api/admin/ide/governance/factories (Step 4.5) — Governance ต่อ Factory จริง (rules/coverage/missing/health/unknown)"
    },
    {
      "path": "app/api/admin/ide/governance/events/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET /api/admin/ide/governance/events (Step 4.5) — Event จริงของ Governance Runtime"
    },
    {
      "path": "app/api/admin/ide/governance/rules/[ruleId]/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET /api/admin/ide/governance/rules/[ruleId] (Step 4.5) — รายละเอียด Rule จริงหนึ่งตัว"
    },
    {
      "path": "app/api/admin/ide/artifact/integrity/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET /api/admin/ide/artifact/integrity (Step 5) — ตรวจ Integrity ของ Artifact จริง รายงานอย่างเดียว"
    },
    {
      "path": "app/api/admin/ide/artifact/events/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET /api/admin/ide/artifact/events (Step 5) — Event จริงของ Artifact Runtime"
    },
    {
      "path": "app/api/admin/ide/artifact/list/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET /api/admin/ide/artifact/list (Step 5) — รายการ Artifact จริงของ owner"
    },
    {
      "path": "app/api/admin/ide/artifact/[artifactId]/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET /api/admin/ide/artifact/[artifactId] (Step 5) — รายละเอียด Artifact จริงหนึ่งตัว"
    },
    {
      "path": "app/api/admin/ide/artifact/[artifactId]/regenerate/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "POST .../regenerate (Step 5) — สร้าง Artifact เวอร์ชันใหม่จริง เฉพาะประเภทที่รองรับ ไม่เขียนทับของเดิม"
    },
    {
      "path": "app/api/admin/ide/artifact/[artifactId]/parents/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET .../parents (Step 5) — parent Artifact จริงโดยตรง"
    },
    {
      "path": "app/api/admin/ide/artifact/[artifactId]/lineage/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET .../lineage (Step 5) — สายเชื้อสาย Artifact จริงทั้ง ancestor และ descendant"
    },
    {
      "path": "app/api/admin/ide/artifact/[artifactId]/children/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET .../children (Step 5) — child Artifact จริงโดยตรง"
    },
    {
      "path": "app/api/admin/ide/artifact/[artifactId]/evidence/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET .../evidence (Step 5) — Evidence จริงของ Artifact ตรวจสอบได้จริงทุกรายการ"
    },
    {
      "path": "app/api/admin/ide/git/tags/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET /api/admin/ide/git/tags (Step 6) — ข้อมูล Tag จริง อ่านอย่างเดียว"
    },
    {
      "path": "app/api/admin/ide/git/history/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET /api/admin/ide/git/history (Step 6) — ประวัติไฟล์จริง อ่านอย่างเดียว"
    },
    {
      "path": "app/api/admin/ide/git/merge-status/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET /api/admin/ide/git/merge-status (Step 6) — สถานะ Merge จริง อ่านอย่างเดียว"
    },
    {
      "path": "app/api/admin/ide/git/conflicts/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET /api/admin/ide/git/conflicts (Step 6) — ตรวจ Conflict จริง อ่านอย่างเดียว"
    },
    {
      "path": "app/api/admin/ide/git/branches/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET /api/admin/ide/git/branches (Step 6) — ข้อมูล Branch จริง อ่านอย่างเดียว"
    },
    {
      "path": "app/api/admin/ide/git/blame/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET /api/admin/ide/git/blame (Step 6) — Blame จริงรายบรรทัด อ่านอย่างเดียว"
    },
    {
      "path": "app/api/admin/ide/ui-inspection/run/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "POST /api/admin/ide/ui-inspection/run (Step 6) — เริ่ม UI Inspection scan จริง ตรวจสอบ target ก่อนเปิดหน้าเสมอ"
    },
    {
      "path": "app/api/admin/ide/ui-inspection/list/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET /api/admin/ide/ui-inspection/list (Step 6) — รายการ scan จริงของ owner"
    },
    {
      "path": "app/api/admin/ide/ui-inspection/capability/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET /api/admin/ide/ui-inspection/capability (Step 6) — ประกาศความสามารถจริงแบบคำนวณสด"
    },
    {
      "path": "app/api/admin/ide/ui-inspection/[inspectionId]/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET .../[inspectionId] (Step 6) — รายละเอียด scan จริง"
    },
    {
      "path": "app/api/admin/ide/ui-inspection/[inspectionId]/viewports/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET .../viewports (Step 6) — viewport จริงที่ scan รันจริง"
    },
    {
      "path": "app/api/admin/ide/ui-inspection/[inspectionId]/rerun/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "POST .../rerun (Step 6) — รัน scan ซ้ำด้วย parameter เดิมจริง"
    },
    {
      "path": "app/api/admin/ide/ui-inspection/[inspectionId]/findings/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET .../findings (Step 6) — Finding จริงของ scan"
    },
    {
      "path": "app/api/admin/ide/ui-inspection/[inspectionId]/cancel/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "POST .../cancel (Step 6) — ยกเลิก scan จริง ปิด browser session จริงก่อน finalize"
    },
    {
      "path": "app/api/admin/ide/ui-inspection/[inspectionId]/artifacts/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET .../artifacts (Step 6) — Artifact จริงของ scan ผ่าน lineage จริง"
    },
    {
      "path": "app/api/admin/ide/ui-inspection/[inspectionId]/snapshot/[artifactId]/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET .../snapshot/[artifactId] (Step 6) — เนื้อหา Artifact จริง (JSON/PNG)"
    },
    {
      "path": "app/api/admin/ide/review/change-sets/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "POST สร้าง Change Set จริงจาก working tree ปัจจุบัน (git status/diff/impact จริง) GET แสดงรายการ Change Set จริงของ owner ที่ authenticated (owner, 2026-08-06, Software Factory Step 7) ผ่าน auth, ขอบเขตตาม owner, Read Only ต่อ Source Control"
    },
    {
      "path": "app/api/admin/ide/review/change-sets/[changeSetId]/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET คืนรายละเอียด Change Set จริงตาม id ขอบเขตตาม owner (owner, 2026-08-06, Software Factory Step 7)"
    },
    {
      "path": "app/api/admin/ide/review/change-sets/[changeSetId]/review/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "POST รัน Review Check Registry จริงต่อ Change Set จริง ผลิต Review Finding จริงและ Risk Summary จริง (owner, 2026-08-06, Software Factory Step 7) ไม่ auto-fix ไม่เปลี่ยน Git state"
    },
    {
      "path": "app/api/admin/ide/review/change-sets/[changeSetId]/refresh/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "POST คำนวณ fingerprint ของ working tree ใหม่จริง และเมื่อพบการเปลี่ยนแปลงจริง จะสร้าง Change Set ใหม่ทั้งหมดจาก git state ปัจจุบัน (owner, 2026-08-06, Software Factory Step 7)"
    },
    {
      "path": "app/api/admin/ide/review/change-sets/[changeSetId]/impact/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET คืน Change Impact จริงรายไฟล์ (module/factory/dependents/blast radius) และ Risk Summary จริงของ Change Set (owner, 2026-08-06, Software Factory Step 7)"
    },
    {
      "path": "app/api/admin/ide/review/change-sets/[changeSetId]/findings/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET คืน Review Finding จริงและ Review Summary จริงของ Change Set (owner, 2026-08-06, Software Factory Step 7)"
    },
    {
      "path": "app/api/admin/ide/review/change-sets/[changeSetId]/evidence/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET คืนรายการ Evidence จริงจาก Evidence Warehouse ที่รวมมาจากทุก Artifact จริงที่ Review ของ Change Set นี้ผลิตขึ้น (owner, 2026-08-06, Software Factory Step 7)"
    },
    {
      "path": "app/api/admin/ide/review/change-sets/[changeSetId]/diff/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET คืนไฟล์ diff จริง (จาก git เท่านั้น) และไฟล์ UNSAVED_EDITOR_STATE จริงที่แยกรายงานต่างหากของ Change Set (owner, 2026-08-06, Software Factory Step 7)"
    },
    {
      "path": "app/api/admin/ide/review/change-sets/[changeSetId]/decision/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "POST บันทึก Review Decision จริง (APPROVE/REQUEST_CHANGES/REJECT) ต้องมีเหตุผลจริงเสมอ ปฏิเสธ APPROVE เมื่อมี blocking finding หรือ fingerprint ไม่ตรง ไม่เปลี่ยน Git state (owner, 2026-08-06, Software Factory Step 7)"
    },
    {
      "path": "app/api/admin/ide/review/change-sets/[changeSetId]/artifacts/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET คืน Artifact จริง (CHANGE_SET_MANIFEST, SOURCE_DIFF, CHANGE_IMPACT_REPORT, REVIEW_FINDINGS, REVIEW_SUMMARY, REVIEW_DECISION, GOVERNANCE_IMPACT, SECURITY_IMPACT) ที่ Review ของ Change Set นี้ผลิตขึ้นจริง (owner, 2026-08-06, Software Factory Step 7)"
    },
    {
      "path": "app/api/admin/ide/test/runs/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "POST รัน Test Run จริง (Test Type จริงที่ IMPLEMENTED ทุกตัว) ต่อ working tree ปัจจุบัน GET แสดงรายการ Test Run จริงของ owner ที่ authenticated (owner, 2026-08-06, Software Factory Step 8) ผ่าน auth, ขอบเขตตาม owner, ไม่ Build ไม่เขียน Git"
    },
    {
      "path": "app/api/admin/ide/test/runs/[testRunId]/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET คืนรายละเอียด Test Run จริงตาม id ขอบเขตตาม owner (owner, 2026-08-06, Software Factory Step 8)"
    },
    {
      "path": "app/api/admin/ide/test/runs/[testRunId]/rerun/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "POST รัน Test Run เดิมซ้ำจากการอ้างอิงจริงต่อ working tree ปัจจุบัน สร้าง Test Run ใหม่จริงเสมอ (owner, 2026-08-06, Software Factory Step 8) ไม่แก้ไข Test Run เดิม"
    },
    {
      "path": "app/api/admin/ide/build/runs/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "POST สร้าง Build Request และ Build Run จริง (Preconditions จริง, `next build` จริงผ่าน Execution Runtime) GET แสดงรายการ Build Run จริงของ owner ที่ authenticated (owner, 2026-08-06, Software Factory Step 9) ผ่าน auth, ขอบเขตตาม owner, ไม่รับ raw command/cwd/env value/output path จาก client"
    },
    {
      "path": "app/api/admin/ide/build/registry/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET คืน Build Type Registry จริง (owner, 2026-08-06, Software Factory Step 9) ผ่าน auth"
    },
    {
      "path": "app/api/admin/ide/build/environment-profiles/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET คืน Environment Profile Registry จริง (owner, 2026-08-06, Software Factory Step 9) ผ่าน auth ไม่คืนค่า secret จริง"
    },
    {
      "path": "app/api/admin/ide/build/runs/[buildRunId]/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET คืนรายละเอียด Build Run จริงตาม id ขอบเขตตาม owner พร้อม refresh สถานะ STALE_FOR_RELEASE จริงจาก Change Set/Test Run ที่ผูกไว้ (owner, 2026-08-06, Software Factory Step 9)"
    },
    {
      "path": "app/api/admin/ide/build/runs/[buildRunId]/rerun/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "POST รัน Build Run เดิมซ้ำจากการอ้างอิงจริงต่อ working tree ปัจจุบัน สร้าง Build Run ใหม่จริงเสมอ (owner, 2026-08-06, Software Factory Step 9) ไม่แก้ไข Build Run เดิม"
    },
    {
      "path": "app/api/admin/ide/build/runs/[buildRunId]/outputs/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET คืน Build Output Inventory จริง (metadata เท่านั้น — relativePath/type/size/checksum/mimeType/executable/status — ไม่ส่งเนื้อไฟล์จริง) ของ Build Run (owner, 2026-08-06, Software Factory Step 9)"
    },
    {
      "path": "app/api/admin/ide/build/runs/[buildRunId]/manifest/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET คืน Build Manifest จริง (จำนวน route, จำนวน/ขนาด output, checksum, สถานะ integrity/reproducibility) ของ Build Run (owner, 2026-08-06, Software Factory Step 9)"
    },
    {
      "path": "app/api/admin/ide/build/runs/[buildRunId]/findings/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET คืน Build Finding จริง (warnings + failures) ที่ parse จาก stdout/stderr จริงของ build process ของ Build Run (owner, 2026-08-06, Software Factory Step 9)"
    },
    {
      "path": "app/api/admin/ide/build/runs/[buildRunId]/evidence/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET คืนรายการ Evidence จริงจาก Evidence Warehouse ที่รวมมาจากทุก Artifact จริงที่ Build Run นี้ผลิตขึ้น (owner, 2026-08-06, Software Factory Step 9)"
    },
    {
      "path": "app/api/admin/ide/build/runs/[buildRunId]/compare/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "POST ตรวจ Reproducibility จริงโดยเทียบ Build Run จริงสองรอบ — ห้ามประกาศ VERIFIED จาก Build รอบเดียว (owner, 2026-08-06, Software Factory Step 9)"
    },
    {
      "path": "app/api/admin/ide/build/runs/[buildRunId]/cancel/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "POST ยกเลิก process จริงของ Build Run ที่กำลังรันผ่าน Execution Runtime — รอ process จริงจบก่อน finalize เสมอ (owner, 2026-08-06, Software Factory Step 9)"
    },
    {
      "path": "app/api/admin/ide/build/runs/[buildRunId]/artifacts/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET คืน Artifact จริงที่ Build Run นี้ผลิตขึ้น ผ่าน Artifact Runtime lineage จริง (owner, 2026-08-06, Software Factory Step 9)"
    },
    {
      "path": "app/api/admin/ide/release/runs/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "POST สร้าง Release Request จริงจาก Build Run จริงที่สำเร็จ (ครบ pipeline: Candidate/Validation/Packaging/Approval/Operational Readiness) GET แสดงรายการ Release Run จริงของ owner (owner, 2026-08-07, Software Factory Step 10) ผ่าน auth ไม่ Deploy ไม่เขียน Git"
    },
    {
      "path": "app/api/admin/ide/release/registry/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET คืน Release Stage Registry จริง (owner, 2026-08-07, Software Factory Step 10) ผ่าน auth"
    },
    {
      "path": "app/api/admin/ide/release/packages/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET คืนตัวอย่าง Capability Packaging จริงแบบ standalone จาก registry/capability-registry.json เท่านั้น (owner, 2026-08-07, Software Factory Step 10) ผ่าน auth"
    },
    {
      "path": "app/api/admin/ide/release/runs/[releaseRunId]/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET คืนรายละเอียด Release Run จริงตาม id ขอบเขตตาม owner (owner, 2026-08-07, Software Factory Step 10)"
    },
    {
      "path": "app/api/admin/ide/release/runs/[releaseRunId]/rerun/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "POST รัน Release Run เดิมซ้ำจากการอ้างอิง buildRunId จริง สร้าง Release Run ใหม่จริงเสมอ (owner, 2026-08-07, Software Factory Step 10) ไม่แก้ไข Release Run เดิม"
    },
    {
      "path": "app/api/admin/ide/factory-completion/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Real, ADMIN_TIER-gated API route serving the live Factory Completion Report."
    },
    {
      "path": "app/api/admin/ide/global-factory/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Real, ADMIN_TIER-gated API route serving the live Global Factory Report + Runtime Dependency Graph + Factory Runtime Report (Step 11)."
    },
    {
      "path": "app/api/admin/ide/deployment/plans/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Real, ADMIN_TIER-gated API route for creating and listing real Deployment Plans (Step 11)."
    },
    {
      "path": "app/api/admin/ide/deployment/plans/[deploymentPlanId]/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Real, ADMIN_TIER-gated API route serving a single real Deployment Plan's detail (Step 11)."
    },
    {
      "path": "app/api/admin/ide/operations/status/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Real, ADMIN_TIER-gated API route serving the live Operations status aggregate (Step 12)."
    },
    {
      "path": "app/api/admin/ide/operations/events/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Real, ADMIN_TIER-gated API route serving the bounded Monitoring/Incident/Recovery event log (Step 12)."
    },
    {
      "path": "app/api/admin/ide/operations/incidents/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Real, ADMIN_TIER-gated API route for listing and opening real Incidents (Step 12)."
    },
    {
      "path": "app/api/admin/ide/operations/recovery/plans/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Real, ADMIN_TIER-gated API route for listing and creating real Recovery Plans (Step 12)."
    },
    {
      "path": "app/api/admin/ide/operations/monitoring/summary/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Real, ADMIN_TIER-gated API route serving the live Monitoring Summary (Step 12)."
    },
    {
      "path": "app/api/admin/ide/operations/monitoring/signals/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Real, ADMIN_TIER-gated API route listing real Signal Records (Step 12)."
    },
    {
      "path": "app/api/admin/ide/operations/monitoring/collect/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Real, ADMIN_TIER-gated API route triggering real Signal collection (Step 12) — observe-only."
    },
    {
      "path": "app/api/admin/ide/operations/incidents/[incidentId]/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Real, ADMIN_TIER-gated API route serving a single real Incident's detail (Step 12)."
    },
    {
      "path": "app/api/admin/ide/operations/monitoring/signals/[signalId]/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Real, ADMIN_TIER-gated API route serving a single real Signal Record's detail (Step 12)."
    },
    {
      "path": "app/api/admin/ide/operations/recovery/plans/[planId]/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Real, ADMIN_TIER-gated API route serving a single real Recovery Plan's detail (Step 12)."
    },
    {
      "path": "app/api/admin/ide/operations/incidents/[incidentId]/status/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Real, ADMIN_TIER-gated API route for real, owner-driven Incident status transitions (Step 12) — never auto-closed."
    },
    {
      "path": "app/api/admin/ide/operations/recovery/plans/[planId]/verify/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Real, ADMIN_TIER-gated API route for real Recovery Verification from imported evidence (Step 12)."
    },
    {
      "path": "app/api/admin/ide/operations/recovery/plans/[planId]/approve/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Real, ADMIN_TIER-gated API route for real Recovery approval decisions (Step 12) — approval alone never executes a mutation."
    },
    {
      "path": "app/api/admin/ide/operations/restore-tests/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Real, ADMIN_TIER-gated API route for listing and running real dry-run Restore Tests (Step 12.5)."
    },
    {
      "path": "app/api/admin/ide/operations/readiness/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Real, ADMIN_TIER-gated API route serving the live Operations Readiness Report (Step 12.5)."
    },
    {
      "path": "app/api/admin/ide/operations/backups/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Real, ADMIN_TIER-gated API route listing real, discovered backups (Step 12.5)."
    },
    {
      "path": "app/api/admin/ide/operations/alerts/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Real, ADMIN_TIER-gated API route listing real Alert Records (Step 12.5)."
    },
    {
      "path": "app/api/admin/ide/operations/restore-tests/[id]/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Real, ADMIN_TIER-gated API route serving a single real Restore Test detail (Step 12.5)."
    },
    {
      "path": "app/api/admin/ide/operations/loop/runs/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Real, ADMIN_TIER-gated API route listing real Operations Loop runs (Step 12.5)."
    },
    {
      "path": "app/api/admin/ide/operations/loop/run/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Real, ADMIN_TIER-gated API route for a real, manual-trigger Operations Loop run (Step 12.5)."
    },
    {
      "path": "app/api/admin/ide/operations/backups/[id]/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Real, ADMIN_TIER-gated API route serving a single real backup's detail (Step 12.5)."
    },
    {
      "path": "app/api/admin/ide/operations/alerts/[id]/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Real, ADMIN_TIER-gated API route serving a single real Alert Record's detail (Step 12.5)."
    },
    {
      "path": "app/api/admin/ide/operations/restore-tests/[id]/verify/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Real, ADMIN_TIER-gated API route re-running a real dry-run Restore Test (Step 12.5)."
    },
    {
      "path": "app/api/admin/ide/operations/loop/runs/[id]/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Real, ADMIN_TIER-gated API route serving a single real Operations Loop run's detail (Step 12.5)."
    },
    {
      "path": "app/api/admin/ide/operations/backups/[id]/verify/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Real, ADMIN_TIER-gated API route for real, deterministic Backup Integrity Verification (Step 12.5)."
    },
    {
      "path": "app/api/admin/ide/operations/alerts/[id]/acknowledge/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Real, ADMIN_TIER-gated API route for real, owner-driven Alert acknowledgement (Step 12.5)."
    },
    {
      "path": "app/api/admin/ide/factory-workspace/workers/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "แสดงรายการผู้ปฏิบัติงานจริงจากทะเบียน"
    },
    {
      "path": "app/api/admin/ide/factory-workspace/sessions/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "สร้าง Workspace Session จริงและแสดงรายการที่ผูกกับเจ้าของ"
    },
    {
      "path": "app/api/admin/ide/factory-workspace/capabilities/search/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "ค้นหาความสามารถจริงแบบเฉพาะกิจจากทะเบียน 202 รายการ โดยไม่ต้องผูกกับ Workspace Session"
    },
    {
      "path": "app/api/admin/ide/factory-workspace/sessions/[id]/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "ดึงรายละเอียด Workspace Session จริงที่ผูกกับเจ้าของ"
    },
    {
      "path": "app/api/admin/ide/factory-workspace/sessions/[id]/result/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "ดึงรายงานผลลัพธ์จริงที่ตรงความจริงของ Workspace Session คำนวณสดใหม่ทุกครั้งจากสถานะจริง"
    },
    {
      "path": "app/api/admin/ide/factory-workspace/sessions/[id]/resolve-capabilities/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "ค้นหาความสามารถจริงแบบกำหนดผลได้จากทะเบียน 202 รายการ ตามเจตนาที่ยืนยันแล้วของ Workspace Session"
    },
    {
      "path": "app/api/admin/ide/factory-workspace/sessions/[id]/release/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "ขอสร้าง Release Candidate จริงจากผลบิลด์ที่ผ่านแล้ว ต้องผ่านจุดอนุมัติของเจ้าของก่อนเสมอ ไม่มีการ deploy จริง"
    },
    {
      "path": "app/api/admin/ide/factory-workspace/sessions/[id]/intent/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "รับเจตนาจริงแบบมีโครงสร้างหรือข้อเสนอจาก AI แล้วผูกเข้ากับ Workspace Session"
    },
    {
      "path": "app/api/admin/ide/factory-workspace/sessions/[id]/decide/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "บันทึกการตัดสินใจของเจ้าของที่จุดอนุมัติจริง เรียกได้เฉพาะคำขอที่ยืนยันตัวตนของเจ้าของเท่านั้น ไม่ใช่ AI"
    },
    {
      "path": "app/api/admin/ide/factory-workspace/sessions/[id]/execute/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "เริ่มสายงานเปลี่ยนไฟล์แบบเนทีฟจริง มอบหมาย Worker บันทึก diff จริงของ git เป็น Change Set แล้วรันรีวิวและทดสอบจริง"
    },
    {
      "path": "app/api/admin/ide/factory-workspace/sessions/[id]/prepare-context/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "สร้างแผนบริบทจริงแบบขอบเขตน้อยที่สุดจากผลการค้นหาความสามารถของ session"
    },
    {
      "path": "app/api/admin/ide/factory-workspace/sessions/[id]/create-plan/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "สร้างแผนดำเนินการจริงจากแผนบริบทที่อนุมัติแล้ว"
    },
    {
      "path": "app/api/admin/ide/factory-workspace/sessions/[id]/build/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "รันบิลด์จริงกับ Change Set ที่ใช้งานแล้วผ่านฟังก์ชันสร้างคำขอบิลด์จริง รายงานสถานะติดขัดตามจริงหากยังไม่ผ่านเงื่อนไข"
    },
    {
      "path": "app/api/admin/ide/factory-workspace/sessions/[id]/approve-plan/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "อนุมัติแผนดำเนินการจริงโดยเจ้าของ ปฏิเสธหากมี step ที่ขอการกลายพันธุ์ภายนอก"
    },
    {
      "path": "app/api/admin/ide/factory-workspace/sessions/[id]/approve-context/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "อนุมัติแผนบริบทจริงโดยเจ้าของ (จุดอนุมัติ CONTEXT_SCOPE_APPROVED)"
    },
    {
      "path": "app/api/admin/ide/factory-workspace/sessions/[id]/approve-review/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "อนุมัติรีวิวจริงโดยเจ้าของ (จุดอนุมัติความเสี่ยงสูง) ครอบฟังก์ชันบันทึกการตัดสินใจจริงของ changeSetRuntime.ts"
    },
    {
      "path": "app/api/admin/ide/factory-workspace/sessions/[id]/vscode-dependency/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "ดึงผลการวัดการพึ่งพา VS Code จริงของ session นี้ — จัดประเภทแต่ละขั้นตอนจริง ไม่มีการรายงานว่าออกจาก VS Code ได้เต็มรูปแบบ"
    },
    {
      "path": "app/api/admin/ide/factory-workspace/sessions/[id]/approve-proposal/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "จุดอนุมัติจริงของเจ้าของสำหรับผลลัพธ์ CODE_WORKER เป็นเส้นทางเดียวที่เขียนไฟล์จริงลงดิสก์ได้"
    },
    {
      "path": "app/api/admin/ide/factory-workspace/sessions/[id]/generate-proposal/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "เรียกใช้ CODE_WORKER แบบโปรแกรมจริง ผ่าน codeWorkerRuntime.ts ไม่มีการเขียนไฟล์จริง"
    },
    {
      "path": "app/api/admin/ide/security/knowledge/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "แสดงรายการหมวดองค์ความรู้ความปลอดภัยจริงแบบอ่านอย่างเดียว เฉพาะเจ้าของเท่านั้น"
    },
    {
      "path": "app/api/admin/ide/security/execution-gate/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "ส่งคำขอและดูประวัติจุดอนุมัติการดำเนินการความปลอดภัยจริง เฉพาะเจ้าของเท่านั้น"
    },
    {
      "path": "app/api/admin/ide/security/defense/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "แสดงสรุปการป้องกันจริงแบบอ่านอย่างเดียว เฉพาะเจ้าของเท่านั้น"
    },
    {
      "path": "app/api/admin/ide/security/capabilities/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "แสดงรายการความสามารถที่จำกัดสิทธิ์จริง เฉพาะเจ้าของเท่านั้น"
    },
    {
      "path": "app/api/admin/ide/security/forensics/[artifactId]/timeline/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "แสดงไทม์ไลน์นิติวิทยาศาสตร์ดิจิทัลจริงของอาร์ติแฟกต์หนึ่งรายการแบบอ่านอย่างเดียว เฉพาะเจ้าของเท่านั้น"
    },
    {
      "path": "app/api/admin/ide/workers/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "แสดงรายการ Adapter ผู้ปฏิบัติงานจริงทั้งหมด"
    },
    {
      "path": "app/api/admin/ide/workers/settings/route.ts",
      "retired_at": "2026-12-11T16:23:03.460Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "ดู/แก้ไขการตั้งค่าผู้ปฏิบัติงานจริงของเจ้าของ"
    },
    {
      "path": "app/api/admin/ide/workers/select/route.ts",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "เลือกผู้ปฏิบัติงานจริงแบบกำหนดผลได้ผ่านสะพานเชื่อม"
    },
    {
      "path": "app/api/admin/ide/workers/executions/route.ts",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "แสดงประวัติการทำงานผู้ปฏิบัติงานจริงที่ผูกกับเจ้าของ"
    },
    {
      "path": "app/api/admin/ide/workers/execute/route.ts",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "จุดเริ่มการทำงานผู้ปฏิบัติงานจริงแบบทั่วไป ส่งต่อไปยัง codeWorkerRuntime.ts"
    },
    {
      "path": "app/api/admin/ide/workers/budget/route.ts",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "ดู/ตั้งค่างบประมาณการดำเนินการจริง"
    },
    {
      "path": "app/api/admin/ide/workers/[id]/route.ts",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "แสดงรายละเอียด Adapter ผู้ปฏิบัติงานจริงหนึ่งรายการ"
    },
    {
      "path": "app/api/admin/ide/workers/executions/[id]/route.ts",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "แสดงรายละเอียดการทำงานผู้ปฏิบัติงานจริงหนึ่งรายการ"
    },
    {
      "path": "app/api/admin/ide/workers/[id]/health/route.ts",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "ตรวจสุขภาพ Adapter ผู้ปฏิบัติงานจริงแบบสด"
    },
    {
      "path": "app/api/admin/ide/security/external-surface/domains/route.ts",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET/POST /api/admin/ide/security/external-surface/domains — ลงทะเบียนและแสดงรายการโดเมนสินทรัพย์จริง เฉพาะผู้ดูแลระบบสูงสุด"
    },
    {
      "path": "app/api/admin/ide/security/external-surface/domains/[id]/verify/route.ts",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "POST /api/admin/ide/security/external-surface/domains/[id]/verify — การยืนยันโดเมนสินทรัพย์อย่างชัดเจนแยกต่างหากโดยเจ้าของระบบ เฉพาะผู้ดูแลระบบสูงสุด"
    },
    {
      "path": "app/api/admin/ide/security/external-surface/discover/route.ts",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "POST /api/admin/ide/security/external-surface/discover — รันการค้นหาพื้นผิวโจมตีภายนอกจริงที่ผ่านประตูอนุมัติสำหรับโดเมนสินทรัพย์ที่ยืนยันแล้ว เฉพาะผู้ดูแลระบบสูงสุด"
    },
    {
      "path": "app/api/admin/ide/execution-context/route.ts",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET/POST /api/admin/ide/execution-context — บริบทการดำเนินการปัจจุบันที่บันทึกจริงและการเขียน checkpoint เฉพาะผู้ดูแลระบบ"
    },
    {
      "path": "app/api/admin/ide/execution-context/gate/route.ts",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET /api/admin/ide/execution-context/gate?step= — ตรวจสอบประตูอนุมัติ Step ที่กำหนดแน่นอนตามจริง เฉพาะผู้ดูแลระบบ"
    },
    {
      "path": "app/api/admin/ide/execution-context/approve/route.ts",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "POST /api/admin/ide/execution-context/approve — ช่องทางเดียวที่ตั้งค่าการอนุมัติ Step ของเจ้าของได้จริง เป็นการกระทำแยกต่างหากที่ชัดเจน เฉพาะผู้ดูแลระบบ"
    },
    {
      "path": "app/api/admin/ide/command/route.ts",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "POST /api/admin/ide/command — จุดเข้าใช้งานพื้นที่คำสั่งเจ้าของ จัดเส้นทางเจตนาที่กำหนดแน่นอนตามจริงเท่านั้น เฉพาะผู้ดูแลระบบ"
    },
    {
      "path": "app/api/admin/ide/factory-readiness/route.ts",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "GET /api/admin/ide/factory-readiness — คำตัดสินความพร้อมของโรงงานแบบสดจริง ?record=1 บันทึกหลักฐานจริงและ checkpoint บริบทการดำเนินการ เฉพาะผู้ดูแลระบบ"
    },
    {
      "path": "app/api/admin/ide/owner-command/route.ts",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "POST /api/admin/ide/owner-command — จุดเข้าคำสั่งเจ้าของแบบเต็มรูปแบบ ลองเส้นทางเดิมที่กำหนดแน่นอนก่อน ถ้าไม่ตรงจึงส่งต่อให้ระบบขับเคลื่อนอัตโนมัติจริง เฉพาะผู้ดูแลระบบ"
    },
    {
      "path": "app/api/admin/ide/owner-command/approve/route.ts",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "POST /api/admin/ide/owner-command/approve — เจ้าของอนุมัติข้อเสนอจริง แล้วต่อเนื่องเขียนไฟล์/อนุมัติการลบ/Execute-Review-Test อัตโนมัติในคำขอเดียว เฉพาะผู้ดูแลระบบ"
    },
    {
      "path": "app/api/admin/ide/settings/route.ts",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "API จริงสำหรับอ่าน/เขียนค่าตั้งค่า IDE (คนละเส้นทางกับการตั้งค่าบริษัท) ต้องยืนยันตัวตนระดับ Admin ก่อนใช้งานเสมอ ทุกการบันทึกค่าจะสร้างหลักฐานการเปลี่ยนแปลงจริงไว้ด้วย"
    },
    {
      "path": "app/business-workspace-template/page.tsx",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "entry ของ Business Workspace Template — redirect ไป /business-workspace-template/overview"
    },
    {
      "path": "app/business-workspace-template/workspace/page.tsx",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Business Workspace Template — พื้นที่ทำงาน (Workspace)"
    },
    {
      "path": "app/business-workspace-template/tasks/page.tsx",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Business Workspace Template — งาน (Tasks)"
    },
    {
      "path": "app/business-workspace-template/documents/page.tsx",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Business Workspace Template — เอกสาร (Documents)"
    },
    {
      "path": "app/business-workspace-template/overview/page.tsx",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Business Workspace Template — ภาพรวม (Overview)"
    },
    {
      "path": "app/business-workspace-template/login/page.tsx",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "หน้าจอ template login (static prototype — ไม่ผูก Supabase Auth; พื้นที่นี้เป็น dev/review surface)"
    },
    {
      "path": "app/admin/ui-gallery/page.tsx",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "UI Gallery — INDEX (/admin/ui-gallery)"
    },
    {
      "path": "app/admin/ui-gallery/preview/page.tsx",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "UI Gallery — PREVIEW (/admin/ui-gallery/preview?id=<itemId>)"
    },
    {
      "path": "app/admin/ui-gallery/lab/page.tsx",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "UI Gallery — LAB (/admin/ui-gallery/lab)"
    },
    {
      "path": "app/admin/ui-gallery/compare/page.tsx",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "UI Gallery — COMPARE (/admin/ui-gallery/compare?ids=a,b,c  |  ?preset=<presetId>)"
    },
    {
      "path": "app/admin/ui-gallery/_lib/uiIndex.ts",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "UI Gallery — uiIndex.ts"
    },
    {
      "path": "app/admin/ui-gallery/_lib/uiCatalog.ts",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "UI Gallery — uiCatalog.ts"
    },
    {
      "path": "app/admin/ui-gallery/_lib/componentHost.tsx",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "UI Gallery — componentHost.tsx"
    },
    {
      "path": "app/business-workspace-template/layout.tsx",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Business Workspace Template — auth boundary ของพื้นที่ template/review (owner, 2026-09-23)"
    },
    {
      "path": "app/admin/ui-gallery/visual-review/page.tsx",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "VISUAL REVIEW — แสดง icon / logo / image asset ที่มีอยู่จริงทั้งหมดในระบบ"
    },
    {
      "path": "app/admin/ui-gallery/business-display/page.tsx",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "BUSINESS DISPLAY — REVIEW (/admin/ui-gallery/business-display)"
    },
    {
      "path": "app/admin/ui-gallery/_lib/visualAssets.ts",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Visual Asset Inventory — ข้อมูลสำหรับหน้าจอ Review เท่านั้น"
    },
    {
      "path": "app/admin/ui-gallery/_lib/iconRegistry.ts",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Icon Registry — รายชื่อ icon component ที่ระบบ *ใช้จริง* (สแกนจาก import ของ lucide-react"
    },
    {
      "path": "app/admin/ui-gallery/_lib/businessDisplayModel.ts",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "BUSINESS DISPLAY MODEL — DATA → DISPLAY MODEL → RENDER"
    },
    {
      "path": "app/admin/ui-gallery/_lib/assemblyHost.tsx",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "UI Gallery — assemblyHost.tsx"
    },
    {
      "path": "app/admin/ui-gallery/_lib/assemblies.ts",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "UI Gallery — assemblies.ts"
    },
    {
      "path": "app/admin/ui-gallery/_lib/BusinessDisplayRenderer.tsx",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "BUSINESS DISPLAY RENDERER — renderer ตัวเดียวสำหรับ display model ทุกชนิด"
    },
    {
      "path": "app/admin/ui-gallery/assistants/page.tsx",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Saved character study; protected by the existing admin layout."
    },
    {
      "path": "app/playground/layout.tsx",
      "retired_at": "2026-12-11T16:23:03.461Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "Server-only metadata for this segment: the page file is \"use client\" and"
    },
    {
      "path": "app/api/v1/drivers/route.ts",
      "retired_at": "2026-12-11T22:19:51.646Z",
      "reason": "ไฟล์ไม่มีอยู่ใน Source แล้ว (Git/Source = source of truth) — ย้ายออกจาก modules ไม่นับเป็น BROKEN ปัจจุบัน",
      "last_status": "active",
      "purpose_th": "ส่ง drivers registry รายการ hardware และ platform ที่ DNA OS ควบคุมได้"
    }
  ]
}
