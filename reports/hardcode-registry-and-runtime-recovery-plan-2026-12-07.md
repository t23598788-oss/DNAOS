# DNA OS — Hardcode Registry & Production Runtime Recovery Plan

> **สถานะเอกสาร: PLAN ONLY (READ ONLY)**
> จัดทำ 2026-12-07 ต่อจาก Backend Execution Path & Data Provenance Audit
> ไม่มีการแก้ Source Code, Database, Migration, Secret, URL, Registry หรือ Deploy ใด ๆ
> ทุกข้อเสนอต้องได้รับอนุมัติจากเจ้าของระบบก่อนดำเนินการ

---

## 1. ขอบเขตและวิธีตรวจ

ตรวจจากหลักฐานจริง 3 ชั้น:

1. **Source Code** — tracked + untracked (`git status` แสดงไฟล์ที่ยังไม่ commit จำนวนมาก รวม Edge function 17 ไฟล์)
2. **Registry** — `registry/capability-registry.json` (130), `command-registry.json` (106), `module-registry.json` (1,323), `architecture-book.json` (1,323 nodes)
3. **Database catalog + ข้อมูลจริง** — Local `dnaos-clean-v2` (database `postgres`, port 55422) และ probe HTTP จริงต่อ Cloudflare/Railway/Supabase Edge

ข้อจำกัดที่คงอยู่: Production DB อยู่นอก IP allowlist (`EADDRNOTALLOWED`) จึงยืนยันข้อมูล Production ระดับแถวไม่ได้ในเอกสารนี้

---

## 2. ทะเบียน Hardcode ทั้งระบบ

### 2.1 ชื่อสินค้า / วัสดุ / ขนาด

| ID | ชนิด | ค่าที่ฝัง | ตำแหน่ง | ความเสี่ยง |
|---|---|---|---|---|
| HC-01 | Regex วัสดุ 13 ชนิด | ดินถม, ดินลูกรัง, ทรายหยาบ, ทรายละเอียด, ทรายถม, ทราย, หินเกล็ด, หินคลุก, หิน 3/4, หิน 3/2, หิน, คอนกรีตสำเร็จรูป, เหล็กข้ออ้อย, เหล็กเส้น | `supabase/functions/line-webhook-v2/helpers.ts:122` | เพิ่มวัสดุใหม่ต้อง deploy Edge |
| HC-02 | Alias normalization | `ทราย`/`ทรายถม` → `ทรายหยาบ`, `หิน` → `หินคลุก` | `helpers.ts:150-151` | ชื่อจริงใน DB เปลี่ยนแล้วโค้ดไม่ตาม |
| HC-03 | ตรรกะ “หิน” | `includes('หิน'|'คลุก'|'เกล็ด')` | `helpers.ts:198, 470` | วัสดุชื่อมีคำเหล่านี้ปนจะถูกจัดกลุ่มผิด |
| HC-04 | Alias แยกด้วยคำ “หรือ” | split `หรือ` ใน `material_types.name` | `event-followup.ts:85-106, 395-396` | alias หลายรายการถูกยัดใน name เดียว |
| HC-05 | Substring resolver | จับคู่แบบ substring สองทาง | `engines/material-resolver.ts:2-4, 38-41` | “ทราย” กำกวม, ต้องพึ่งมนุษย์ |
| HC-06 | ช่วงความหนาแน่นอ้างอิง | เหล็ก 7.85, คอนกรีต 2.40, หินคลุก 1.65–1.75, ทรายละเอียด 1.45–1.55, ทรายหยาบ 1.40–1.50, หิน 3/4 1.40–1.45, ดินถม 1.20–1.40, อิฐมอญ 0.90–1.10, AAC 0.55–0.70 | `engines/material-density.ts:9-20` (comment) | ค่าจริงอยู่ใน DB แต่ช่วง sanity อยู่ในโค้ด |
| HC-07 | Sanity density | `> 8` หรือ `< 0.3` = ปฏิเสธ | `material-density.ts:34-40` | กฎฟิสิกส์ที่ไม่มีเจ้าของ |
| HC-08 | รายการสินค้าใน AI translator | `["หิน","ทราย","ดิน","ลูกรัง","คอนกรีต","หินคลุก","ทรายหยาบ","ดินถม","ดินลูกรัง", ...]` | `services/ai/translator.ts:180` | แกนกลางรู้จักสินค้าเฉพาะประเภท |
| HC-09 | คำ trigger ภาษาไทย | `["โรงโม่","โม่หิน","บ่อทราย","บ่อดิน","ดูคู่ค้า"]`, `[/บ่อ(วัสดุ|หิน|ทราย|ดิน)?/ → /admin/pits]` | `cognitive/pipeline.ts:36, 309` | intent routing ผูกกับคำธุรกิจ |
| HC-10 | คำค้นพบสถานที่ | 9 query “ขอนแก่น” (โรงโม่หิน/บ่อทราย/หินคลุก/ลูกรัง/ดินถม/คอนกรีต/ปูน/วัสดุก่อสร้าง) | `engines/place-discovery.ts:51-60` | ผูกจังหวัด/ประเภทสินค้า |
| HC-11 | Prompt ตัวอย่างวัสดุ | `ดินถม, ทรายหยาบ, หินคลุก` | `engines/events/event-builder.ts:64` | ตัวอย่างใน prompt กลายเป็น behavior |
| HC-12 | Scout query | `บ่อดิน บ่อทราย ร้านวัสดุก่อสร้าง` | `supabase/functions/scout-map/index.ts:62` | hardcode ฝั่ง Edge |
| HC-13 | ตัวอย่าง OCR | `ภาพกองทรายหยาบ`, `ภาพหน้างานก่อสร้าง...` | `line-webhook-v2/engines/ocr-classify.ts:71` | ตัวอย่างใน prompt |

### 2.2 ขนาด / หน่วย

| ID | ชนิด | ค่าที่ฝัง | ตำแหน่ง | ความเสี่ยง |
|---|---|---|---|---|
| HC-14 | หน่วยขาย | `"คิว"` เป็นค่า default | `engines/quote-price.ts:96`, `dispatcher.ts:169`, `cognitive/board/index.ts:194`, `cognitive/executor/index.ts:646`, `runQuotationProcess.ts:273` | หน่วยจริงของ `pit_materials.price` คือ บาท/ตัน (§7 PRICING_DOMAIN) |
| HC-15 | ป้ายหน่วยในข้อความ | `บาท/คิว` | `engines/quote-price.ts:93` | ลูกค้าเห็นหน่วยผิด |
| HC-16 | รายการหน่วยเอกสาร | `Transaction, งวด, ตัน, เที่ยว, คัน, วัน, ชั่วโมง, ต้น, เมตร, ตรม., ชิ้น, กก., ลิตร` | `engines/documents/document-editor.ts:113-114` | whitelist หน่วยในโค้ด |
| HC-17 | หน่วยน้ำหนักขั้นต่ำ | “รถหกล้อขั้นต่ำ 5 ตัน” | `helpers.ts:461` | ผูกกับข้อความขาย |
| HC-18 | หน่วยสต็อก | `CUBIC | TON` (enum ใน DB) | `inventory.unit` (DB) | ดีระดับหนึ่ง แต่ pricing ไม่เคยอ่าน |

### 2.3 สูตรราคา / อัตรา

| ID | ชนิด | ค่าที่ฝัง | ตำแหน่ง | สถานะ |
|---|---|---|---|---|
| HC-19 | VAT 7% | `0.07` | `engines/pricing.ts:45`, `engines/documents/document-editor.ts:118`, `supabase/functions/back-to-back/index.ts:280`, `app/api/admin/settings/route.ts:33` | ควรเป็น policy config |
| HC-20 | Wear 1.7% default | `?? 1.7` | `engines/pricing.ts:30` | default ในโค้ด ไม่ fail-closed |
| HC-21 | สูตรเต็ม Pricing B | `(cost + wear) + markup% + urgent_fee + VAT 7%` | `engines/pricing.ts:36-55` | ไม่มี production caller (dead code) |
| HC-22 | สูตรราคาธุรกิจ (คำนวณราคา) | `fuelCost = distance × fuelPrice × trips`, `markupAmount = totalCost × markup/100` | `engines/business.ts:41-50` | สูตรที่ 4 ของระบบ |
| HC-23 | Default ดอกเบี้ย/ค่าธรรมเนียม | `fee_rate: 5`, `interest_rate: 25` | `engines/business.ts:120-121` | กฎการเงินฝังใน default |
| HC-24 | Markup/Commission | อ่าน `app_configs.pricing-markup-percent` (fail-closed) | `engines/commission.ts`, Deno `quote-price.ts:246-259` | **ถูกต้องตาม doctrine** |
| HC-25 | สูตรขนส่ง Deno | `(ระยะไป-กลับ / km-per-L) × ราคาน้ำมัน × markup` | `quote-price.ts:307-309` | สูตรฝังใน Edge |
| HC-26 | Unit bug (Workspace) | `unitPrice(บาท/ตัน) × จำนวน(คิว)` ไม่แปลง density | `runQuotationProcess.ts:241-242`, `:273` | **ผิด** ต่อ §7 |
| HC-27 | Haversine (ระยะทางเส้นตรง) | R=6371 | `quote-price.ts:19-25`, `engines/distance.ts` | ไม่ใช่ระยะถนนจริง |

### 2.4 ประเภทรถ / ความจุ

| ID | ชนิด | ค่าที่ฝัง | ตำแหน่ง | ความเสี่ยง |
|---|---|---|---|---|
| HC-28 | ชนิดรถ | `รถหกล้อ | รถสิบล้อ | รถพ่วง` (union type) | `engines/vehicle-selector.ts:15` | DB มี `vehicle_types` แล้ว |
| HC-29 | Spec รถ | 6 ล้อ: 5 m³/6 ตัน/6 km-L; 10 ล้อ: 10 m³/15 ตัน/4.5; พ่วง: 22 m³/30 ตัน/3.5 | `vehicle-selector.ts:24-27` | ซ้ำกับ `vehicle_types` |
| HC-30 | เกณฑ์ระยะเลือก | `≤30 → 6 ล้อ`, `31–100 → 10 ล้อ`, `>100 → พ่วง` | `vehicle-selector.ts:22, 33-41` | กฎธุรกิจในโค้ด |
| HC-31 | Keyword รถ | `พ่วง/เทรลเลอร์/h trailer`, `หกล้อ/6 ล้อ`, `สิบล้อ/10 ล้อ` | `helpers.ts:177-181` | ภาษาไทยฝังใน parser |
| HC-32 | Keyword รถ (Deno quote) | `พ่วง`, `10ล้อ`, `6ล้อ` จากชื่อรถ | `quote-price.ts:75` | ต้องตรงกับชื่อใน DB |
| HC-33 | Quick reply รถ | ปุ่ม `รถพ่วง/รถสิบล้อ/รถหกล้อ` | `templates/quick-reply/vehicle-select.ts:7-15` | UI text ผูกกับชนิดรถ |
| HC-34 | Upsell รถ | “แนะนำรถพ่วง/รถสิบล้อ” | `helpers.ts:475, 481` | ข้อความธุรกิจฝังโค้ด |

### 2.5 ข้อความตอบกลับ

| ID | ชนิด | ตำแหน่ง | จำนวน/ตัวอย่าง |
|---|---|---|---|
| HC-35 | Thai literals ใน Edge engines | `supabase/functions/line-webhook-v2/engines/**` | **259 string literals** |
| HC-36 | Thai literals ใน Node engines | `engines/**` | **492 string literals** |
| HC-37 | Thai literals ใน cognitive pipeline | `cognitive/pipeline.ts` | **187 string literals** |
| HC-38 | Thai literals ใน handlers | `line-webhook-v2/handlers/**` | **55 string literals** |
| HC-39 | คำตอบ deterministic | greeting/thanks/capability/fallback | `engines/deterministic-response.ts:30-40` |
| HC-40 | นโยบาย auto-reply | `owner_only` (default) / `allow_all` + `OWNER_LINE_USER_ID` | `engines/response.ts:76-128` |
| HC-41 | ข้อความขอข้อมูล | `partner/destination/...` | `event-followup.ts:230-233` |
| HC-42 | ข้อความบัญชีโอน | `ธนาคาร... เลขบัญชี... ชื่อบัญชี...` | `payment-instructions.ts:104-113` |
| HC-43 | ปุ่ม Flex | `✅ ยืนยันสั่งซื้อ`, `❌ ยกเลิกใบนี้`, `📍 ส่งพิกัด` | `templates/flex/boq-card.ts:93,100`, `quick-reply/confirm-job.ts:9-20` |

### 2.6 กฎธุรกิจ

| ID | ชนิด | ค่าที่ฝัง | ตำแหน่ง | ความเสี่ยง |
|---|---|---|---|---|
| HC-44 | State machine ของ business event | 14 สถานะ (`created`, `awaiting_info`, `ready_to_quote`, `quotation_pending`, `quoted`, `confirmed`, `awaiting_payment_date`, `awaiting_payment`, `payment_confirmed`, `job_created`, `cancelled`, `processed`, `sent`, `new`) | `engines/canonical/event-write.ts:32-57` | ไม่มีตาราง state definition |
| HC-45 | Transition ที่อนุญาต | 3 คู่: `awaiting_payment→payment_confirmed`, `awaiting_payment_date→confirmed`, `quotation_pending→{awaiting_info, ready_to_quote}` | `event-write.ts:59-66` | กฎในโค้ด |
| HC-46 | Enrichable fields | 19 ฟิลด์ allow-list | `event-write.ts:68-90` | schema ฝังโค้ด |
| HC-47 | เกณฑ์เตือนเครดิต | `outstanding > 50,000` | `app/api/admin/partners/[id]/credit/route.ts:108` | threshold ทางธุรกิจ |
| HC-48 | เกณฑ์ constraint | `outstanding > 100,000` | `cognitive/state/constraint-engine.ts:40` | ขัดกับ HC-47 |
| HC-49 | เกณฑ์ hypothesis | `totalDebt > 50,000` | `cognitive/hypothesis/engine.ts:61` | ซ้ำซ้อน |
| HC-50 | คำว่า “ยืนยัน” | regex คำยืนยัน 6–8 คำ | `order-translator.ts:87-96` | ภาษาธุรกิจฝังโค้ด |
| HC-51 | Policy `line-auto-reply-policy` | ค่า default `owner_only` | `response.ts:90` | ต้องมี owner row |
| HC-52 | ราคา/คำนวณ commission | `1 + percent/100` | `quote-price.ts:258`, `commission.ts` | ถูกต้อง (อ่าน config) |

**สรุปปริมาณ:** นับเฉพาะ string literal ที่มีอักษรไทยใน Engine/Edge/Cognitive ได้ประมาณ **993 รายการ** กระจายใน 144 ไฟล์ที่มีข้อความไทย; ตัวเลข/สูตร/เกณฑ์ธุรกิจอย่างน้อย **52 จุด** ที่ระบุในตารางข้างต้น

---

## 3. เปรียบเทียบ Pricing Engine ทั้ง 3 ชุด (+ dispatcher)

### 3.1 ตารางเปรียบเทียบ

| หัวข้อ | ชุดที่ 1: Deno LINE | ชุดที่ 2: Node admin/quote | ชุดที่ 3: `engines/pricing.ts` | ชุดที่ 4: dispatcher (Price B) |
|---|---|---|---|---|
| ไฟล์ | `supabase/functions/line-webhook-v2/engines/quote-price.ts` (335 บรรทัด) | `engines/quote-price.ts` (100 บรรทัด) | `engines/pricing.ts` (69 บรรทัด) | `engines/validation/dispatcher.ts` (`material.quote` ~103-180) |
| Input | materialText, quantity, destination, unit, eventId | materialText, quantity, gps | total_cost, material_cost, fuel_cost, trips, is_urgent | raw_input, quantity, customer_id |
| ราคาฐาน | `pit_materials.price` | `pit_materials.price` | ไม่ใช้ (รับ cost เข้ามา) | `tryQuoteMaterialPrice` |
| ความหนาแน่น | อ่าน `material_types.density_ton_per_cbm` + validate | **ไม่อ่าน** | ไม่เกี่ยว | **ไม่อ่าน** |
| หน่วย | แปลงคิว→ตัน, label ตัน | label **คิว** (ผิด) | ไม่ระบุ | label จาก quote (**คิว**) |
| Commission | อ่าน `app_configs` + คูณวัสดุและขนส่ง | **ไม่คูณ** (Price A) | markup% จาก config | อ่าน `readCommissionRate()` + คูณทั้งสองขา |
| ขนส่ง | vehicle_types + fuel_price_log + access restriction | ไม่มี | fuel_cost ที่รับมา | `calcCapacity` + `calcCost` (fuel_price config) |
| VAT | ไม่มี | ไม่มี | **7%** | ไม่มี |
| Output | text + flex + amount | text + unitPrice + quantityUnit | price ladder + audit | unit_price_base/customer, transport, commission |
| ผู้เรียกจริง | `event-followup.ts:192,462` | `validation/dispatcher.ts:123`, `runQuotationProcess.ts:206`, admin ask `route.ts:61` | **ไม่มี** (มีแต่ `engines/index.ts:9,78` ที่ไม่มีใคร import) | `material.quote` command |
| สถานะ | **ใช้งานจริง (LINE)** | **ใช้งานจริง (Workspace/admin)** | **DEAD CODE** | ใช้งานผ่าน dispatcher |

### 3.2 Findings

1. **ซ้ำซ้อน 4 สูตร** — Deno, Node, pricing.ts, business.ts (`calculatePrice`) คำนวณคนละแบบ
2. **หน่วยไม่ตรงกัน** — Node/dispatcher ใช้ราคาตัน × จำนวนคิว (HC-26) ขณะที่ Deno แปลงถูก
3. **แหล่งข้อมูลเดียวกันแต่ผลต่างกัน** — pit_materials + vehicle_types + fuel_price_log ถูกอ่านต่างชุด
4. **ผู้เรียกซ้อนกัน** — `runQuotationProcess` ใช้ Node quote แล้วบวก commission เอง (ถูกหลัก commission แต่ผิดหน่วย)
5. **`engines/pricing.ts` ไม่มี caller แต่ `BUSINESS_CAPABILITY_MATRIX` อ้างเป็น source_of_truth** — registry ขัดกับความจริง
6. **`engines/business.ts#calculatePrice` เป็นสูตรที่ 4** และถูก register เป็น command (`business.calculate_price`) แต่ไม่มี caller
7. **`business.load_rules`** โหลด `app_configs` ทั้งตาราง (ไม่มี schema/owner) — ใช้เป็น “rule engine” ไม่ได้จริง

### 3.3 ข้อสรุปเชิงสถาปัตยกรรม

ต้องเหลือ **engine เดียวต่อหน้าที่**:
- `quote.material` (อ่านอย่างเดียว) = Deno logic (ถูกหน่วย) หรือ port เป็น runtime module เดียว
- `pricing.fees` (ถ้าต้องใช้ VAT/wear) = policy-driven ไม่ใช่สูตรตายตัว
- Node quote = Price A viewer สำหรับหลังบ้าน (ห้ามใช้คิดยอดลูกค้า)
- `engines/pricing.ts` และ `business.calculatePrice` = ต้องตัดสินใจ retire หรือผูกเข้าเส้นทางเดียว (ห้ามปล่อยเป็น dead code ที่ registry อ้างว่าจริง)

---

## 4. ความพร้อมของ Registry / DB ต่อการย้ายกฎออกจาก Source

| ความต้องการ | สินทรัพย์ที่มีอยู่ | พร้อม? | ช่องว่าง |
|---|---|---|---|
| แคตตาล็อกวัสดุ | `material_types(id, name, density_ton_per_cbm)` | บางส่วน | ไม่มี alias, ไม่มี owner/approver, ไม่มีหน่วย |
| ราคาฐาน | `pit_materials(id, pit_profile_id, material_type_id, price)` | บางส่วน | ไม่มีคอลัมน์ currency/unit (หน่วยเป็น implicit ตามเอกสาร) |
| เจ้าของบ่อ | `pit_profiles(user_id, owner_type, is_open, large_vehicle_accessible)` | ไม่พร้อม | ไม่มี FK ไป companies/auth; `is_open` ไม่ถูกอ่าน |
| สต็อก | `inventory(quantity_available, unit, unique pit+material)`, `stock_movements` | พร้อมระดับ schema | pricing ไม่เคยอ่าน; ไม่มี reservation ผูก quote |
| ประเภทรถ | `vehicle_types(name, load_capacity, fuel_consumption_rate)` | พร้อม | `vehicle-selector.ts` hardcode ซ้ำ |
| อัตรา/ค่าธรรมเนียม | `app_configs(title, data text, updated_at)` + `core/config-loader.ts` (TTL 60s, fail-closed) | บางส่วน | data เป็น text เดี่ยว, ไม่มี owner/approved/effective date/version |
| กฎ event | `event_rules` + `engines/rules/{matching,dispatch}.ts` | พร้อมกลไก | 0 แถว, action จำกัด 2 แบบ, ไม่ผูกเส้นทาง quote, seed ตัวอย่างฝังใน migration |
| กฎ state machine | `event-write.ts` (code) | ไม่พร้อม | `state_transition_rule` มีเฉพาะ schema `dna_os_sensor` (ไม่มี code/migration) |
| เทมเพลตข้อความ | `event_rules.message_template` (เฉพาะ rule) | ไม่พร้อม | ข้อความทั่วไป/การ์ด/quick reply อยู่ใน code |
| Capability Registry | 130 รายการ (all active) | ไม่พร้อมใช้ | ไม่มี Edge/Worker, ไม่มี runtime caller, ไม่มี version/owner enforcement |
| Command Registry | 106 รายการ | ไม่พร้อมใช้ | dispatcher มี 28 handler; `quote.calc`, `computer.line.send` = 0 reference; capability_actions 3 active / 29 stub |
| Runtime Trace | `core/runtime/trace.ts` (in-memory, 200) | ไม่พร้อม | ไม่ durable, ไม่มีตาราง |
| API Registry | `04-api-registry.json` | ไม่พร้อม | `/api/line-webhook` ไม่มีจริง |
| Architecture Registry | `architecture.json` | ไม่พร้อม | `workers/` เป็น shadow layer; 8 modules UNREGISTERED |

**ข้อสรุป:** DB “รองรับบางส่วน” แต่ยังขาด 4 อย่างที่เป็นเงื่อนไขของแกนกลาง:
1. **Ownership/approval ของข้อมูล** (owner_user_id, approved_by, source, effective_from)
2. **Alias/unit semantics** ของวัสดุ/ราคา
3. **Rule store ที่ผูกกับ runtime จริง** (event_rules มีกลไกแต่ไม่มีคนใช้)
4. **Registry ที่บังคับใช้ตอนรัน** (ตอนนี้เป็นเอกสาร)

---

## 5. แผนกู้คืน Production Runtime ผ่าน Cloudflare

### 5.1 ข้อเท็จจริงตั้งต้น (ยืนยันแล้ว)

| ข้อ | หลักฐาน |
|---|---|
| Worker `dnaos-api-gateway` ไม่มีบนบัญชี Cloudflare | `wrangler deployments/versions list` → error 10007 |
| Route `dnaos.dev/api/*` ยังไม่ถูก deploy | `wrangler triggers deploy --dry-run` แสดงเฉพาะ “would deploy” |
| `dnaos.dev/api/*` ตอบ 405 | POST `/api/gateway/observe/line` และ `/api/internal/connect/event` = 405, ไม่มี `x-dna-gateway` |
| Railway origin เดิมตาย | 404 `Application not found` |
| Edge webhook ยังทำงาน | POST {} → 401 จาก `signatureGate` |
| Worker code พร้อม | `workers/api-gateway/index.ts` (proxy, บล็อก `/api/internal`, timeout 25s) |

### 5.2 เป้าหมาย

`LINE → Supabase Edge (signature/ACK/send) → Cloudflare Worker (edge) → Runtime เดียว → Registry → Canonical Writer → DB → Response`

โดย **Cloudflare ทำหน้าที่เฉพาะ edge proxy** ไม่รัน business logic และ **Runtime มีเจ้าของเดียว**

### 5.3 ลำดับดำเนินการ (ต้องอนุมัติทีละ Phase)

**Phase 0 — ตัดสินใจเจ้าบ้านของ Runtime (Owner decision)**
- เลือก 1 อย่าง: Cloud Run (มี Dockerfile) หรือ Railway (มี adapter/test) — Cloudflare Worker รัน Next.js ไม่ได้
- เกณฑ์: ต้องมี `/api/internal/*` และ `/api/gateway/*` จริง, มี health endpoint, มี log retention
- Gate: owner เซ็นชื่อ + ระบุ URL/region/ผู้รับผิดชอบ

**Phase 1 — ตรวจ Runtime โดยยังไม่เปลี่ยน traffic**
- Deploy/ตรวจ runtime ที่มีอยู่แล้ว (ไม่แก้โค้ด)
- Probe ที่คาดหวัง: `POST /api/internal/connect/event` → **401** (มี secret) หรือ **503** (ยังไม่ตั้ง secret) — **ต้องไม่ใช่ 404/405**
- `POST /api/gateway/observe/line` → **401 invalid signature**
- Gate: ผล probe ตรงตามคาด + log แสดง request เข้า runtime

**Phase 2 — เปิด Cloudflare Worker (canary)**
- ตั้ง `RUNTIME_ORIGIN` เป็น secret ของ Worker (ไม่ใส่ใน `wrangler.jsonc`, ไม่ hardcode)
- Deploy worker `dnaos-api-gateway` + route `dnaos.dev/api/*`
- ตรวจ: response มี header `x-dna-gateway: api-gateway`; `/api/internal/*` จากภายนอกได้ **404** (edge block)
- Canary: ใช้ path ที่ไม่อันตราย (`GET /api/health` ถ้ามี) ก่อน
- Rollback: ถอด route ออก (Worker ยังอยู่แต่ไม่มี traffic) — ไม่ต้องแก้ DB

**Phase 3 — เปิดเส้นทางจาก Edge**
- ตั้ง `DNA_OS_APP_URL` (Supabase secret) ให้ชี้ Worker หรือ runtime โดยตรง (เลือกอย่างใดอย่างหนึ่ง)
- ตรวจว่า `forwardLineInbound` สำเร็จ: มีแถวใหม่ใน `integration_gateway_events` (นับเพิ่ม)
- ตรวจ Connect: ส่ง command ทดสอบแบบไม่สร้างข้อมูลจริง (เช่น payload ไม่ครบ → 400) เพื่อยืนยันว่า reachable
- Gate: จำนวน event ที่เข้ามา = จำนวนที่ ACK; ไม่มี error `CONNECT_TRANSPORT_NOT_CONFIGURED`

**Phase 4 — ตัดเส้นทางซ้ำ (Single Path)**
- เลือก **Option A (แนะนำ)**: Edge = transport only (signature, `line_events`, ส่ง LINE) — ตัด `forwardLineInbound` ออก หรือส่งเข้า runtime ผ่าน command เดียว (ไม่ใช่ gateway observe แยก)
- Gateway observe เดิม = เปลี่ยนเป็น **audit mirror** ที่ runtime เรียกหลัง canonical write (ไม่ใช่ Edge เรียก)
- เหตุผล: รักษากลไกรับส่งข้อความเดิมไว้ (ข้อกำหนด) และหยุด的双 pipeline
- Gate: 1 ข้อความ → 1 `business_events` + 1 `integration_gateway_events` (audit) + 0 duplicate order

**Phase 5 — ผูก Registry ให้เป็นเส้นทางเดียว**
- Command ที่ต้องมีจริง: `business_event.create/transition/enrich/link_transaction`, `material.quote`, `communication.send_message`
- ทุก command ต้องมี: owner module, input schema, `requires_confirmation`, handler ที่ dispatcher/runtime โหลดจริง
- Capability ต้องชี้ module ที่มี caller จริง (ไม่ใช่ dead code)
- Gate: smoke test ผ่าน `executeCommand()` 1 ครั้งต่อ command (dry-run)

**Phase 6 — Externalization (แยกอนุมัติ)**
- ย้าย HC-01..HC-52 ตามลำดับความเสี่ยง (ดู §6)

### 5.4 Verification matrix

| จุดตรวจ | คำสั่ง/วิธี | ผลที่ต้องได้ |
|---|---|---|
| Worker มีจริง | `wrangler deployments list` | มี deployment ล่าสุด |
| Edge route ถึง Worker | `curl -i https://dnaos.dev/api/gateway/observe/line` (POST {}) | 401 + `x-dna-gateway` |
| Internal ถูกบล็อกที่ edge | `curl -i -X POST https://dnaos.dev/api/internal/connect/event` | 404 (จาก Worker) |
| Runtime reachable | probe ตรง origin | 401/503 (ไม่ใช่ 404) |
| Edge → runtime | ตรวจ `integration_gateway_events` เพิ่ม | มีแถวใหม่ 1:1 กับ event |
| Connect transport | ตรวจ `business_events` จาก event ทดสอบ | 1 แถว, status ถูกต้อง |
| ไม่มี duplicate | นับ event vs order | 1:1 |

---

## 6. แผน Single Path: Capability → Command → Engine → Canonical Writer → Event Router

### 6.1 Mapping ที่เสนอ

| Capability | Command | Module (เจ้าของ) | Canonical Writer | ตาราง |
|---|---|---|---|---|
| `business.event.create` | `business_event.create` | `engines/canonical/event-write.ts#createBusinessEvent` | เดียว | `business_events` |
| `business.event.transition` | `business_event.transition` | `event-write.ts#transitionBusinessEvent` | เดียว | `business_events` |
| `business.event.enrich` | `business_event.enrich` | `event-write.ts#enrichBusinessEvent` | เดียว | `business_events` |
| `business.event.link` | `business_event.link_transaction` | `event-write.ts#linkBusinessEventTransaction` | เดียว | `business_events` |
| `quote.material` | `material.quote` | `engines/validation/dispatcher.ts` หรือ runtime module ที่ port จาก Deno | ไม่เขียน (read-only) | `material_types`, `pit_*`, `vehicle_types`, `fuel_price_log`, `app_configs` |
| `communication.send` | `communication.send_message` | `_shared/line-send.ts` / `gateway` | evidence write | `line_events.delivery_status` |
| `gateway.observe` | (event router) | `engines/integration-gateway/event-bus/bus.ts` | `integration_gateway_events` | audit เท่านั้น |

### 6.2 กฎการไหล

1. **Ingress เดียว** = Edge function (signature + ACK)
2. **Command เดียว** = runtime endpoint ที่รับ canonical command (ไม่รับ provider payload)
3. **Writer เดียว** = `event-write.ts` (ห้าม `systemRunStore` เขียน business row โดยตรง — ต้องแยกเป็น log table หรือผ่าน writer)
4. **Event Router** = outbox หลัง commit (transactional outbox) ไม่ใช่ publish ก่อนเขียน
5. **Idempotency** = `line_webhook_event_id` เป็น key เดียว ใช้ทั้ง `line_events` และ `business_events.source_message_ids`
6. **ห้ามมี consumer ลึกลับ** — `ingest_dispatch_events` ต้องมีเจ้าของหรือถูกยกเลิก (ปัจจุบันไม่มี migration/code ในรีโป)

### 6.3 สิ่งที่ต้องเลิก/รวม

| ปัจจุบัน | ปัญหา | แผน |
|---|---|---|
| Edge handler + gateway observe | ประมวลผลซ้ำ | เหลือเส้นทางเดียว (Option A) |
| `order-translator` สร้าง DRAFT ไม่มี material/qty | ข้อมูลธุรกิจหาย | ให้ runtime สร้าง order จาก canonical event (ไม่ใช่จาก evidence แบบบางส่วน) |
| `ingest_dispatch_events` | writer ไม่มีเจ้าของ | สอบสวน; ถ้าไม่ใช้ → ยกเลิก (ไม่ลบข้อมูลเดิม) |
| `systemRunStore` เขียน `business_events` ตรง | ขัด canonical authority | ย้ายเป็น log table หรือใช้ writer |
| `engines/pricing.ts`, `business.calculatePrice` | dead code/สูตรซ้ำ | retire หรือผูกเข้า path เดียว (owner decision) |

---

## 7. แผน Externalization ของ Hardcode (หลังอนุมัติ)

### 7.1 หลักการ

- **Core ไม่รู้จักสินค้า** → ย้าย regex/alias/คำ trigger ไป `material_aliases` + `command-registry` (intent มาจาก registry)
- **Core ไม่กำหนดสูตรเอง** → สูตร/อัตราเป็น policy record ที่มี owner/approver; อ่านไม่ได้ = fail closed (pattern เดียวกับ `commission.ts`)
- **ไม่ใช้ข้อมูลไม่มีเจ้าของ** → resolver ต้องปฏิเสธแถวที่ขาด `owner_user_id`/`approved_by`/`source`

### 7.2 โครงสร้างข้อมูลที่เสนอ (ยังไม่สร้าง)

| ของใหม่/ส่วนขยาย | เหตุผล | หมายเหตุ |
|---|---|---|
| `material_aliases(material_type_id FK, alias, locale, source, owner_user_id, approved_by, effective_from/to)` | แทน HC-01..HC-04 | ต้องมี unique(alias, locale) |
| `unit_conversions(from_unit, to_unit, material_type_id nullable, factor, owner, approved_by)` | แทน HC-14/HC-26 | factor ต้องมาจาก density หรือผู้รับรอง |
| `app_configs` + คอลัมน์ `owner_user_id, approved_by, effective_from, version, value_type` | แทน HC-19..HC-23 | ต้องมี migration + approval |
| `reply_templates(key, channel, locale, body, variables, owner, approved_by, version)` | แทน HC-35..HC-43 | รองรับ fallback ในโค้ด |
| `event_rules` (ใช้ของเดิม) + seed จาก owner | แทน HC-44..HC-50 | ไม่สร้างตารางซ้ำ |
| `vehicle_types` + `spec_source, approved_by` | แทน HC-28..HC-34 | ลบ hardcode ใน `vehicle-selector.ts` |
| `pricing_policy` หรือ `app_configs` key ชุด `pricing.*` | รวมสูตร 4 ชุด | ต้องมี owner + effective date |

### 7.3 ลำดับย้าย (ตามความเสี่ยง)

1. **หน่วย/ราคา** (HC-14, HC-26) — กระทบเงิน → ทำก่อน
2. **สูตร/อัตรา** (HC-19..HC-23) — ต้องมี approver
3. **วัสดุ/alias** (HC-01..HC-13) — กระทบการรับรู้สินค้า
4. **รถ/ความจุ** (HC-28..HC-34)
5. **ข้อความ** (HC-35..HC-43)
6. **กฎ state/เกณฑ์** (HC-44..HC-50)

ทุกขั้นต้องมี: dry-run, diff report, rollback (ค่าเดิมยังอยู่ในโค้ดระหว่าง transition), และ test ที่พิสูจน์ว่า core ไม่มีชื่อสินค้า (grep gate)

---

## 8. ความเสี่ยงและข้อห้าม

| ความเสี่ยง | ระดับ | มาตรการ |
|---|---|---|
| เปลี่ยน runtime origin แล้ว Edge ส่งไม่ได้ | สูง | canary + probe ก่อนเปลี่ยน secret |
| Worker ถูกเรียกแต่ runtime ล่ม | สูง | Worker ตอบ 503 `RUNTIME_UNAVAILABLE` (มีอยู่แล้ว) + alert |
| ตัดเส้นทางซ้ำแล้วข้อความหาย | สูง | เปิด path ใหม่ sebelum ปิด path เก่า + นับ 1:1 |
| Externalize ราคาผิด | สูง | fail-closed, owner approval, ไม่มี fallback |
| Registry อ้าง module ที่ไม่มี caller | กลาง | บังคับ smoke test `executeCommand` |
| ข้อมูลเก่าที่ไม่มี owner | กลาง | quarantine + report (ไม่ลบ) |

**ข้อห้ามตามคำสั่ง:** ห้ามแก้ Source Code, ห้ามระงับระบบ, ห้ามสร้างระบบซ้ำ, ห้ามเปลี่ยนฐานข้อมูล, ห้าม Deploy จนได้รับอนุมัติ — เอกสารนี้เป็นแผนเท่านั้น

---

## 9. สิ่งที่ยังยืนยันไม่ได้

1. ข้อมูล Production ระดับแถว (IP allowlist) — ต้องรัน SQL จากเครื่องที่ได้รับอนุญาต
2. ค่า `DNA_OS_APP_URL` / `RUNTIME_ORIGIN` จริง — เป็น secret
3. เนื้อหา deployed ของ `line-webhook-v2` v158 เทียบ working tree — ต้อง download ไปนอก repo
4. scheduler ที่เรียก `/api/cron/gateway-workers` บน Production — ไม่มี log command ใน CLI v2.120

---

## 10. สรุปลำดับอนุมัติ

| ลำดับ | รายการ | ผู้ตัดสิน | ผลลัพธ์ |
|---|---|---|---|
| 1 | เจ้าบ้าน Runtime (Cloud Run/Railway) | Owner | URL/region/ผู้รับผิดชอบ |
| 2 | เปิด Worker + RUNTIME_ORIGIN | Owner | `/api/*` ถึง runtime |
| 3 | ชี้ DNA_OS_APP_URL | Owner | Edge → runtime |
| 4 | ตัดเส้นทางซ้ำ (Option A) | Owner | 1 event = 1 business row |
| 5 | ผูก Registry/Command | Owner + tech | executeCommand ใช้งานจริง |
| 6 | Externalization เฟส 1 (หน่วย/ราคา) | Owner + approver | ไม่มีหน่วยผิด |
| 7 | Externalization เฟส 2–6 | Owner | core ไม่รู้สินค้า/สูตร |

**หลักยึด:** DNA OS core ต้องไม่รู้จักสินค้าเฉพาะประเภท ไม่กำหนดสูตรธุรกิจเอง และไม่ใช้ข้อมูลที่ไม่มีเจ้าของหรือผู้รับผิดชอบยืนยัน — ทุกเฟสต้องพิสูจน์ข้อนี้ด้วย test/grep gate ก่อนปิดงาน
