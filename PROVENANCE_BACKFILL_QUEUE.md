# คิวความสัมพันธ์ย้อนหลังที่พิสูจน์ได้ — ห้าม backfill อัตโนมัติ

สถานะ: **รายการทบทวนเท่านั้น ยังไม่มีการเติมย้อนหลัง** · ไม่กำหนดกรรมสิทธิ์เอง · ไม่ใช้ชื่อ/จำนวนเงินจับคู่ · ไม่แก้หลักฐานต้นฉบับ

## พิสูจน์ได้จากหลักฐานเดิม (รอการอนุมัติก่อนเติม)

| กลุ่ม | หลักฐานเดิมที่พิสูจน์ | จำนวน (จากสำรวจเดิม) | ขั้นต่อไปที่ต้องอนุมัติ |
|---|---|---|---|
| LINE → receipt | `receipt_documents.line_event_id` มีค่า | 67 แถว | เติม provenance จาก `line_events` แถวนั้นเท่านั้น (`channel_destination`, `extracted.owner_user_id`) |
| LINE event → owner | `line_events.channel_destination` มีค่า | 80/959 แถว | อ่านต่อเฉพาะแถวที่มีค่า ห้ามเติมแถวที่ null (879 แถว) |
| LINE event → owner ใน extracted | `extracted.owner_user_id` จาก `connect_external_accounts` เดิม | 50 รายการ | ใช้เฉพาะ closed vocabulary เดิม ไม่สร้าง tie ใหม่ |
| Bank → receipt | `bank_notifications.matched_receipt_document_id` | 2 แถว | อ้างข้ามตามคอลัมน์เดิมเท่านั้น |
| Local file / Drive (`local_drive:`/`local_backfill:`) → receipt | `receipt_documents.media_path` ขึ้นต้น `local_drive:`/`local_backfill:` (ต้นทางไฟล์จริงบนเครื่อง) · provenance เดิมมี `origin/file` จาก watcher | — (ยังไม่ได้ census ซ้ำรอบนี้) | อ้างตาม media_path + provenance เดิมเท่านั้น ห้ามเดาเจ้าของจากชื่อโฟลเดอร์/ path; writer ใหม่ส่ง `media_sha256/size/mime` ได้แล้ว (พิสูจน์ไฟล์) แต่ยังไม่พิสูจน์กรรมสิทธิ์ |
| Subscription → expense | `company_expenses.subscription_service_id` + `source=subscription_email_sync` | 145/149 แถว | อ้างตามคอลัมน์เดิมเท่านั้น |

## ยืนยันกรรมสิทธิ์ไม่ได้ — ห้ามเติม

- Gmail connector `gmail-285298`: `created_by_admin_id=null`, status `error`, disabled → ห้ามเติม `actor_user_id` ให้ `bank_notifications` / `subscription_services` จาก connector นี้
- `bank_notifications.organization_id`: null ทั้งชุดสำรวจ 1,000 แถวแรก → พิสูจน์องค์กรไม่ได้ ห้ามเดา
- LINE เก่า 879/959 แถวไม่มี `channel_destination`; `line_profiles` ว่าง 0 แถว
- Drive: มี writer จริง (`local-runtime/watch-drive.mjs` → bridge `channel=drive`, `media_path=local_drive:<path>`) แต่พิสูจน์จาก repo อย่างเดียวไม่ได้ว่าแถวไหนใน `receipt_documents` มาจาก Drive รอบไหน/ใครเป็นเจ้าของโฟลเดอร์ — chorus: `drive-watcher.log` ล่าสุดล้มเหลวเพราะ Cloud Runtime ไม่พร้อม; ห้าม backfill กรรมสิทธิ์ Drive จนกว่าจะ census `media_path` prefix จริง
- Local path 388 พาธที่ DB อ้างแต่เครื่องนี้ไม่พบไฟล์ → ไม่ถือเป็นหลักฐาน

## แยกบทบาท (ห้ามปนกัน)

- เจ้าของบัญชีอีเมลที่ยืนยันแล้ว (Canonical Identity) ≠ เจ้าของทรัพยากร ≠ ผู้ส่งข้อมูล (LINE user / Gmail connector) ≠ คู่ธุรกรรม
- `audit_logs.actor_user_id` คือผู้กระทำการที่ writer ยืนยันแถว `profiles` จริงแล้วเท่านั้น ไม่ใช่เจ้าของข้อมูลโดยอัตโนมัติ

---

## ผล Dry-run ประกอบสายย้อนหลัง (อ่านอย่างเดียว · ยังไม่มีการบันทึกจริง)

วันที่ตรวจ: dry-run รอบนี้ใช้เฉพาะคอลัมน์อ้างอิงเดิม (PostgREST อ่านอย่างเดียว) — ไม่จับคู่จากชื่อ/ยอดเงิน · ไม่ถือ actor เป็นเจ้าของ · ไม่แก้ข้อมูลใด ๆ

| # | เส้นทาง | หลักฐานที่ใช้ประกอบ | จำนวนที่ประกอบได้จริง | จุดที่สายขาด / ขอบเขต |
|---|---|---|---|---|
| 1 | บัญชีหลัก → บริษัท (Canonical anchor) | `profiles` มีบัญชีหลัก · `companies.owner_user_id` = บัญชีหลัก 86/86 | 86 บริษัท | `organization_id`/`line_user_id` ใน companies เป็น null ทั้ง 86 — สายองค์กร/LINE จากบริษัทพิสูจน์ไม่ได้ |
| 2 | บัญชีหลัก → LINE OA (external account) | `connect_external_accounts.provider=line, external_account_id=U1a53f582650575fbf4b0918d7c2a5818, owner_user_id` = บัญชีหลัก | 1 บัญชี OA | บัญชี test 2 รายการ `owner_user_id=null` — ข้อมูลทดสอบแยกต่างหาก ไม่นับเป็นของจริง |
| 3 | LINE OA → เหตุการณ์ LINE | `line_events.channel_destination` = OA เดียวกัน | 80/959 เหตุการณ์ | 879 เหตุการณ์ `channel_destination=null` — ไล่สายต่อไม่ได้ ห้ามเติม |
| 4 | เหตุการณ์ LINE → เจ้าของใน extracted | `line_events.extracted.owner_user_id` = บัญชีหลัก | 50 เหตุการณ์ | 50 รายการเป็นค่าเดียวกันทั้งหมด — เป็นหลักฐานเจ้าของเชิงบันทึกเดิม ไม่ใช่การอนุมานใหม่ |
| 5 | เหตุการณ์ LINE → สลิป/เอกสาร (receipt) | `receipt_documents.line_event_id` → `line_events.id` (พบจริง 67/67 ใบ · 65 เหตุการณ์ไม่ซ้ำ · ซ้ำ 2 ใบ) | 67 ใบเชื่อมเหตุการณ์ได้ครบ | **สายขาดต่อที่เจ้าของ**: เหตุการณ์ทั้ง 65 ตัวไม่มี `channel_destination` เลย (0/65) และไม่มี `extracted.owner_user_id` เลย (0/65) — ประกอบถึง “เหตุการณ์ต้นทาง” ได้ แต่ประกอบต่อถึงบัญชีเจ้าของจากหลักฐานเดิมของเส้นทางนี้ไม่ได้ · `source_channel=null` ทั้ง 494 ใบ |
| 6 | บัญชีหลัก → บริษัทในสลิป (customer edge) | `receipt_documents.customer_company_id` → `companies.id` | 12/494 ใบ | 482 ใบไม่มีบริษัทลูกค้า — เป็น UNLINKED ตาม writer เดิม ห้ามเดาจากชื่อผู้ส่ง/ยอดเงิน |
| 7 | Gmail/ธนาคาร → สลิป | `bank_notifications.matched_receipt_document_id` → `receipt_documents.id` (เอกสารมีจริง) | 2 แถวธนาคาร → 1 ใบสลิปเดียวกัน (`a60b8aa7…`) | `bank_notifications.organization_id=null` ทั้ง 1,122 แถว · `gmail_message_id` มีครบ 1,122/1,122 แต่ connector Gmail `created_by_admin_id=null/status=error` — ประกอบถึงอีเมลต้นทาง+สลิปได้ แต่ประกอบถึงเจ้าของไม่ได้ |
| 8 | อีเมล Subscription → ค่าใช้จ่าย | `company_expenses.subscription_service_id` → `subscription_services.id` (มีจริง 145/145) · `email_source` มี 825/825 | 145 รายการค่าใช้จ่าย | `subscription_services` ไม่มีคอลัมน์เจ้าของ/องค์กร — ประกอบถึงบริการต้นทางได้ แต่ถึงบัญชีไม่ได้ · นอกนั้น `line_chat` 4 รายการมี `submitted_by_line_user_id` (ผู้ส่ง ≠ เจ้าของ) |
| 9 | ไฟล์ภายในเครื่อง / Drive → สลิป | `receipt_documents.media_path` ขึ้นต้น `local_drive:` (78) / `local_backfill:` (349) | 427 ใบมีต้นทางไฟล์ระบุชัด | **ยังไม่มีหลักฐานคุณภาพไฟล์**: `media_sha256/size/mime` เป็น null ทั้ง 78+349 ใบ · `customer_company_id=null` ทั้ง 427 ใบ — ประกอบถึง “พาธต้นทาง” ได้ แต่พิสูจน์เนื้อไฟล์/เจ้าของ/บริษัทไม่ได้จากหลักฐานเดิม |

### สรุปตัวเลขที่ประกอบได้ (dry-run)

- สายที่ประกอบครบถึงบัญชีหลักได้จากหลักฐานเดิม: **บริษัท 86 รายการ** (via `companies.owner_user_id`) และ **เหตุการณ์ LINE 80 รายการ** (via OA account owner) + **extracted owner 50 รายการ** (ซ้อนทับบางส่วนกับ 80 — ไม่บวกทับกัน เป็นคนละคอลัมน์หลักฐาน)
- สายที่ประกอบได้ถึงเหตุการณ์/พาธ/อีเมลต้นทางเท่านั้น (ยังไม่ถึงบัญชี): สลิป LINE 67 ใบ, ไฟล์ Drive/Local 427 ใบ, ธนาคาร→สลิป 2 แถว, Subscription→ค่าใช้จ่าย 145 รายการ
- สายที่ประกอบไม่ได้เลยจากหลักฐานเดิม: เหตุการณ์ LINE 879 รายการที่ไม่มีปลายทาง · สลิป 482 ใบที่ไม่มีบริษัทลูกค้า · ธนาคาร 1,122 แถวที่ไม่มีองค์กร

### ข้อจำกัดที่ยังต้องรักษา

- ห้ามถือ `audit_logs.actor_user_id` หรือ `submitted_by_line_user_id` เป็นเจ้าของข้อมูล — เป็นผู้กระทำ/ผู้ส่งเท่านั้น
- ทุกเส้นทางข้างบนเป็น dry-run อ่านอย่างเดียว ยัง**ไม่มีการเติมย้อนหลัง** รอการอนุมัติเป็นรายเส้นทางก่อนบันทึกจริง

---

## ผลพิสูจน์ Canonical User ↔ บัญชีต้นทาง (ประวัติอนุญาต/ตั้งค่า Connector เดิม · อ่านอย่างเดียว)

บัญชีหลักอ้างอิง: `33a80907-9112-43a4-b7d6-555830b5beb2` (มีแถว `profiles` จริง 1 ใน 3 บัญชี · อีเมลใน profiles = `t23598788@gmail.com` — ใช้เป็นเพียงตัวเทียบชื่อ ไม่ใช่หลักฐานกรรมสิทธิ์) · ไม่มีการอนุมานเจ้าของจากข้อเท็จจริงที่ระบบเคยมีผู้ใช้น้อย

| บัญชีต้นทาง | หลักฐานการอนุญาต/ตั้งค่าเดิมที่พิสูจน์ | เวลาที่พิสูจน์ได้ (ช่วงสิทธิ์) | ผลผูก Canonical ↔ ต้นทาง |
|---|---|---|---|
| LINE OA `U1a53f582650575fbf4b0918d7c2a5818` | `connect_external_accounts` แถว provider=`line` มี `owner_user_id` = บัญชีหลักโดยตรง (สร้าง 2026-12-03, แก้ไข 2026-12-05) · connector `line` (Messaging API) สถานะ connected/enabled แต่ `created_by_admin_id=null` — ไม่ใช้ connector เป็นหลักฐานเจ้าของ | เหตุการณ์ที่มี `channel_destination` = OA นี้: **80 เหตุการณ์** (2026-10-10 → 2026-12-07) แบ่งเป็น **ก่อนวันที่แถวผูกเจ้าของถูกสร้าง 19 รายการ** และ **ใน/หลังวันที่แถวผูก 61 รายการ** · ใน 61 รายการมี `extracted.owner_user_id` = บัญชีหลัก **50 รายการ** (2026-12-05 → 2026-12-07, ทั้ง 50 อยู่ในช่วงหลังผูก) · ไม่มีเหตุการณ์ที่ extracted ชี้เจ้าของอื่นเลย (0) | **พิสูจน์ได้** — ใช้ในเส้นทางอ่านทันทีแบบ join สด (ด้านล่าง) โดยแบ่งชั้นชัดเจน: 50 รายการมีหลักฐานเจ้าของ stamped ในช่วงสิทธิ์ · อีก 30 รายการ (19 ก่อนผูก + 11 ในช่วงแต่ไม่มี extracted) พิสูจน์ได้เฉพาะ “ปลายทาง = OA ของบัญชีหลัก” จาก `channel_destination` + แถวผูก ไม่ใช่ stamped owner |
| Gmail (`gmail-285298`) | connector มี `auth_type=oauth`, `config.scope=gmail.readonly` (อ่านอย่างเดียว), `seeded_at=2026-09-18`, `seeded_from_legacy_grant=true`, `status=error`, `enabled=false`, `created_by_admin_id=null` · **ไม่มีฟิลด์ mailbox/email เจ้าของใน config** · แถว connectors ทั้ง 9 รายการมี `created_by_admin_id=null` หมด — created_by พิสูจน์เจ้าของไม่ได้ทั้งระบบ | แถวธนาคารทั้งหมด **1,122/1,122 เกิดก่อน** `seeded_at` (ช่วงข้อมูล 2026-07-26 → 2026-09-17) และก่อนแถว connector ถูกสร้าง — ขัดกับการอ้างว่าแถวเหล่านี้มาจาก connector แถวนี้โดยตรง ขณะที่ `seeded_from_legacy_grant` บอกเพียงว่ามี grant เก่าก่อนหน้าโดยไม่ระบุตัวตน grant นั้น | **พิสูจน์ไม่ได้** — ห้ามผูก Gmail/bank ไป Canonical User จากหลักฐานชุดนี้ · `gmail_message_id` (มี 1,122/1,122) พิสูจน์ได้แค่ “อีเมลต้นทาง” ไม่ใช่เจ้าของบัญชี |
| บัญชีธนาคาร (KBank) | connector `kbank` สถานะ connected/enabled, สร้าง 2026-11-09, `created_by_admin_id=null`, config มีเฉพาะ note/signature_header (ไม่แตะ secret) · ไม่มีบัญชีธนาคาร/องค์กรผูก Canonical ในตารางต้นทาง (`bank_notifications.organization_id=null` 1,122/1,122) | ข้อมูลธนาคารทั้งหมด (2026-07-26 → 2026-09-17) เกิด**ก่อน** connector แถวนี้ถูกสร้างเช่นกัน | **พิสูจน์ไม่ได้** — เส้นทางธนาคารประกอบได้ถึงอีเมลต้นทาง + สลิปที่ match แล้ว (2 แถว) เท่านั้น ห้ามโยงถึงบัญชีหลัก |
| Google Drive / ไฟล์เครื่อง (`local_drive:`/`local_backfill:`) | ไม่มีแถว connector ของ Drive ใน `connectors` เลย · ฝั่ง DB ไม่มี audit row สำหรับสลิปกลุ่มนี้เลย **0/78 (`local_drive:`) และ 0/349 (`local_backfill:`)** — ไม่มี `actor_user_id`/ข้อความผู้กระทำใน DB ให้เทียบช่วงสิทธิ์ · ช่วงเวลาข้อมูล: drive 2026-07-26 → 2026-08-04, backfill วันเดียว 2026-07-25 | ไม่มีหน้าต่างสิทธิ์ใน DB ให้ตรวจ — `customer_company_id=null` และสื่อพิสูจน์ (hash/size/mime) เป็น null ทั้ง 427 ใบ (ตาม Dry-run) | **พิสูจน์ไม่ได้จาก DB เดิม** — พิสูจน์ได้เฉพาะช่องทางรับ (`media_path` prefix) เท่านั้น · ชื่อโฟลเดอร์ที่มีข้อความคล้ายอีเมลบัญชีหลักบนเครื่อง **ไม่นับ**เป็นหลักฐานกรรมสิทธิ์ตามกฎ ห้ามใช้ |

### การประกอบข้อมูลต่อจากบัญชีต้นทางที่พิสูจน์แล้ว (เฉพาะ LINE OA — ช่องทางเดียวที่ผูกได้)

- ในช่วงสิทธิ์หลังแถวผูกเจ้าของ (≥ 2026-12-03): เหตุการณ์ปลายทาง OA **61 รายการ**, ในนั้น stamped `extracted.owner_user_id` = บัญชีหลัก **50 รายการ** — ใช้ join สดในเส้นทางอ่านได้ทันที
- สลิป LINE 67 ใบ (2026-07-17 → 2026-08-04) **ทั้งหมดเกิดก่อน**แถวผูก OA และเหตุการณ์ต้นทางของสลิปทั้ง 65 ตัวไม่มีปลายทาง/เจ้าของ (Dry-run ข้อ 5) — **ไม่เข้าเส้นทางนี้** ห้ามย้อนผูกด้วยเหตุผลอื่น
- Gmail/ธนาคาร/Drive: ประกอบต่อได้ถึงรหัสต้นทางเดิมเท่านั้น (`gmail_message_id`, `matched_receipt_document_id`, `media_path`) ตาม Dry-run ข้อ 7–9 ไม่เปลี่ยนแปลง

### ใช้ในเส้นทางอ่านทันที (ไม่คัดลอก/ไม่เติม Owner ID)

- **พิสูจน์แล้ว — ใช้ join สดได้เลย:** `line_events.channel_destination = connect_external_accounts.external_account_id (provider='line') → owner_user_id` และ/หรือ `line_events.extracted.owner_user_id` — สำหรับเฉพาะ 80/50 รายการข้างบน พร้อมแยกชั้น “stamped ในช่วงสิทธิ์ (50)” ออกจาก “ปลายทางตรง OA (30)” ทุกครั้งที่แสดง/นับ ห้ามรวมเป็นเลขเดียวโดยไม่ระบุชั้น
- ช่องทางอื่นใช้ได้เพียง join เดิมถึงต้นทาง (อีเมล/สลิป/พาธ) ห้ามแสดงเป็นของบัญชีหลัก

### รายการเปลี่ยนแปลงที่ต้องบันทึกเพิ่มเติม — รออนุมัติ (ยังไม่ทำ)

| # | รายการ | หลักฐานรองรับ | หมายเหตุ |
|---|---|---|---|
| C1 | บันทึกการผูก Gmail mailbox → Canonical User (ถ้าต้องการให้สายธนาคาร/subscription ผูกถึงบัญชี) | ต้องมีหลักฐานนอกชุดนี้: ผล `users/me/profile` ของ grant ที่ใช้จริง หรือบันทึกการอนุญาตที่ระบุ mailbox+ผู้อนุญาต — ปัจจุบันมีเพียง `seeded_from_legacy_grant=true` โดยไม่ระบุตัวตน — **อัปเดต: พบหลักฐานใหม่ว่า grant ดั้งเดิมคือ consent flow 2026-07-26 และ connector ไม่เคย authorize (ดูหัวข้อ “หลักฐานใหม่” ด้านล่าง) แต่ยังไม่มีที่ใดบันทึกชื่อ mailbox** | ห้ามเติมจาก `created_by_admin_id` (null ทั้งระบบ) และห้ามเติมย้อนหลังให้แถวธนาคารที่เกิดก่อน seeded_at |
| C2 | ตัดสินใจขอบเขตย้อนเวลา LINE: นับเหตุการณ์ 19 รายการก่อนวันที่แถวผูก (2026-12-03) เป็นของ OA บัญชีหลักในเส้นทางอ่านหรือไม่ | `channel_destination` ตรง OA + แถวผูกเจ้าของ (สร้างทีหลัง) | เป็นการตีความช่วงสิทธิ์ย้อนหลัง — ต้องอนุมัติชัดก่อนใช้ มิฉะนั้นใช้เฉพาะ 61 รายการใน/หลังวันที่ผูก |
| C3 | บันทึกหลักฐานการอนุญาต Drive watcher → Canonical User (เช่น ค่า env ผู้ใช้ที่ watcher ใช้จริงต่อรอบรับ) | ปัจจุบัน audit_logs ของสลิป Drive/Local = 0 แถว, ไม่มี connector แถว Drive | writer ใหม่ส่ง `DNA_OS_LOCAL_ACTOR_USER_ID` ได้แล้วแต่แถวย้อนหลังไม่มีหลักฐานนี้ — ห้ามเติมย้อนอกจาก audit เดิมที่ไม่มีอยู่ |
| C4 | สลิป LINE 67 ใบ + เหตุการณ์ 879 รายการที่ไม่มีปลายทาง: คงสถานะ “ต้นทางไม่ระบุปลายทาง” ไม่บันทึกความสัมพันธ์ใหม่ | ไม่มี `channel_destination`/`extracted.owner_user_id` ในแถวเดิม | จะเปลี่ยนได้เมื่อมีหลักฐานต้นทางใหม่เท่านั้น ไม่ใช่การเติมย้อนหลัง

---

## หลักฐานใหม่: ประวัติการเชื่อมต่อ "ดั้งเดิม" ก่อนมี Connector (อ่าน Code/Migration/DB เดิม · ไม่แก้ Credentials)

รอบนี้ไล่ย้อนก่อนวันที่ connector ถูกสร้าง ไม่ถือวันสร้าง Connector เป็นวันเริ่มกรรมสิทธิ์ ผลที่ค้นพบจริง:

### 1. Gmail — grant ดั้งเดิมคือ consent flow 2026-07-26 และ connector ไม่เคย authorize

- `scripts/gmail-oauth-setup.mjs` (หัวไฟล์: "One-time interactive Gmail OAuth setup (owner, 2026-07-26)"): ต้องรัน **บนเครื่องเจ้าของเองเท่านั้น** ("never in CI/deploy"), ต้องมี "actual human login+consent", ขอเฉพาะ scope `gmail.readonly`, แล้วพิมพ์ refresh token ลง `GMAIL_REFRESH_TOKEN` ใน `.env.local` — **ไม่มีที่ใดในสคริปต์บันทึกชื่อ mailbox**
- `supabase/migrations/20260726000006_bank_notifications.sql` (2026-07-26) เขียนเหตุผลไว้ตรง ๆ ว่า K BIZ ส่งอีเมลยืนยันการโอน "to the owner's own Gmail" และ `20260726000007_bank_email_sync_cron.sql` วันเดียวกันตั้ง cron เรียก `bank-email-sync` ทุก 5 นาที → **ตาราง + cron + grant เกิดวันเดียวกัน (2026-07-26)** และแถวธนาคารแถวแรกสุดคือ `2026-07-26T16:41:13Z` (ห่างจาก grant ไม่กี่ชั่วโมง) — สาย "grant → writer → bank_notifications" มีหลักฐานครบ
- โค้ดรุ่นที่รับข้อมูลจริง: `supabase/functions/bank-email-sync/index.ts` เรียก `gmail/v1/users/me/messages?q=from:kasikornbank.com` — อาศัย "me" ของ token เท่านั้น ไม่บันทึก/ตรวจชื่อ mailbox; รุ่นก่อนหน้าใช้ `GMAIL_*` จาก env ตรง ๆ (`scripts/bank-statement-sync/index.mjs`) เช่นกัน
- **จุดพลิกสำคัญ:** connector `gmail-285298` มี `last_error = "ยังไม่ได้ทำ OAuth authorize — กดปุ่ม Connect เพื่อเริ่ม flow"` และ audit `connector.register` (2026-09-18) มี `actor_user_id=null` → **connector แถวนี้ไม่เคยมี grant ของตัวเอง** `seeded_from_legacy_grant=true` จึงหมายถึง "ยืม grant ใน env ดั้งเดิม" ตามตัวอักษร ไม่ใช่วันเริ่มกรรมสิทธิ์
- สรุปสถานะ: พิสูจน์ได้ว่า **มี grant ที่เจ้าของกดยินยอมเองเมื่อ 2026-07-26 และข้อมูลธนาคารช่วง 2026-07-26 → 2026-09-17 มาจาก grant นั้น** แต่ **ไม่มีหลักฐานใดใน repo/DB ที่ระบุว่าอีเมลที่ยินยอมคือ address ใด** — หลักฐานปิดช่องนี้ต้องมาจาก `users/me/profile` ของ grant นั้น (ต้องใช้ Credentials) หรือบันทึกการยินยอมฝั่ง Google ของเจ้าของเอง → ยัง **พิสูจน์ไม่ได้** ในรอบนี้

### 2. บัญชีธนาคาร — connector `kbank` ไม่ใช่ต้นทางของ `bank_notifications`

- `connectors.config.note` ของ `kbank`: "Local test connector seeded for the simulator. **The production KBank account has not issued a signing secret**" + `signature_header` เท่านั้น, สร้าง 2026-11-09 (หลังข้อมูลธนาคารทั้งหมด)
- → แถว `bank_notifications` ไม่ได้มาจาก connector ธนาคารนี้เลย แต่มาจากอีเมลผ่าน grant Gmail ข้อ 1 · การจะหาเจ้าของสายธนาคารจึงต้องแก้ที่ Gmail mailbox ไม่ใช่ที่ KBank connector (ห้ามใช้ kbank connector เป็นหลักฐานกรรมสิทธิ์)

### 3. LINE OA — รหัส OA มีมาก่อน Connect (legacy `line_channels`)

- `supabase/migrations/20260923000003_connect_external_identity.sql` (2026-09-23) เติม `connect_external_accounts` จากตารางเดิม `line_channels` (`channel_id → external_account_id`, label, `credential_ref`) **โดยไม่มี `owner_user_id`** → รหัส OA `U1a53f582650575fbf4b0918d7c2a5818` เป็นมรดกจากตารางเดิมก่อนมี Connect
- `supabase/migrations/20261203042000_connect_external_account_owner.sql` เพียง **เพิ่มคอลัมน์** `owner_user_id` ไม่มี backfill; ไม่มี audit row สำหรับการตั้งค่านี้ (`entity_type` กลุ่ม connector มีแต่ register/test/run ของ connector ไม่ใช่ external account)
- `line_events` แถวแรกสุดที่มีปลายทาง (`2026-10-10T07:20:55Z`) มี `extracted = {"channel_destination":"U1a53f..."}` เท่านั้น — รหัส OA ถูกบันทึกโดย writer ตอนรับจริง **ตั้งแต่ก่อนมีแถวผูกเจ้าของ** จึงเป็นหลักฐานฝั่งผู้ให้บริการ ไม่ใช่การอนุมาน
- เส้นทางอ่านที่ใช้งานจริงอยู่แล้ว (ไม่ต้องสร้างใหม่): `line_workspace_messages_for_owner()` join `conversations` → `connect_external_accounts` บน (owner_user_id, external_account_id) และบังคับให้ตรงทั้งคู่; `20261207000001_channel_contact_lifecycle.sql` ระบุชัด "no retroactive OA assignment" และ backfill `channel_destination` เฉพาะจาก `extracted.channel_destination` (ที่ writer บันทึกไว้) — ตรงกับ 80 แถวที่เห็น
- `conversations` มีแถวผูก owner=บัญชีหลัก + OA ครบ (created 2026-11-11, updated 2026-12-07) แสดงว่าการผูกเจ้าของเกิดหลัง migration 2026-12-03 ตามคาด
- สรุปสถานะ: **OA ยืนยันได้ว่าเป็น OA เดียวกับที่เจ้าของผูกไว้ใน `connect_external_accounts.owner_user_id`** (ข้อมูลจริงในคอลัมน์ ไม่ใช่การเดา) โดยการผูกมีหลักฐานเป็นแถวข้อมูล แต่ **ไม่มี audit ว่าใครกดผูก** — ยังไม่พอจะยืนยันตัวผู้กระทำ จึงคงไม่ใช้เป็นหลักฐาน "การอนุญาตโดยมนุษย์" แต่ใช้เป็นหลักฐาน "ความสัมพันธ์ OA ↔ บัญชี" ได้ตามเดิม

### 4. Google Drive — ไม่มี grant ในระบบเลย (เฉพาะฝั่งเครื่อง)

- `local-runtime/watch-drive.mjs` ไม่มี OAuth/Google API ใด ๆ: อ่านไฟล์จากโฟลเดอร์ที่ **แอป Google Drive บน macOS sync ไว้** (`DRIVE_ROOT = /Users/.../CloudStorage/GoogleDrive-<account>/ไดรฟ์ของฉัน`) แล้วส่งเข้า bridge `channel=drive`
- → การอนุญาตที่แท้จริงอยู่ที่แอป Drive ฝั่งเครื่อง (นอกฐานข้อมูล) ไม่มีแถว credential/connector ให้ตรวจ — ชื่อบัญชีในพาธเป็นชื่อที่ client ตั้งเอง จึงยัง **ไม่นับเป็นหลักฐานกรรมสิทธิ์** ตามกฎเดิม

### 5. ระบบมีผู้ใช้จริงมากกว่าหนึ่งบัญชี (ห้ามอนุมาน "ผู้ใช้คนเดียว")

- `provider_credential_events.actor` = `t23598788@gmail.com` สำหรับการเปลี่ยน provider settings (2026-11-10) — เป็นผู้กระทำที่ authenticated จริง
- `api_tokens.user_email` มีทั้ง `dnaos.tech@gmail.com` (4 tokens, 2026-08) และ `t23598788@gmail.com` (1 token, 2026-12) — มีสองบัญชีอีเมลที่ใช้งานจริงในระบบ จึงห้ามใช้เหตุผล "ระบบเคยมีผู้ใช้บัญชีเดียว" ตัดสินเจ้าของข้อมูลใด ๆ

### ความสัมพันธ์ที่ประกอบสำเร็จเพิ่มในรอบนี้ (ใช้ได้ทันทีโดยไม่ต้องเขียนข้อมูล)

| สาย | หลักฐานใหม่ที่ทำให้ต่อได้ | สถานะการใช้ในเส้นทางอ่าน |
|---|---|---|
| grant 2026-07-26 → writer → `bank_notifications` (2026-07-26 → 2026-09-17) | สคริปต์ consent + migration/cron วันเดียวกัน + แถวแรกห่างไม่กี่ชั่วโมง + `users/me` ในโค้ด writer | ใช้เป็น "สายต้นทางของข้อมูล" ได้ · **ยังไม่ต่อถึง Canonical User** เพราะไม่บันทึก mailbox |
| Gmail connector ≠ ต้นทาง/≠ จุดเริ่มกรรมสิทธิ์ | `last_error` ว่าไม่เคย authorize + audit register actor null + seeded_from_legacy_grant | ใช้ตัดข้อสันนิษฐานเดิมได้ทันที: ห้ามอ้างวันสร้าง connector เป็นวันเริ่มสิทธิ์ |
| kbank connector ≠ ต้นทาง `bank_notifications` | `config.note` ระบุ sandbox/simulator และไม่มี signing secret ของบัญชีจริง | ใช้ตัดความเป็นไปได้ที่จะผูกเจ้าของผ่าน connector ธนาคาร |
| OA (legacy `line_channels`) → `connect_external_accounts.owner_user_id` → 80 เหตุการณ์ | migration 2026-09-23 เติม OA จาก `line_channels` + คอลัมน์ owner จริง + `line_workspace_messages_for_owner` join อยู่แล้ว | **ใช้ได้ทันที** ผ่าน read model เดิม (ไม่ต้องสร้างระบบ/คัดลอกข้อมูล) |
| Drive ข้อมูลทั้งหมด ← แอป Drive ฝั่งเครื่อง | ไม่มี OAuth ใน watcher, พาธ CloudStorage ของ client | ใช้เป็นคำอธิบายได้อย่างเดียว · ห้ามผูกเจ้าของจากพาธ |

---

## ผลตรวจสดตัวตนบัญชีต้นทาง (ใช้กลไกเดิม · ไม่อ่าน/ไม่พิมพ์/ไม่เปลี่ยน Credentials)

### พิสูจน์สำเร็จ — LINE OA

- เรียก `GET https://api.line.me/v2/bot/info` ด้วย channel access token ที่มีอยู่แล้วใน `line_channels` (คอลัมน์เดิม) → HTTP 200
- ผลจริง: `userId = U1a53f582650575fbf4b0918d7c2a5818`, `basicId = @799xetsx`, `displayName = "D N A O S"`, `chatMode = chat`
- เทียบหลักฐานเดิม: ตรงกับ `line_channels.channel_id` (label "DNA OS") **และ** ตรงกับ `connect_external_accounts.external_account_id` ที่มี `owner_user_id = 33a80907-…` → **ยืนยันได้ว่า OA ที่รับข้อมูลคือ OA องค์กรเดียวกับที่ผูกกับบัญชีหลัก** (ความสัมพันธ์ OA ↔ บัญชี มีหลักฐานจริงทั้งฝั่งผู้ให้บริการและฝั่งคอลัมน์)
- ข้อจำกัดที่ยังคงอยู่: ไม่มี audit ว่าใครกดผูก owner → ยังไม่ใช้เป็นหลักฐาน "การอนุญาตโดยมนุษย์" และไม่เปลี่ยนสถานะเหตุการณ์ 19 รายการก่อนวันผูก (C2 ยังรออนุมัติ)

### ติดขัด — Gmail (ตรวจ `users/me/profile` ไม่ได้)

- `connectors.secret` ของ `gmail-285298` มีคีย์เดียวคือ **`client_secret` — ไม่มี `refresh_token`** → connector ไม่ได้ถือ grant ใด ๆ อยู่เลย (สอดคล้องกับ `last_error` ที่บอกว่าไม่เคย authorize)
- `.env.local` บนเครื่องนี้ไม่มี `GMAIL_CLIENT_ID` / `GMAIL_CLIENT_SECRET` / `GMAIL_REFRESH_TOKEN` (ตรวจแบบมี/ไม่มีเท่านั้น ไม่พิมพ์ค่า)
- กลไก OAuth ที่มีอยู่ (`app/api/internal/gmail/token`) บังคับ Run gate `status=connected && enabled=true` แต่ connector เป็น `status=error, enabled=false` → จะได้ `CONNECTOR_NOT_RUNNABLE` และการเปิด connector = เปลี่ยน Production จึง **ไม่ทำ**
- สรุป: **วัสดุ grant เดิมไม่อยู่ในระบบแล้ว** (ทั้ง connector และ env) จึงตรวจ mailbox ไม่ได้ และเทียบ `gmail_message_id` กับอีเมลต้นฉบับไม่ได้ในรอบนี้ · การจะได้ตัวตน mailbox ต้องมี **การอนุญาตใหม่** (ซึ่งเป็น grant ใหม่ ไม่ใช่การยืนยันย้อนหลัง) — ห้ามตีความว่าเป็นของบัญชีใดจากหลักฐานที่มี

### ติดขัด — Google Drive

- พาธที่โค้ดอ้าง (`/Users/tam/Library/CloudStorage/GoogleDrive-t23598788@gmail.com/ไดรฟ์ของฉัน`) **ไม่มีอยู่บนเครื่องนี้แล้ว** (`No such file or directory`)
- `local-runtime/drive-watcher.log` (ในโปรเจกต์) รอบสุดท้าย 2026-08-04 ล้มเหลวซ้ำเพราะ Cloud Runtime ไม่พร้อม และไม่มีบันทึกตัวตนบัญชี Google ไว้เลย — มีแต่พาธที่ client ตั้งเอง
- สรุป: ไม่มี grant และไม่มีโฟลเดอร์ให้ตรวจ → **พิสูจน์บัญชี Drive ไม่ได้** และห้ามใช้ชื่อในพาธเป็นหลักฐาน

### การแยกบทบาทที่ยืนยันได้จากหลักฐานจริง

| บทบาท | หลักฐาน | สถานะ |
|---|---|---|
| เจ้าของ OA LINE | `connect_external_accounts.owner_user_id` + bot info ตรง OA | ยืนยันได้ |
| เจ้าของกล่องอีเมล | ไม่มีที่บันทึก (connector ไม่มี refresh_token, env ว่าง) | **ยืนยันไม่ได้** |
| เจ้าของบัญชีรับเงินธนาคาร | `bank_notifications.receiving_account_name = "MR. Trakan Wongchaiya"`, `receiving_account_masked = 065-8-47466-9` | เป็นข้อมูลบัญชีรับเงินในอีเมล ไม่ผูกกับ Canonical User |
| ผู้ส่งหลักฐาน/คู่ธุรกรรม | `sender_account_masked` ต่างกันต่อรายการ เช่น `xxx-x-x6630-x` (MR. THAWATCHAI MOOLRACH) | เป็นคู่ธุรกรรม ไม่ใช่เจ้าของข้อมูล |
| ผู้ส่ง LINE | `line_events.line_user_id` (ผู้ส่งหลัก `U32e25304…`) | ผู้ส่ง ≠ เจ้าของ OA |

### ผลต่อเส้นทางอ่าน

- LINE: ใช้ read model เดิม (`line_workspace_messages_for_owner`) ได้ตามเดิม — รอบนี้ได้หลักฐานฝั่งผู้ให้บริการมายืนยัน OA เพิ่ม
- Gmail/ธนาคาร/subscription: ยังคงใช้ได้ถึงรหัสต้นทาง (`gmail_message_id`, `email_source`) เท่านั้น ห้ามแสดงเป็นของบัญชีหลัก
- Drive: ใช้ได้ถึง `media_path` เท่านั้น

---

## ตรวจวัตถุดิบอีเมลที่จัดเก็บไว้แล้ว → ประกอบสายถึง Canonical User (ไม่เชื่อม Gmail ใหม่)

### 1) Header/Metadata ถูกเก็บไว้ที่ใด (ตรวจครบทุกที่แล้ว)

| ที่จัดเก็บ | คอลัมน์จริง | มี header อีเมลไหม |
|---|---|---|
| `bank_notifications` (1,122 แถว) | `gmail_message_id`, `raw_subject`, `raw_body`, `sender_account_masked`, `receiving_account_masked`, `receiving_account_name`, `reference_number`, `amount`, `transaction_datetime` | **ไม่มี** — เก็บเฉพาะข้อความตัวเรื่อง/เนื้อหา (plain text) + รหัสข้อความของผู้ให้บริการ |
| `subscription_services` (825 แถว) | `email_source` (= Gmail message id), `raw_subject` | **ไม่มี** — มีแต่หัวข้อ |
| `messages` (962 แถว) | `external_message_id`, `provider` | เป็น LINE (960) + Facebook (2) ไม่มีอีเมล |
| `inbound_source_links` | — | ว่าง 0 แถว |
| ไฟล์/JSON/`.eml` ในโปรเจกต์ | — | ค้นทั้ง repo: `Delivered-To`, `X-Original-To`, `Return-Path`, `Message-ID:`, `To:`, `From:` = **0 ไฟล์ 0 บรรทัด** |

- สแกนทุกแถวของ `bank_notifications`: แถวที่มีบรรทัดลักษณะ header = **0** · แถวที่มี `Message-ID:` = **0**
- ที่อยู่อีเมลที่พบในเนื้อความมีเพียง 4 ค่า และ **ไม่มีค่าใดเป็นกล่องของผู้ใช้**: `info@kasikornbank.com` / `corporate_info@kasikornbank.com` (ลิงก์/ลายเซ็นธนาคาร) และอีเมลคู่ธุรกรรม 2 ค่า (ดูข้อ 4)
- สรุป: **ไม่มี `To` / `Delivered-To` / `Message-ID` / `Return-Path` ถูกจัดเก็บเลย** จึงพิสูจน์กล่องผู้รับจาก header ไม่ได้ และตรวจย้อนกับ Gmail API ก็ไม่ได้ (grant ไม่อยู่ในระบบ) — หลักฐานที่มีคือ *ข้อความที่ผู้ส่งเขียนในเนื้อหาอีเมล* เท่านั้น

### 2) สายที่ประกอบสำเร็จ: subscription → Gmail message → บัญชี → Canonical User

- พบ **16 แถว** ใน `subscription_services` ที่หัวข้อ (`raw_subject`) เป็นข้อความที่ Google เขียนเองและระบุบัญชีว่า `t23598788@gmail.com` ตรงกับ **อีเมลที่ยืนยันแล้ว** ใน `auth.users.email_confirmed_at` + `profiles.email` + ตาราง `identities` (`identity_id 78778994-…`, `auth_user_id 33a80907-9112-43a4-b7d6-555830b5beb2`)
- ตัวอย่างหัวข้อจริง: "Google Workspace: คุณดูใบแจ้งหนี้สำหรับ t23598788@gmail.com ได้แล้ว" · "Billing account request from t23598788@gmail.com" · "การเรียกเก็บเงินของ Google Workspace สำหรับ t23598788@gmail.com จะเริ่มในวันพรุ่งนี้"
- `email_source` ของทั้ง 16 แถวเป็นรหัสข้อความต่างกัน 16 ค่า (ข้อความจริง 16 ฉบับ) ช่วง 2026-08-03 → 2026-09-03 · `provider = Google` ทั้งหมด
- ความแรงของหลักฐาน: เป็น **ข้อความที่ผู้ส่ง (Google) ระบุตัวบัญชี** + ตรงกับ identity ที่ยืนยันแล้ว = ประกอบสายได้ว่า "ข้อความต้นทาง 16 ฉบับเป็นของบัญชีอีเมล t23598788@gmail.com ซึ่งเป็น identity ของ Canonical User 33a80907" (ไม่ใช่การเดาจากชื่อหรือจำนวนเงิน) แต่ยัง **ไม่ใช่หลักฐานระดับ header ผู้รับ**
- ปลายสาย: ทั้ง 16 แถว **ไม่มี** `amount` และ **ไม่มี** `company_expenses` ผูกด้วย `subscription_service_id` (0) → สายหยุดที่ subscription ไม่ลากต่อไปยัง expense โดยไม่มีหลักฐาน

### 3) ตัวเลขรวม

- แถวที่เกิดจากอีเมลทั้งหมด: **1,947** (bank 1,122 + subscription 825)
- ประกอบถึง Canonical User ได้จริง: **16 รายการ** (0.8%)
- ยังประกอบไม่ได้: **1,931 รายการ** — มีเพียง `gmail_message_id`/`email_source` + เนื้อความที่ไม่มีข้อมูลผู้รับ

### 4) แยกบทบาท (จากข้อความจริง ไม่ใช่การอนุมาน)

| บทบาท | หลักฐานในข้อมูล | ข้อสรุป |
|---|---|---|
| ผู้ส่ง (ผู้ให้บริการ/ธนาคาร) | `info@kasikornbank.com`, `corporate_info@kasikornbank.com` (ในเนื้อความ), provider Google | ผู้ส่ง ≠ เจ้าของ |
| ผู้รับ/เจ้าของกล่อง | **ไม่มีที่จัดเก็บ** | ยืนยันจากข้อมูลเก่าไม่ได้ (ได้เฉพาะ 16 แถวผ่านชื่อบัญชีที่ Google เขียน) |
| เจ้าของบัญชีรับเงิน | `receiving_account_name` (เช่น MR. Trakan Wongchaiya) ในเนื้ออีเมล | เป็นชื่อบัญชีในข้อความ ไม่ผูก Canonical User |
| คู่ธุรกรรม / ผู้รับโอน | `sender_account_masked` และช่อง "แจ้งเตือนผู้รับโอน (E-Mail)" → `weerachat.kdw.work@gmail.com` (4 แถว), `t23598778@gmail.com` (2 แถว) | **เป็นคู่ธุรกรรม ไม่ใช่เจ้าของ** |
| ผู้ทำรายการ/ผู้อนุมัติใน K BIZ | "ผู้ทำรายการ: ธวัชชัย มูลราช" | actor ≠ owner |

### 5) การส่งต่อ / Alias

- ที่อยู่ในรูปแบบ plus-addressing (`name+tag@…`): **0**
- ข้อความบอกการส่งต่อ ("ส่งต่อ", "Fwd:", "Forwarded message", "Begin forwarded"): **0**
- **ห้ามรวม `t23598778@gmail.com` เข้ากับ `t23598788@gmail.com`**: ต่างกันหนึ่งหลัก, ปรากฏเฉพาะในช่อง "แจ้งเตือนผู้รับโอน (E-Mail)" ของคู่ธุรกรรม, ไม่มี identity ใดใน `auth.users`/`identities` และไม่มีหลักฐานว่าเป็น alias
- `identities` มี 25 แถว แต่มีเพียง 2 อีเมลจริงที่ผูก `auth_user_id` (`t23598788@gmail.com` → 33a80907, `dnaos.tech@gmail.com` → c8cf2d52-…) ที่เหลือเป็นอีเมลทดสอบ `@example.com` ที่ `auth_user_id = null` → ไม่มี alias/forwarding ที่ผูกสองกล่องเข้าบัญชีเดียวกัน

### 6) จุดที่ยังติดขัด (ต้องอนุมัติ/ต้องมีหลักฐานใหม่)

- 1,931 แถวจะปิดได้เฉพาะเมื่อ (ก) มีการ **เก็บ header ตอนนำเข้า** ตั้งแต่รอบถัดไป (เปลี่ยนโค้ด ingest = ต้องอนุมัติ) หรือ (ข) มี **grant ใหม่** ที่ยืนยันกล่องได้ — ทั้งสองอย่างอยู่นอกขอบเขตรอบนี้
- การบันทึกความสัมพันธ์ 16 รายการลงฐานข้อมูลยัง **ไม่ทำ** เพราะต้องอนุมัติรายการก่อน (สามารถใช้แบบอ่านอย่างเดียวได้ทันทีผ่าน `email_source` + `raw_subject`)

---

## เส้นทางประมวลผลหลังสกัดเนื้อหาอีเมล (Source + ข้อมูลจริง · อ่านอย่างเดียว)

### A. `bank_notifications` → Silo การเงิน/หลักฐานธนาคาร

**วัตถุประสงค์ที่ออกแบบ:** เป็นหลักฐานธนาคารอิสระระดับที่ 3 (Rule 115) — "สลิปปลอมได้ แต่อีเมลจริงที่เข้าถึงกล่องเจ้าของปลอมไม่ได้"

| ขั้น | กลไกเดิม |
|---|---|
| ผู้เขียน | `supabase/functions/bank-email-sync` (cron, รับ `days` เฉพาะ backfill) · Gmail query `from:kasikornbank.com newer_than:Nd` → `format=full` → `parseKBizEmail()` regex → insert + `audit_logs` (`document.created`, field `gmail_message_id`, evidence actor/connector) |
| ผู้อ่าน 1 | `line-webhook-v2/engines/process-classified-image.ts` — ตอนสลิปมาถึง: match `reference_number` + amount ±5 → `bankEmailVerified=true`, เขียน `matched_receipt_document_id`, ล้าง stale-slip warning |
| ผู้อ่าน 2 | `receipt-reconcile-sweep` — ต้องมีหลักฐานฝั่งธนาคารอย่างน้อยหนึ่งชนิด (statement row **หรือ** bank email) ก่อนรัน `tryAutoConfirmPayment`; ไม่มี = ค้างให้คน |
| ผู้อ่าน 3 | `bank-email-sync` เอง (reverse-match): สลิปมาก่อนอีเมล → เติม `matched_receipt_document_id`; และ `matchPendingPartnerPayableOnNewEmail` → `partner_payable_requests.status=completed`, `bank_email_verified=true` + แจ้ง LINE |
| ปลายทาง | `engines/canonical/receipt-confirm-flow.ts` → `payment-write` (debt ledger + `payment_allocations`) → finalize receipt 4 ฟิลด์; หรือ `event-write` transition `business_events` `awaiting_payment → payment_confirmed` + ข้อความลูกค้า (เฉพาะเมื่อ transition สำเร็จจริง) |
| ผู้อ่านฝั่งรายงาน | `/api/admin/finance-summary` (นับสลิปรอยืนยัน), `/api/admin/finance/transactions`, `services/canonical/transaction-detail.ts`, `app/api/chat/_lib/accountFinance.ts`, `/admin/finance`, `/account/finance` |

**ข้อมูลจริง:** 1,122 แถว · มี `reference_number` 388 · มี `amount` 514 · `matched_receipt_document_id` **2** · receipt ที่ ref ตรงกับธนาคาร **1**

**ข้อเท็จจริงสถาปัตยกรรมที่พบในโค้ด:** อีเมลยืนยันโอนของธนาคารส่งถึง "ผู้สั่งโอน" เสมอ ไม่ใช่ผู้รับ → สายนี้ยืนยัน**เงินออก/การโอนที่เจ้าของ initiate** ไม่ใช่เงินเข้าจากลูกค้า ด้วยเหตุนี้จึงมี `bank-statement-reconcile` (statement 115 แถว, `evaluateStatementEvidence`/`claimStatementRow`) เป็นแหล่งที่สองสำหรับเงินเข้า และ sweep บังคับให้มีหลักฐานธนาคารก่อน auto-confirm

### B. `subscription_services` → Silo ต้นทุน/โครงสร้างพื้นฐาน (Cost Ledger)

**วัตถุประสงค์:** "ให้ระบบเป็นผู้สังเกต ไม่ให้คนไล่เช็กเอง" — จับค่าบริการรายเดือนจากอีเมลผู้ให้บริการ 8 ราย (Google/OpenAI/Anthropic/RunPod/Vercel/GitHub/Apple/Hostinger)

| ขั้น | กลไกเดิม |
|---|---|
| ผู้เขียน | `supabase/functions/subscription-email-sync` — regex-first (นโยบายห้าม cloud function เรียก LLM), `confidence=high` เมื่ออ่านยอดได้ / `low` เมื่อไม่ได้ |
| เขียนคู่ | ถ้ามียอดจริง → `company_expenses` (`document_type=subscription`, `source=subscription_email_sync`, ผูก `subscription_service_id`, notes มี `gmail:<id>`) + `audit_logs` |
| ผู้อ่าน | `/api/admin/subscriptions` → dashboard `/admin/infrastructure`; `/api/admin/finance-summary` (แยกหมวดค่าใช้จ่ายจาก `company_expenses.document_type/vendor_name`); `accountFinance` (Workspace/บัญชีอ่านงบตัวเอง); `/admin/finance`, `/account/finance` |

**ข้อมูลจริง:** 825 แถว · `high` 145 / `low` 680 · มี `amount` 145 · `email_source` ไม่ซ้ำ 825 · `company_expenses` 145 แถว (`subscription`) ผูก `subscription_service_id` ครบ 145 → สาย high-confidence เดินครบถึง ledger 1:1; 680 แถว low ไม่มียอดจึงไม่เข้า ledger (ตามที่ออกแบบ)

### C. จุดที่อีเมลประกอบกับ Silo อื่น (LINE → สลิป → เอกสาร/หนี้)

- `receipt_documents` 494 (transfer_slip 445, other 17, site/product photo 13, payment_advice 5, tax_invoice 5, fuel_bill 5, invoice 2, receipt 1, government 1) · status: `ai_read` 491, `confirmed` 3 · `payment_verified` 3 · มี `matched_debt_event_id` 3 · `source_channel` ว่างทั้ง 494
- `payment_allocations` 4 · `debt_events` 22 · `invoices` 6 · `standalone_documents` 6
- `partner_payable_requests` 1 แถว (`pending`, `bank_email_verified=false`) → สาย reverse-match ฝั่งจ่ายพันธมิตรยังไม่เคยทำงานจริง
- `business_events` 255 (awaiting_payment_date 185, new 32, quoted 16, confirmed 8, awaiting_info 6, sent 3, ready_to_quote 2, superseded 2, awaiting_payment 1) · มี `quoted_amount` 1 → มีเพียงใบเดียวที่เข้าเงื่อนไข half-B ของ bank email

### D. สรุปการออกแบบ: ข้อมูลแต่ละประเภทเดินไปไหน

| ข้อมูลต้นทาง | Silo ปลายทาง | ใช้ทำอะไร |
|---|---|---|
| อีเมล K BIZ (โอน/จ่ายออก) | การเงินธนาคาร → receipt/debt/order/partner payable | ยืนยันธุรกรรมจริงแทนสลิป, reverse-match, ยืนยันจ่ายพันธมิตร |
| อีเมลผู้ให้บริการรายเดือน | ต้นทุน/infrastructure → `company_expenses` | ต้นทุนดำเนินงาน, หมวดค่าใช้จ่าย, งบของบัญชี |
| สลิป LINE | หลักฐาน/เอกสาร → receipt_documents → หนี้/ใบสั่งซื้อ | ยืนยันเงินเข้า, ตัดหนี้, ปล่อยงาน |
| statement ธนาคาร | หลักฐานเงินเข้าอิสระ | auto-confirm เงินเข้าลูกค้า (email ทำไม่ได้) |

**ช่องว่างที่ยังจริง (ไม่แก้ในรอบนี้):** 680 subscription low-confidence ไม่มียอด · receipt 491/494 ค้าง `ai_read` · partner payable 0 verified · event `awaiting_payment` 1 · `bank_notifications.organization_id` เป็น null ทุกแถว · ยังไม่มี business event ที่เกิดจาก subscription (โค้ดเขียน expense ตรง ไม่ผ่าน `event-write`)
