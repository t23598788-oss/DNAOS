# DNA OS — เปรียบเทียบข้อมูล DBD Open Data กับ Source Code และ Schema เดิม (2026-12-16)

## 0. หลักฐานและข้อจำกัด

- **แหล่งข้อมูล real (API):** `https://openapi.dbd.go.th/api/v1/juristic_person/{OrganizationJuristicID}` (dataset `dataset_11_03`, resource `bc6ed576-dee1-4b72-b144-e11c8d122e26`) — จำลองจัดเลขทะเบียน `0405569002851`
- **ไฟล์ capture ของ response:** `reports/open-dbd-0405569002851-2026-12-15/juristic_person-response.json`
- **Source Code (NormalizedCompanySnapshot):** `engines/business-intelligence/types.ts` + `engines/business-intelligence/normalize.ts`
- **Schema เดิม (business_intelligence_entities):** `supabase/migrations/20261215030000_business_data_intelligence_central.sql`
- **ช่องแสดงผลบนหน้า Account Settings:** `app/account/settings/BusinessSettingsForm.tsx` (lookup ด้วยเลข 13 หลัก → กรอกชื่อบริษัท / เลขทะเบียน / เลขประจำตัวผู้เสียภาษี / ที่อยู่จดทะเบียน / ประเภทนิติบุคคล)
- **ข้อจำกัด:** ไม่แก้ฐานข้อมูล, ไม่สร้างระบบ/หน้า/เครื่องยนต์ใหม่, ไม่ Build/Commit/Push/Deploy

## 1. ตารางเปรียบเทียบ (API real → Source Code → Schema → UI)

| รายการข้อมูล | API real (จาก response) | Source Code / Schema (NormalizedCompanySnapshot ↔ business_intelligence_entities) | ช่องแสดงในหน้า Account Settings | ชนิดข้อมูล | สิทธิ์แก้ไข | เงื่อนไขการเปลี่ยนแปลง | สถานะ |
|---|---|---|---|---|---|---|---|
| เลขทะเบียน (registration_number) | 0405569002851 | NormalizedCompanySnapshot.registration_number = `0405569002851` | Schema: `business_intelligence_entities.registration_number` (text NOT NULL UNIQUE, CHECK 13 หลัก) | ช่องเลขทะเบียน (lookup key) ← `0405569002851` | Immutable Reference | ห้ามแก้โดยผู้ใช้ (Immutable; แก้ได้ผ่าน ingestion หรือ schema constraint) | เปลี่ยนได้เมื่อ source เปลี่ยนและ ingestion ใหม่ (ต้องผ่าน hash/conflict check) | UNVERIFIED |
| ชื่อภาษาไทย (name_th) | บริษัท ดีเอ็นเอ โอเอส จำกัด | NormalizedCompanySnapshot.name_th = `บริษัท ดีเอ็นเอ โอเอส จำกัด` | Schema: `business_intelligence_entities.name_th` (text) | ช่องชื่อบริษัท (registeredName) ← ค่าหมดจาก source | Source-Controlled Data | แก้ได้ในสถานะ PENDING claim (บนหน้า Account Settings) แต่ไม่ auto-save; ถ้าสถานะ VERIFIED จะ lock | เปลี่ยนได้จากต้นทาง (update observation) หรือแก้ใน PENDING claim ก่อนยืนยัน | UNVERIFIED |
| ชื่ออังกฤษ (name_en) | DNA OS CO., LTD. | NormalizedCompanySnapshot.name_en = `DNA OS CO., LTD.` | Schema: `business_intelligence_entities.name_en` (text) | ไม่แสดงในช่อง Account Settings (หน้าจอใช้ชื่อภาษาไทยเป็นชื่อบริษัท) | Source-Controlled Data | แก้ได้ในสถานะ PENDING claim; ถ้าสถานะ VERIFIED จะ lock | เปลี่ยนได้จากต้นทาง (update observation) | UNVERIFIED |
| ประเภทนิติบุคคล (entity_type / entity_type_text) | `บริษัทจำกัด` (ข้อความต้นทาง) แปลงเป็น `JURISTIC` ตาม normalize.ts (ไม่รวม "บุคคลธรรมดา") | NormalizedCompanySnapshot.entity_type = `JURISTIC`; entity_type_text = `บริษัทจำกัด` | Schema: `business_intelligence_entities.entity_type` (text) | ช่องประเภทนิติบุคคล (businessType) ← `JURISTIC` | Source-Controlled Data | แก้ได้ในสถานะ PENDING claim; ถ้าสถานะ VERIFIED จะ lock | เปลี่ยนได้จากต้นทาง (update observation) | UNVERIFIED |
| สถานะกิจการ (registration_status_code / registration_status_text) | `ยังดำเนินกิจการอยู่` | NormalizedCompanySnapshot.registration_status_code = `ACTIVE` (deriveRegistrationStatus); registration_status_text = `ยังดำเนินกิจการอยู่` | Schema: `business_intelligence_entities.registration_status_code`, `registration_status_text` (text) | ไม่แสดงในช่อง Account Settings (แสดงเป็น "ยังไม่ยืนยัน" เพราะยังไม่มี registry verification evidence) | Source-Controlled Data | แก้ได้ในสถานะ PENDING claim; ถ้าสถานะ VERIFIED จะ lock | เปลี่ยนได้จากต้นทาง (update observation) | UNVERIFIED |
| วันที่จัดตั้ง (registration_date) | `20260322` (รูปแบบ YYYYMMDD จาก API) | NormalizedCompanySnapshot.registration_date = `2026-03-22` (parseYmd แปลงเป็น YYYY-MM-DD) | Schema: `business_intelligence_entities.registration_date` (date) | ไม่แสดงในช่อง Account Settings | Source-Controlled Data | แก้ได้ในสถานะ PENDING claim; ถ้าสถานะ VERIFIED จะ lock | เปลี่ยนได้จากต้นทาง (update observation) | UNVERIFIED |
| ทุนจดทะเบียน (registered_capital) | `1000000.0` (เป็นตัวเลขจาก API) | NormalizedCompanySnapshot.registered_capital = `1000000` (number) | Schema: `business_intelligence_entities.registered_capital` (numeric) | ไม่แสดงในช่อง Account Settings | Source-Controlled Data | แก้ได้ในสถานะ PENDING claim; ถ้าสถานะ VERIFIED จะ lock | เปลี่ยนได้จากต้นทาง (update observation) | UNVERIFIED |
| ที่อยู่ (registered_address) | `435  หมู่ที่ 8 โนนท่อน เมืองขอนแก่น ขอนแก่น` (แต่ลงมาสร้างจาก address components ตาม normalize.ts) | NormalizedCompanySnapshot.registered_address = `435  หมู่ที่ 8 โนนท่อน เมืองขอนแก่น ขอนแก่น`; province/district/subdistrict code+name รวมเป็น province_code/name, district_code/name, subdistrict_code/name | Schema: `business_intelligence_entities.registered_address`, `province_code`, `province_name`, `district_code`, `district_name`, `subdistrict_code`, `subdistrict_name` | ช่องที่อยู่จดทะเบียน (registeredAddress) ← ค่าที่สร้างจาก source | Source-Controlled Data | แก้ได้ในสถานะ PENDING claim; ถ้าสถานะ VERIFIED จะ lock | เปลี่ยนได้จากต้นทาง (update observation) | UNVERIFIED |
| สำนักงาน (branch_name) | สำนักงานใหญ่ | NormalizedCompanySnapshot.branch_name = `สำนักงานใหญ่` | Schema: `business_intelligence_entities.branch_name` (text) | ไม่แสดงในช่อง Account Settings | Source-Controlled Data | แก้ได้ในสถานะ PENDING claim; ถ้าสถานะ VERIFIED จะ lock | เปลี่ยนได้จากต้นทาง (update observation) | UNVERIFIED |
| จำนวนจ่ายทะเบียน (paid_up_capital) | — (ไม่มีใน response นี้) | NormalizedCompanySnapshot.paid_up_capital = `None` | Schema: `business_intelligence_entities.paid_up_capital` (numeric) | ไม่แสดงในช่อง Account Settings | Source-Controlled Data | แก้ได้ในสถานะ PENDING claim; ถ้าสถานะ VERIFIED จะ lock | เปลี่ยนได้จากต้นทาง (update observation) | UNVERIFIED |
| วัตถุประสงค์ (objective_code / objective_th / objective_en / objectives) | {
   "td:JuristicObjective": {
    "td:JuristicObjectiveCode": "58202",
    "td:JuristicObjectiveTextTH": "การจัดทำซอฟต์แวร์สำเร็จรูป (ยกเว้นซอฟต์แวร์เกมสำเร็จรูป)",
    "td:JuristicObjectiveTextEN": "Software publishing (except software games)"
   }
  } | NormalizedCompanySnapshot.objective_code = `58202`; objective_th = `การจัดทำซอฟต์แวร์สำเร็จรูป (ยกเว้นซอฟต์แวร์เกมสำเร็จรูป)`; objective_en = `Software publishing (except software games)`; objectives = `[{"code": "58202", "text_th": "การจัดทำซอฟต์แวร์สำเร็จรูป (ยกเว้นซอฟต์แวร์เกมสำเร็จรูป)", "text_en": "Software publishing (except software games)"}]` | Schema: `business_intelligence_entities.objective_code`, `objective_th`, `objective_en` | ไม่แสดงในช่อง Account Settings | Source-Controlled Data | แก้ได้ในสถานะ PENDING claim; ถ้าสถานะ VERIFIED จะ lock | เปลี่ยนได้จากต้นทาง (update observation) | UNVERIFIED |
| บำนาจ/กรรมการ/ผู้ถือหุ้น/งบการเงิน (security_symbol, financials, person_identity_verified, linking_authority_verified) | ไม่มีใน response ของ endpoint `juristic_person` (ต้องใช้แหล่งภายนอก: BDEX/SEC/SET) | NormalizedCompanySnapshot.security_symbol = `None`; financials = `[]`; person_identity_verified = `False`; linking_authority_verified = `False` | Schema: `business_intelligence_entities.security_symbol`, `financials` (ตาราง business_data_financial_facts), person_identity_verified / linking_authority_verified ใน snapshot | ไม่แสดงในช่อง Account Settings | Source-Controlled Data (หรือข้อมูลที่ยังไม่พร้อม) | ไม่มีข้อมูลต้นทาง; ค่าที่มี (false / []) ไม่แก้โดยผู้ใช้ | ไม่มีเงื่อนไขในรอบนี้ (ยังไม่พร้อมดึงจากแหล่งภายนอก) | UNVERIFIED (ไม่มีข้อมูลต้นทาง) |

## 1.1 ข้อมูลที่ API ไม่ส่งมา (มีอยู่ใน Source Code / Schema แต่ไม่ใช่ response ของ endpoint นี้)

- `security_symbol` — ไม่มีใน response ของ endpoint `juristic_person`
- `financials` (งบการเงิน) — ไม่มีใน response ของ endpoint นี้ (ต้องใช้แหล่งภายนอก: BDEX/SEC/SET)
- `person_identity_verified` / `linking_authority_verified` — ไม่มีใน response (ค่า false ใน snapshot)
- `objectives` ลำดับเหลือ — `objective_code/objective_th/objective_en` อ้างอำงแรกของ list แต่ `objectives` ครบทุก entry
- ข้อมูลการเปลี่ยนแปลงทะเบียน (`business_data_changes`) — ไม่ใช่ส่วนของ entity snapshot

## 2. แยกข้อมูลตาม 3 ประเภท

| ประเภท | รายการ | สิทธิ์แก้ไข | เงื่อนไขการเปลี่ยนแปลง |
|---|---|---|---|
| Immutable Reference | เลขทะเบียน (registration_number) | ห้ามแก้โดยผู้ใช้ | แก้เฉพาะผ่าน ingestion หรือตาม schema (13 หลัก, UNIQUE) |
| Source-Controlled Data | ชื่อภาษาไทย/อังกฤษ, ประเภท, สถานะกิจการ, วันที่จัดตั้ง, ทุนจดทะเบียน, ที่อยู่, วัตถุประสงค์, บำนาจ/กรรมการ/ผู้ถือหุ้น/งบการเงิน | แก้ได้ใน PENDING claim (บนหน้า Account Settings) แต่ไม่ auto-save | เปลี่ยนได้จากต้นทาง (update observation) หรือแก้ใน PENDING claim ก่อนยืนยัน |
| User-Controlled Data | รูปโปรไฟล์, อีเมล/ช่องทางติดต่อ, ข้อมูลบัญชีของเจ้าของ | แก้โดยเจ้าของบัญชีผ่าน API `/api/account/*` | ตรวจสอบด้วย schema ของตารางเดิม |

## 3. สถานะ VERIFIED / UNVERIFIED ของข้อมูลนี้

- Entity ถูก ingest จาก Open-DBD: `verification_status = UNVERIFIED` (ไม่มี registry reference; `legal_status` ยัง `PENDING`)
- `person_identity_verified = false`, `linking_authority_verified = false` → ไม่มีหลักฐานตัวตนบุคคล/อำนาจเชื่อมโยง → ต้องไม่ถือเป็น VERIFIED
- ช่องในหน้า Account Settings ของ profile ที่ยังไม่ยืนยันจะแสดงเป็น editable PENDING (กรอก/แก้ไขได้ บันทึกเป็น PENDING แล้ว ต้องยืนยันกับแหล่งทางการจึงเป็น VERIFIED)
