# DNA OS Business Data Intelligence — ตรวจแหล่งข้อมูลและต้นแบบบน Local (2026-12-15)

รายงานหลักฐานการตรวจ 12 ขั้นตอน: [acceptance-evidence.md](acceptance-evidence.md)

## รายงาน 5 ข้อ

1. **เครื่องยนต์ที่ใช้งานได้** — Local Supabase (`dnaos-clean-v2`, `127.0.0.1:55421`) สำหรับ Postgres/Auth/Storage; Next.js dev server บน port 3100 (ใช้สำหรับ UI E2E ตามรอบนี้แล้วถูกปิด); แหล่งข้อมูลแบบสาธารณะ Open-DBD (`https://openapi.dbd.go.th/api/v1/juristic_person`) สำหรับข้อมูลจริง; BDEX/SEC/SET ถูกบล็อก (ไม่มี credential/สัญญา/subscription key)
2. **ผู้ใช้ได้ประโยชน์อะไร** — หน้า Workspace `/workspace/business-intelligence` ให้ค้นหา entity จาก Open-DBD, ดูรายละเอียด (ข้อมูลกริย์ ทุน สถานะ ที่อยู่ วัตถุประสงค์ วันที่ ตรวจสอบความปลอดภัย), ติดตาม (watch) และแจ้งเตือนจาก change ledger, เชื่อมบริษัทในบัญชีกับ entity ภายนอก โดยข้อมูล private สำหรับเจ้าของ
3. **ข้อมูลใดยืนยันได้/ไม่ได้** — ข้อมูลจาก Open-DBD ถูกดึงจริง (HTTP 200) สำหรับ DNA OS และบริษัทอื่น ได้ store เป็น `UNVERIFIED` (ไม่มีหลักฐานตัวตน/อำนาจ/verified_at) บริษัท BDEX/SEC/SET ยัง BLOCKED (ไม่มี credential/สัญญา/subscription key)
4. **ความเสี่ยง/ข้อจำกัด** — ไม่มีกรรมการ/ผู้ถือหุ้น/งบการเงิน จากแหล่งข้อมูลเหล่านี้; ไฟล์ CSV ใน dataset metadata คืน HTTP 404; freshness ตั้งค่าเอง (fresh 24h, stale >24h, expired >30 วัน); ข้อมูล fixture ใช้ `evidence_type='TEST_FIXTURE'`
5. **สถานะปิด Local และเสนอเปิด Production หรือยัง** — Local (Next dev server บน port 3100) ปิดแล้ว; local DB ถูก clean (คงเฉพาะ source registry 4 รายการ, entity/observation ของ DNA OS 1 รายการ, ลบ test artifacts, คอลัมน์ `companies.owner_user_id` ถูก drop); Production ยังไม่ได้อนุมัติ/apply migration

## 1. ข้อสรุปผู้บริหาร

- **สร้างต้นแบบระบบข้อมูลธุรกิจกลางของ DNA OS บน Local สำเร็จ** โดยแยกข้อมูลภายนอกออกจาก `companies` / `business_profiles` / `business_events` ของผู้ใช้อย่างชัดเจน
- **ทดสอบข้อมูลจริงกับ Open-DBD เฉพาะบริษัท DNA OS (`0405569002851`) สำเร็จ** ได้ HTTP 200, เก็บ entity 1 รายการ, observation 1 รายการ, `verification_status = UNVERIFIED`, `person_identity_verified = false`, `linking_authority_verified = false`
- **ยังไม่สามารถยืนยันตัวตนบุคคล/อำนาจกรรมการ หรือดึงงบการเงิน/ผู้ถือหุ้นจากแหล่งจริงได้** เพราะ BDEX ต้องมีรหัสความปลอดภัย/สัญญา/ค่าธรรมเนียม, SEC Open API ต้องมี subscription key, และ SET ต้องมีสัญญา/ชำระค่าบริการ
- **ไม่มีการแก้ Production, ไม่ deploy, ไม่เปลี่ยน OTP/Gateway/สิทธิ์, ไม่ลบข้อมูลเดิม, ไม่สร้าง auth หรือฐานข้อมูลซ้ำ**
- ผลทดสอบ Local: `15/15 PASS`, `npx tsc --noEmit --skipLibCheck` exit 0

## 2. สรุปทะเบียนแหล่งข้อมูล

ทะเบียนหลักอยู่ใน `registry/business-data-sources.json` และถูก seed เข้าตาราง `public.business_data_sources` บน Local แล้ว 4 รายการ

| แหล่ง | เข้าถึง | สิทธิ์/ค่าใช้จ่าย | ข้อมูลที่มี | สถานะจริง |
|---|---|---|---|---|
| **Open-DBD (DBD)** | สาธารณะ อ่านอย่างเดียว | Open Data Common (G0) ใช้/ทำซ้ำ/แจกจ่าย/ดัดแปลงได้ ไม่มีข้อจำกัด; ฟรี | ทะเบียนนิติบุคคลรายบริษัท, ทุน, สถานะ, ที่อยู่, วัตถุประสงค์, ข้อมูลตั้งใหม่/เลิกกิจการรายเดือน, สถิติ | **PARTIAL — ใช้งานรายบริษัทได้จริง**; ไม่มีกรรมการ/ผู้ถือหุ้น/งบการเงิน |
| **DBD BDEX** | ต้องมีสัญญา/รหัสจาก DBD | ข้อมูลเปิดเผยแบบมีเงื่อนไข; เอกชนเชื่อมตรงด้วยรหัส DBD + ค่าธรรมเนียม; รัฐผ่าน GDX; ต้องขออนุมัติ | ทะเบียนตามหนังสือรับรอง (มีกรรมการ/อำนาจ), ผู้ถือหุ้น, งบการเงิน, สมาคมการค้า ฯลฯ | **BLOCKED — ไม่มีรหัส/สัญญา/งบประมาณ** |
| **SEC Open Data / Open API** | สมัสครบบัญชีฟรี + subscription key | ฟรีทั้งเชิงพาณิชย์และส่วนบุคคล; API ใช้ header `Ocp-Apim-Subscription-Key`; ข้อมูลเผยแพร่ได้ตาม SEC API Agreement | 172 ชุดข้อมูล; One Report API 23 endpoints รวมข้อมูลบริษัท, งบการเงิน/อัตราส่วน, คณะกรรมการ, ผู้บริหาร | **BLOCKED — ไม่มี subscription key**; ทดสอบไม่มี key ได้ HTTP 401 |
| **SET SMART Marketplace** | สัญญา + API Key ที่ SET จัดสรร | บริการชำระเงิน; ตัวอย่าง Real-time/Delay 15 นาที 15,000 บาท/เดือน (ใช้งานภายใน); ห้ามเผยแพร่ต่อ | ราคาซื้อขาย, Bids/Offers, ดัชนี, EOD/Historical, Reference Data, Corporate Action, Listed Company Data | **BLOCKED — ไม่มีสัญญา/งบประมาณ**; หน้าเว็บตอบ HTTP 403 (Incapsula) |

## 3. ผลตรวจแหล่งข้อมูลจริงแบบ Read-only

### 3.1 Open-DBD — PASS (เฉพาะทะเบียนนิติบุคคลรายบริษัท)

- เรียก CKAN `package_search` ได้ HTTP 200 พบ **23 datasets**; metadata ระบุ `license_title = Open Data Common`, `accessible_condition = ไม่มีการจำกัดการเข้าถึงข้อมูล`, `allow_harvest = True`
- `dataset_11_03` ข้อมูลทะเบียนนิติบุคคล:
  - Resource ID: `bc6ed576-dee1-4b72-b144-e11c8d122e26`
  - URL: `https://openapi.dbd.go.th/api/v1/juristic_person/{OrganizationJuristicID}`
  - `datastore_active = false`; `datastore_search` คืน **HTTP 404**
- เรียกจริงเฉพาะบริษัท DNA OS:
  - `GET https://openapi.dbd.go.th/api/v1/juristic_person/0405569002851`
  - **HTTP 200**, `status.code = 1000`
  - ชื่อไทย: `บริษัท ดีเอ็นเอ โอเอส จำกัด`; ชื่ออังกฤษ: `DNA OS CO., LTD.`
  - สถานะ: `ยังดำเนินกิจการอยู่`; ประเภท: `บริษัทจำกัด`; จดทะเบียน: `20260322`
  - ทุนจดทะเบียน: `1,000,000`; ที่อยู่: `435 หมู่ที่ 8 โนนท่อน เมืองขอนแก่น ขอนแก่น`
  - วัตถุประสงค์: `58202` — การจัดทำซอฟต์แวร์สำเร็จรูป (ยกเว้นซอฟต์แวร์เกมสำเร็จรูป)
  - รหัสพื้นที่: จังหวัด `TH-40`, อำเภอ `4001`, ตำบล `40011800`
- ข้อจำกัด:
  - ไม่มีกรรมการ/ผู้มีอำนาจลงนาม/ผู้ถือหุ้น/งบการเงิน/ราคาหลักทรัพย์
  - ไม่มี `verified_at` และไม่มีหลักฐานตัวตนบุคคล/อำนาจเชื่อมโยง
  - Response เป็น JSON แต่ `Content-Type: text/html; charset=utf-8`
  - URL ไฟล์ CSV รายเดือนใน metadata (ตัวอย่าง `dataset_11_01` เดือนพฤศจิกายน/ตุลาคม 2569) คืน **HTTP 404**; ไม่ได้ดาวน์โหลดข้อมูลทั้งประเทศ
  - metadata `dataset_11_01` เดือนมิถุนายน 2569 ชี้ URL ไปที่โฟลเดอร์ `dissolution` (ข้อมูล metadata ไม่สอดคล้องกัน)

### 3.2 DBD BDEX — BLOCKED

- เอกสาร/public metadata ระบุชุดข้อมูลมีอย่างน้อย 8 ชุด รวม: `BR01001T` ทะเบียนนิติบุคคลตามหนังสือรับรอง (มีรายชื่อกรรมการ/ประเภทกรรมการ/อำนาจกรรมการ), `BR02001T` บัญชีรายชื่อผู้ถือหุ้น, `BR03001T` งบการเงิน (ปีงบการเงิน, สินทรัพย์, หนี้สิน, ส่วนของเจ้าของ ฯลฯ), `BR01004T` สมาคมการค้า/หอการค้า
- เอกชนต้องเชื่อมต่อตรงกับ DBD ด้วยชุดรหัสรักษาความปลอดภัยที่ DBD ออกให้และชำระค่าธรรมเนียมตามกฎหมาย; หน่วยงานรัฐเชื่อมผ่าน GDX
- ยังไม่มี `DBD_BDEX_API_BASE_URL` / `DBD_BDEX_API_KEY`, สัญญา หรือ approved adapter contract
- ไม่มีการเลี่ยง Imperva/JavaScript shell; ข้อมูลเงื่อนไขยืนยันจากเอกสารทางการและ official search excerpt

### 3.3 SEC Open Data — BLOCKED

- หน้า SEC Open Data ระบุเปิดให้ใช้ฟรีทั้งเชิงพาณิชย์และส่วนบุคคล; มี 172 ชุดข้อมูล และ SEC Open API 6 กลุ่ม
- One Report API 23 endpoints รวม:
  - `01` ข้อมูลทั่วไปของบริษัท — `GET /v1/one-report/sbo/{report_year}/info/{language}` (base `https://api.sec.or.th`)
  - `16` งบการเงินและอัตราส่วนทางการเงิน
  - `17` องค์ประกอบคณะกรรมการบริษัท / `21` Board of directors / `22` ผู้บริหาร
- หัวข้อเอกสาร developer ระบุ header `Ocp-Apim-Subscription-Key required`
- ทดสอบเรียก endpoint จริงโดยไม่มี key: `GET https://api.sec.or.th/v1/one-report/sbo/2568/info/T` → **HTTP 401** พร้อม `WWW-Authenticate: AzureApiManagementKey ... name="Ocp-Apim-Subscription-Key"`
- หน้าเว็บ `https://secopendata.sec.or.th/datasets` ตอบ HTTP 403 ต่อ client ในสภาพแวดล้อมนี้; เอกสารและ API endpoint ยืนยันจาก official search excerpt และ SEC API Agreement
- ยังไม่มีบัญชี/ subscription key และยังไม่ได้ตรวจ schema ของ response จริง

### 3.4 SET — BLOCKED

- SET Information Services / SMART Marketplace มี API สำหรับ Real-time/Delay, EOD/Historical, Reference Data & Corporate Action, Listed Company Data ฯลฯ
- ต้องมีบัญชี/สัญญาผู้ใช้บริการและ API Key ที่ SET จัดสรร; ข้อมูลซื้อขายระหว่างวันใช้ภายใน/ส่วนตัวและห้ามเผยแพร่ต่อโดยไม่ได้รับสิทธิ์เป็นลายลักษณ์อักษร; มีค่าบริการ
- หน้าเว็บ `www.set.or.th` ตอบ **HTTP 403** (Incapsula) ต่อ client ในสภาพแวดล้อมนี้; ไม่มีสัญญา/API Key/งบประมาณ

## 4. สถาปัตยกรรมที่พัฒนาบน Local

### 4.1 แนวคิด

- ใช้ของเดิมก่อน: `companies`, `business_profiles`, `business_events`, `connectors`, `connector_usage_events` ไม่ถูกแก้ schema หรือเขียนทับ
- เก็บข้อมูลภายนอกในโดเมนแยก **Business Data Intelligence** เพื่อไม่ให้ปะปนกับข้อมูลธุรกิจที่ผู้ใช้สร้างเอง
- ใช้ `connector_usage_events` เดิมสำหรับบันทึกการเรียกและคำนวณ rate limit
- ทุก API ผ่าน `requireAuth(ANY_AUTHENTICATED)` + ตรวจ email confirmed / resolvedBy=id; watch, alert, company link ตรวจ `owner_user_id` ทุกครั้ง
- ข้อมูลสาธารณะของ entity เป็น global read-only ผ่าน API; ข้อมูล watch/link/alert เป็น private ตามเจ้าของ
- แยก `evidence_type` (`LIVE_SOURCE` / `TEST_FIXTURE`) ในตาราง `business_data_observations` และในตาราง `business_intelligence_entities` เพื่อไม่ให้ข้อมูลจำลองอ้างเป็นข้อมูลจริง

### 4.2 ตารางใหม่ (migration `20261215030000_business_data_intelligence_central.sql`)

- `business_data_sources` — ทะเบียนแหล่งข้อมูล, access class, license, cost, capabilities, limitations, datasets, terms evidence
- `business_intelligence_entities` — entity กลาง คีย์ด้วยเลขทะเบียน 13 หลัก (รองรับ `security_symbol` ในอนาคต); เก็บ snapshot ล่าสุดและสถานะ `UNVERIFIED / VERIFIED / CONFLICT`; มีคอลัมน์ `evidence_type`
- `business_data_observations` — ประวัติ snapshot แบบ immutable: raw payload, normalized snapshot, payload hash, HTTP status, URL, fetched_at, source reference, conflict reasons, person/authority flags, evidence_type
- `business_data_changes` — change ledger รายฟิลด์ old/new/severity/type + acknowledged_at/by
- `business_data_financial_facts` — ตัวเลขงบการเงินย้อนหลังตามปี/งวด/metric
- `business_data_watches` — ตัวกรอง/การแจ้งเตือนส่วนตัวตาม owner
- `business_data_company_links` — ลิงก์บริษัทในบัญชีกับ entity ภายนอกโดยไม่แก้ข้อมูลบัญชีเดิม

RLS เปิดทุกตารางและให้ service role ผ่าน API ที่ตรวจสิทธิ์แล้วเท่านั้น; ไม่มี anon access

### 4.3 โมดูลและ API

- `engines/business-intelligence/types.ts`, `normalize.ts`, `changeDetection.ts`, `sourceRegistry.ts`, `adapters/openDbd.ts`, `ingestion.ts`, `queries.ts`
- `app/api/business-intelligence/sources` — GET ทะเบียนแหล่งข้อมูลและ readiness
- `app/api/business-intelligence/entities` — GET ค้นหา/กรอง entity
- `app/api/business-intelligence/entities/[registrationNumber]` — GET รายละเอียด + observations + changes + financial facts
- `app/api/business-intelligence/ingest` — POST ดึงข้อมูลรายบริษัท (Open-DBD เท่านั้นที่พร้อม); แหล่งอื่นถูกบล็อกก่อนยิง network
- `app/api/business-intelligence/watches` + `[id]` — GET/POST/PATCH/DELETE ตัวกรอง/แจ้งเตือนเฉพาะเจ้าของ
- `app/api/business-intelligence/alerts` — GET รายการเปลี่ยนแปลงที่ยังไม่ acknowledge; PATCH acknowledge เฉพาะ alert ที่ owner มีสิทธิ์
- `app/api/business-intelligence/company-links` — GET/POST ลิงก์บริษัทของเจ้าของกับ entity; ปฏิเสธบริษัทของบัญชีอื่น

### 4.4 Pipeline

1. **Validate** เลขทะเบียน 13 หลัก
2. **Guard source** ตรวจว่ามีใน registry และ adapter พร้อม; BDEX/SEC/SET ที่ไม่มี credential/fee approval จะคืน 503 โดยไม่ยิง network
3. **Rate limit** 10 lookup/นาที/ผู้ใช้จาก `connector_usage_events`; บันทึก success/error/rate_limited
4. **Fetch** HTTP GET จริงแบบ read-only, timeout 12s, retry สูงสุด 3 ครั้งเฉพาะ network/429/5xx, parse JSON แม้ Content-Type เป็น HTML
5. **Normalize** แปลง schema Open-DBD เป็น snapshot กลาง, ตรวจเลขทะเบียนตอบกลับตรงกับที่ร้องขอ (ไม่ตรง = conflict)
6. **Deduplicate** เทียบ `payload_hash` กับ observation ล่าสุดของ entity+source; ซ้ำคืน observation เดิม ไม่สร้างแถวซ้ำ
7. **Change detection** เปรียบเทียบ 20 ฟิลด์สำคัญ (ชื่อ, สถานะ, ที่อยู่, ทุน, วัตถุประสงค์, วันที่ ฯลฯ) พร้อม severity
8. **Cross-source conflict** ถ้าคนละ source ให้ข้อมูลชื่อ/สถานะ/ที่อยู่/ทุนไม่ตรงกัน ตั้ง `CONFLICT` และเก็บ conflict reasons
9. **Persist** entity + observation + changes + financial facts; รักษาประวัติเดิมทั้งหมด
10. **Filter/Alert** ค้นตามเลขทะเบียนนิติบุคคล/ชื่อ/จังหวัด/ประเภทธุรกิจ/สถานะ/ทุน/รายได้/กำไร/ปีงบ/ช่วงวันที่; watch + alert feed แยกเจ้าของ

### 4.5 สถานะการยืนยัน

- **UNVERIFIED**: ข้อมูลจาก Open-DBD ที่ผ่านการดึงจริงและ schema ตรง แต่ยังไม่มีหลักฐานตัวตนบุคคล/อำนาจเชื่อมโยง และไม่มี verified_at — ต้องแสดงว่าเป็นข้อมูลจากแหล่งสาธารณะ ไม่ใช่ Verified Legal Identity
- **CONFLICT**: เมื่อพบข้อมูลจากหลายแหล่งขัดกัน (ทดสอบด้วย fixture ข้ามแหล่งบน Local) หรือ response ขัดกับเลขทะเบียนที่ร้องขอ
- **VERIFIED**: สงวนไว้สำหรับข้อมูลที่ผ่านแหล่งทางการที่มีหลักฐานยืนยันตามเกณฑ์ (เช่น BDEX/SEC ที่ได้รับสิทธิ์และตรวจ schema/response จริง) ยังไม่มีข้อมูลจริงใดถูกเลื่อนเป็น VERIFIED ในรอบนี้

### 4.6 UI E2E (หน้า Workspace `/workspace/business-intelligence`)

ผ่าน Workspace จริง (browser ผ่าน cookie จาก Local Supabase) ได้:

- ค้นหาเลขทะเบียน `0102569000182` ได้ 1 รายการ; click รายการได้ detail (เลขทะเบียนนิติบุคคล, สถานะ, ทุน 8,888 บาท, วันที่ 2026-11-11, จังหวัด, ประเภทธุรกิจ, ที่ตั้งสำนักงานใหญ่, ตรวจสอบล่าสุด 15 ธ.ค. 2569 16:58, แหล่งข้อมูล Open-DBD, เอกสอร์อ้างอิงต้นทาง)
- evidence แสดง "ข้อมูลจากแหล่งต้นทางจริง" + "ผลการเรียกข้อมูลสำเร็จ (200)"
- toggle watch ได้ (afterWatchHasTracked)
- เชื่อมกับธุรกิจได้ (afterLinkHasLinked)

## 5. ผลทดสอบจริงบน Local

- Local stack: `dnaos-clean-v2` ที่ `127.0.0.1:55421` เท่านั้น; ไม่ได้ใช้ `.env.local` ที่ชี้ Production
- Migration ถูก apply เฉพาะ Local container `supabase_db_dnaos-clean-v2` (รวม `evidence_type` บน `business_intelligence_entities` แล้ว)
- คำสั่ง: `LOCAL_BUSINESS_INTELLIGENCE_TEST=1 npx vitest run tests/business-intelligence-local-db.test.ts`
- ผล: **15 passed / 15**, exit 0 (log: `reports/business-data-intelligence-2026-12-15/local-test.log`)
- `npx tsc --noEmit --skipLibCheck`: exit 0 (log: `.../tsc.log`)

กรณีที่ทดสอบ (15 รายการ):

1. Seed ทะเบียนแหล่งข้อมูล 4 รายการจาก `registry/business-data-sources.json` และ GET `/sources` สำเร็จ
2. ดึงบริษัท DNA OS จาก Open-DBD จริงได้ HTTP 200; entity เป็น `ACTIVE`, `TH-40`, ชื่อไทยถูกต้อง, `verification_status=UNVERIFIED`; เรียกซ้ำทันทีได้ `duplicate=true` และ observation id เดิม
3. ตรวจบริษัทจริงอื่น (เช่น `0102569000182`, `0102568000146`) จาก response จริง; ทะเบียนนิติบุคคล 3 หลักถูกเก็บ
4. กรองด้วย province/objective/status/capital/registration date; กรองรายได้เมื่อไม่มี financial facts คืนรายการว่างโดยไม่ error
5. Fixture Local ทดสอบ change detection: เปลี่ยนชื่อ/สถานะ/ทุน → บันทึก change records พร้อม severity; เรียกซ้ำด้วย hash เดิม → duplicate และ observation count ไม่เพิ่ม
6. Fixture Local ทดสอบ cross-source conflict → `CONFLICT` + `CROSS_SOURCE_CONFLICT:name_th`; ยังเก็บ observation เดิมครบ 3 รายการ
7. แหล่ง BDEX/SEC/SET ถูกบล็อกที่ 503 `SOURCE_NOT_CONFIGURED` พร้อม `missing_env` โดยไม่มีการเรียก network
8. แยกบัญชี A/B: watch ของ A ไม่ปรากฏต่อ B; B แก้/ลบ watch ของ A ได้ 404; alert ของ B ว่างและ acknowledge ของ A ไม่ได้; link บริษัท B ถูกปฏิเสธ 403; link บริษัท A สำเร็จและ B มองไม่เห็น; ไม่มี auth → 401
9. freshness: fresh / stale / expired ตาม env-configurable
10. แยก `evidence_type`: entity และ observation แสดง `LIVE_SOURCE` สำหรับข้อมูลจากแหล่งจริง และ `TEST_FIXTURE` สำหรับข้อมูลจำลองภายในเครื่อง
11. ป้องกัน malformed payload/source outage โดยไม่เขียน row
12. ป้องกัน unauthenticated ingest attempts
13. ป้องกัน malformed JSON / unsupported fields ที่ API boundary
14. จำกัด lookup limit 10/นาที/ผู้ใช้ โดยไม่เขียน row ใหม่
15. ตรวจ watch/alert/link ข้ามบัญชี (account A ไม่สามารถแก้ watch ของ B)

### Cleanup หลังทดสอบ

`local-db-cleanup.json`:

```json
{"sources":4,"entities":1,"observations":1,"changes":0,"financial_facts":0,"watches":0,"company_links":0,"test_users":0,"fixture_entities":0,"companies_total":7,"business_profiles_total":6,"owner_col":0}
```

- คงเหลือเฉพาะ source registry 4 รายการ และ entity/observation จริงของ DNA OS 1 รายการบน Local
- ข้อมูล fixture, test users, test companies, watches, links ถูกลบครบ; `companies` ยังมี 7 แถวเท่าเดิม, `business_profiles` ยังมี 6 แถวเท่าเดิม
- คอลัมน์ `companies.owner_user_id` ที่ทดสอบเพิ่มชั่วคราวถูก drop กลับแล้ว (`owner_col=0`) — เป็น schema drift เดิมของ Local ไม่ได้แก้ Production
- ไฟล์ชั่วคราว (`tmp-*.mjs`, `tmp-bi-session-cookie.json`) ถูกลบ

## 6. สรุป VERIFIED / UNVERIFIED / BLOCKED

### VERIFIED (หลักฐานจริงในรอบนี้)

- Open-DBD เข้าถึงสาธารณะได้และดึงทะเบียนนิติบุคคลรายบริษัท DNA OS ได้จริง HTTP 200
- Dataset metadata และเงื่อนไข Open Data Common (G0) ตรวจจาก CKAN + เอกสาร GDCatalog
- SEC Open API endpoint มีจริงและบังคับใช้ `Ocp-Apim-Subscription-Key` (ทดสอบไม่มี key ได้ 401)
- ต้นแบบ ingestion/filter/change/conflict/isolation ทำงานจริงบน Local ผ่าน 15/15 tests และ tsc 0
- ไม่มีการแตะ Production หรือข้อมูลเดิม

### UNVERIFIED

- ข้อมูลทะเบียนจาก Open-DBD ถูกเก็บเป็น `UNVERIFIED` สำหรับ identity/legal verification เพราะไม่มี person identity, linking authority หรือ verified_at
- งบการเงิน/ผู้ถือหุ้น/กรรมการยังไม่มีข้อมูลจริงในระบบ
- ข้อมูล SEC One Report ยังไม่ได้ตรวจ response schema จริง
- Production schema parity ยังไม่ยืนยันและยังไม่ apply migration บน Production

### BLOCKED / ต้องขออนุญาตหรือข้อมูลเพิ่ม

1. **BDEX**: ต้องขอสัญญา/ชุดรหัสความปลอดภัยจาก DBD, อนุมัติค่าใช้จ่าย/ค่าธรรมเนียม และทำ approved adapter contract
2. **SEC Open Data**: ต้องสร้างบัญชีและ subscribe One Report API เพื่อรับ key (ฟรี แต่ต้องได้รับอนุมัติให้ผูกบัญชี/คีย์กับ DNA OS); ต้องตรวจ schema/response จริงและ rate limit
3. **SET**: ต้องอนุมัติสัญญาและงบประมาณ (เช่น 15,000 บาท/เดือนสำหรับข้อมูล Real-time/Delay ภายใน) และต้องมีสิทธิ์เผยแพร่ต่อก่อนใช้ในผลิตภัณฑ์เชิงพาณิชย์
4. **Production rollout**: ต้อง review migration/RLS, ตรวจ schema parity และได้รับอนุมัติ deploy ก่อนเขียน Production
5. **Legal/Privacy**: ต้องยืนยันฐานกฎหมายและข้อตกลงการใช้ข้อมูลบุคคล (กรรมการ/ผู้ถือหุ้น) ก่อนเก็บหรือแสดงต่อผู้ใช้

## 7. หลักฐาน

โฟลเดอร์ `reports/business-data-intelligence-2026-12-15/`:

- `report.md` — รายงานนี้
- `local-test.log` — ผล vitest 15/15
- `tsc.log` — ผล typecheck (exit 0, ไม่มีข้อความ error)
- `local-db-cleanup.json` — จำนวนแถวหลัง cleanup
- `raw/` — หลักฐานดาวน์โหลด: CKAN package_search, dataset metadata, Open-DBD responses/headers (DNA OS, 0102569000182, 0102568000146, 0405569009999), datastore search ที่ 404, SEC API 401, SET/BDEX 403, CSV URL 404

ไฟล์ระบบ:

- `registry/business-data-sources.json`
- `supabase/migrations/20261215030000_business_data_intelligence_central.sql`
- `engines/business-intelligence/*`
- `app/api/business-intelligence/*`
- `app/workspace/business-intelligence/*`
- `tests/business-intelligence-local-db.test.ts`
