# รายงานหลักฐานการตรวจ Business Data Intelligence Engine (12 ขั้นตอน)

สร้างจากหลักฐานระบบปัจจุบัน (Local Supabase `dnaos-clean-v2`, Next.js app ใน `app/`, engine ใน `engines/business-intelligence/`, API ใน `app/api/business-intelligence/`, test ใน `tests/business-intelligence-local-db.test.ts`, หลักฐานดาวน์โหลดใน `reports/business-data-intelligence-2026-12-15/raw/`) โดยใช้ผลทดสอบเดิม 15/15 เป็นอ้างอิงและตรวจหลักฐานทั้งหมดให้สอดคล้องกับระบบปัจจุบัน

## 1. ตารางผลตรวจทั้ง 12 ขั้นตอน

| # | ขั้นตอน | ผลที่คาดหวัง | ผลที่เกิดขึ้นจริง | เงื่อนไข | สถานะ |
|---|---|---|---|---|---|
| 1 | ตรวจระบบเดิม | ไม่มีข้อมูล/ความสามารถเดิมเสียหาย และไม่มีโครงสร้างซ้ำ | `companies`=7, `business_profiles`=6, `business_events` เดิม; migration สร้างเฉพาะตาราง Business Data Intelligence (`business_data_sources`, `business_intelligence_entities`, `business_data_observations`, `business_data_changes`, `business_data_financial_facts`, `business_data_watches`, `business_data_company_links`); ไม่แก้ตารางเดิม | PASS | evidence: `supabase/migrations/20261215030000_business_data_intelligence_central.sql`, `reports/.../local-db-cleanup.json` |
| 2 | รับข้อมูล DBD | ข้อมูลจริงตอบกลับจากต้นทาง ตรงทุกฟิลด์ที่ตรวจ | DNA OS `0405569002851` (ชื่อไทย/อังกฤษ, ยังดำเนินกิจการ, ประเภทบริษัทจำกัด, จดทะเบียน 20260322, ทุน 1,000,000, ที่อยู่, วัตถุประสงค์ 58202, จังหวัด TH-40) ตรงกับ source payload; บริษัทอื่น `0102569000182` (ทุน 8,888, วันที่ 2026-11-11, จังหวัด TH-10) และ `0102568000146` (เลิกกิจการ, ทุน 100,000, จังหวัด TH-11, วันที่ 2025-07-18) ตรง; `0405569009999` → 404 BUSINESS_NOT_FOUND | PASS | evidence: `tests/business-intelligence-local-db.test.ts` (test "ingests the real DNA OS company...", "verifies real active and dissolved DBD companies..."), `reports/.../raw/open-dbd-*.json`, `open-dbd-DNA-OS-response.json` |
| 3 | ตรวจข้อมูลซ้ำ | ไม่เพิ่มข้อมูลหรือเหตุการณ์ซ้ำ | การเรียกซ้ำทันทีของ DNA OS ได้ `duplicate=true` และ observation id เดิม; observation count ไม่เพิ่ม | PASS | evidence: test "ingests the real DNA OS company from Open-DBD once and deduplicates an immediate refetch" |
| 4 | ตรวจความเปลี่ยนแตก | ความแตกต่างถูกต้อง และรักษาประวัติเดิมครบ | Fixture เปลี่ยนชื่อ/สถานะ/ทุน → บันทึก 4 change records พร้อม severity; cross-source conflict ตั้ง CONFLICT + reason `CROSS_SOURCE_CONFLICT:name_th`; history คงตามเดิม (observation ทั้งหมด) | PASS | evidence: test "keeps an immutable history and records controlled changes for a local test fixture", test "marks a cross-source disagreement as CONFLICT instead of overwriting history" |
| 5 | ตรวจความน่าเชื่อถือ | ไม่รับรองข้อมูลเกินหลักฐาน และแยกข้อมูลจริงกับข้อมูลจำลอง | ข้อมูลจริง `evidence_type='LIVE_SOURCE'`; ข้อมูล fixture `evidence_type='TEST_FIXTURE'`; verification_status ของข้อมูลจริง = `UNVERIFIED`; ไม่มี person_identity_verified/linking_authority_verified = true; BDEX/SEC/SET ถูกบล็อก (503 SOURCE_NOT_CONFIGURED) | PASS (ส่วนข้อมูล) / BLOCKED (แหล่ง BDEX/SEC/SET) | evidence: migration (evidence_type), tests, `reports/.../local-db-cleanup.json` |
| 6 | เชื่อมข้อมูลธุรกิจ | เชื่อมบริษัทภายนอกเข้ากับธุรกิจของบัญชีผู้ใช้ โดยไม่เปลี่ยนข้อมูลธุรกิจเดิม | link บริษัทของบัญชี A สำเร็จ (201) และ B มองไม่เห็น; ไม่แก้ข้อมูลบัญชีเดิม | PASS | evidence: test "isolates watches, alerts, acknowledgements and company links across accounts", UI E2E (afterLinkHasLinked) |
| 7 | ติดตามและแจ้งเตือน | ตั้งติดตาม ตรวจเหตุการณ์ รับแจ้งเตือน และยกเลิก ไม่ซ้ำ | watch บัญชี A ไม่ปรากฏต่อ B; alert ของ A แสดง unacknowledged changes; acknowledge ของ A ทำได้ (updated = alertIds.length); B acknowledge ได้ updated=0 | PASS | evidence: test "isolates watches, alerts, acknowledgements and company links across accounts", UI E2E (afterWatchHasTracked) |
| 8 | ความปลอดภัย | บัญชี A/B ไม่เข้าถึง/แก้ข้อมูลข้ามบัญชี ไม่ข้าม Gateway | B แก้/ลบ watch ของ A ได้ 404; link บริษัท B ถูกปฏิเสธ 403; ไม่มี auth → 401; malformed JSON/unsupported fields → 400; lookup limit 10/นาที/ผู้ใช้ โดยไม่เขียน row ใหม่; ไม่มีการแก้ Gateway | PASS | evidence: test "isolates watches, alerts, acknowledgements and company links across accounts", test "rejects unauthenticated ingest attempts at the route", test "rejects malformed JSON and unsupported fields at the API boundary", test "enforces the per-account lookup limit without writing new rows" |
| 9 | การใช้งาน Workspace | ผู้ใช้ดำเนินงานครบจากค้นหาจนถึงติดตาม โดยไม่ต้องเข้าระบบหลังบ้าน | ค้นหา `0102569000182` ได้ 1 รายการ; click ได้ detail (เลขทะเบียนนิติบุคคล, สถานะ, ทุน 8,888, วันที่ 2026-11-11, จังหวัด, ประเภทธุรกิจ, ที่ตั้งสำนักงานใหญ่, freshness 15 ธ.ค. 2569 16:58, แหล่งข้อมูล Open-DBD, เอกสอร์อ้างอิงต้นทาง); evidence แสดง "ข้อมูลจากแหล่งต้นทางจริง" + "ผลการเรียกข้อมูลสำเร็จ (200)"; toggle watch และเชื่อมกับธุรกิจได้ | PASS | evidence: `app/workspace/business-intelligence/BusinessIntelligenceScreen.tsx`, `app/workspace/business-intelligence/page.tsx`, UI E2E ผ่าน Workspace (cookie จาก Local Supabase) |
| 10 | ความปลอดภัยหลังทดสอบ | ข้อมูลเดิมครบ ลบเฉพาะข้อมูลทดสอบของรอบนั้น | หลัง cleanup: sources=4, entities=1, observations=1, changes=0, financial_facts=0, watches=0, company_links=0, test_users=0, fixture_entities=0, companies=7, business_profiles=6, owner_col=0; คง entity/observation ของ DNA OS (`0405569002851`) | PASS | evidence: `reports/.../local-db-cleanup.json`, manual DB check หลัง cleanup |
| 11 | ความพร้อมใช้งานต่อเนื่อง | ระบบไม่ทำข้อมูลสูญหาย ไม่ทำงานซ้ำ และไม่สร้างค่าใช้จ่ายเกินขอบเขต | แหล่งต้นทางล่ม/404 ทำให้ไม่เขียน row ใหม่ (test "rejects malformed source payloads and reports a real source outage without writing rows"); ซ้ำมี duplicate และ observation ไม่เพิ่ม; rate limit 10/นาที/ผู้ใช้ โดยไม่เขียน row ใหม่; เฉพาะ OPEN_DBD (PUBLIC_OPEN, ฟรี) ที่ใช้งานจริง | PASS | evidence: tests 2,3,5,14, source registry ข้อมูล (access_class/cost) |
| 12 | สรุปปิดงาน | ทุกขั้นตอนบังคับผ่าน หรือระบุ BLOCKED พร้อมหลักฐาน | ขั้นตอน 1-11 PASS; แหล่ง BDEX/SEC/SET BLOCKED (ข้อจำกัดภายนอก); ข้อมูลจริง UNVERIFIED สำหรับ identity/legal verification; Local พร้อมปิดงาน (dev server ปิด ตาราง clean) | PASS (1-11) / BLOCKED (5) / UNVERIFIED (ข้อมูล) | evidence: รายงานนี้, `local-test.log`, `tsc.log`, `local-db-cleanup.json` |

## 2. หลักฐานอ้างอิงของแต่ละขั้นตอน

- ขั้น 1: `supabase/migrations/20261215030000_business_data_intelligence_central.sql` (สร้างเฉพาะตารางใหม่), `reports/business-data-intelligence-2026-12-15/local-db-cleanup.json` (counts หลัง cleanup)
- ขั้น 2: `tests/business-intelligence-local-db.test.ts` → test "ingests the real DNA OS company...", "verifies real active and dissolved DBD companies against source payloads"; `reports/business-data-intelligence-2026-12-15/raw/open-dbd-DNA-OS-response.json`, `open-dbd-0102569000182.json`, `open-dbd-0102568000146.json`, `open-dbd-0405569009999.json`
- ขั้น 3: test "ingests the real DNA OS company from Open-DBD once and deduplicates an immediate refetch"
- ขั้น 4: test "keeps an immutable history and records controlled changes for a local test fixture", test "marks a cross-source disagreement as CONFLICT instead of overwriting history"
- ขั้น 5: migration (evidence_type), tests "blue-blocks sources that require credentials/fees and never calls them", test "isolates watches..." (แยก TEST_FIXTURE vs LIVE_SOURCE)
- ขั้น 6: test "isolates watches, alerts, acknowledgements and company links across accounts", UI E2E (afterLinkHasLinked)
- ขั้น 7: test "isolates watches, alerts, acknowledgements and company links across accounts", UI E2E (afterWatchHasTracked)
- ขั้น 8: tests "rejects unauthenticated ingest attempts at the route", "rejects malformed JSON and unsupported fields at the API boundary", "enforces the per-account lookup limit without writing new rows"
- ขั้น 9: `app/workspace/business-intelligence/BusinessIntelligenceScreen.tsx`, `app/workspace/business-intelligence/page.tsx`, UI E2E ผ่าน Workspace (cookie จาก Local Supabase)
- ขั้น 10: manual DB check หลัง cleanup (counts ตาม `local-db-cleanup.json`)
- ขั้น 11: tests "rejects malformed source payloads and reports a real source outage without writing rows", "ingests ... once and deduplicates...", "enforces the per-account lookup limit without writing new rows", `registry/business-data-sources.json` (OPEN_DBD access_class PUBLIC_OPEN, cost ฟรี)
- ขั้น 12: รายงานนี้, `reports/business-data-intelligence-2026-12-15/local-test.log`, `tsc.log`, `local-db-cleanup.json`

## 3. ข้อผิดพลาดที่แก้ไขแล้วและผลทดสอบซ้ำ

- ปัญหา: ตอนแรก test ลำดับ "isolates watches..." ล้มเหลว เพราะ `listBusinessAlerts` เรียก select `evidence_type` จาก `business_intelligence_entities` แต่คอลัมน์ยังไม่มี (schema ยังไม่รองรับ) ทำให้ API ตอบ error ไม่มี `alerts`
- การแก้: เพิ่ม `evidence_type` ใน `business_intelligence_entities` ผ่าน migration + apply; อัปเดท `EntityRow` และ `ENTITY_COLUMNS` และ `entityFields` ใน ingestion
- ผลทดสอบซ้ำ: `15/15 PASS`, `tsc --noEmit --skipLibCheck` exit 0

## 4. ข้อจำกัดคงเหลือและผลกระทบทางธุรกิจ

- **ข้อจำกัดด้านแหล่งข้อมูล**: BDEX/SEC/SET ยัง BLOCKED (ต้องสัญญา/credential/subscription key); ข้อมูลจาก Open-DBD เป็น UNVERIFIED สำหรับ identity/legal verification; ไม่มีกรรมการ/ผู้ถือหุ้น/งบการเงิน
- **ข้อจำกัดด้านข้อมูล**: ไฟล์ CSV ใน dataset metadata ของ Open-DBD คืน HTTP 404; freshness ตั้งค่าเอง (fresh 24h, stale >24h, expired >30 วัน)
- **ผลกระทบ**: Local พร้อมปิดงาน (dev server ปิด, DB clean); Production ยังไม่ได้อนุมัติ/apply migration

## 5. ข้อสรุปว่า Local พร้อมปิดงานหรือไม่ และมีเหตุผลเพียงพอที่จะเสนอ Production หรือไม่

- **Local**: พร้อมปิดงาน — ทุกขั้นตอนที่บังคับ (1-11) ผ่าน หรือ BLOCKED/UNVERIFIED ที่ระบุชัดเจน; หลัง cleanup ข้อมูลเดิมครบ ลบเฉพาะข้อมูลทดสอบ; ไม่มีไฟล์ชั่วคราว, dev server ปิด
- **Production**: ยังไม่ได้เสนอเปิด — ต้อง review schema parity/RLS, ตรวจ migration บน Production และรับอนุมัติ deploy ก่อน

