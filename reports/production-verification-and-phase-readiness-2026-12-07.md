# DNA OS — Production Verification & Phase 2/6 Readiness (2026-12-07)

> **สถานะ: READ ONLY** — ไม่มีการแก้ Source Code, Database, Migration, Secret, URL, Registry
> ไม่มี Deploy และไม่เปลี่ยน IP Allowlist
> เอกสารนี้รายงาน **เฉพาะผลใหม่** ของ 4 รายการที่ได้รับอนุมัติ ต่อจาก
> `reports/hardcode-registry-and-runtime-recovery-plan-2026-12-07.md`

---

## 1. ตรวจข้อมูล Production ระดับระเบียน (จากผล SQL เดิม)

### 1.1 สถานะการเข้าถึง

Production DB ยังถูกบล็อกที่ชั้น allowlist:

```
FATAL: (EADDRNOTALLOWED) address not in tenant allow_list: {27, 130, 155, 227}
```

จึง **ไม่มีการ query Production ใหม่** และไม่แตะ allowlist ตามข้ออนุมัติ
หลักฐานที่ใช้เป็นผล SQL เดิมที่ตรวจไว้แล้ว:

| ไฟล์ | เวลาที่เก็บ | ขอบเขต |
|---|---|---|
| `reports/revenue-reverse-2026-10-25/production-census-2026-10-25.json` | 2026-10-24T21:35Z | นับแถว + aggregate รายตาราง |
| `reports/revenue-reverse-2026-10-25/DNAOS_DATA_OWNERSHIP_RECORD_TABLE.csv` | 2026-10-25 | รายระเบียนบริษัท 86 แถว |
| `reports/revenue-reverse-2026-10-25/permission-audit-live-2026-10-25.json` | 2026-10-24T22:36Z | บัญชี/บทบาท/org/audit |
| `reports/revenue-reverse-2026-10-25/account-cost-attribution-2026-10-25.json` | 2026-10-24T22:17Z | ผู้สร้างเอกสาร/audit coverage |

**ข้อจำกัด:** ข้อมูลเก่า 44 วัน (ณ 2026-12-07) จึงเป็นหลักฐานเชิงโครงสร้าง ไม่ใช่ค่าปัจจุบัน

### 1.2 ข้อเท็จจริงระดับระเบียน (วิเคราะห์ใหม่จากไฟล์เดิม)

| หัวข้อ | ค่าที่พบ | นัยสำคัญ |
|---|---|---|
| บริษัททั้งหมด | 86 (CUSTOMER 84, CORE 1, SUPPLIER 1) | — |
| `owner_determination` | **UNKNOWN 86/86** | ไม่มีบริษัทใดระบุเจ้าของได้จากหลักฐาน |
| ผูก `organization_id` | 86/86 | ผูกครบ אבל org เดียว (single-tenant) |
| บริษัทมีธุรกรรม | 3 มีใบแจ้งหนี้ / 2 มีออเดอร์ / 9 มี business_event / 11 มีหนี้ | ใช้งานจริงแคบมาก |
| `pit_profiles` | 96 (มี owner 15, **ไม่มี owner 81**, เปิด 26) | 84% ของบ่อไม่มีเจ้าของ |
| `pit_materials` | 41 แถว ราคาครบ 41, วัสดุ distinct 6 | ราคาจริงมีอยู่ใน Production |
| `material_types` / `vehicle_types` | 11 / 8 | ข้อมูลอ้างอิงมีจริง แต่ไม่อยู่ใน migration seed |
| `business_events` | 214 | — |
| สถานะ business_event | `awaiting_payment_date` 143, `new` 32, `quoted` 16, `confirmed` 8, `job_created` 2, อื่น ๆ 13 | **67% ค้างที่ awaiting_payment_date** |
| `customer_orders` / `transactions` | 2 / **0** | canonical event 214 แถว แต่ปลายทางออเดอร์เพียง 2 |
| `line_events` | 952 (in 583 / out 369; new 434 / processed 414) | — |
| `integration_gateway_events` | 34 ทั้งหมด; `message.received` เพียง 11 | LINE เข้า gateway เพียง **1.9%** ของ inbound |
| ใบแจ้งหนี้ | 43 (VOID 40, SENT 3), `paid_amount_column_total = 0` | ไม่มีใบที่บันทึกยอดชำระ |
| ใบแจ้งหนี้ live | 3 ยอด 42,192.07, `linked_to_order = 0` | ไม่ผูกออเดอร์ |
| หนี้ | 11 snapshot ค้าง 1,573,657.01 / เกินกำหนด 1,581,015.15; 22 debt_event รวม 1,677,838.89 | ยอดหนี้มีนัยสำคัญ |
| บัญชี | 3 profiles (super_admin 2, customer 1) | — |
| Audit coverage | 0.19% (9/4,848) | แทบไม่มีผู้รับผิดชอบระดับแถว |

### 1.3 ข้อสรุปใหม่

1. **ข้อมูลอ้างอิงมีจริงใน Production แต่ใช้เป็น authoritative ไม่ได้** — บ่อ 96 แห่งมีเจ้าของเพียง 15 และบริษัท 86 แห่งระบุเจ้าของไม่ได้เลย ขัดหลัก “ไม่ใช้ข้อมูลที่ไม่มีเจ้าของยืนยัน”.
2. **Two-pipeline gap ยืนยันในระดับ Production** — `line_events` 952 vs gateway LINE 11 (1.9%); `business_events` 214 vs `customer_orders` 2. ไม่ใช่ปัญหาของ Local DB.
3. **State machine ค้าง** — 143/214 (67%) อยู่ที่ `awaiting_payment_date` และ `transactions = 0` สอดคล้องกับข้อสรุปเดิมว่า canonical writer ผูกกับ `customer_orders` ไม่ใช่ `transactions`.
4. **ตัวเลขการเงินยังไม่ปิด** — 40/43 ใบเป็น VOID, ยอดชำระถูกบันทึกเป็น 0, ใบ live ไม่ผูกออเดอร์.
5. **เคส 30,000 คิวไม่มี SQL artifact ในรีโป** — ไม่พบผล query หรือไฟล์หลักฐานของเคสนี้ จึงยังปิด provenance ไม่ได้จากเอกสารที่มี.

### 1.4 ยังยืนยันไม่ได้

- ค่าปัจจุบัน (ธ.ค. 2026) ของทุกตาราง — ต้องอยู่ใน allowlist
- แถวของเคสทราย 30,000 คิว — ไม่มี artifact
- แถว `app_configs` / `event_rules` ใน Production — ไม่มีในหลักฐาน Aggregate

---

## 2. ความตรงกันของ Secret ระหว่าง Supabase และ Runtime

### 2.1 วิธีที่ใช้ (ไม่เปิดเผยค่า)

- ดึง **ชื่อ** secret ของโปรเจกต์ Supabase (39 รายการ) และค่า `value` ใน JSON ซึ่งเป็น **SHA-256 hex** ไม่ใช่ค่าจริง
- เทียบค่าฝั่ง Local Runtime ด้วย `sha256(ค่าจาก .env.local)` แล้วรายงานเฉพาะ MATCH/MISMATCH
- ไม่พิมพ์ค่า secret ใด ๆ และไม่แก้ไขค่า

### 2.2 ผลการเทียบรายคีย์ (คีย์ที่มีทั้งสองฝั่ง)

| Secret | Supabase | Local Runtime | ค่าเท่ากัน |
|---|---|---|---|
| `GEMINI_API_KEY` | มี | มี | **MATCH** |
| `GMAIL_INTERNAL_SECRET` | มี | มี | **MATCH** |
| `SUPABASE_SERVICE_ROLE_KEY` | มี | มี | **MATCH** |
| `LINE_CHANNEL_SECRET` | มี | มี | **MISMATCH** |

### 2.3 Secret ขอบเขต Edge ↔ Runtime

| Secret | Supabase (Edge) | Runtime ที่มีอยู่ (local) | ผล |
|---|---|---|---|
| `CONNECT_INTERNAL_SECRET` | มี | **ไม่มี** | Runtime ตอบ 503 `CONNECT_INTERNAL_SECRET not configured` |
| `INBOUND_SOURCE_INTERNAL_SECRET` | มี | ไม่มี | เสี่ยง 503 เมื่อเรียกเส้นทาง inbound |
| `PAYMENT_CONFIRM_INTERNAL_SECRET` | มี | ไม่มี | เสี่ยง 503 เมื่อเรียกยืนยันชำระ |
| `LINE_COMMAND_INTERNAL_SECRET` | มี | ไม่มี | เสี่ยง 503 เมื่อเรียกคำสั่ง LINE |
| `LINE_TOKEN_INTERNAL_SECRET` | **ไม่มี** | มี | Edge ไม่มีคีย์นี้ |
| `LINE_CHANNEL_ACCESS_TOKEN` | มี | ไม่มี | ส่งข้อความทำได้เฉพาะฝั่ง Edge |
| `OWNER_LINE_USER_ID` | มี | ไม่มี | นโยบาย auto-reply ใช้ได้เฉพาะ Edge |

### 2.4 ค่าปลายทางของ `DNA_OS_APP_URL` (ทดสอบด้วย hash)

ค่าปัจจุบันเท่ากับ:

```
https://dna-os-deadboard-production.up.railway.app
```

ซึ่งเป็นโฮสต์ที่ตอบ `404 Application not found` (ยืนยันใน audit ก่อนหน้า)
จึงสรุปได้ว่า Edge ยัง forward ไปยัง runtime ที่ตายแล้ว โดยไม่ต้องเปิดเผยค่า secret

### 2.5 Secret ที่โค้ด Edge อ้างถึงแต่ไม่มีในโปรเจกต์ (12 รายการ)

```
APP_BASE_URL, APP_URL, CANONICAL_JOB_INTERNAL_SECRET, DOCUMENT_ARTIFACT_INTERNAL_SECRET,
EQUIPMENT_LOCK_INTERNAL_SECRET, EQUIPMENT_MAINTENANCE_CRON_SECRET, EVENT_BUFFER_PATH,
EXPENSE_INTERNAL_SECRET, GOOGLE_MAPS_API_KEY, LINE_NOTIFY_TOKEN,
MATERIAL_PRICE_INTERNAL_SECRET, NEXT_PUBLIC_APP_URL
```

### 2.6 ฝั่ง Runtime ที่ déploy จริง

- Cloudflare Worker `dnaos-api-gateway`: **ไม่มี Worker** → `wrangler secret list` = `Worker not found`
- Railway runtime: ตาย (404)
- Cloud Run: ยังไม่มี deployment

**ข้อสรุป:** ไม่มี secret store ฝั่ง Runtime ให้เทียบค่าได้ในปัจจุบัน การตรวจ parity ทำได้เพียง 4 คีย์จาก Local Runtime และพบ `LINE_CHANNEL_SECRET` ไม่ตรงกัน 1 คีย์ ส่วนค่า `CONNECT_INTERNAL_SECRET` ฝั่ง Runtime ยังไม่มี จึงยังเทียบไม่ได้

> **ผลกระทบ:** Local runtime ตรวจ signature ของ LINE ด้วย secret คนละค่ากับ Production Edge และเรียก internal endpoint ไม่ได้จนกว่าจะตั้ง `CONNECT_INTERNAL_SECRET` ให้ตรงกัน (ต้องได้รับอนุมัติก่อนแก้)

---

## 3. เปรียบเทียบ Edge Function deployed v158 กับ Working Tree

### 3.1 ข้อมูล deployment

- `line-webhook-v2` — ACTIVE, **version 158**, `updated_at = 2026-12-07 03:40:36Z`
- ดาวน์โหลด bundle ด้วย `supabase functions download --use-api` ไปที่ `/tmp/dnaos-edge-v158`
- **ไม่เขียนทับ source เดิม**

### 3.2 ผล diff

| กลุ่ม | จำนวน | ผล |
|---|---|---|
| ไฟล์ที่ดาวน์โหลดได้ | 16 | **เหมือน working tree ทุกไบต์ (16/16 SAME)** |
| ต่างจาก git HEAD | 6 ไฟล์ + 2 ไฟล์ใหม่ | v158 มาจาก working tree ที่ยังไม่ commit |
| ไฟล์ใน working tree ที่ยังเปรียบเทียบไม่ได้ | 52 | CLI หยุดก่อนดึงครบ |

ไฟล์ที่ต่างจาก HEAD (deployed = worktree):

| ไฟล์ | การเปลี่ยนแปลง vs HEAD |
|---|---|
| `engines/response.ts` | 249 บรรทัด |
| `events/store.ts` | 79 บรรทัด |
| `handlers/text.ts` | 33 บรรทัด |
| `handlers/follow.ts` | 21 บรรทัด |
| `handlers/unfollow.ts` | 17 บรรทัด |
| `engines/profile.ts` | 6 บรรทัด |
| `_shared/contact-state.ts` | ไฟล์ใหม่ (ไม่อยู่ใน HEAD) |
| `_shared/line-send.ts` | ไฟล์ใหม่ (ไม่อยู่ใน HEAD) |

หลักฐานเวลา (local time = UTC+7):

```
response.ts     2026-12-07 10:29:50  (03:29:50Z)
text.ts         2026-12-07 10:40:18  (03:40:18Z)
deploy v158     2026-12-07 03:40:36Z  → ห่างจาก text.ts 18 วินาที
```

### 3.3 โมดูลนอก `supabase/functions`

bundle ของ v158 อ้างไฟล์:

```
app/engines/debt/tracking-calculator.ts
```

- CLI ปฏิเสธการแตกไฟล์นี้ออกนอก `supabase/functions`
- ไฟล์ local ที่ตรงกันคือ `engines/debt/tracking-calculator.ts`
- ไฟล์นี้ **ไม่ถูกแก้ใน working tree** และ commit ล่าสุด `465f4fb5` (2026-09-22)
- รูปแบบ path `app/...` แสดงว่า build/deploy ทำงานจาก root เหนือรีโป (เช่น container `/app`) ไม่ใช่จาก repo root ตรง ๆ

### 3.4 ข้อสรุป

1. **Production v158 ตรงกับ working tree ปัจจุบัน ไม่ใช่ git HEAD** — โค้ดที่รันอยู่ไม่มี commit รองรับ
2. 16 ไฟล์ยืนยันเหมือนกันทุกไบต์; อีก 52 ไฟล์ยังพิสูจน์ไม่ได้เพราะ CLI ถูกบล็อกที่ path นอก functions
3. ไม่พบ drift ระหว่าง deployed กับ worktree ในส่วนที่ตรวจได้
4. ความเสี่ยง: ถ้า working tree ถูกแก้ต่อ จะแยกไม่ออกว่า Production ใช้อะไร จนกว่าจะ commit/tag ให้ตรง v158

---

## 4. ความพร้อม Phase 2 และ Phase 6

### 4.1 Phase 2 — เปิด Cloudflare Worker (canary)

| องค์ประกอบ | สถานะ | หลักฐาน |
|---|---|---|
| Worker `dnaos-api-gateway` | **ไม่มี** | `wrangler deployments list` → 10007; `secret list` → Worker not found |
| Route `dnaos.dev/api/*` | ยังไม่ผูก | curl ปัจจุบันได้ `405` + `server: cloudflare` + `cf-ray` ไม่มี `x-dna-gateway` |
| Cloudflare account | พร้อม | OAuth account `50a0867a50066aebfc1286e1766d8ab3` |
| Worker code | พร้อม | proxy, บล็อก `/api/internal/*`, timeout 25s, fail-closed 503 |
| `RUNTIME_ORIGIN` | **ไม่ตั้ง** | `vars: {}`; Worker จะตอบ 503 |
| Runtime ปลายทาง | **ไม่มี** | Railway 404; Cloud Run ยังไม่ deploy; `DNA_OS_APP_URL` ชี้ Railway ที่ตาย |
| Health endpoint สาธารณะ | **ไม่มี** | มีเฉพาะ `/api/internal/device/health` (secret-guarded) |
| Secret parity | ไม่พร้อม | `CONNECT_INTERNAL_SECRET` ไม่มีฝั่ง runtime local |
| Observability | เปิดใน config | `observability.enabled = true` |
| Rollback | พร้อมเชิงกลไก | ถอด route ออกได้โดยไม่แตะ DB |

**สรุป Phase 2: NOT READY** — ติด 4 blocker เรียงตามลำดับ:

| # | Blocker | ต้องทำ | ผลกระทบ | Dependency |
|---|---|---|---|---|
| B1 | ไม่มี runtime host | Owner เลือก Cloud Run หรือ Railway แล้ว deploy runtime | ถ้าไม่มี ปลายทางยัง 404 | Phase 0 owner decision |
| B2 | `RUNTIME_ORIGIN` ว่าง | ตั้งเป็น secret ของ Worker (ไม่ใส่ใน `wrangler.jsonc`) | Worker ตอบ 503 ทุกเส้นทาง | B1 |
| B3 | Secret ขอบเขตไม่ตรง | ตั้ง `CONNECT_INTERNAL_SECRET` ฝั่ง runtime ให้ตรงกับ Edge | internal call 401/503 | B1, owner อนุมัติค่า |
| B4 | ไม่มี health/probe ที่ไม่ทำลายข้อมูล | ใช้ `POST /api/gateway/observe/line` (invalid signature → 401) เป็น canary | ยืนยัน reachability ได้ | B1 |

**ผลกระทบเมื่อเปิด Phase 2:** route `dnaos.dev/api/*` ทั้งหมดจะถูก Worker ครอบ (ปัจจุบัน 405 ทั้งหมด จึงไม่ทับของที่ทำงานอยู่) static site ไม่กระทบ; `/api/internal/*` จะถูกบล็อกที่ edge; runtime ต้องเปิดรับ Cloudflare egress หรือพึ่ง secret gate

### 4.2 Phase 6 — Externalization

| เงื่อนไข | สถานะ | หลักฐาน |
|---|---|---|
| ตาราง `material_aliases` | **ไม่มี** ทั้ง Production (118 ตาราง ณ ต.ค.) และ migration | ไม่พบ migration |
| ตาราง `unit_conversions` | **ไม่มี** | ไม่พบ migration |
| ตาราง `reply_templates` | **ไม่มี** | ไม่พบ migration |
| ตาราง `event_rules` | Production **ไม่มี**; local มีแต่ 0 แถว | migration `20261110...` หลังหลักฐาน ต.ค. |
| ตาราง `inventory` / `stock_movements` | Production **ไม่มี**; local มีแต่ไม่มี CREATE TABLE migration | พบเฉพาะการอ้างถึงใน AI shop/RLS |
| ข้อมูลอ้างอิง Production | มีจริง: material 11, vehicle 8, pit 96, ราคา 41 | ไม่มี seed migration |
| Ownership ของข้อมูล | ขาด: บ่อ 81/96, บริษัท 86/86 UNKNOWN | หลักฐานข้อ 1 |
| `app_configs` schema | `title, data(text), updated_at` เท่านั้น | ไม่มี owner/approver/version/effective |
| ราคา/หน่วย | ยังมี unit bug (HC-26) และ 4 สูตร | ต้องแก้ก่อน externalize หน่วย |
| ข้อความไทย | ~993 literals ใน 144 ไฟล์ | ยังไม่มี extraction pipeline |
| Registry บังคับใช้ตอนรัน | ไม่มี | เป็นเอกสาร 130 capabilities |
| Local DB เป็น staging ได้? | **ไม่ได้** | applied 40 vs migration 170 ไฟล์ |

**สรุป Phase 6: NOT READY** — ห้ามเริ่มย้ายกฎจนกว่า:

1. Phase 5 ผูก command/capability ให้มี handler จริง
2. ตัดสินใจ retire `engines/pricing.ts` และ `business.calculatePrice` (dead code/สูตรซ้ำ)
3. แก้ unit bug (HC-26) และเลือก canonical quote engine เพียงตัวเดียว
4. สร้าง migration สำหรับ `material_aliases`, `unit_conversions`, `reply_templates` + owner/approval columns
5. เติม ownership ให้บ่อ/บริษัท (งานธุรกิจ ไม่ใช่งานโค้ด)
6. นำข้อมูลอ้างอิง Production (11/8/41) มาทำ seed ที่ reproducible

**ลำดับที่ปลอดภัยที่สุดถ้าอนุมัติภายหลัง:** หน่วย/ราคา → alias วัสดุ → ประเภทรถ → ข้อความ deterministic → ข้อความ Flex/quick reply

---

## 5. งานถัดไปที่พร้อมดำเนินการจริง

| ลำดับ | งาน | ต้องอนุมัติ | หมายเหตุ |
|---|---|---|---|
| 1 | Owner เลือกเจ้าบ้าน Runtime (Cloud Run แนะนำ เพราะมี Dockerfile/port 8080) | ใช่ | ปลด B1 |
| 2 | Commit/tag source ให้ตรง v158 เพื่อให้ Production reproducible | ใช่ | ปัจจุบัน Production รันโค้ด uncommitted |
| 3 | ตั้ง `CONNECT_INTERNAL_SECRET` ฝั่ง runtime ให้ตรง Edge | ใช่ | ต้องมี runtime ก่อน |
| 4 | ตั้ง `RUNTIME_ORIGIN` + deploy Worker แบบ canary | ยังไม่อนุมัติ | รอ 1–3 |
| 5 | ขอสิทธิ์อ่าน Production ผ่าน allowlist ชั่วคราว เพื่อยืนยันค่าปัจจุบัน + เคส 30,000 คิว | ใช่ | ต้องมีเจ้าของ IP |
| 6 | จัดทำ migration plan (ยังไม่ apply) สำหรับ 3 ตาราง + owner columns | ใช่ | เริ่ม Phase 6 ได้หลัง Phase 5 |

**ยังไม่ดำเนินการ:** Deploy Worker, Externalization, แก้ Frontend/DB/สูตรราคา/ระบบรับส่งข้อความ
