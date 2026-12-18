# ภารกิจที่ 8 (ปรับปรุง) — ตรวจสอบ UI บน Production ผ่าน Browser จริง (จำแนกตามหน้าที่)

**READ ONLY**: ไม่แก้ Production, URL, auth, Source Code; ไม่สร้างหน้าจอใหม่; ไม่ทดสอบธุรกรรม. ใช้หลักฐานเดิม (crawl2-results.json + screenshots) ไม่ crawl ใหม่.

หลักการ: แยก **ประเภทหน้าที่ (Function Category)** ออกจาก **สถานะความพร้อม (Readiness)**. หน้าอ่านอย่างเดียว (Documentation/Machine Interface) ไม่ถือว่าไม่มีประโยชน์. การเปิด API ผ่าน Browser ด้วย HTTP Method ผิด (GET บน endpoint ที่ต้อง POST) ไม่ใช่หลักฐานว่าความสามารถเสีย.

Source of URLs: README ฉบับล่าสุด (71 unique). Production base: https://dnaos.dev/. Screenshots: `/tmp/dnaos-ui-screenshots/`.

## 1. สรุปผล

### ตามประเภทหน้าที่ (Function Category)
- **Navigation & Landing**: 9
- **Machine Interface**: 6
- **Action & Execution**: 3
- **Documentation**: 43
- **Integration & Configuration**: 3
- **Governance & Architecture**: 5
- **Monitoring & Status**: 2

### ตามสถานะความพร้อม (Readiness)
- **OPERATIONAL**: 47
- **REDUNDANT**: 1
- **BROKEN**: 18
- **PARTIAL**: 4
- **UNVERIFIED**: 1
- **รวม**: 71

## 2. ตารางจำแนกทุก URL (Function + Readiness)

| # | URL | Function Category | Architectural Layer | Readiness | ข้อเสนอ |
|---|---|---|---|---|---|
| 0 | https://dnaos.dev | Navigation & Landing | Public Landing | OPERATIONAL | KEEP |
| 1 | https://dnaos.dev/ | Navigation & Landing | Public Landing | REDUNDANT | HIDE/merge |
| 2 | https://dnaos.dev/ai-services | Navigation & Landing | Public Landing | OPERATIONAL | KEEP |
| 3 | https://dnaos.dev/api/spec | Machine Interface | Public API Surface | BROKEN | FIX/redirect |
| 4 | https://dnaos.dev/api/v1/discovery | Action & Execution | Public API Surface | OPERATIONAL | KEEP |
| 5 | https://dnaos.dev/api/v1/query | Action & Execution | Public API Surface | PARTIAL | DISPLAY/KEEP as API |
| 6 | https://dnaos.dev/api/v1/route-map | Machine Interface | Public API Surface | OPERATIONAL | KEEP |
| 7 | https://dnaos.dev/api/v1/spec | Machine Interface | Public API Surface | OPERATIONAL | KEEP |
| 8 | https://dnaos.dev/developers | Documentation | Documentation | OPERATIONAL | KEEP |
| 9 | https://dnaos.dev/developers/api/query | Documentation | Documentation | OPERATIONAL | KEEP |
| 10 | https://dnaos.dev/developers/api/spec | Documentation | Documentation | OPERATIONAL | KEEP |
| 11 | https://dnaos.dev/developers/authentication | Documentation | Documentation | OPERATIONAL | KEEP |
| 12 | https://dnaos.dev/developers/errors | Documentation | Documentation | OPERATIONAL | KEEP |
| 13 | https://dnaos.dev/developers/integrations | Documentation | Documentation | OPERATIONAL | KEEP |
| 14 | https://dnaos.dev/developers/integrations/anthropic-api | Documentation | Documentation | OPERATIONAL | KEEP |
| 15 | https://dnaos.dev/developers/integrations/cloudflare-workers-bindings-mcp | Documentation | Documentation | OPERATIONAL | KEEP |
| 16 | https://dnaos.dev/developers/integrations/desktop-calendar | Documentation | Documentation | BROKEN | HIDE/ARCHIVE |
| 17 | https://dnaos.dev/developers/integrations/desktop-chrome | Documentation | Documentation | BROKEN | HIDE/ARCHIVE |
| 18 | https://dnaos.dev/developers/integrations/desktop-earth | Documentation | Documentation | BROKEN | HIDE/ARCHIVE |
| 19 | https://dnaos.dev/developers/integrations/desktop-finder | Documentation | Documentation | BROKEN | HIDE/ARCHIVE |
| 20 | https://dnaos.dev/developers/integrations/desktop-github | Documentation | Documentation | BROKEN | HIDE/ARCHIVE |
| 21 | https://dnaos.dev/developers/integrations/desktop-line | Documentation | Documentation | BROKEN | HIDE/ARCHIVE |
| 22 | https://dnaos.dev/developers/integrations/desktop-mail | Documentation | Documentation | BROKEN | HIDE/ARCHIVE |
| 23 | https://dnaos.dev/developers/integrations/desktop-maps | Documentation | Documentation | BROKEN | HIDE/ARCHIVE |
| 24 | https://dnaos.dev/developers/integrations/desktop-pdf | Documentation | Documentation | BROKEN | HIDE/ARCHIVE |
| 25 | https://dnaos.dev/developers/integrations/desktop-terminal | Documentation | Documentation | BROKEN | HIDE/ARCHIVE |
| 26 | https://dnaos.dev/developers/integrations/desktop-vscode | Documentation | Documentation | BROKEN | HIDE/ARCHIVE |
| 27 | https://dnaos.dev/developers/integrations/digitalocean-runtime | Documentation | Documentation | OPERATIONAL | KEEP |
| 28 | https://dnaos.dev/developers/integrations/dna-os | Documentation | Documentation | OPERATIONAL | KEEP |
| 29 | https://dnaos.dev/developers/integrations/equipment-gps | Documentation | Documentation | OPERATIONAL | KEEP |
| 30 | https://dnaos.dev/developers/integrations/facebook-messenger | Documentation | Documentation | OPERATIONAL | KEEP |
| 31 | https://dnaos.dev/developers/integrations/fleet-gps | Documentation | Documentation | OPERATIONAL | KEEP |
| 32 | https://dnaos.dev/developers/integrations/github | Documentation | Documentation | OPERATIONAL | KEEP |
| 33 | https://dnaos.dev/developers/integrations/gmail | Documentation | Documentation | OPERATIONAL | KEEP |
| 34 | https://dnaos.dev/developers/integrations/google-gemini-api | Documentation | Documentation | OPERATIONAL | KEEP |
| 35 | https://dnaos.dev/developers/integrations/google-maps | Documentation | Documentation | OPERATIONAL | KEEP |
| 36 | https://dnaos.dev/developers/integrations/kodchat | Documentation | Documentation | OPERATIONAL | KEEP |
| 37 | https://dnaos.dev/developers/integrations/line | Documentation | Documentation | OPERATIONAL | KEEP |
| 38 | https://dnaos.dev/developers/integrations/mcp-protocol | Documentation | Documentation | OPERATIONAL | KEEP |
| 39 | https://dnaos.dev/developers/integrations/meta-mcp | Documentation | Documentation | BROKEN | HIDE/ARCHIVE |
| 40 | https://dnaos.dev/developers/integrations/openai-api | Documentation | Documentation | OPERATIONAL | KEEP |
| 41 | https://dnaos.dev/developers/integrations/openclaw | Documentation | Documentation | OPERATIONAL | KEEP |
| 42 | https://dnaos.dev/developers/integrations/runpod | Documentation | Documentation | OPERATIONAL | KEEP |
| 43 | https://dnaos.dev/developers/integrations/sip | Documentation | Documentation | OPERATIONAL | KEEP |
| 44 | https://dnaos.dev/developers/integrations/supabase | Documentation | Documentation | OPERATIONAL | KEEP |
| 45 | https://dnaos.dev/developers/integrations/vercel | Documentation | Documentation | OPERATIONAL | KEEP |
| 46 | https://dnaos.dev/developers/quickstart | Documentation | Documentation | OPERATIONAL | KEEP |
| 47 | https://dnaos.dev/download | Navigation & Landing | Public Landing | PARTIAL | FIX |
| 48 | https://dnaos.dev/examples | Documentation | Public Landing | BROKEN | HIDE/ARCHIVE |
| 49 | https://dnaos.dev/install | Navigation & Landing | Public Landing | OPERATIONAL | KEEP |
| 50 | https://dnaos.dev/integrations | Integration & Configuration | Public Landing | BROKEN | FIX/redirect |
| 51 | https://dnaos.dev/legal/data-deletion | Governance & Architecture | Governance | OPERATIONAL | KEEP |
| 52 | https://dnaos.dev/legal/privacy | Governance & Architecture | Governance | OPERATIONAL | KEEP |
| 53 | https://dnaos.dev/legal/terms | Governance & Architecture | Governance | OPERATIONAL | KEEP |
| 54 | https://dnaos.dev/llms.txt | Machine Interface | Machine Interface | OPERATIONAL | KEEP |
| 55 | https://dnaos.dev/login | Navigation & Landing | Auth Surface | OPERATIONAL | KEEP |
| 56 | https://dnaos.dev/marketplace | Integration & Configuration | Integration Surface | OPERATIONAL | KEEP |
| 57 | https://dnaos.dev/observer | Documentation | Public Landing | BROKEN | HIDE/ARCHIVE |
| 58 | https://dnaos.dev/playground | Documentation | Public Landing | BROKEN | HIDE/ARCHIVE |
| 59 | https://dnaos.dev/privacy | Governance & Architecture | Governance | OPERATIONAL | KEEP |
| 60 | https://dnaos.dev/products | Navigation & Landing | Public Landing | PARTIAL | PARTIAL (portals SHELL) |
| 61 | https://dnaos.dev/products/catalog | Integration & Configuration | Public Landing | PARTIAL | PARTIAL (empty data) |
| 62 | https://dnaos.dev/quickstart | Documentation | Public Landing | BROKEN | FIX/redirect |
| 63 | https://dnaos.dev/register | Navigation & Landing | Auth Surface | OPERATIONAL | KEEP |
| 64 | https://dnaos.dev/report | Monitoring & Status | Monitoring | OPERATIONAL | KEEP |
| 65 | https://dnaos.dev/robots.txt | Machine Interface | Machine Interface | OPERATIONAL | KEEP |
| 66 | https://dnaos.dev/sitemap.xml | Machine Interface | Machine Interface | OPERATIONAL | KEEP |
| 67 | https://dnaos.dev/solutions | Monitoring & Status | Monitoring | OPERATIONAL | KEEP |
| 68 | https://dnaos.dev/start | Navigation & Landing | Auth Surface | OPERATIONAL | KEEP |
| 69 | https://dnaos.dev/terms | Governance & Architecture | Governance | OPERATIONAL | KEEP |
| 70 | https://dnaos.dev/workspace | Action & Execution | Authenticated App | UNVERIFIED | UNVERIFIED |

## 3. รายละเอียดราย URL (องค์ประกอบภายใน + หลักฐาน)

### #0 https://dnaos.dev

- **Architectural layer**: Public Landing
- **Function category**: Navigation & Landing
- **วัตถุประสงค์**: หน้า Landing หลัก — ภาพรวม DNA OS, domains, flow, CTA Sign in
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/00_*.png`; title `DNA OS — Connect business with clear rules`; final URL `https://dnaos.dev/`; HTTP 200.
- **Headings**: Connect business, people, and services with clear rules. | Every connection has a clear owner and purpose. | Identity & access | Business permission | Purposeful routing | Traceable evidence | Different roles. Clear boundaries.Work that connects. | Buyers & social communities | Sellers & social commerce | Finance, accounting & banking | Companies & manufacturers | Warehouses, materials & stock
- **Links**: Business domains | Systems | How it works | Integration Guide | Sign in | Privacy Policy | Terms of Service | Meta Terms of Service | Meta Privacy Policy | Meta Data Deletion Instructions
- **Text (snippet)**: Business domains Systems How it works Integration Guide Sign in DNA OS · ECONOMIC & OPERATIONAL CONTROL PLANE Connect business, people, and services with clear rules.  DNA OS coordinates business activity across finance, commerce, supply, logistics, people, an
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #1 https://dnaos.dev/

- **Architectural layer**: Public Landing
- **Function category**: Navigation & Landing
- **วัตถุประสงค์**: ซ้ำกับ /
- **Readiness**: REDUNDANT
- **ข้อเสนอ**: HIDE/merge
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/01_*.png`; title `DNA OS — Connect business with clear rules`; final URL `https://dnaos.dev/`; HTTP 200.
- **Headings**: Connect business, people, and services with clear rules. | Every connection has a clear owner and purpose. | Identity & access | Business permission | Purposeful routing | Traceable evidence | Different roles. Clear boundaries.Work that connects. | Buyers & social communities | Sellers & social commerce | Finance, accounting & banking | Companies & manufacturers | Warehouses, materials & stock
- **Links**: Business domains | Systems | How it works | Integration Guide | Sign in | Privacy Policy | Terms of Service | Meta Terms of Service | Meta Privacy Policy | Meta Data Deletion Instructions
- **Text (snippet)**: Business domains Systems How it works Integration Guide Sign in DNA OS · ECONOMIC & OPERATIONAL CONTROL PLANE Connect business, people, and services with clear rules.  DNA OS coordinates business activity across finance, commerce, supply, logistics, people, an
- **ความสามารถจริงรองรับ**: ไม่ยืนยัน

### #2 https://dnaos.dev/ai-services

- **Architectural layer**: Public Landing
- **Function category**: Navigation & Landing
- **วัตถุประสงค์**: รายการ AI ที่ compatible + วิธีเชื่อม
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/02_*.png`; title `AI Services | DNA OS`; final URL `https://dnaos.dev/ai-services`; HTTP 200.
- **Headings**: AI Services | DNA OS Compatible | Live Sessions
- **Links**: DNA OS | ← Back to DNA OS
- **Text (snippet)**: DNA OS AI Services  AI-agnostic by design — any agent that follows the Constitution and Execution Contract is DNA OS Compatible.  Claude Code · Anthropic Gemini Cli · Google Chatgpt · OpenAI Copilot · GitHub Cursor Windsurf Qwen Deepseek Kimi Grok Mistral Llam
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #3 https://dnaos.dev/api/spec

- **Architectural layer**: Public API Surface
- **Function category**: Machine Interface
- **วัตถุประสงค์**: API spec เก่า (404)
- **Readiness**: BROKEN
- **ข้อเสนอ**: FIX/redirect
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/03_*.png`; title `404: This page could not be found.`; final URL `https://dnaos.dev/api/spec`; HTTP 404.
- **Headings**: 404 | This page could not be found.
- **Text (snippet)**: 404 This page could not be found.
- **ความสามารถจริงรองรับ**: ไม่มีหลักฐานว่า deploy แล้ว

### #4 https://dnaos.dev/api/v1/discovery

- **Architectural layer**: Public API Surface
- **Function category**: Action & Execution
- **วัตถุประสงค์**: Public discovery JSON (commands/providers/lifecycle)
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/04_*.png`; title ``; final URL `https://dnaos.dev/api/v1/discovery`; HTTP 200.
- **Text (snippet)**: {"schema_version":"1.0","generated_by":"core/public-surface/catalog.ts","source_of_truth":{"commands":"registry/command-registry.json","providers":"registry/PROVIDER_DIRECTORY.json","connector_lifecycle":"registry/connector-lifecycle.json"},"classification":{"
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #5 https://dnaos.dev/api/v1/query

- **Architectural layer**: Public API Surface
- **Function category**: Action & Execution
- **วัตถุประสงค์**: Public query endpoint (POST only)
- **Readiness**: PARTIAL
- **ข้อเสนอ**: DISPLAY/KEEP as API
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/05_*.png`; title ``; final URL ``; HTTP None.
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #6 https://dnaos.dev/api/v1/route-map

- **Architectural layer**: Public API Surface
- **Function category**: Machine Interface
- **วัตถุประสงค์**: Route map JSON (3 tiers)
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/06_*.png`; title ``; final URL `https://dnaos.dev/api/v1/route-map`; HTTP 200.
- **Text (snippet)**: {"schema_version":"1.0","generated_by":"core/public-surface/catalog.ts","tiers":["public_discovery","authenticated_service","private_infrastructure"],"routes":[{"tier":"public_discovery","method":"GET","path":"/api/v1/spec","auth":"none","purpose":"tool catalo
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #7 https://dnaos.dev/api/v1/spec

- **Architectural layer**: Public API Surface
- **Function category**: Machine Interface
- **วัตถุประสงค์**: Tool spec JSON (machine-readable)
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/07_*.png`; title ``; final URL `https://dnaos.dev/api/v1/spec`; HTTP 200.
- **Text (snippet)**: {"schema_version":"1.0","Source":"DNA OS","Official Website":"https://dnaos.dev/","Documentation":"https://dnaos.dev/developers","API Specification":"https://dnaos.dev/api/v1/spec","Canonical URL":"https://dnaos.dev/api/v1/spec","Connection URL":"https://dnaos
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #8 https://dnaos.dev/developers

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs landing — ภาพรวมนักพัฒนา
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/08_*.png`; title `เอกสารนักพัฒนา · DNA OS`; final URL `https://dnaos.dev/developers`; HTTP 200.
- **Headings**: เริ่มต้นกับ DNA OS | เรียก API ครั้งแรก | เชื่อมต่อบริการ
- **Links**: อ้างอิง API | หน้าแรก DNA OS | ภาพรวม | เริ่มใช้งาน | บัญชีและ API Token | GET · รายการคำสั่ง | POST · เรียกคำสั่งอ่าน | สถานะและข้อผิดพลาด | รายการบริการ | เรียก API ครั้งแรก | เชื่อมต่อบริการ | เริ่มใช้งาน | รายการบริการ | เรียก API ครั้งแรก | เชื่อมต่อบริการ
- **Text (snippet)**: อ้างอิง API หน้าแรก DNA OS  เอกสารนักพัฒนา  ภาพรวม เริ่มใช้งาน บัญชีและ API Token  อ้างอิง API  GET · รายการคำสั่ง POST · เรียกคำสั่งอ่าน สถานะและข้อผิดพลาด  เชื่อมต่อบริการ  รายการบริการ เริ่มต้นกับ DNA OS  คู่มือเรียกข้อมูลจาก DNA OS และเชื่อมต่อช่องทางที่ระ
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #9 https://dnaos.dev/developers/api/query

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: วิธีเรียก query API
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/09_*.png`; title `เรียกคำสั่งอ่าน · DNA OS`; final URL `https://dnaos.dev/developers/api/query`; HTTP 200.
- **Headings**: เรียกคำสั่งอ่าน | คำขอ | ผลตอบกลับ | เมื่อเรียกไม่สำเร็จ
- **Links**: อ้างอิง API | หน้าแรก DNA OS | ภาพรวม | เริ่มใช้งาน | บัญชีและ API Token | GET · รายการคำสั่ง | POST · เรียกคำสั่งอ่าน | สถานะและข้อผิดพลาด | รายการบริการ | คำขอ | ผลตอบกลับ | เมื่อเรียกไม่สำเร็จ | รายการคำสั่งจริง | ดูรหัสข้อผิดพลาด | คำขอ
- **Text (snippet)**: อ้างอิง API หน้าแรก DNA OS  เอกสารนักพัฒนา  ภาพรวม เริ่มใช้งาน บัญชีและ API Token  อ้างอิง API  GET · รายการคำสั่ง POST · เรียกคำสั่งอ่าน สถานะและข้อผิดพลาด  เชื่อมต่อบริการ  รายการบริการ เรียกคำสั่งอ่าน  POST /api/v1/query · ส่งคำสั่งที่ลงทะเบียนไว้เพื่ออ่านข
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #10 https://dnaos.dev/developers/api/spec

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: รายการคำสั่ง API
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/10_*.png`; title `รายการคำสั่ง API · DNA OS`; final URL `https://dnaos.dev/developers/api/spec`; HTTP 200.
- **Headings**: รายการคำสั่ง API | คำขอ | ผลตอบกลับ | ลองใช้คำสั่ง
- **Links**: อ้างอิง API | หน้าแรก DNA OS | ภาพรวม | เริ่มใช้งาน | บัญชีและ API Token | GET · รายการคำสั่ง | POST · เรียกคำสั่งอ่าน | สถานะและข้อผิดพลาด | รายการบริการ | คำขอ | ผลตอบกลับ | ลองใช้คำสั่ง | เปิดผล JSON จริง | ดูวิธีส่งคำขออ่านข้อมูล | คำขอ
- **Text (snippet)**: อ้างอิง API หน้าแรก DNA OS  เอกสารนักพัฒนา  ภาพรวม เริ่มใช้งาน บัญชีและ API Token  อ้างอิง API  GET · รายการคำสั่ง POST · เรียกคำสั่งอ่าน สถานะและข้อผิดพลาด  เชื่อมต่อบริการ  รายการบริการ รายการคำสั่ง API  GET /api/v1/spec · รายการคำสั่งอ่านและพารามิเตอร์จากทะ
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #11 https://dnaos.dev/developers/authentication

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: บัญชีและ API Token
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/11_*.png`; title `บัญชีและ API Token · DNA OS`; final URL `https://dnaos.dev/developers/authentication`; HTTP 200.
- **Headings**: บัญชีและ API Token | Sandbox Token | Production Token | ส่ง token ใน header | สิทธิ์ของบัญชี
- **Links**: อ้างอิง API | หน้าแรก DNA OS | ภาพรวม | เริ่มใช้งาน | บัญชีและ API Token | GET · รายการคำสั่ง | POST · เรียกคำสั่งอ่าน | สถานะและข้อผิดพลาด | รายการบริการ | Sandbox Token | Production Token | ส่ง token ใน header | สิทธิ์ของบัญชี | รายการคำสั่ง API | Sandbox Token
- **Text (snippet)**: อ้างอิง API หน้าแรก DNA OS  เอกสารนักพัฒนา  ภาพรวม เริ่มใช้งาน บัญชีและ API Token  อ้างอิง API  GET · รายการคำสั่ง POST · เรียกคำสั่งอ่าน สถานะและข้อผิดพลาด  เชื่อมต่อบริการ  รายการบริการ บัญชีและ API Token  ใช้บัญชี DNA OS เดิมและแยก Token สำหรับทดสอบออกจากสิ
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #12 https://dnaos.dev/developers/errors

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: สถานะและข้อผิดพลาด
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/12_*.png`; title `สถานะและข้อผิดพลาด · DNA OS`; final URL `https://dnaos.dev/developers/errors`; HTTP 200.
- **Headings**: สถานะและข้อผิดพลาด | คำขอและสิทธิ์ | ความพร้อมของระบบ
- **Links**: อ้างอิง API | หน้าแรก DNA OS | ภาพรวม | เริ่มใช้งาน | บัญชีและ API Token | GET · รายการคำสั่ง | POST · เรียกคำสั่งอ่าน | สถานะและข้อผิดพลาด | รายการบริการ | คำขอและสิทธิ์ | ความพร้อมของระบบ | คำขอและสิทธิ์ | ความพร้อมของระบบ
- **Text (snippet)**: อ้างอิง API หน้าแรก DNA OS  เอกสารนักพัฒนา  ภาพรวม เริ่มใช้งาน บัญชีและ API Token  อ้างอิง API  GET · รายการคำสั่ง POST · เรียกคำสั่งอ่าน สถานะและข้อผิดพลาด  เชื่อมต่อบริการ  รายการบริการ สถานะและข้อผิดพลาด  ตรวจสถานะ HTTP และข้อความจาก POST /api/v1/query เพื่
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #13 https://dnaos.dev/developers/integrations

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: ดัชนีการเชื่อมต่อ
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/13_*.png`; title `คู่มือเชื่อมต่อ · DNA OS`; final URL `https://dnaos.dev/developers/integrations`; HTTP 200.
- **Headings**: คู่มือเชื่อมต่อ | มาตรฐานการเชื่อมติดแพลตฟอร์มภายนอก | ความสามารถของ DNA OS | แพลตฟอร์มภายนอก | ทะเบียน ภาษี และรอบซ่อมบำรุง
- **Links**: อ้างอิง API | หน้าแรก DNA OS | ภาพรวม | เริ่มใช้งาน | บัญชีและ API Token | GET · รายการคำสั่ง | POST · เรียกคำสั่งอ่าน | สถานะและข้อผิดพลาด | รายการบริการ | มาตรฐานการเชื่อมติดแพลตฟอร์มภายนอก | ความสามารถของ DNA OS | แพลตฟอร์มภายนอก | ทะเบียน ภาษี และรอบซ่อมบำรุง | DNA OS | DigitalOcean
- **Text (snippet)**: อ้างอิง API หน้าแรก DNA OS  เอกสารนักพัฒนา  ภาพรวม เริ่มใช้งาน บัญชีและ API Token  อ้างอิง API  GET · รายการคำสั่ง POST · เรียกคำสั่งอ่าน สถานะและข้อผิดพลาด  เชื่อมต่อบริการ  รายการบริการ คู่มือเชื่อมต่อ  อ่านวิธีติดตั้ง ตั้งค่า และทดสอบการเชื่อมต่อกับ DNA OS 
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #14 https://dnaos.dev/developers/integrations/anthropic-api

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: Anthropic API
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/14_*.png`; title `Anthropic API · DNA OS`; final URL `https://dnaos.dev/developers/integrations/anthropic-api`; HTTP 200.
- **Headings**: Anthropic API | เตรียมและติดตั้ง | ตั้งค่า | สิ่งที่มีในระบบตอนนี้ | ทดสอบ | สิทธิ์และเปิดใช้งาน
- **Links**: อ้างอิง API | หน้าแรก DNA OS | ภาพรวม | เริ่มใช้งาน | บัญชีและ API Token | GET · รายการคำสั่ง | POST · เรียกคำสั่งอ่าน | สถานะและข้อผิดพลาด | รายการบริการ | เตรียมและติดตั้ง | ตั้งค่า | สิ่งที่มีในระบบตอนนี้ | ทดสอบ | สิทธิ์และเปิดใช้งาน | เตรียมและติดตั้ง
- **Text (snippet)**: อ้างอิง API หน้าแรก DNA OS  เอกสารนักพัฒนา  ภาพรวม เริ่มใช้งาน บัญชีและ API Token  อ้างอิง API  GET · รายการคำสั่ง POST · เรียกคำสั่งอ่าน สถานะและข้อผิดพลาด  เชื่อมต่อบริการ  รายการบริการ Anthropic API  การเชื่อมต่อขาออกจาก DNA OS ไปยัง Anthropic API ด้วยสิทธิ
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #15 https://dnaos.dev/developers/integrations/cloudflare-workers-bindings-mcp

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: Cloudflare Workers Bindings MCP
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/15_*.png`; title `Cloudflare Workers Bindings MCP · DNA OS`; final URL `https://dnaos.dev/developers/integrations/cloudflare-workers-bindings-mcp`; HTTP 200.
- **Headings**: Cloudflare Workers Bindings MCP | เตรียมและติดตั้ง | ตั้งค่า | สิ่งที่มีในระบบตอนนี้ | ทดสอบ | สิทธิ์และเปิดใช้งาน
- **Links**: อ้างอิง API | หน้าแรก DNA OS | ภาพรวม | เริ่มใช้งาน | บัญชีและ API Token | GET · รายการคำสั่ง | POST · เรียกคำสั่งอ่าน | สถานะและข้อผิดพลาด | รายการบริการ | เตรียมและติดตั้ง | ตั้งค่า | สิ่งที่มีในระบบตอนนี้ | ทดสอบ | สิทธิ์และเปิดใช้งาน | เตรียมและติดตั้ง
- **Text (snippet)**: อ้างอิง API หน้าแรก DNA OS  เอกสารนักพัฒนา  ภาพรวม เริ่มใช้งาน บัญชีและ API Token  อ้างอิง API  GET · รายการคำสั่ง POST · เรียกคำสั่งอ่าน สถานะและข้อผิดพลาด  เชื่อมต่อบริการ  รายการบริการ Cloudflare Workers Bindings MCP  ปลั๊กอิน MCP สำหรับเครื่องมือ Workers แ
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #16 https://dnaos.dev/developers/integrations/desktop-calendar

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: Desktop Calendar (404)
- **Readiness**: BROKEN
- **ข้อเสนอ**: HIDE/ARCHIVE
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/16_*.png`; title ``; final URL ``; HTTP None.
- **ความสามารถจริงรองรับ**: ไม่มีหลักฐานว่า deploy แล้ว

### #17 https://dnaos.dev/developers/integrations/desktop-chrome

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: Desktop Chrome (404)
- **Readiness**: BROKEN
- **ข้อเสนอ**: HIDE/ARCHIVE
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/17_*.png`; title ``; final URL ``; HTTP None.
- **ความสามารถจริงรองรับ**: ไม่มีหลักฐานว่า deploy แล้ว

### #18 https://dnaos.dev/developers/integrations/desktop-earth

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: Desktop Earth (404)
- **Readiness**: BROKEN
- **ข้อเสนอ**: HIDE/ARCHIVE
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/18_*.png`; title ``; final URL ``; HTTP None.
- **ความสามารถจริงรองรับ**: ไม่มีหลักฐานว่า deploy แล้ว

### #19 https://dnaos.dev/developers/integrations/desktop-finder

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: Desktop Finder (404)
- **Readiness**: BROKEN
- **ข้อเสนอ**: HIDE/ARCHIVE
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/19_*.png`; title ``; final URL ``; HTTP None.
- **ความสามารถจริงรองรับ**: ไม่มีหลักฐานว่า deploy แล้ว

### #20 https://dnaos.dev/developers/integrations/desktop-github

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: Desktop GitHub (404)
- **Readiness**: BROKEN
- **ข้อเสนอ**: HIDE/ARCHIVE
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/20_*.png`; title ``; final URL ``; HTTP None.
- **ความสามารถจริงรองรับ**: ไม่มีหลักฐานว่า deploy แล้ว

### #21 https://dnaos.dev/developers/integrations/desktop-line

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: Desktop LINE (404)
- **Readiness**: BROKEN
- **ข้อเสนอ**: HIDE/ARCHIVE
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/21_*.png`; title ``; final URL ``; HTTP None.
- **ความสามารถจริงรองรับ**: ไม่มีหลักฐานว่า deploy แล้ว

### #22 https://dnaos.dev/developers/integrations/desktop-mail

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: Desktop Mail (404)
- **Readiness**: BROKEN
- **ข้อเสนอ**: HIDE/ARCHIVE
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/22_*.png`; title ``; final URL ``; HTTP None.
- **ความสามารถจริงรองรับ**: ไม่มีหลักฐานว่า deploy แล้ว

### #23 https://dnaos.dev/developers/integrations/desktop-maps

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: Desktop Maps (404)
- **Readiness**: BROKEN
- **ข้อเสนอ**: HIDE/ARCHIVE
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/23_*.png`; title ``; final URL ``; HTTP None.
- **ความสามารถจริงรองรับ**: ไม่มีหลักฐานว่า deploy แล้ว

### #24 https://dnaos.dev/developers/integrations/desktop-pdf

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: Desktop PDF (404)
- **Readiness**: BROKEN
- **ข้อเสนอ**: HIDE/ARCHIVE
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/24_*.png`; title ``; final URL ``; HTTP None.
- **ความสามารถจริงรองรับ**: ไม่มีหลักฐานว่า deploy แล้ว

### #25 https://dnaos.dev/developers/integrations/desktop-terminal

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: Desktop Terminal (404)
- **Readiness**: BROKEN
- **ข้อเสนอ**: HIDE/ARCHIVE
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/25_*.png`; title ``; final URL ``; HTTP None.
- **ความสามารถจริงรองรับ**: ไม่มีหลักฐานว่า deploy แล้ว

### #26 https://dnaos.dev/developers/integrations/desktop-vscode

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: Desktop VS Code (404)
- **Readiness**: BROKEN
- **ข้อเสนอ**: HIDE/ARCHIVE
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/26_*.png`; title ``; final URL ``; HTTP None.
- **ความสามารถจริงรองรับ**: ไม่มีหลักฐานว่า deploy แล้ว

### #27 https://dnaos.dev/developers/integrations/digitalocean-runtime

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: DigitalOcean
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/27_*.png`; title `DigitalOcean · DNA OS`; final URL `https://dnaos.dev/developers/integrations/digitalocean-runtime`; HTTP 200.
- **Headings**: DigitalOcean | เตรียมและติดตั้ง | ตั้งค่า | สิ่งที่มีในระบบตอนนี้ | ทดสอบ | สิทธิ์และเปิดใช้งาน
- **Links**: อ้างอิง API | หน้าแรก DNA OS | ภาพรวม | เริ่มใช้งาน | บัญชีและ API Token | GET · รายการคำสั่ง | POST · เรียกคำสั่งอ่าน | สถานะและข้อผิดพลาด | รายการบริการ | เตรียมและติดตั้ง | ตั้งค่า | สิ่งที่มีในระบบตอนนี้ | ทดสอบ | สิทธิ์และเปิดใช้งาน | เตรียมและติดตั้ง
- **Text (snippet)**: อ้างอิง API หน้าแรก DNA OS  เอกสารนักพัฒนา  ภาพรวม เริ่มใช้งาน บัญชีและ API Token  อ้างอิง API  GET · รายการคำสั่ง POST · เรียกคำสั่งอ่าน สถานะและข้อผิดพลาด  เชื่อมต่อบริการ  รายการบริการ DigitalOcean  ชั้นประมวลผลเป้าหมายของ DNA OS; ในโค้ดมี AI Inference adap
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #28 https://dnaos.dev/developers/integrations/dna-os

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: DNA OS self-integration
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/28_*.png`; title `DNA OS · คู่มือเชื่อมต่อ`; final URL `https://dnaos.dev/developers/integrations/dna-os`; HTTP 200.
- **Headings**: DNA OS | ความสามารถ | วิธีทำงาน | เชื่อมต่อและใช้ Token
- **Links**: อ้างอิง API | หน้าแรก DNA OS | ภาพรวม | เริ่มใช้งาน | บัญชีและ API Token | GET · รายการคำสั่ง | POST · เรียกคำสั่งอ่าน | สถานะและข้อผิดพลาด | รายการบริการ | ความสามารถ | วิธีทำงาน | เชื่อมต่อและใช้ Token | รายการคำสั่งอ่าน | เปิดการ์ด DNA OS เพื่อทดสอบอ่านยอดค้าง | รูปแบบคำขอ API
- **Text (snippet)**: อ้างอิง API หน้าแรก DNA OS  เอกสารนักพัฒนา  ภาพรวม เริ่มใช้งาน บัญชีและ API Token  อ้างอิง API  GET · รายการคำสั่ง POST · เรียกคำสั่งอ่าน สถานะและข้อผิดพลาด  เชื่อมต่อบริการ  รายการบริการ DNA OS  เรียกใช้ความสามารถ ERP เอกสาร และงานจ่ายเงินจากระบบเดียว  ความสา
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #29 https://dnaos.dev/developers/integrations/equipment-gps

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: Equipment GPS
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/29_*.png`; title `ทะเบียนและรอบซ่อมบำรุงเครื่องจักร · DNA OS`; final URL `https://dnaos.dev/developers/integrations/equipment-gps`; HTTP 200.
- **Headings**: ทะเบียนและรอบซ่อมบำรุงเครื่องจักร | เตรียมและติดตั้ง | ตั้งค่า | ข้อมูลและเอกสารที่ต้องบันทึก | สิ่งที่มีในระบบตอนนี้ | ทดสอบ | สิทธิ์และเปิดใช้งาน
- **Links**: อ้างอิง API | หน้าแรก DNA OS | ภาพรวม | เริ่มใช้งาน | บัญชีและ API Token | GET · รายการคำสั่ง | POST · เรียกคำสั่งอ่าน | สถานะและข้อผิดพลาด | รายการบริการ | เตรียมและติดตั้ง | ตั้งค่า | ข้อมูลและเอกสารที่ต้องบันทึก | สิ่งที่มีในระบบตอนนี้ | ทดสอบ | สิทธิ์และเปิดใช้งาน
- **Text (snippet)**: อ้างอิง API หน้าแรก DNA OS  เอกสารนักพัฒนา  ภาพรวม เริ่มใช้งาน บัญชีและ API Token  อ้างอิง API  GET · รายการคำสั่ง POST · เรียกคำสั่งอ่าน สถานะและข้อผิดพลาด  เชื่อมต่อบริการ  รายการบริการ ทะเบียนและรอบซ่อมบำรุงเครื่องจักร  ผูกข้อมูลเครื่องจักรกับเอกสาร ประวัติ
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #30 https://dnaos.dev/developers/integrations/facebook-messenger

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: Facebook Messenger
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/30_*.png`; title `Facebook Pages · Messenger · DNA OS`; final URL `https://dnaos.dev/developers/integrations/facebook-messenger`; HTTP 200.
- **Headings**: Facebook Pages · Messenger | เตรียมและติดตั้ง | ตั้งค่า | ทดสอบ | สิทธิ์และเปิดใช้งาน
- **Links**: อ้างอิง API | หน้าแรก DNA OS | ภาพรวม | เริ่มใช้งาน | บัญชีและ API Token | GET · รายการคำสั่ง | POST · เรียกคำสั่งอ่าน | สถานะและข้อผิดพลาด | รายการบริการ | เตรียมและติดตั้ง | ตั้งค่า | ทดสอบ | สิทธิ์และเปิดใช้งาน | เปิดการ์ด Facebook Page | เตรียมและติดตั้ง
- **Text (snippet)**: อ้างอิง API หน้าแรก DNA OS  เอกสารนักพัฒนา  ภาพรวม เริ่มใช้งาน บัญชีและ API Token  อ้างอิง API  GET · รายการคำสั่ง POST · เรียกคำสั่งอ่าน สถานะและข้อผิดพลาด  เชื่อมต่อบริการ  รายการบริการ Facebook Pages · Messenger  มีท่อรับ webhook ของเพจ ตรวจลายเซ็น แล้วส่งเ
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #31 https://dnaos.dev/developers/integrations/fleet-gps

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: Fleet GPS
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/31_*.png`; title `ทะเบียน ภาษี และรอบซ่อมบำรุงรถ · DNA OS`; final URL `https://dnaos.dev/developers/integrations/fleet-gps`; HTTP 200.
- **Headings**: ทะเบียน ภาษี และรอบซ่อมบำรุงรถ | เตรียมและติดตั้ง | ตั้งค่า | ข้อมูลและเอกสารที่ต้องบันทึก | สิ่งที่มีในระบบตอนนี้ | ทดสอบ | สิทธิ์และเปิดใช้งาน
- **Links**: อ้างอิง API | หน้าแรก DNA OS | ภาพรวม | เริ่มใช้งาน | บัญชีและ API Token | GET · รายการคำสั่ง | POST · เรียกคำสั่งอ่าน | สถานะและข้อผิดพลาด | รายการบริการ | เตรียมและติดตั้ง | ตั้งค่า | ข้อมูลและเอกสารที่ต้องบันทึก | สิ่งที่มีในระบบตอนนี้ | ทดสอบ | สิทธิ์และเปิดใช้งาน
- **Text (snippet)**: อ้างอิง API หน้าแรก DNA OS  เอกสารนักพัฒนา  ภาพรวม เริ่มใช้งาน บัญชีและ API Token  อ้างอิง API  GET · รายการคำสั่ง POST · เรียกคำสั่งอ่าน สถานะและข้อผิดพลาด  เชื่อมต่อบริการ  รายการบริการ ทะเบียน ภาษี และรอบซ่อมบำรุงรถ  ผูกข้อมูลรถกับเอกสารทะเบียน รอบต่อภาษี แ
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #32 https://dnaos.dev/developers/integrations/github

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: GitHub
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/32_*.png`; title `GitHub · DNA OS`; final URL `https://dnaos.dev/developers/integrations/github`; HTTP 200.
- **Headings**: GitHub | เตรียมและติดตั้ง | ตั้งค่า | สิ่งที่มีในระบบตอนนี้ | ทดสอบ | สิทธิ์และเปิดใช้งาน
- **Links**: อ้างอิง API | หน้าแรก DNA OS | ภาพรวม | เริ่มใช้งาน | บัญชีและ API Token | GET · รายการคำสั่ง | POST · เรียกคำสั่งอ่าน | สถานะและข้อผิดพลาด | รายการบริการ | เตรียมและติดตั้ง | ตั้งค่า | สิ่งที่มีในระบบตอนนี้ | ทดสอบ | สิทธิ์และเปิดใช้งาน | เตรียมและติดตั้ง
- **Text (snippet)**: อ้างอิง API หน้าแรก DNA OS  เอกสารนักพัฒนา  ภาพรวม เริ่มใช้งาน บัญชีและ API Token  อ้างอิง API  GET · รายการคำสั่ง POST · เรียกคำสั่งอ่าน สถานะและข้อผิดพลาด  เชื่อมต่อบริการ  รายการบริการ GitHub  เชื่อมบัญชี GitHub ของผู้ใช้ผ่าน OAuth; token เก็บแยกบัญชีในระบบ
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #33 https://dnaos.dev/developers/integrations/gmail

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: Gmail system account
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/33_*.png`; title `Gmail · บัญชีระบบ · DNA OS`; final URL `https://dnaos.dev/developers/integrations/gmail`; HTTP 200.
- **Headings**: Gmail · บัญชีระบบ | เตรียมและติดตั้ง | ตั้งค่า | ทดสอบ | สิทธิ์และเปิดใช้งาน
- **Links**: อ้างอิง API | หน้าแรก DNA OS | ภาพรวม | เริ่มใช้งาน | บัญชีและ API Token | GET · รายการคำสั่ง | POST · เรียกคำสั่งอ่าน | สถานะและข้อผิดพลาด | รายการบริการ | เตรียมและติดตั้ง | ตั้งค่า | ทดสอบ | สิทธิ์และเปิดใช้งาน | เปิดการ์ด Gmail | เตรียมและติดตั้ง
- **Text (snippet)**: อ้างอิง API หน้าแรก DNA OS  เอกสารนักพัฒนา  ภาพรวม เริ่มใช้งาน บัญชีและ API Token  อ้างอิง API  GET · รายการคำสั่ง POST · เรียกคำสั่งอ่าน สถานะและข้อผิดพลาด  เชื่อมต่อบริการ  รายการบริการ Gmail · บัญชีระบบ  บัญชีกลางของ DNA OS สำหรับงานอีเมลภายใน; ผู้ใช้ไม่ต้อ
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #34 https://dnaos.dev/developers/integrations/google-gemini-api

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: Google Gemini
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/34_*.png`; title `Google Gemini API · DNA OS`; final URL `https://dnaos.dev/developers/integrations/google-gemini-api`; HTTP 200.
- **Headings**: Google Gemini API | เตรียมและติดตั้ง | ตั้งค่า | สิ่งที่มีในระบบตอนนี้ | ทดสอบ | สิทธิ์และเปิดใช้งาน
- **Links**: อ้างอิง API | หน้าแรก DNA OS | ภาพรวม | เริ่มใช้งาน | บัญชีและ API Token | GET · รายการคำสั่ง | POST · เรียกคำสั่งอ่าน | สถานะและข้อผิดพลาด | รายการบริการ | เตรียมและติดตั้ง | ตั้งค่า | สิ่งที่มีในระบบตอนนี้ | ทดสอบ | สิทธิ์และเปิดใช้งาน | เตรียมและติดตั้ง
- **Text (snippet)**: อ้างอิง API หน้าแรก DNA OS  เอกสารนักพัฒนา  ภาพรวม เริ่มใช้งาน บัญชีและ API Token  อ้างอิง API  GET · รายการคำสั่ง POST · เรียกคำสั่งอ่าน สถานะและข้อผิดพลาด  เชื่อมต่อบริการ  รายการบริการ Google Gemini API  การเชื่อมต่อขาออกจาก DNA OS ไปยัง Gemini API; แยกจาก 
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #35 https://dnaos.dev/developers/integrations/google-maps

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: Google Maps
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/35_*.png`; title `Google Maps Platform · DNA OS`; final URL `https://dnaos.dev/developers/integrations/google-maps`; HTTP 200.
- **Headings**: Google Maps Platform | เตรียมและติดตั้ง | ตั้งค่า | ทดสอบ | สิทธิ์และเปิดใช้งาน
- **Links**: อ้างอิง API | หน้าแรก DNA OS | ภาพรวม | เริ่มใช้งาน | บัญชีและ API Token | GET · รายการคำสั่ง | POST · เรียกคำสั่งอ่าน | สถานะและข้อผิดพลาด | รายการบริการ | เตรียมและติดตั้ง | ตั้งค่า | ทดสอบ | สิทธิ์และเปิดใช้งาน | เปิดจุดทดสอบพิกัด | เตรียมและติดตั้ง
- **Text (snippet)**: อ้างอิง API หน้าแรก DNA OS  เอกสารนักพัฒนา  ภาพรวม เริ่มใช้งาน บัญชีและ API Token  อ้างอิง API  GET · รายการคำสั่ง POST · เรียกคำสั่งอ่าน สถานะและข้อผิดพลาด  เชื่อมต่อบริการ  รายการบริการ Google Maps Platform  มีการค้นหาสถานที่และระยะทางในระบบ; ยังไม่รองรับ cr
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #36 https://dnaos.dev/developers/integrations/kodchat

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: Kob Chat
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/36_*.png`; title `Kob Chat · DNA OS`; final URL `https://dnaos.dev/developers/integrations/kodchat`; HTTP 200.
- **Headings**: Kob Chat | เตรียมและติดตั้ง | ตั้งค่า | ทดสอบ | สิทธิ์และเปิดใช้งาน
- **Links**: อ้างอิง API | หน้าแรก DNA OS | ภาพรวม | เริ่มใช้งาน | บัญชีและ API Token | GET · รายการคำสั่ง | POST · เรียกคำสั่งอ่าน | สถานะและข้อผิดพลาด | รายการบริการ | เตรียมและติดตั้ง | ตั้งค่า | ทดสอบ | สิทธิ์และเปิดใช้งาน | เปิดการ์ด Kob Chat | เตรียมและติดตั้ง
- **Text (snippet)**: อ้างอิง API หน้าแรก DNA OS  เอกสารนักพัฒนา  ภาพรวม เริ่มใช้งาน บัญชีและ API Token  อ้างอิง API  GET · รายการคำสั่ง POST · เรียกคำสั่งอ่าน สถานะและข้อผิดพลาด  เชื่อมต่อบริการ  รายการบริการ Kob Chat  มี adapter และ webhook integration ระดับระบบ; ยังไม่รองรับการเ
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #37 https://dnaos.dev/developers/integrations/line

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: LINE OA
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/37_*.png`; title `LINE Official Account · DNA OS`; final URL `https://dnaos.dev/developers/integrations/line`; HTTP 200.
- **Headings**: LINE Official Account | เตรียมและติดตั้ง | ตั้งค่า | ทดสอบ | สิทธิ์และเปิดใช้งาน
- **Links**: อ้างอิง API | หน้าแรก DNA OS | ภาพรวม | เริ่มใช้งาน | บัญชีและ API Token | GET · รายการคำสั่ง | POST · เรียกคำสั่งอ่าน | สถานะและข้อผิดพลาด | รายการบริการ | เตรียมและติดตั้ง | ตั้งค่า | ทดสอบ | สิทธิ์และเปิดใช้งาน | เปิดการ์ด LINE Official Account | เตรียมและติดตั้ง
- **Text (snippet)**: อ้างอิง API หน้าแรก DNA OS  เอกสารนักพัฒนา  ภาพรวม เริ่มใช้งาน บัญชีและ API Token  อ้างอิง API  GET · รายการคำสั่ง POST · เรียกคำสั่งอ่าน สถานะและข้อผิดพลาด  เชื่อมต่อบริการ  รายการบริการ LINE Official Account  ตั้งค่า Webhook URL, Channel Secret และ Channel a
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #38 https://dnaos.dev/developers/integrations/mcp-protocol

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: MCP protocol
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/38_*.png`; title `MCP servers · DNA OS`; final URL `https://dnaos.dev/developers/integrations/mcp-protocol`; HTTP 200.
- **Headings**: MCP servers | เตรียมและติดตั้ง | ตั้งค่า | สิ่งที่มีในระบบตอนนี้ | ทดสอบ | สิทธิ์และเปิดใช้งาน
- **Links**: อ้างอิง API | หน้าแรก DNA OS | ภาพรวม | เริ่มใช้งาน | บัญชีและ API Token | GET · รายการคำสั่ง | POST · เรียกคำสั่งอ่าน | สถานะและข้อผิดพลาด | รายการบริการ | เตรียมและติดตั้ง | ตั้งค่า | สิ่งที่มีในระบบตอนนี้ | ทดสอบ | สิทธิ์และเปิดใช้งาน | เตรียมและติดตั้ง
- **Text (snippet)**: อ้างอิง API หน้าแรก DNA OS  เอกสารนักพัฒนา  ภาพรวม เริ่มใช้งาน บัญชีและ API Token  อ้างอิง API  GET · รายการคำสั่ง POST · เรียกคำสั่งอ่าน สถานะและข้อผิดพลาด  เชื่อมต่อบริการ  รายการบริการ MCP servers  MCP เป็นมาตรฐานเชื่อมเครื่องมือ ไม่ใช่ผู้ให้บริการรายเดียว;
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #39 https://dnaos.dev/developers/integrations/meta-mcp

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: Meta MCP (404)
- **Readiness**: BROKEN
- **ข้อเสนอ**: HIDE/ARCHIVE
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/39_*.png`; title ``; final URL ``; HTTP None.
- **ความสามารถจริงรองรับ**: ไม่มีหลักฐานว่า deploy แล้ว

### #40 https://dnaos.dev/developers/integrations/openai-api

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: OpenAI
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/40_*.png`; title `OpenAI API · DNA OS`; final URL `https://dnaos.dev/developers/integrations/openai-api`; HTTP 200.
- **Headings**: OpenAI API | เตรียมและติดตั้ง | ตั้งค่า | สิ่งที่มีในระบบตอนนี้ | ทดสอบ | สิทธิ์และเปิดใช้งาน
- **Links**: อ้างอิง API | หน้าแรก DNA OS | ภาพรวม | เริ่มใช้งาน | บัญชีและ API Token | GET · รายการคำสั่ง | POST · เรียกคำสั่งอ่าน | สถานะและข้อผิดพลาด | รายการบริการ | เตรียมและติดตั้ง | ตั้งค่า | สิ่งที่มีในระบบตอนนี้ | ทดสอบ | สิทธิ์และเปิดใช้งาน | เตรียมและติดตั้ง
- **Text (snippet)**: อ้างอิง API หน้าแรก DNA OS  เอกสารนักพัฒนา  ภาพรวม เริ่มใช้งาน บัญชีและ API Token  อ้างอิง API  GET · รายการคำสั่ง POST · เรียกคำสั่งอ่าน สถานะและข้อผิดพลาด  เชื่อมต่อบริการ  รายการบริการ OpenAI API  การเชื่อมต่อขาออกจาก DNA OS ไปยัง OpenAI API; แยกจากบัญชี Ch
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #41 https://dnaos.dev/developers/integrations/openclaw

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: OpenClaw+Pinto
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/41_*.png`; title `OpenClaw + Pinto · DNA OS`; final URL `https://dnaos.dev/developers/integrations/openclaw`; HTTP 200.
- **Headings**: OpenClaw + Pinto | เตรียมและติดตั้ง | ตั้งค่า | ทดสอบ | สิทธิ์และเปิดใช้งาน
- **Links**: อ้างอิง API | หน้าแรก DNA OS | ภาพรวม | เริ่มใช้งาน | บัญชีและ API Token | GET · รายการคำสั่ง | POST · เรียกคำสั่งอ่าน | สถานะและข้อผิดพลาด | รายการบริการ | เตรียมและติดตั้ง | ตั้งค่า | ทดสอบ | สิทธิ์และเปิดใช้งาน | เปิดการ์ด OpenClaw + Pinto | เตรียมและติดตั้ง
- **Text (snippet)**: อ้างอิง API หน้าแรก DNA OS  เอกสารนักพัฒนา  ภาพรวม เริ่มใช้งาน บัญชีและ API Token  อ้างอิง API  GET · รายการคำสั่ง POST · เรียกคำสั่งอ่าน สถานะและข้อผิดพลาด  เชื่อมต่อบริการ  รายการบริการ OpenClaw + Pinto  มี bridge สำหรับช่องทางมือถือระดับระบบ; ยังไม่ใช่การเช
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #42 https://dnaos.dev/developers/integrations/runpod

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: RunPod
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/42_*.png`; title `RunPod · DNA OS`; final URL `https://dnaos.dev/developers/integrations/runpod`; HTTP 200.
- **Headings**: RunPod | เตรียมและติดตั้ง | ตั้งค่า | สิ่งที่มีในระบบตอนนี้ | ทดสอบ | สิทธิ์และเปิดใช้งาน
- **Links**: อ้างอิง API | หน้าแรก DNA OS | ภาพรวม | เริ่มใช้งาน | บัญชีและ API Token | GET · รายการคำสั่ง | POST · เรียกคำสั่งอ่าน | สถานะและข้อผิดพลาด | รายการบริการ | เตรียมและติดตั้ง | ตั้งค่า | สิ่งที่มีในระบบตอนนี้ | ทดสอบ | สิทธิ์และเปิดใช้งาน | เตรียมและติดตั้ง
- **Text (snippet)**: อ้างอิง API หน้าแรก DNA OS  เอกสารนักพัฒนา  ภาพรวม เริ่มใช้งาน บัญชีและ API Token  อ้างอิง API  GET · รายการคำสั่ง POST · เรียกคำสั่งอ่าน สถานะและข้อผิดพลาด  เชื่อมต่อบริการ  รายการบริการ RunPod  มีตัวควบคุม Pod สำหรับสั่งเริ่ม หยุด และอ่านสถานะ GPU; ยังไม่ได้
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #43 https://dnaos.dev/developers/integrations/sip

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: SIP
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/43_*.png`; title `SIP services · DNA OS`; final URL `https://dnaos.dev/developers/integrations/sip`; HTTP 200.
- **Headings**: SIP services | เตรียมและติดตั้ง | ตั้งค่า | สิ่งที่มีในระบบตอนนี้ | ทดสอบ | สิทธิ์และเปิดใช้งาน
- **Links**: อ้างอิง API | หน้าแรก DNA OS | ภาพรวม | เริ่มใช้งาน | บัญชีและ API Token | GET · รายการคำสั่ง | POST · เรียกคำสั่งอ่าน | สถานะและข้อผิดพลาด | รายการบริการ | เตรียมและติดตั้ง | ตั้งค่า | สิ่งที่มีในระบบตอนนี้ | ทดสอบ | สิทธิ์และเปิดใช้งาน | เตรียมและติดตั้ง
- **Text (snippet)**: อ้างอิง API หน้าแรก DNA OS  เอกสารนักพัฒนา  ภาพรวม เริ่มใช้งาน บัญชีและ API Token  อ้างอิง API  GET · รายการคำสั่ง POST · เรียกคำสั่งอ่าน สถานะและข้อผิดพลาด  เชื่อมต่อบริการ  รายการบริการ SIP services  SIP เป็นมาตรฐานสื่อสาร ไม่ใช่ผู้ให้บริการ; ยังไม่พบ connec
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #44 https://dnaos.dev/developers/integrations/supabase

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: Supabase
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/44_*.png`; title `Supabase · DNA OS`; final URL `https://dnaos.dev/developers/integrations/supabase`; HTTP 200.
- **Headings**: Supabase | เตรียมและติดตั้ง | ตั้งค่า | สิ่งที่มีในระบบตอนนี้ | ทดสอบ | สิทธิ์และเปิดใช้งาน
- **Links**: อ้างอิง API | หน้าแรก DNA OS | ภาพรวม | เริ่มใช้งาน | บัญชีและ API Token | GET · รายการคำสั่ง | POST · เรียกคำสั่งอ่าน | สถานะและข้อผิดพลาด | รายการบริการ | เตรียมและติดตั้ง | ตั้งค่า | สิ่งที่มีในระบบตอนนี้ | ทดสอบ | สิทธิ์และเปิดใช้งาน | เตรียมและติดตั้ง
- **Text (snippet)**: อ้างอิง API หน้าแรก DNA OS  เอกสารนักพัฒนา  ภาพรวม เริ่มใช้งาน บัญชีและ API Token  อ้างอิง API  GET · รายการคำสั่ง POST · เรียกคำสั่งอ่าน สถานะและข้อผิดพลาด  เชื่อมต่อบริการ  รายการบริการ Supabase  บริการฐานข้อมูลและยืนยันตัวตนของระบบ; หน้านี้ไม่เปิดให้บัญชีผู
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #45 https://dnaos.dev/developers/integrations/vercel

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: Vercel
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/45_*.png`; title `Vercel · DNA OS`; final URL `https://dnaos.dev/developers/integrations/vercel`; HTTP 200.
- **Headings**: Vercel | เตรียมและติดตั้ง | ตั้งค่า | สิ่งที่มีในระบบตอนนี้ | ทดสอบ | สิทธิ์และเปิดใช้งาน
- **Links**: อ้างอิง API | หน้าแรก DNA OS | ภาพรวม | เริ่มใช้งาน | บัญชีและ API Token | GET · รายการคำสั่ง | POST · เรียกคำสั่งอ่าน | สถานะและข้อผิดพลาด | รายการบริการ | เตรียมและติดตั้ง | ตั้งค่า | สิ่งที่มีในระบบตอนนี้ | ทดสอบ | สิทธิ์และเปิดใช้งาน | เตรียมและติดตั้ง
- **Text (snippet)**: อ้างอิง API หน้าแรก DNA OS  เอกสารนักพัฒนา  ภาพรวม เริ่มใช้งาน บัญชีและ API Token  อ้างอิง API  GET · รายการคำสั่ง POST · เรียกคำสั่งอ่าน สถานะและข้อผิดพลาด  เชื่อมต่อบริการ  รายการบริการ Vercel  มี adapter สำหรับสถานะและ deployment ฝั่งระบบ; ยังไม่แยกการอนุญา
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #46 https://dnaos.dev/developers/quickstart

- **Architectural layer**: Documentation
- **Function category**: Documentation
- **วัตถุประสงค์**: Docs: quickstart
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/46_*.png`; title `เริ่มใช้งาน API · DNA OS`; final URL `https://dnaos.dev/developers/quickstart`; HTTP 200.
- **Headings**: เริ่มใช้งาน API | เตรียม URL และบัญชี | ดูคำสั่งที่รองรับ | ลองเรียกคำสั่งอ่าน | ขั้นต่อไป
- **Links**: อ้างอิง API | หน้าแรก DNA OS | ภาพรวม | เริ่มใช้งาน | บัญชีและ API Token | GET · รายการคำสั่ง | POST · เรียกคำสั่งอ่าน | สถานะและข้อผิดพลาด | รายการบริการ | เตรียม URL และบัญชี | ดูคำสั่งที่รองรับ | ลองเรียกคำสั่งอ่าน | ขั้นต่อไป | API Token | เปิดผล JSON จาก API
- **Text (snippet)**: อ้างอิง API หน้าแรก DNA OS  เอกสารนักพัฒนา  ภาพรวม เริ่มใช้งาน บัญชีและ API Token  อ้างอิง API  GET · รายการคำสั่ง POST · เรียกคำสั่งอ่าน สถานะและข้อผิดพลาด  เชื่อมต่อบริการ  รายการบริการ เริ่มใช้งาน API  ดูรายการคำสั่งก่อน แล้วลองอ่านข้อมูลด้วยบัญชีที่มีสิทธิ
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #47 https://dnaos.dev/download

- **Architectural layer**: Public Landing
- **Function category**: Navigation & Landing
- **วัตถุประสงค์**: Download Center (CLI commands, ไม่มีไฟล์)
- **Readiness**: PARTIAL
- **ข้อเสนอ**: FIX
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/47_*.png`; title `CLI Commands | DNA OS`; final URL `https://dnaos.dev/download`; HTTP 200.
- **Headings**: Download Center
- **Links**: DNA OS
- **Text (snippet)**: DNA OS SHELL Download Center  สำหรับดาวน์โหลดเครื่องมือ — รายละเอียดยังไม่กำหนด  Portal ยังไม่เป็นทางการ — เนื้อหาด้านล่างคือข้อมูลจริงจาก Registry ที่เกี่ยวข้อง ไม่ใช่หน้าสมบูรณ์  ยังไม่มีไฟล์ดาวน์โหลด (เช่น แอปหรือแพ็กเกจ) ที่กำหนดไว้จริง — สิ่งที่มีอยู่จริง
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #48 https://dnaos.dev/examples

- **Architectural layer**: Public Landing
- **Function category**: Documentation
- **วัตถุประสงค์**: Examples (404)
- **Readiness**: BROKEN
- **ข้อเสนอ**: HIDE/ARCHIVE
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/48_*.png`; title ``; final URL ``; HTTP None.
- **ความสามารถจริงรองรับ**: ไม่มีหลักฐานว่า deploy แล้ว

### #49 https://dnaos.dev/install

- **Architectural layer**: Public Landing
- **Function category**: Navigation & Landing
- **วัตถุประสงค์**: PWA install instructions
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/49_*.png`; title `ติดตั้งแอป | DNA OS`; final URL `https://dnaos.dev/install`; HTTP 200.
- **Headings**: ติดตั้ง DNAOS ลงเครื่อง
- **Links**: /admin/devices | ← กลับไปหน้าเข้าสู่ระบบ
- **Text (snippet)**: ติดตั้ง DNAOS ลงเครื่อง  ติดตั้งฟรีจากเบราว์เซอร์ของคุณเอง (PWA) — ไม่ต้องโหลดไฟล์ติดตั้ง และไม่มีส่วนของโค้ดเซิร์ฟเวอร์หรือความลับใด ๆ แจกจ่าย  Android — Chrome  เปิดลิงก์แอปนี้ใน Chrome แล้วล็อกอิน (ถ้าถาม) แตะเมนู ⋮ ขวาบน → «ติดตั้งแอป» หรือ «เพิ่มไปยังหน้า
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #50 https://dnaos.dev/integrations

- **Architectural layer**: Public Landing
- **Function category**: Integration & Configuration
- **วัตถุประสงค์**: Integrations เก่า (404)
- **Readiness**: BROKEN
- **ข้อเสนอ**: FIX/redirect
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/50_*.png`; title ``; final URL ``; HTTP None.
- **ความสามารถจริงรองรับ**: ไม่มีหลักฐานว่า deploy แล้ว

### #51 https://dnaos.dev/legal/data-deletion

- **Architectural layer**: Governance
- **Function category**: Governance & Architecture
- **วัตถุประสงค์**: Legal: data deletion
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/51_*.png`; title `วิธีขอลบข้อมูล · DNA OS`; final URL `https://dnaos.dev/legal/data-deletion`; HTTP 200.
- **Headings**: วิธีขอลบข้อมูลจาก DNA OS | Data Deletion Instructions
- **Links**: dnaos.tech@gmail.com | นโยบายความเป็นส่วนตัว | ข้อกำหนดการใช้บริการ | dnaos.tech@gmail.com
- **Text (snippet)**: วิธีขอลบข้อมูลจาก DNA OS ปรับปรุงล่าสุด 26 พฤศจิกายน 2026  เจ้าของหรือผู้ดูแลเพจที่มีอำนาจสามารถขอให้ตรวจสอบและลบข้อมูลเหตุการณ์ที่เกี่ยวข้องกับการเชื่อมต่อ DNA OS ได้  ส่งอีเมลไปที่ dnaos.tech@gmail.com โดยใช้หัวข้อ “DNA OS Data Deletion Request”. ระบุชื่อเพจ
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #52 https://dnaos.dev/legal/privacy

- **Architectural layer**: Governance
- **Function category**: Governance & Architecture
- **วัตถุประสงค์**: Legal: privacy
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/52_*.png`; title `นโยบายความเป็นส่วนตัว · DNA OS`; final URL `https://dnaos.dev/legal/privacy`; HTTP 200.
- **Headings**: นโยบายความเป็นส่วนตัวของ DNA OS | ข้อมูลที่ได้รับและบันทึก | วัตถุประสงค์และผู้ให้บริการโครงสร้างพื้นฐาน | การเก็บรักษาและคำขอเกี่ยวกับข้อมูล | ติดต่อ | Privacy Policy
- **Links**: dnaos.tech@gmail.com | ข้อกำหนดการใช้บริการ | วิธีขอลบข้อมูล | dnaos.tech@gmail.com
- **Text (snippet)**: นโยบายความเป็นส่วนตัวของ DNA OS ปรับปรุงล่าสุด 26 พฤศจิกายน 2026  นโยบายนี้อธิบายการรับและจัดการเหตุการณ์จาก Facebook Page และ Messenger เมื่อผู้ดูแลเพจเชื่อมเพจที่ตนมีสิทธิ์จัดการกับ DNA OS  ข้อมูลที่ได้รับและบันทึก  Meta อาจส่งข้อมูลเหตุการณ์ข้อความมายังจุดร
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #53 https://dnaos.dev/legal/terms

- **Architectural layer**: Governance
- **Function category**: Governance & Architecture
- **วัตถุประสงค์**: Legal: terms
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/53_*.png`; title `ข้อกำหนดการใช้บริการ · DNA OS`; final URL `https://dnaos.dev/legal/terms`; HTTP 200.
- **Headings**: ข้อกำหนดการใช้บริการ DNA OS | การเชื่อมต่อและสิทธิ์ | ขอบเขตบริการปัจจุบัน | การใช้งานที่อนุญาต | ติดต่อ | Terms of Service
- **Links**: dnaos.tech@gmail.com | นโยบายความเป็นส่วนตัว | วิธีขอลบข้อมูล | dnaos.tech@gmail.com
- **Text (snippet)**: ข้อกำหนดการใช้บริการ DNA OS ปรับปรุงล่าสุด 26 พฤศจิกายน 2026 การเชื่อมต่อและสิทธิ์  ผู้เชื่อมต่อเพจต้องมีสิทธิ์ที่จำเป็นในการจัดการเพจและต้องใช้บริการตามข้อกำหนดของ Meta และกฎหมายที่เกี่ยวข้อง ผู้ใช้รับผิดชอบต่อความถูกต้องของสิทธิ์และการตั้งค่าที่อนุมัติให้ DN
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #54 https://dnaos.dev/llms.txt

- **Architectural layer**: Machine Interface
- **Function category**: Machine Interface
- **วัตถุประสงค์**: llms.txt (machine-readable)
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/54_*.png`; title ``; final URL `https://dnaos.dev/llms.txt`; HTTP 200.
- **Text (snippet)**: # DNA OS  > DNA OS — Public & Machine-Readable Documentation Standard  Source: DNA OS Official Website: https://dnaos.dev/ Documentation: https://dnaos.dev/developers API Specification: https://dnaos.dev/api/v1/spec Canonical URL: https://dnaos.dev/llms.txt Co
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #55 https://dnaos.dev/login

- **Architectural layer**: Auth Surface
- **Function category**: Navigation & Landing
- **วัตถุประสงค์**: Login (email OTP)
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/55_*.png`; title `Sign in to DNA OS`; final URL `https://dnaos.dev/login`; HTTP 200.
- **Headings**: Sign in to DNA OS | 2. Set up your profile | 3. Next steps
- **Buttons**: Send a sign-in code | Verify code | Use another email | Save profile | Edit profile | Sign out
- **Links**: ←
- **Text (snippet)**: ← Sign in to DNA OS Email address Send a sign-in code  Working…
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #56 https://dnaos.dev/marketplace

- **Architectural layer**: Integration Surface
- **Function category**: Integration & Configuration
- **วัตถุประสงค์**: Marketplace: connector lifecycle 5 stages
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/56_*.png`; title `Marketplace | DNA OS`; final URL `https://dnaos.dev/marketplace`; HTTP 200.
- **Headings**: Marketplace | Supported Connection Types | Rules | If a Connector Fails
- **Links**: DNA OS | ← Back to DNA OS
- **Text (snippet)**: DNA OS Marketplace  Connect any external service — 5-stage lifecycle, no exceptions, no shortcuts.  01 Connect 02 Register 03 Test 04 Enable 05 Run SUPPORTED CONNECTION TYPES login oauth api_key token uri mcp webhook RULES  ห้ามมีข้อยกเว้น — ทุก Connector ไม่ว
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #57 https://dnaos.dev/observer

- **Architectural layer**: Public Landing
- **Function category**: Documentation
- **วัตถุประสงค์**: Observer (404)
- **Readiness**: BROKEN
- **ข้อเสนอ**: HIDE/ARCHIVE
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/57_*.png`; title ``; final URL ``; HTTP None.
- **ความสามารถจริงรองรับ**: ไม่มีหลักฐานว่า deploy แล้ว

### #58 https://dnaos.dev/playground

- **Architectural layer**: Public Landing
- **Function category**: Documentation
- **วัตถุประสงค์**: Playground (404)
- **Readiness**: BROKEN
- **ข้อเสนอ**: HIDE/ARCHIVE
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/58_*.png`; title ``; final URL ``; HTTP None.
- **ความสามารถจริงรองรับ**: ไม่มีหลักฐานว่า deploy แล้ว

### #59 https://dnaos.dev/privacy

- **Architectural layer**: Governance
- **Function category**: Governance & Architecture
- **วัตถุประสงค์**: Privacy Policy (bilingual)
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/59_*.png`; title `นโยบายความเป็นส่วนตัว · Privacy Policy · DNA OS`; final URL `https://dnaos.dev/privacy`; HTTP 200.
- **Headings**: นโยบายความเป็นส่วนตัว | ภาษาไทย | ขอบเขตและการติดต่อ | ข้อมูลที่ใช้และวัตถุประสงค์ | ข้อมูลจาก Google | ข้อจำกัดการใช้ข้อมูล Google (Limited Use) | การจัดเก็บ การส่งต่อ และการเข้าถึง | การเก็บรักษา การเพิกถอน และสิทธิของคุณ | Privacy Policy | Scope and contact | Data and purposes | Google user data
- **Links**: ภาษาไทย | English | dnaos.tech@gmail.com | นโยบายสำหรับ Meta | Google API Services User Data Policy | Google Workspace User Data and Developer Policy | หน้าจัดการการเชื่อมต่อ Google | dnaos.tech@gmail.com | วิธีขอลบข้อมูล Meta | dnaos.tech@gmail.com | Meta privacy notice | Google API Services User Data Policy | Google Workspace User Data and Developer Policy | Google Account connections | dnaos.tech@gmail.com
- **Text (snippet)**: นโยบายความเป็นส่วนตัว ภาษาไทย English ภาษาไทย ขอบเขตและการติดต่อ  นโยบายนี้อธิบายการจัดการข้อมูลบนเว็บไซต์ DNA OS และการเชื่อมต่อที่ผู้มีสิทธิ์เปิดใช้ สอบถามเรื่องข้อมูลส่วนบุคคลได้ที่ dnaos.tech@gmail.com  ข้อมูลที่ใช้และวัตถุประสงค์ บัญชีและการเข้าใช้ ระบบใช
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #60 https://dnaos.dev/products

- **Architectural layer**: Public Landing
- **Function category**: Navigation & Landing
- **วัตถุประสงค์**: Products/Portals index (Control Center LIVE, Engineering Workspace LIVE, User/Partner/Business Portal SHELL)
- **Readiness**: PARTIAL
- **ข้อเสนอ**: PARTIAL (portals SHELL)
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/60_*.png`; title `Portals | DNA OS`; final URL `https://dnaos.dev/products`; HTTP 200.
- **Headings**: Products | Control Center | Engineering Workspace | User Portal | Partner Portal | Business Portal | Download Center
- **Links**: DNA OS | Control CenterLiveควบคุมระบบ — ดูสถานะงานขนส่งจริง อนุมัติ/ระงับการจ่ายเงินประกัน/ | Engineering WorkspaceLiveสำหรับวิศวกร — Observer, API spec, Modules/Commands/Workflows/Constitution/Capabilities/Drivers, Examples, Playground/start | User PortalShellสำหรับผู้ใช้งาน — รายละเอียดยังไม่กำหนด/user | Partner PortalShellสำหรับคู่ค้า/พาร์ทเนอร์ — รายละเอียดยังไม่กำหนด/partner | Business PortalShellสำหรับนำเสนอและขายระบบ — รายละเอียดยังไม่กำหนด/business | Download CenterShellสำหรับดาวน์โหลดเครื่องมือ — รายละเอียดยังไม่กำหนด/download | ← Back to DNA OS
- **Text (snippet)**: DNA OS Products  One Core, Gateway, Registry, and Database — every Portal below is a View of the same running system, not a separate build.  Control Center LIVE  ควบคุมระบบ — ดูสถานะงานขนส่งจริง อนุมัติ/ระงับการจ่ายเงินประกัน  / Engineering Workspace LIVE  สำห
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #61 https://dnaos.dev/products/catalog

- **Architectural layer**: Public Landing
- **Function category**: Integration & Configuration
- **วัตถุประสงค์**: Catalog (empty state)
- **Readiness**: PARTIAL
- **ข้อเสนอ**: PARTIAL (empty data)
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/61_*.png`; title `แคตตาล็อกวัสดุก่อสร้างและบริการขนส่ง | DNA OS`; final URL `https://dnaos.dev/products/catalog`; HTTP 200.
- **Headings**: แคตตาล็อกวัสดุและบริการขนส่ง
- **Buttons**: ค้นหา
- **Text (snippet)**: แคตตาล็อกวัสดุและบริการขนส่ง  ทุกรายการในหน้านี้ผ่านการอนุญาตเผยแพร่จากผู้ประกอบการเจ้าของข้อมูล และแสดงเฉพาะข้อมูลที่ได้รับอนุญาต  ทุกประเภท วัสดุก่อสร้าง บริการขนส่ง เครื่องจักร ค้นหา ยังไม่มีรายการที่ได้รับอนุญาตเผยแพร่ในขณะนี้  อัปเดตล่าสุด: —
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #62 https://dnaos.dev/quickstart

- **Architectural layer**: Public Landing
- **Function category**: Documentation
- **วัตถุประสงค์**: Quickstart เก่า (404)
- **Readiness**: BROKEN
- **ข้อเสนอ**: FIX/redirect
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/62_*.png`; title ``; final URL ``; HTTP None.
- **ความสามารถจริงรองรับ**: ไม่มีหลักฐานว่า deploy แล้ว

### #63 https://dnaos.dev/register

- **Architectural layer**: Auth Surface
- **Function category**: Navigation & Landing
- **วัตถุประสงค์**: Register
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/63_*.png`; title `สมัครใช้งาน | DNA OS`; final URL `https://dnaos.dev/register`; HTTP 200.
- **Buttons**: สมัครสมาชิก
- **Links**: เข้าสู่ระบบ
- **Text (snippet)**: Email รหัสผ่าน สมัครสมาชิก  มีบัญชีอยู่แล้ว? เข้าสู่ระบบ
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #64 https://dnaos.dev/report

- **Architectural layer**: Monitoring
- **Function category**: Monitoring & Status
- **วัตถุประสงค์**: Report: live system status
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/64_*.png`; title `Report | DNA OS`; final URL `https://dnaos.dev/report`; HTTP 200.
- **Headings**: Report | Decision Coverage by Category | Constitution Rules Enforced (182/256)
- **Links**: DNA OS | ← Back to DNA OS
- **Text (snippet)**: DNA OS Report  Live system status — the same numbers behind the Morning Report, generated from the registry itself, not a static claim.  Business Domains Covered  8/12  Decision Coverage  88%  29/33 decision points codified  Constitution Rules Enforced  182/25
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #65 https://dnaos.dev/robots.txt

- **Architectural layer**: Machine Interface
- **Function category**: Machine Interface
- **วัตถุประสงค์**: robots.txt
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/65_*.png`; title ``; final URL `https://dnaos.dev/robots.txt`; HTTP 200.
- **Text (snippet)**: User-Agent: * Allow: / Allow: /login Allow: /register Allow: /products Allow: /products/catalog Allow: /solutions Allow: /marketplace Allow: /ai-services Allow: /report Allow: /start Allow: /examples Allow: /playground Allow: /observer Allow: /download Allow: 
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #66 https://dnaos.dev/sitemap.xml

- **Architectural layer**: Machine Interface
- **Function category**: Machine Interface
- **วัตถุประสงค์**: sitemap.xml
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/66_*.png`; title ``; final URL `https://dnaos.dev/sitemap.xml`; HTTP 200.
- **Text (snippet)**: This XML file does not appear to have any style information associated with it. The document tree is shown below.  <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"> <url> <loc>https://dnaos.dev</loc> <lastmod>2026-12-13T19:40:16.327Z</lastmod> </url
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #67 https://dnaos.dev/solutions

- **Architectural layer**: Monitoring
- **Function category**: Monitoring & Status
- **วัตถุประสงค์**: Solutions: 8/12 domains covered
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/67_*.png`; title `Solutions | DNA OS`; final URL `https://dnaos.dev/solutions`; HTTP 200.
- **Headings**: Solutions | งานขาย / เสนอราคา | งานจัดซื้อ | ลูกหนี้ / ติดตามหนี้ | ภาษี / VAT / หัก ณ ที่จ่าย | ขนส่ง / จัดส่งวัสดุ | เอกสาร / ใบเสนอราคา / ใบแจ้งหนี้ | LINE / Email / แจ้งเตือน | คลังสินค้า / สต๊อกวัสดุ | บุคลากร / คนขับรถ / ช่าง | ซ่อมบำรุง / เครื่องจักร | บัญชี / งบการเงิน
- **Links**: DNA OS | ← Back to DNA OS
- **Text (snippet)**: DNA OS Solutions  8 of 12 business domains fully covered today — shown honestly, gaps included.  งานขาย / เสนอราคา COVERED  sales  6 modules  งานจัดซื้อ COVERED  purchase  2 modules  ลูกหนี้ / ติดตามหนี้ COVERED  debt  8 modules  ภาษี / VAT / หัก ณ ที่จ่าย COV
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #68 https://dnaos.dev/start

- **Architectural layer**: Auth Surface
- **Function category**: Navigation & Landing
- **วัตถุประสงค์**: Start (sign-in + identity sources)
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/68_*.png`; title `Sign in to DNA OS`; final URL `https://dnaos.dev/start`; HTTP 200.
- **Headings**: Sign in to your account | 2. Set up your profile | 3. Next steps
- **Buttons**: Send a sign-in code | Verify and continue | Use another email | Save profile | Edit profile | Sign out
- **Links**: Back to DNA OS
- **Text (snippet)**: Back to DNA OS  DNA OS · SECURE ACCESS  Sign in to your account  One identity for DNA OS. Choose an identity source, then follow its connection into your account.  IDENTITY SOURCES  Apple Google Facebook LINE TikTok Email OTP  SECURE SIGN-IN  SECURE One identi
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #69 https://dnaos.dev/terms

- **Architectural layer**: Governance
- **Function category**: Governance & Architecture
- **วัตถุประสงค์**: Terms of Service (bilingual)
- **Readiness**: OPERATIONAL
- **ข้อเสนอ**: KEEP
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/69_*.png`; title `ข้อกำหนดการใช้บริการ · Terms of Service · DNA OS`; final URL `https://dnaos.dev/terms`; HTTP 200.
- **Headings**: ข้อกำหนดการใช้บริการ | ภาษาไทย | การใช้บริการและสิทธิ์เข้าถึง | บริการภายนอกและการให้สิทธิ์ | ความรับผิดชอบในการใช้งาน | ความพร้อมใช้งานและการเปลี่ยนแปลง | ติดต่อ | Terms of Service | Use and account access | Third-party services and authorization | Responsible use | Availability and changes
- **Links**: ภาษาไทย | English | นโยบายความเป็นส่วนตัว | ข้อกำหนดเฉพาะของการเชื่อมต่อ Meta | dnaos.tech@gmail.com | Privacy Policy | Meta integration terms | dnaos.tech@gmail.com | คู่มือเชื่อมต่อ | นโยบายความเป็นส่วนตัว | ข้อกำหนดการใช้บริการ | dnaos.tech@gmail.com
- **Text (snippet)**: ข้อกำหนดการใช้บริการ ภาษาไทย English ภาษาไทย การใช้บริการและสิทธิ์เข้าถึง  DNA OS ให้บริการหน้าเว็บ เครื่องมือ และการเชื่อมต่อสำหรับงานธุรกิจตามฟังก์ชันและสิทธิ์ที่เปิดให้ใช้ หากใช้งานแทนองค์กร คุณต้องมีอำนาจทำรายการนั้นและใช้บัญชีของคุณเอง รักษาความปลอดภัยของ
- **ความสามารถจริงรองรับ**: มีความสามารถจริงรองรับ (registry/API/adapter) ตาม mission 7

### #70 https://dnaos.dev/workspace

- **Architectural layer**: Authenticated App
- **Function category**: Action & Execution
- **วัตถุประสงค์**: Workspace (auth-gated client app)
- **Readiness**: UNVERIFIED
- **ข้อเสนอ**: UNVERIFIED
- **หลักฐาน**: screenshot `/tmp/dnaos-ui-screenshots/70_*.png`; title `DNA OS`; final URL `https://dnaos.dev/workspace`; HTTP 200.
- **ความสามารถจริงรองรับ**: ไม่ยืนยัน

## 4. ตรวจสอบองค์ประกอบภายใน (Cards / ปุ่ม / ลิงก์ / ชุดคำสั่ง)

### 4.1 Home (#0) — Navigation & Landing
- Cards 9 ใบ (Finance & banking, Buyer social, Seller commerce, Merchants & partners, Companies & production, Warehousing & stock, Truck & air logistics, People & operations, AI & servers) เชื่อมกับ business domains.
- Shared connection controls 4 cards (Identity & access, Business permission, Purposeful routing, Traceable evidence) + links Privacy/Terms/Meta.
- Business domains grid 8 cards + category grid 6 panels (Buyer channels, Seller commerce, ERP, Transport, AI & cloud, Identity & platform).
- Flow diagram 5 steps + money callout.
- Buttons: Sign in (top).

### 4.2 Products (#60) — Navigation & Landing
- Cards: Control Center (LIVE), Engineering Workspace (LIVE), User Portal (SHELL), Partner Portal (SHELL), Business Portal (SHELL), Download Center.
- พบ SHELL portals → PARTIAL (ยังไม่กำหนดรายละเอียด).

### 4.3 Marketplace (#56) — Integration & Configuration
- 5-stage lifecycle (Connect→Register→Test→Enable→Run) + supported auth types + rules.
- ไม่มีปุ่ม action บนหน้า (documentation only).

### 4.4 Report (#64) — Monitoring & Status
- ตัวเลข live: 8/12 domains, 88% decision coverage, 182/256 constitution rules, 10/17 capabilities, 1448 modules, 1406 OK, 0 broken, 23 unregistered.
- Decision coverage by category (Pricing, Document Approval, Vehicle Dispatch, Supplier Selection, Debt Collection, Line Response).

### 4.5 Solutions (#67) — Monitoring & Status
- 12 domain cards: 8 COVERED, 3 PLANNED/PARTIAL (inventory, hr, maintenance).

### 4.6 Download (#47) — Navigation & Landing
- ไม่มีไฟล์ดาวน์โหลดจริง; แสดง CLI commands (npm run guard/dashboard/intelligence/...).
- ปุ่ม: ไม่มี (ข้อความเท่านั้น).

### 4.7 Integration docs (#13-#45) — Documentation
- แต่ละหน้ามี sections: เตรียมและติดตั้ง, ตั้งค่า, ทดสอบ, สิทธิ์และเปิดใช้งาน (+ สิ่งที่มีในระบบตอนนี้).
- ไม่มีปุ่ม action (docs only) — ไม่ถือว่าไม่มีประโยชน์.

### 4.8 Auth pages (#55, #63, #68) — Navigation & Landing
- #55 Login: Email address, Send a sign-in code, Verify code, Use another email, Save profile, Edit profile, Sign out.
- #63 Register: Email, รหัสผ่าน, สมัครสมาชิก.
- #68 Start: identity sources (Apple, Google, Facebook, LINE, TikTok, Email OTP), Send a sign-in code, Verify and continue.

### 4.9 Machine Interface (#3-#7, #54, #65, #66) — Machine Interface
- JSON endpoints (discovery, query (POST), route-map, spec) + llms.txt + robots.txt + sitemap.xml.
- #5 /api/v1/query คืน 405 บน GET → ไม่ใช่หลักฐานว่าเสีย (ต้อง POST + X-DNA-Token).

### 4.10 Brown cards / การ์ดสีน้ำตาลทึบ
- ไม่พบบน public pages ที่ตรวจได้ (home ใช้ blue-bordered cards).
- น่าจะอยู่ใน /workspace หรือ /admin (auth-gated) → UNVERIFIED.

## 5. หน้าจอที่มีประโยชน์แต่เปิดไม่ได้ (BROKEN มีประโยชน์)
- /examples, /playground, /observer — มีใน robots/sitemap และ Products page อ้าง LIVE.
- desktop-* 11 — มีใน README as integration docs แต่ production 404.
- /integrations, /quickstart, /api/spec — path เก่าที่มี replacement.

## 6. หน้าจอที่เปิดได้แต่ไม่มีประโยชน์ (DISPLAY ONLY / REDUNDANT) — ตีความใหม่
- /download (#47): หน้า Download Center แต่ไม่มีไฟล์ให้ดาวน์โหลดจริง (แสดง CLI commands แทน) → PARTIAL, แต่ docs มีประโยชน์สำหรับ dev.
- /products (#60): SHELL portals → PARTIAL.
- /products/catalog (#61): empty state → PARTIAL.
- /report (#64): internal status → OPERATIONAL แต่ควรพิจารณา visibility (public).

## 7. ความเชื่อมโยงกับความสามารถเดิม (Mission 5/6/7)
- Public pages (#0,#2,#60,#64,#67) ↔ Service Packages A–O + 11 business domains (solutions 8/12).
- Integration docs (#13–#45) ↔ gateway connectors (9 capabilities verified by tests) + adapters (line, github, kodchat, railway, gmail, openclaw, kbank).
- /marketplace (#56) ↔ connector lifecycle (connect→register→test→enable→run).
- /developers/api/* ↔ command registry (106) + /api/v1/spec.
- /report (#64) ↔ DNA_OS_HEALTH.json / governance.

## 8. คำแนะนำ
1. **KEEP** (OPERATIONAL): หน้าหลัก, docs, legal, auth, marketplace, solutions, report, sitemap/robots, machine interfaces.
2. **FIX**: /download (เพิ่มไฟล์จริงหรือ label), /products SHELL portals, /products/catalog empty state, redirect เก่า (/api/spec, /integrations, /quickstart).
3. **HIDE/ARCHIVE**: desktop-* 11, meta-mcp, /examples, /playground, /observer (404) — หรือ deploy ให้ครบ.
4. **UNVERIFIED**: /workspace, /account, /admin/* — ต้อง login (email OTP) เพื่อตรวจ brown cards และ authenticated UI.

## 9. ข้อจำกัด
- ไม่ได้ login → authenticated surfaces UNVERIFIED.
- ไม่ได้ทดสอบธุรกรรม/API write (READ ONLY).
- ไม่ได้ตรวจ visual ทุก pixel ของทุกหน้า.

## 10. STOP
รายงานนี้สรุปผลการตรวจ UI บน Production เท่านั้น ไม่มีการแก้ไข Production/Source/URL/auth. รอคำสั่งผู้ก่อตั้งสำหรับขั้นต่อไป.
---

## Addendum (2026-12-18): Mission 9 — Capability & UI Alignment

อ้างอิง: `/tmp/dnaos-m4/mission9_capability_ui_alignment.md`.

- Alignment: ALIGNED 48, UNWIRED/MISSING 17, PARTIAL 3, TEXT-ONLY 1, REDUNDANT 1, UNVERIFIED 1.
- 23 capabilities มี ui_mode (execute 12, preview 11); 179 backend-only.
- หน้าจอภายใน (brown cards) ยัง UNVERIFIED (auth-gated).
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

---

## Addendum (2026-12-18): Sitemap Production จริง = 44 URLs

รายงานเดิมอ้าง sitemap 14 URLs (จาก crawl 2026-12-17). หลักฐานล่าสุดจาก Production จริง (https://dnaos.dev/sitemap.xml) มี 44 URLs. 44 URLs ทั้งหมดอยู่ใน surveyed 70 รายการ; 26 URLs อยู่นอก sitemap. รายละเอียดใน MISSION_10 (แก้ไข). ไม่เปลี่ยน Production routing.
