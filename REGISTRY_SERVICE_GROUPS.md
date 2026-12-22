# ทะเบียน Application DNA OS — แบ่งตามระดับ Application ที่พัฒนา/ทดสอบ/ล็อก/เผยแพร่ได้แยกกัน

คำนำ
- ทะเบียนนี้ใช้ REGISTRY_SERVICE_GROUPS.md เป็นแหล่งข้อมูลหลัก ห้ามเริ่มตรวจสอบโครงการใหม่ทั้งหมด
- จัดกลุ่มเป็น Application ที่สามารถพัฒนา ทดสอบ ล็อกเวอร์ชัน และเผยแพร่แยกกันได้
- กำหนดกลุ่มตามความสามารถเดิม 9 กลุ่ม คือ การยืนยันตัวตนและสิทธิ์, Workspace, การเชื่อมต่อและสื่อสาร LINE, AI, การเงิน, เอกสาร, ทรัพยากร, ขนส่ง, ระบบประมวลผลกลาง
- แต่ละ Application ระบุขอบเขตความรับผิดชอบ, สิทธิ์ API ที่รับและส่ง, ความสามารถที่ทำงานได้แล้ว, และบริการปลายทางบน Cloudflare
- บริการใดพัฒนาเสร็จแล้วแต่ยังไม่เชื่อมต่อ ให้จัดอยู่ในงานเชื่อมต่อ ไม่ใช่งานพัฒนาใหม่
- บริการใดทำงานได้ครบแล้ว ให้เสนอจุดล็อกเวอร์ชันและขอบเขตการเผยแพร่แยกจากบริการอื่น
- ใช้ Workspace เดิมเป็นหน้าจอรวม และใช้ฐานข้อมูล Supabase เดิมทั้งหมด
- ห้ามย้ายไฟล์, ห้ามสร้างระบบซ้ำ, ห้ามแก้ฐานข้อมูล, ห้ามย้อนกลับไปตรวจงานที่ยืนยันแล้ว
- ห้ามแจกแจงรายชื่อไฟล์ย่อยจำนวนมาก

---

## 0. ฐานร่วมกันที่ใช้ทั้งระบบ

ขอบเขตกลาง
- Workspace เดิมเป็นหน้าจอรวม
- Supabase เดิมเป็นฐานข้อมูลเดียวของระบบ
- ชุดโปรแกรมกลางที่ใช้ร่วมกันหลาย Application ไม่ทำสำเนา: workers/shared/, app/api/gateway/, app/api/internal/, services/supabase/, services/ai/, services/canonical/, engines/, registry/, presentation/, presenter/, plugins/drivers/, supabase/functions/_shared/
- ชุดโปรแกรมทดลองและรันไทม์ภายใน เช่น local-runtime/, sim/, platform/local-runtime, app/ai-shop, app/api/admin/ide/*, workers/execution-hand, cognitive/* อยู่นอก Application ใช้งานจริง ในทะเบียนนี้จัดไว้กลุ่ม “ชุดโปรแกรมภายใน/ทดลอง/ยังไม่ระบุปลายทาง”

บริการปลายทางบน Cloudflare ที่ยืนยันได้จากREGISTRY_SERVICE_GROUPS.md
- `dnaos-core-runtime`
- `dnaos-api-gateway`
- `line-observe-preview`

ชื่ออื่นๆ ยังไม่ระบุชื่อบริการบน Cloudflare Production ชัดเจนในไฟล์ในเครื่อง ให้ระบุไว้ใน Application นั้นๆ ว่ายังรอ

---

## 1. Application การยืนยันตัวตนและสิทธิ์

ขอบเขตความรับผิดชอบ
- รับเข้าสู่ระบบ, เซสชัน, สิทธิ์ระดับ admin/business, การเชื่อมต่อ OAuth, การออกจากระบบ, การจัดการผู้ใช้และบทบาท
- ตรวจสอบสิทธิ์ก่อนอนุญาตให้เรียก API และเข้าถึงหน้าจอธุรกิจ

ตำแหน่งในเครื่อง
- app/auth/, app/account/, app/api/auth/, app/api/account/*, app/api/oauth/*, app/login/, app/register/, app/install/
- สิทธิ์ระดับ admin และบทบาทอยู่ใน app/admin/roles, app/api/admin/roles, app/account/roles, app/api/admin/users

สิทธิ์ API ที่รับ
- รับเข้าสู่ระบบและสิ้นสุดเซสชันผ่าน Next.js auth routes
- รับ callback OAuth และจัดการ token/การเชื่อมต่อ
- รับคำขอจาก frontend เพื่อตรวจสอบสิทธิ์ระดับหน้าจอและ API

สิทธิ์ API ที่ส่ง
- อ่าน/เขียนผู้ใช้, บทบาท, เซสชันผ่าน Supabase Auth
- ให้บริบทผู้ใช้และสิทธิ์แก่ Application อื่นผ่าน session/context เดิม

ความสามารถที่ทำงานได้แล้ว
- หน้าจอเข้าสู่ระบบ, การยืนยันตัวตน, การออกจากระบบ, การจัดการบัญชีและบทบาทในเครื่อง
- สิทธิ์ระดับ admin สำหรับ dashboard และ admin screen

บริการปลายทางบน Cloudflare
- ตอนนี้ไม่พบชื่อ worker บน Cloudflare Production สำหรับชั้นนี้ในไฟล์ในเครื่อง
- หน้าจอและ route นี้ทำงานบน Next.js/Vercer และอ่าน Supabase Auth
- การเผยแพร่ตัว itself ของหน้าจอและ API นี้เป็นส่วนของ Application frontend/เว็บ, ไม่ใช่ worker บน Cloudflare แยก

งานเชื่อมต่อที่ยังเหลือ
- เชื่อมสิทธิ์ระดับ Workspace เดิมให้ครบ против Supabase roles และตาราง permission ที่มีอยู่
- ตรวจสอบว่า route ไหนใช้ session ไหน ยังไม่ต้องสร้าง auth ใหม่

จุดล็อกเวอร์ชันที่เสนอ
- เมื่อการยืนยันตัวตนและสิทธิ์ระดับ admin/account ทำงานได้ครบในระบบทดสอบและบน Production ผ่าน Vercer + Supabase Auth
- ขอบเขตการเผยแพร่แยกได้: หน้าจอ/route การยืนยันตัวตนและสิทธิ์ และตาราง/role ที่เกี่ยวข้องใน Supabase

สถานะ
- ทำงานได้แล้วบนฝั่งหน้าจอและ Supabase Auth
- ยังไม่ระบุชื่อ worker บน Cloudflare Production ในไฟล์ในเครื่อง
- อยู่ในขั้นตรวจสอบสิทธิ์ครบและเชื่อมต่อสิทธิ์ Workspace

---

## 2. Application Workspace

ขอบเขตความรับผิดชอบ
- หน้าจอรวม, sidebar, เครื่องมือใน workspace, หน้าจอ capability, หน้าจอปลั๊กอินและการเชื่อมต่อ, และการจัดการงาน/บทใน workspace
- รวมหน้าจอที่มีหลายโมดูลเรียกใช้ร่วมกัน

ตำแหน่งในเครื่อง
- app/workspace/*, app/business/*, app/admin/* หน้าจอ workspace/sidebar ที่เกี่ยวข้อง, app/workspace/plugins/*, app/workspace/capability/*, app/workspace/_lib/*, app/workspace/capability/_lib/*

สิทธิ์ API ที่รับ
- รับการเรียกหน้าจอและ interaction จากผู้ใช้ที่ยืนยันตัวตนแล้ว
- รับการเปลี่ยนสถานะการเชื่อมต่อผ่านหน้าจอปลั๊กอินและการจัดการ connectors

สิทธิ์ API ที่ส่ง
- เรียก API ฝั่ง Next.js และ Supabase
- แสดงสถานะการเชื่อมต่อผ่าน public.connectors เดิม

ความสามารถที่ทำงานได้แล้ว
- หน้าจอ Workspace รวม, sidebar, เครื่องมือ workspace, หน้าจอปลั๊กอินและคู่มือการเชื่อมต่อ, หน้าจอ capability materials host, การแสดงรายการ connectors และสถานะการเชื่อมต่อเดิม
- สิทธิ์ระดับหน้าจอใช้ admin tier เดิม

บริการปลายทางบน Cloudflare
- Workspace เป็นหน้าจอรวมบน Next.js/Vercer ไม่ใช่ worker บน Cloudflare แยก
- ใช้ Supabase และ API routes เดิม

งานเชื่อมต่อที่ยังเหลือ
- หน้าจอปลั๊กอินแสดงสถานะการเชื่อมต่อได้แล้ว แต่การเปลี่ยนสถานะจริงควรทำที่ /admin/connectors เดิม และต้องตรวจสอบว่าเส้นทางนั้นเชื่อมต่อการใช้งานจริงได้ครบ
- ตรวจสอบว่าหน้าจอ capability และการเรียก tool จริงๆ มี backend ที่ตอบสนองได้ครบหรือไม่

จุดล็อกเวอร์ชันที่เสนอ
- เมื่อหน้าจอ Workspace และ sidebar ทำงานร่วมกับ backend เดิมได้ครบในระบบทดสอบและ Production
- ขอบเขตการเผยแพร่แยกได้: หน้าจอ Workspace และ sidebar, เครื่องมือ workspace และหน้าจอปลั๊กอิน/connector catalog

สถานะ
- ทำงานได้แล้วบนระดับหน้าจอรวม
- ยังต้องเชื่อมต่อหลายจุดให้ครบไม่ต้องสร้างระบบใหม่

---

## 3. Application การเชื่อมต่อและสื่อสาร LINE

ขอบเขตความรับผิดชอบ
- รับ LINE webhook, จัดการ contact lifecycle, ส่ง reply/push, แจ้งเตือนผ่าน LINE Notify, เชื่อมต่อกับ LINE Messaging API channel และ LINE Notify
- ทำงานร่วมกับ LINE webhook receiver บน Supabase Edge Functions และ route observe line บน worker

ตำแหน่งในเครื่อง
- supabase/functions/line-webhook-v2/*, supabase/functions/_shared/line-client.ts, line-send.ts, contact-state.ts
- app/api/gateway/observe/line/route.ts, workers/line-observe/*
- registry/communication/line.registry.json, _index.registry.json
- ส่วน connect และ platform accounts ที่เกี่ยวข้องกับการเชื่อมต่อ line

สิทธิ์ API ที่รับ
- รับ LINE webhook สำหรับ message.text และ message.location
- รับการเปลี่ยนแปลงการติดต่อจาก follow/unfollow
- รับการเชื่อมต่อ LINE OA ในสถานะการเชื่อมต่อของผู้ใช้

สิทธิ์ API ที่ส่ง
- ส่ง reply และ push ผ่าน LINE Messaging API
- ส่งแจ้งเตือนผ่าน LINE Notify
- บันทึก event ลง line_events และตารางการติดต่อเดิม
- เรียก Gemini ในส่วน extraction เมื่อเปิดใช้งาน

ความสามารถที่ทำงานได้แล้ว
- LINE webhook receiver มีใน registry และเส้นทาง observe line มี handler ในเครื่อง
- การบันทึก event, extraction entity, การจัดการสถานะการติดต่อ, และการส่ง reply/push มีโครงสร้างใน registry และ code
- มีการระบุ zombie/phantom functions ที่ควรลบตาม registry

บริการปลายทางบน Cloudflare
- ผู้รับ LINE หลักใน registry คือ Supabase Edge Functions ชื่อ line-webhook-v2 ไม่ใช่ worker บน Cloudflare โดยตรง
- worker `line-observe-preview` เป็น artifact เฉพาะ capability observe line บน Cloudflare, ยังไม่ชัดเจนว่า deploy ไป production แล้วหรือยัง และไม่ควรมี routes บน dnaos.dev/api/*

งานเชื่อมต่อที่ยังเหลือ
- ยืนยันว่า LINE webhook URL ใน LINE Console ชี้ไปที่ line-webhook-v2 จริง
- ลบ zombie/phantom edge functions ที่ registry บันทึกไว้
- ตรวจสอบสถานะ LINE channel, LINE Notify, auto reply, rich menu ตาม registry ว่าตั้งค่าตามนโยบายหรือยัง
- เตรียมเส้นทางส่งผิดที่ messaging API push แทน LINE Notify เมื่อ provider ปิดบริการ

จุดล็อกเวอร์ชันที่เสนอ
- เมื่อ LINE webhook receiver, contact lifecycle, และการส่ง reply/push ทำงานได้ครบผ่าน Supabase Edge Functions และสภาพแวดล้อมไลน์จริง
- ขอบเขตการเผยแพร่แยกได้: LINE webhook flow และการตั้งค่าช่องทางที่เกี่ยวข้องใน registry และ Supabase
- worker line-observe-preview เผยแพร่แยกเป็น capability เฉพาะ wenn จำเป็น

สถานะ
- มีโครงสร้างทำงานได้แล้วในส่วน receiver และ registry
- ยัง CONFIGURING ใน registry และมีช่องว่าง deployment/schedule
- อยู่ในขั้นเชื่อมต่อการตั้งค่าช่องทางและลบฟังก์ชันเก่า

---

## 4. Application AI

ขอบเขตความรับผิดชอบ
- AI translation, event building, entity extraction, OCR classification, copilot, และส่วนช่วยสร้างคำตอบ/ทำงานเมื่อเปิดใช้งาน
- รวมถึง canonical read model ที่ใช้ผลลัพธ์จาก AI เมื่อจำเป็น

ตำแหน่งในเครื่อง
- services/ai/*, services/canonical/*, cognitive/*, engines/* ที่ใช้ AI, supabase/functions/line-webhook-v2/engines/claude-client.ts, helpers.ts Gemini
- หน้าจอ AI และ chat และส่วนที่เชื่อม AI ใน app/api/chat/*

สิทธิ์ API ที่รับ
- รับ input จาก conversation, webhook, UI, และระบบอื่นที่เรียก AI
- รับ credential จาก env/supabase secrets ตาม registry

สิทธิ์ API ที่ส่ง
- เรียก Google Gemini และ Anthropic Claude
- ส่งผลกลับไปยัง engine, DB, LINE, และ UI
- ใช้ AI stations ใน LINE webhook เมื่อ lifecycle เปิด

ความสามารถที่ทำงานได้แล้ว
- มีโค้ดเรียก Gemini และ Anthropic ตาม registry
- มี pipeline AI ใน cognitive และ engine
- มี extraction ใน LINE webhook เมื่อ lifecycle เปิด

บริการปลายทางบน Cloudflare
- ไม่พบชื่อ worker บน Cloudflare Production สำหรับ AI ในไฟล์ในเครื่อง
- AI ใช้ผ่าน Gemini/Claude API และบางส่วนบน Supabase Edge Functions

งานเชื่อมต่อที่ยังเหลือ
- credential ANTHROPIC_API_KEY ยังไม่ set ใน .env.local/supabase secrets ตาม registry
- ตรวจสอบว่าฟังก์ชัน AI ที่มีจริงสามารถเรียกใช้งานได้ครบและ gate ได้เหมาะสมก่อนเปิดใช้งานบน Production
- ยืนยัน frontend/chat/copilot ที่เรียก AI จริงมี backend ที่ตอบสนอง

จุดล็อกเวอร์ชันที่เสนอ
- เมื่อ credential ครบและฟังก์ชัน AI ทำงานได้ครบในสภาพแวดล้อมทดสอบและ Production
- ขอบเขตการเผยแพร่แยกได้: AI bridge และ pipeline ที่ใช้ร่วมกัน, และเส้นทาง AI ใน LINE webhook/chat ที่เปิดใช้งาน

สถานะ
- ทำงานได้แล้วในโค้ด แต่ credential และการ deploy บางส่วนยังไม่ครบ
- อยู่ในขั้นเตรียม credential และทดสอบก่อนเผยแพร่

---

## 5. Application การเงิน

ขอบเขตความรับผิดชอบ
- การคำนวณหนี้, interest, collection, tax, fuel, pricing, debt notify, bank reconciliation, billing sync, และหน้าจอการเงินที่เกี่ยวข้อง
- ทำงานร่วมกับ Supabase และ cron/edge functions ที่มีอยู่

ตำแหน่งในเครื่อง
- engines/debt/*, engines/tax/*, engines/accounting/*, engines/pricing/*, engines/cost/*, engines/fuel/*, engines/time/*, engines/distance/*
- services/canonical/*
- supabase/functions/debt-reminder-cron/*, bank-email-sync/*, bank-statement-reconcile/*, fuel-price-sync/*, supabase-billing-sync/*
- app/api/admin/finance/*, admin/debt-trackings/*, admin/finance-summary/*, admin/finance-alerts/*, admin/payables/*, admin/payouts/*

สิทธิ์ API ที่รับ
- รับคำขอจาก admin UI และ cron/webhook
- รับข้อมูลธนาคาร/อีเมลเมื่อมี provider และ credential ครบ
- รับการแจ้งเตือนหนี้และประมวลผลจาก UI

สิทธิ์ API ที่ส่ง
- เขียน/อ่านตารางการเงินใน Supabase
- เรียก LINE เนื่องในการเตือนหนี้เมื่อจำเป็น
- เรียก AI เมื่อมีใน pipeline

ความสามารถที่ทำงานได้แล้ว
- มี engine หนี้, tax, pricing, fuel, debt reminder cron, bank reconciliation, billing sync ตาม registry และโครงสร้างในเครื่อง
- มีหน้าจอ finance, debt tracking, payout, finance alerts ใน app/admin และ app/api/admin

บริการปลายทางบน Cloudflare
- ไม่พบชื่อ worker บน Cloudflare Production สำหรับชั้นนี้ในไฟล์ในเครื่อง
- การเงินทำงานผ่าน Next.js/Vercer, Supabase และ Supabase Edge Functions

งานเชื่อมต่อที่ยังเหลือ
- เตรียม credential และ provider จริงสำหรับ bank/email เมื่อต้องการ verify ระดับ 3
- ยืนยัน cron และ scheduled jobs บน live Supabase ให้ทำงานได้จริง
- ตรวจสอบ business_events และความสัมพันธ์ order/debt ที่ registry ชี้ช่องว่าง
- ตรวจสอบสูตรหนี้และ canonical read model ว่าใช้แหล่งเดียวกันจริงๆ

จุดล็อกเวอร์ชันที่เสนอ
- เมื่อ engine การเงินและ debt notify ทำงานได้ครบและเชื่อม cron/edge functions จริงบน Supabase
- ขอบเขตการเผยแพร่แยกได้: engine การเงิน, debt notify, และการ reconcile/billing sync ที่มีผู้ผลิตข้อมูลเข้าถึง Supabase

สถานะ
- มีโค้ด engine และหน้าจอ
- ยังมีช่องว่าง deployment, credential, และ business_events
- อยู่ในขั้นเชื่อมต่อ credential/provider และทดสอบ cron

---

## 6. Application เอกสาร

ขอบเขตความรับผิดชอบ
- สร้างเอกสาร, preview, จัดการ invoice/receipt/quotation/delivery order/standalone document, ส่งเอกสารผ่าน LINE, payment request, และ debt notify ผ่านช่องทางที่เหมาะสม
- ทำงานร่วมกับ canonical read model, engine documents, และ intent นำส่งเอกสาร

ตำแหน่งในเครื่อง
- services/canonical/*, engines/documents/*, engines/canonical/*
- app/api/admin/documents, admin/invoices, admin/receipt-documents, admin/quotation-queue
- app/api/chat/confirm/route.ts, app/admin/ 관련 หน้าจอเอกสาร
- registry/intent-dictionary.json

สิทธิ์ API ที่รับ
- รับคำขอสร้าง/แก้ไข/ส่งเอกสารจาก UI, chat confirm, และ admin actions
- รับการอนุมัติ human confirmation ตาม Rule 72 เมื่อต้อง

สิทธิ์ API ที่ส่ง
- เขียน/อ่านเอกสารและเวอร์ชันใน Supabase
- ส่ง LINE message เมื่อจำเป็น
- เรียก canonical read model และ engine document

ความสามารถที่ทำงานได้แล้ว
- มี document create/preview, canonical read model, document detail, หลาย implementation ส่งเอกสารผ่าน LINE ตาม intent-dictionary
- มีหน้าจอ invoice, receipt, quotation queue, และ document admin

บริการปลายทางบน Cloudflare
- ไม่พบชื่อ worker บน Cloudflare Production สำหรับชั้นนี้ในไฟล์ในเครื่อง
- ทำงานผ่าน Next.js/Vercer, Supabase, และ LINE webhook/Supabase Edge Functions

งานเชื่อมต่อที่ยังเหลือ
- เอกสารส่วนใหญ่มี implementation หลายตัวที่ยังไม่รวม canonical เดียวตาม intent-dictionary
- ตรวจสอบเส้นทางส่งเอกสารที่เหลือและจัดการ consolidate เมื่อพร้อม
- ตรวจสอบว่า standalone document มี items table หรือยัง และส่งผลต่อการออกเอกสาร

จุดล็อกเวอร์ชันที่เสนอ
- เมื่อการสร้าง/ส่งเอกสารผ่านเส้นทาง canonical ทำงานได้ครบและ tie กับ Supabase และ LINE จริง
- ขอบเขตการเผยแพร่แยกได้: document create/preview, canonical read model, และเส้นทางส่งเอกสารที่รวมแล้ว

สถานะ
- มีโค้ด engine และหน้าจอ
- ยังมี parallel implementation และช่องว่าง deployment
- อยู่ในขั้นรวมเส้นทางและเชื่อมต่อการตรวจสอบ

---

## 7. Application ทรัพยากร

ขอบเขตความรับผิดชอบ
- การจัดการวัสดุ, สต๊อก, supplier, ค่าใช้จ่าย, วัสดุ, อุปกรณ์, และการนับสต๊อก ถ้ามี
- ทำงานร่วมกับ engines ทรัพยากรและตาราง inventory/transport เมื่อมี

ตำแหน่งในเครื่อง
- engines/material-resolver, engines/storage/*, engines/equipment/*, engines/canonical/* ที่เกี่ยวข้องกับวัสดุและสต๊อก
- registry/database/ ที่เกี่ยวข้อง, supabase/functions/* ที่อ่านวัสดุ/สต๊อก
- app/api/admin/* ที่จัดการวัสดุ/stock/supplier/equipment ถ้ามี

สิทธิ์ API ที่รับ
- รับคำขอจาก admin และการ ingest ของสต๊อก/วัสดุ
- รับการเปลี่ยนแปลงสต๊อกและ supplier capabilities

สิทธิ์ API ที่ส่ง
- เขียน/อ่านตาราง resource/transport/stock ใน Supabase
- เรียก engine วัสดุและสต๊อก

ความสามารถที่ทำงานได้แล้ว
- มี engine ทรัพยากร/สต๊อก/วัสดุในเครื่องตาม registry และโครงสร้าง
- มีหน้าจอและ API จัดการ equipment สำหรับ maintenance และ telemetry

บริการปลายทางบน Cloudflare
- ไม่พบชื่อ worker บน Cloudflare Production สำหรับชั้นนี้ในไฟล์ในเครื่อง
- ทำงานผ่าน Next.js/Vercer และ Supabase

งานเชื่อมต่อที่ยังเหลือ
- inventory ยังไม่ covered ตาม business-coverage ใช้สถานะ not_covered
- ตรวจสอบว่า worker ingest สต๊อก เช่น stock-ingest มีปลายทางจริงหรือยัง
- ตรวจสอบความสัมพันธ์ระหว่าง transport และวัสดุที่ registry ชี้ช่องว่าง

จุดล็อกเวอร์ชันที่เสนอ
- เมื่อ engine ทรัพยากรและสต๊อกทำงานได้ครบและเชื่อมกับ Supabase จริง
- ขอบเขตการเผยแพร่แยกได้: engine ทรัพยากร, สต๊อก, supplier, และหน้าจอที่เกี่ยวข้อง

สถานะ
- มีโค้ด engine ในเครื่อง
- ยังมีช่องว่าง inventory และปลายทางบาง worker ยังไม่ชัดเจน
- อยู่ในขั้นตรวจสอบครอบคลุมและเชื่อมต่อ

---

## 8. Application ขนส่ง

ขอบเขตความรับผิดชอบ
- การคำนวณระยะทาง, น้ำมัน, ความจุ, เวลา, ค่าใช้จ่ายขนส่ง, การจัดการ job/การส่ง, และการเชื่อมต่อกับ transport data
- ทำงานร่วมกับ engines ขนส่งและ transport domain

ตำแหน่งในเครื่อง
- engines/distance/*, engines/fuel/*, engines/capacity/*, engines/time/*, engines/cost/*
- registry/database/transport*, supabase/functions/* ที่เกี่ยวข้อง
- app/api/admin/* ที่เกี่ยวข้องกับ jobs/transport หากมี

สิทธิ์ API ที่รับ
- รับคำขอคำนวณระยะทาง/ราคา/เวลา/น้ำมันจาก UI และระบบ
- รับข้อมูลขนส่งและ telemetry เมื่อมี

สิทธิ์ API ที่ส่ง
- เขียน/อ่าน transport และ cost ใน Supabase
- เรียก Google Maps เมื่อ credential ครบ

ความสามารถที่ทำงานได้แล้ว
- มี engine ขนส่ง/ระยะทาง/น้ำมัน/ความจุ/เวลาในเครื่องตาม registry และโครงสร้าง
- มีงานตรวจจับ distance และ fuel sync

บริการปลายทางบน Cloudflare
- ไม่พบชื่อ worker บน Cloudflare Production สำหรับชั้นนี้ในไฟล์ในเครื่อง
- ทำงานผ่าน Next.js/Vercer และ Supabase และ API ภายนอกเช่น Google Maps

งานเชื่อมต่อที่ยังเหลือ
- Google Maps API key ยังไม่พบใน secret stores ตาม registry และไม่แน่ใจว่า credential ครบหรือไม่
- ตรวจสอบว่า job/transport มี foreign key ไป order หรือยังตาม BUSINESS_REAL_SCENARIOS.md
- ตรวจสอบให้ fuel-price-sync และ distance/service ทำงานได้ครบเมื่อ credential ครบ

จุดล็อกเวอร์ชันที่เสนอ
- เมื่อ engine ขนส่งและ fuel sync ทำงานได้ครบและ credential/provider ครบ
- ขอบเขตการเผยแพร่แยกได้: engine ขนส่ง, fuel sync, และเส้นทาง transport ที่ตอบสนองได้ครบ

สถานะ
- มีโค้ด engine
- ยังมีช่องว่าง credential และความสัมพันธ์ business
- อยู่ในขั้นตรวจสอบ credential และเชื่อมต่อ

---

## 9. Application ระบบประมวลผลกลาง

ขอบเขตความรับผิดชอบ
- ระบบประมวลผลกลางในเครื่อง รวมทั้ง worker หลัก, gateway, execution-hand, workers ingest, และ registry execution/communication/conversation/trace
- เป็นชั้นรวบรวมงาน/gateway/worker ที่เชื่อมต่อระหว่าง frontend, Supabase, LINE, AI, และ external providers

ตำแหน่งในเครื่อง
- cloudflare.config.ts ระดับราก, workers/api-gateway/*, workers/line-observe/*
- workers/business-onboarding/*, workers/demand-ingest/*, workers/fulfillment-ingest/*, workers/stock-ingest/*, workers/execution-hand/*
- registry/execution/*, registry/communication/*, registry/conversation/*, registry/trace/*, registry/commands/*
- workers/shared/*

สิทธิ์ API ที่รับ
- รับ request ผ่าน dnaos-api-gateway สำหรับ dnaos.dev/api/*
- รับ ingestion จากผู้ให้บริการและ worker อื่น
- รับงานจาก execution-hand inbox/outbox/evidence หากใช้จริง

สิทธิ์ API ที่ส่ง
- forward request ไปยัง dnaos-core-runtime
- เรียก Supabase, LINE, AI, และ external providers เมื่อจำเป็น
- record trace/audit ผ่าน shared helpers

ความสามารถที่ทำงานได้แล้ว
- มี dnaos-api-gateway และ dnaos-core-runtime ใน config
- มี worker line-observe-preview และ shared identity/trace helpers
- มี execution-hand พร้อม inbox/outbox/evidence ในเครื่อง
- มี workers ingest/business-onboarding/demand/fulfillment/stock ในเครื่องพร้อม cloudflare.config.ts ในบางตัว

บริการปลายทางบน Cloudflare
- dnaos-api-gateway, dnaos-core-runtime, line-observe-preview เป็นชื่อที่ยืนยันได้ fromREGISTRY_SERVICE_GROUPS.md
- worker อื่นยังไม่ระบุชื่อบน Cloudflare Production ชัดเจนในไฟล์ในเครื่อง

งานเชื่อมต่อที่ยังเหลือ
- ตรวจสอบ RUNTIME_ORIGIN/CORE_RUNTIME binding จริงสำหรับ gateway
- ตรวจสอบว่า worker ingest และ execution-hand deploy และ wire จริงหรือยัง
- ตรวจสอบว่า scheduled jobs/edge functions ที่ registry บันทึกทำงานบน Supabase จริงหรือยัง

จุดล็อกเวอร์ชันที่เสนอ
- เมื่อ gateway, runtime, และ worker กลางทำงานได้ครบและเชื่อมต่อกับ Supabase/LINE/AI จริง
- ขอบเขตการเผยแพร่แยกได้: gateway, runtime, execution-hand, และ worker ingest ที่ deploy บน Cloudflare/JSE

สถานะ
- มีโค้ดและ config ชัดเจนสำหรับชื่อบริการบางตัว
- ยังมีช่องว่าง routing และ deployment ที่ยังไม่ยืนยันจากไฟล์ในเครื่อง
- อยู่ในขั้นตรวจสอบและเชื่อมต่อ

---

## 10. ชุดโปรแกรมภายใน/ทดลอง/ยังไม่ระบุปลายทาง

จัดอยู่นอก Application ใช้งานจริงในตารางนี้
- local-runtime/, sim/, platform/local-runtime, app/ai-shop, app/api/admin/ide/*, workers/execution-hand, cognitive/*, app/workspace/capability/*, app/workspace/plugins/*
- ยังไม่ระบุปลายทางบน Cloudflare Production ชัดเจนในไฟล์ในเครื่อง ไม่จัดเป็น Application เผยแพร่แยกในตอนนี้

---

## 11. สรุปลำดับแนะนำเชื่อมต่อและเผยแพร่ โดยอ้างอิงความพร้อมจริง

ลำดับที่ 1 — การยืนยันตัวตนและสิทธิ์
- ทำงานได้แล้วบนระดับหน้าจอและ Supabase Auth
- ยังต้องตรวจสอบสิทธิ์ครบและเชื่อมต่อ Workspace
- เผยแพร่เป็นส่วนของเว็บ/Next.js บน Vercer + Supabase Auth

ลำดับที่ 2 — Workspace
- ทำงานได้แล้วในระดับหน้าจอรวม
- ยังต้องเชื่อมต่อหน้าจอปลั๊กอิน/connector catalog และ tool binding จริง
- เผยแพร่เป็นหน้าจอรวมบนเว็บ/Next.js

ลำดับที่ 3 — การเชื่อมต่อและสื่อสาร LINE
- มี registry และ handler ชัดเจน
- ยัง CONFIGURING, ยังมี zombie/phantom, ยังต้องตรวจสอบการ bind route และ schedule
- เผยแพร่จริงผ่าน Supabase Edge Functions เป็นหลัก, worker line-observe-preview เผยแพร่แยกเมื่อต้องการ capability เฉพาะ

ลำดับที่ 4 — Application ระบบประมวลผลกลาง
- มีชื่อบริการบนติดต่อ config
- ยังต้องตรวจสอบ routing, binding, และการ deploy worker อื่นให้ครบ
- เผยแพร่แยกเมื่อแต่ละ worker พร้อม

ลำดับที่ 5 — AI
- มีโค้ดและ pipeline
- ยังขาด credential และการ deploy บางส่วน
- เผยแพร่เมื่อ credential ครบและทดสอบผ่าน

ลำดับที่ 6 — เอกสาร
- มี engine, canonical read model, หน้าจอ
- ยังมี parallel implementation และช่องว่าง deployment
- เผยแพร่เมื่อเส้นทาง canonical ครบ

ลำดับที่ 7 — การเงิน
- มี engine, cron, หน้าจอ
- ยังขาด credential/provider บางอย่างและ business_events
- เผยแพร่เมื่อ credential/provider และ cron บน Supabase ครบ

ลำดับที่ 8 — ทรัพยากร
- มี engine ในเครื่อง
- ยังมีช่องว่าง inventory และปลายทาง worker
- เผยแพร่เมื่อ engine และสต๊อกเชื่อมกับ Supabase ครบ

ลำดับที่ 9 — ขนส่ง
- มี engine ในเครื่อง
- ยังขาด credential Google Maps และความสัมพันธ์ business
- เผยแพร่เมื่อ credential และ transport workflow ครบ

---

หมายเหตุปิด
- ทะเบียนนี้ปรับปรุงจาก REGISTRY_SERVICE_GROUPS.md เท่านั้น
- ไม่สร้างทะเบียนใหม่, ไม่เริ่มตรวจสอบโครงการใหม่ทั้งหมด, ไม่ย้ายไฟล์, ไม่สร้างระบบซ้ำ, ไม่แก้ฐานข้อมูล, ไม่ย้อนกลับตรวจงานที่ยืนยันแล้ว
- ชื่อบริการบน Cloudflare ที่ยืนยันได้ยังคงไว้ตามREGISTRY_SERVICE_GROUPS.md: dnaos-core-runtime, dnaos-api-gateway, line-observe-preview
- ชื่ออื่นๆ ที่ยังไม่ระบุในไฟล์ในเครื่องให้บอกไว้ใน Application นั้นๆ และรอช่วงเชื่อมต่อ/ตรวจสอบสภาพแวดล้อมจริง

---

## 12. การรับรองผล Workspace (Acceptance Criteria)

ใช้ REGISTRY_SERVICE_GROUPS.md เป็นแหล่งข้อมูลหลัก ห้ามสร้างทะเบียนซ้ำ
ใช้ผลตรวจสอบและทะเบียนเดิมเป็นหลักฐานตั้งต้น ไม่ต้องสำรวจระบบใหม่ทั้งหมด
ใช้บัญชีผู้ใช้ที่ล็อกอินจริงบน Workspace พร้อมหลักฐาน Record ID, จำนวนข้อมูล, เวลาทดสอบ, และเส้นทางเรียกข้อมูลต้นฉบับ
ห้ามใช้ข้อมูลจำลอง, ห้ามประมาณยอด, ห้ามกำหนดค่าตายตัวแทนข้อมูลต้นทาง, ห้ามรับรองผลจากการอ่าน Source Code หรือ Build ผ่านเพียงอย่างเดียว
หากพบความเสี่ยงต่อข้อมูล, สิทธิ์ข้ามบัญชี, หรือ Production ให้หยุดเฉพาะรายการนั้นและรายงานหลักฐานทันที

---

### 12.1 LINE Inbox — WORKSPACE-01

ตำแหน่งและข้อมูลที่แสดง
- แถบเลือกบัญชี: รูปโปรไฟล์ OA จริง, กดเพื่อเลือกลูกค้าของ OA นั้น
- รายละเอียดบัญชี: ชื่อ OA และ Channel ID จริง, แสดงข้อมูลบัญชีต้นทาง
- รายชื่อลูกค้า: รูป ชื่อ ข้อความล่าสุด เวลา, กดเปิดห้องสนทนา
- สถานะลูกค้า: แสดงเฉพาะสถานะถูกบล็อก, อ่านสถานะจริงเท่านั้น
- ห้องสนทนา: ข้อความเข้า–ออก พร้อมเวลา, เลื่อนอ่านประวัติ
- ประวัติเกิน 30 วัน: เส้นแบ่งวันที่, กดโหลดประวัติเพิ่มเติม
- รูปภาพและเอกสาร: ตัวอย่างไฟล์จริง, กดเปิดหรือดาวน์โหลดต้นฉบับ
- กล่องพิมพ์ข้อความ: ช่องพิมพ์และแนบไฟล์เดิม, ส่งผ่านช่องทางเดิม

หลักฐานที่ตรวจสอบได้
- เจ้าของข้อมูล: Account ID ของผู้ใช้ที่ล็อกอินตรงกับสิทธิ์เจ้าของข้อมูล
- แหล่งข้อมูล: ระบุ Table, Record ID, Storage Object หรือ API ต้นทาง
- LINE OA: Channel ID, Bot User ID, ชื่อและรูปโปรไฟล์จริงจาก LINE
- รายชื่อลูกค้า: จำนวนห้องสนทนาตรงกับทะเบียนบทสนทนาของ OA นั้น, ไม่จำกัดด้วยจำนวนข้อความล่าสุด
- ประวัติข้อความ: ข้อความ เนื้อหา ผู้ส่ง ผู้รับ และเวลาตรงกับต้นทาง
- เอกสาร: Document ID ตรงกับไฟล์ต้นฉบับ และเปิดไฟล์ได้จริง
- การเงิน: เลขที่เอกสาร ยอดเงิน สถานะ และเจ้าของข้อมูลตรงกับรายการต้นฉบับ
- การประมวลผล: Execution ID, Capability ID, ผลลัพธ์ และเวลาประมวลผลจริง
- พื้นที่จัดเก็บ: จำนวนไฟล์และขนาดจริงเป็น Bytes แยกตามบัญชี, ไม่นับไฟล์ซ้ำ
- สิทธิ์เข้าถึง: บัญชีอื่นไม่สามารถเข้าถึงข้อมูลที่ไม่ได้รับอนุญาต
- ความสมบูรณ์: จำนวนรายการต้นทางตรงกับรายการที่ผู้ใช้สามารถเรียกดูได้ทั้งหมด
- ความต่อเนื่อง: ความสามารถเดิมที่ทดสอบผ่านแล้วต้องไม่เสียหาย

เกณฑ์ปิดงาน
- รายชื่อลูกค้าแสดงครบตามบัญชี OA
- ไม่จำกัดจำนวนลูกค้าด้วยจำนวนข้อความล่าสุด
- รูปโปรไฟล์และข้อมูลตรงกับต้นทาง
- เปิดข้อความและไฟล์เดิมได้จริง
- ไม่กระทบระบบรับส่งข้อความที่ใช้งานได้แล้ว
- ทดสอบบน Workspace ด้วยบัญชีที่ล็อกอินอยู่จริง
- บันทึกผลลง REGISTRY_SERVICE_GROUPS.md

ห้ามดำเนินการนอกเหนือจาก WORKSPACE-01
ห้ามแก้ฐานข้อมูล
ห้ามสร้างระบบใหม่
ห้ามแตะโมดูลการเงินหรือเอกสาร

การรับรองผล
- VERIFIED — เปิดข้อมูลจริงบน Workspace ได้ และตรวจย้อนกลับถึงต้นทางได้
- PARTIAL — เชื่อมข้อมูลได้บางส่วน, ให้ระบุจำนวนที่ขาดและสาเหตุ
- FAILED — ข้อมูลไม่ตรงต้นทาง หรือไม่สามารถเรียกใช้งานได้
- UNVERIFIED — ยังไม่มีหลักฐานการทดสอบจริง

สถานะ WORKSPACE-01
- ไม่มีหลักฐานเดิมอยู่แล้ว / ยังไม่มีหลักฐานบน Workspace ด้วยบัญชีจริง

#### 12.1.1 ACCOUNT DATA BINDING — ผลทดสอบ 2026-12-08

เส้นทางที่เพิ่ม (ของเดิมทั้งหมด ไม่สร้างตาราง/ระบบใหม่)
- `app/api/workspace/account-data/route.ts` — อ่าน 10 หมวดด้วย `auth.id` จาก `requireAuth()` เท่านั้น; ไม่มี user id ใน query string และไม่ hardcode
- `app/api/workspace/account-file/route.ts` — เปิดต้นฉบับผ่าน signed URL 300 วิ หลังตรวจว่า path นั้นผูกกับเอกสารหรือไฟล์แนบที่บัญชีเป็นเจ้าของ
- `app/workspace/account/page.tsx` + `AccountDataPanel.tsx` — หน้าจอ “ข้อมูลของฉัน”
- `app/workspace/SettingsSidebar.tsx` — ลิงก์เข้าเมนูการตั้งค่าของ Workspace เดิม
- แกนเจ้าของที่ใช้จริง: `conversations.owner_user_id` / `external_account_id` (บทสนทนา), `invoices.owner_user_id`, `standalone_documents.owner_user_id`, `companies.owner_user_id`
- ไฟล์แนบ LINE อ่านจาก `message_attachments` → `messages.conversation_id` (ไม่ใช่ `line_events.media_path` ซึ่งว่างทั้ง 80 แถวของ OA `U1a53f582650575fbf4b0918d7c2a5818`)

ผลทดสอบจริง (READ ONLY, Supabase เดิม `xeytcavxejhyzxwevgto`)
- เรียกฐานด้วย `.env.local` เดิมสำเร็จ; `messages` 961, `line_events` 959, `document_versions` 12, `document_artifacts` 10
- บัญชีเจ้าของ `33a80907-9112-43a4-b7d6-555830b5beb2`: บทสนทนา 1, ข้อความในบทสนทนา 431, ไฟล์แนบที่มีเจ้าของ 43 (9.16 MB, jpg), artifacts 10 (0.27 MB), บิล 6, ใบเสร็จ 6, บริษัท 86, ไฟล์ที่มีเจ้าของรวม 9.42 MB
- `line_workspace_messages_for_owner` คืน 80 ข้อความสำหรับบัญชีนี้
- signed URL ของ `attachments` ใช้งานได้
- HTTP ทดสอบจริง: `/api/workspace/account-data` ไม่มี session → 401; `/api/workspace/account-file` ไม่มี session → 401; `/workspace/account` → 200 และแสดง “ยังไม่ได้เข้าสู่ระบบ”
- typecheck: ไม่มี error ในไฟล์ใหม่ (เหลือ error เดิมที่ `scripts/_test-connect-crash.ts` ซึ่งไม่เกี่ยวกับงานนี้)

UNVERIFIED ที่ยืนยันแล้วว่าแยกออกมา (ไม่กำหนดเจ้าของโดยคาดเดา)
- ไฟล์แนบ 41 รายการที่ข้อความไม่ได้อยู่ในบทสนทนาของบัญชี (`message_attachments` 84 ทั้งระบบ − 43 ที่มีเจ้าของ)
- สลิป `receipt_documents` ที่ไม่มี `line_event_id` (494 แถวทั้งระบบ, ประเภท transfer_slip 445) — แสดงเป็นจำนวน ไม่ผูกเจ้าของ
- `storage_resources` (93 แถว) เป็นการสแกนดิสก์ของเครื่อง ไม่ใช่พื้นที่ของผู้ใช้

ข้อจำกัดที่ยังไม่ปิด
- ยังไม่ได้คลิกทดสอบด้วย session ล็อกอินจริงในเบราว์เซอร์ (ไม่มีรหัสผ่านบัญชีในเซสชันนี้) จึงยังไม่ยืนยันการแสดงผลบนหน้าจอแบบล็อกอิน
- ตัวเลข “ประวัติการใช้งาน” นับจากข้อความที่ RPC คืน (80) ไม่ใช่ข้อความในบทสนทนาทั้งหมด (431) — ตามแหล่งอ่านเดิมของ Workspace

สถานะ: PARTIAL — เชื่อมเส้นทางอ่านและพิสูจน์สิทธิ์ได้แล้ว แต่ยังไม่มีการยืนยันบนหน้าจอด้วยบัญชีที่ล็อกอินจริง


#### 12.1.2 DOCUMENT LIBRARY (หน้า /workspace/account) — ผลทดสอบ 2026-12-08

เปลี่ยนเฉพาะการนำข้อมูลเดิมขึ้นแสดง ไม่สร้างหมวดหมู่/ตาราง/ระบบเอกสารใหม่
- `app/api/workspace/document-library/route.ts` — โฟลเดอร์มาจากค่า `document_type` ที่มีจริงในฐานข้อมูลของเจ้าของเท่านั้น (`standalone_documents.document_type`, `document_canonical.document_type` ของ `invoices`) ไม่มีรายการประเภทเขียนตายตัวในไฟล์นี้
- `app/api/workspace/document-library/_lib/documentTypes.ts` — แปลงชื่อประเภทเป็นภาษาไทยจากทะเบียนเดิมตามลำดับ: `08-document-registry.json` → `DOC_LABELS` (`engines/documents/types.ts`) → `DOCUMENT_TYPE_LABEL` (`app/admin/relationships/feed.ts`); ประเภทที่ไม่มีในทะเบียนแสดงคีย์ตามที่เก็บจริง (ไม่เปลี่ยนชื่อ)
- ไฟล์เอกสาร: `document_versions` → `document_artifacts`; ภาพตัวอย่างเป็น signed URL 300 วิ จากบัคเก็ต `attachments` และ “เปิดไฟล์ต้นฉบับ” ผ่าน `app/api/workspace/account-file/route.ts` เดิม (ตรวจเจ้าของทุกครั้ง)
- ต่อเอกสาร 1 ฉบับอ่าน `document_versions` แถวเดียว (version_no สูงสุด) แล้วเลือกทั้งภาพและ PDF จาก `document_version_id` เดียวกันเท่านั้น — สองไฟล์จึงอ้าง Document ID + Version ID ชุดเดียวกันเสมอ และ API คืน `version.documentId / versionId / versionNo / imageArtifactId / pdfArtifactId / sameVersion` ให้ตรวจย้อนได้
- การเปิดเอกสารทำใน Workspace ด้วย `presentation/viewer/Viewer.tsx` (kind="image" สำหรับภาพตัวอย่าง, kind="pdf" ฝัง iframe ในหน้า) — ไม่เปิดแท็บเบราว์เซอร์ใหม่ และไม่ render เอกสารใหม่
- `app/workspace/account/page.tsx` + `DocumentLibrary.tsx` — หน้า “คลังเอกสาร” (โฟลเดอร์ → เอกสาร + ภาพตัวอย่าง + เปิดต้นฉบับ); แทน `AccountDataPanel.tsx` ที่ลบออก
- `app/workspace/SettingsSidebar.tsx` — เปลี่ยนป้ายเมนูเดิมเป็น “คลังเอกสาร” (ลิงก์เดิม `/workspace/account`)
- สิทธิ์: `requireAuth()` + `auth.id` เท่านั้น; ไม่มี user id ใน query string, ไม่ใช้ service role ข้ามสิทธิ์ผู้ใช้, สลิปแสดงเฉพาะที่ผูก `line_event` ของ LINE OA ที่บัญชีเป็นเจ้าของ

ผลทดสอบจริง (READ ONLY)
- บัญชีเจ้าของ `33a80907-9112-43a4-b7d6-555830b5beb2` คืน 2 โฟลเดอร์ตามประเภทจริงในฐานข้อมูล: `receipt` 6 เอกสาร (RCP-20260705-THEYA, REC-20260731-302, REC-20260805-812, REC-20260805-797, REC-20260805-040, REC-20260503-323) และ `invoice` 6 เอกสาร (INV-20260718-649, INV-20260717-352, INV-20260717-763, INV-20260717-336, INV-20260731-358, INV-20260731-299)
- มีภาพตัวอย่างจริง 5 เอกสาร (REC-20260805-812, REC-20260503-323, INV-20260718-649, INV-20260731-358, INV-20260731-299) จาก `document_artifacts` ชนิด image/png
- signed URL ของ `attachments` คืน 200
- HTTP ทดสอบจริง: `/api/workspace/document-library` ไม่มี session → 401 `{"ok":false,"error":"ต้อง login ก่อนใช้งาน"}`; `/workspace/account` → 200
- typecheck: ไม่มี error ในไฟล์ใหม่ (เหลือ error เดิม `scripts/_test-connect-crash.ts(67,54) TS5097`)
- ประเภทที่ยังไม่มีในฐานข้อมูลของบัญชีนี้ (เช่น `tax_invoice`, `delivery_order`, `purchase_order`, `transfer_slip`) จะไม่ปรากฏเป็นโฟลเดอร์ว่าง — เป็นไปตามข้อมูลจริง ไม่สร้างหมวดขึ้นเอง

ข้อจำกัดที่ยังไม่ปิด
- ยังไม่ได้คลิกทดสอบด้วย session ล็อกอินจริง (ไม่มีรหัสผ่านบัญชีในเซสชันนี้) จึงยังไม่ยืนยันภาพตัวอย่าง/การเปิดไฟล์บนหน้าจอแบบล็อกอิน และยังไม่ได้ทดสอบ cross-account ว่าได้ 403

หลักฐานไฟล์ที่ออกแล้วชำรุด (ตรวจ 2026-12-08, ยังไม่แก้ไฟล์ต้นฉบับ)
- PDF ที่เก็บจริงทั้ง 5 ฉบับ (`INV-20260718-649`, `INV-20260731-358`, `INV-20260731-299`, `REC-20260805-812`, `REC-20260503-323`) สร้างด้วย PDFKit + NotoSansThai ไม่ได้มาจาก `public/documents/dna-os-a4-master.html` (Thonburi / 'Document Thai' ที่ฝัง woff2) — เส้นทางการ render และการฝังฟอนต์จึงไม่ตรงกับแม่แบบต้นฉบับ
- ตัวเลขทุกตัวใน PDF เรนเดอร์เป็นกล่องว่าง (tofu) และสระ “า” หายทั้งฉบับ: `pdftotext` ของ INV-20260731-358 ได้ “เงินต้นยกม”, “บ ท” โดยไม่มี 5,500.00 / 339.04 / 6,000.00 / 11,839.04 / 828.73 / 12,667.77 และไม่มีเลขผู้เสียภาษี/เลขที่เอกสาร
- ยืนยันซ้ำด้วยสองเอนจิน: poppler `pdftoppm` และ macOS Quick Look (`qlmanage`) ให้ผลเหมือนกัน (ไม่ใช่ปัญหาของโปรแกรมอ่านตัวเดียว)
- ภาพตัวอย่าง PNG ของเอกสารเดียวกันอ่านได้ครบ แต่เป็นรูปแบบที่สอง (ผู้รับ/วันที่/ตารางต่างจาก A4 master) — `engines/documents/artifact.ts` สร้าง PDF+PNG ด้วยเลย์เอาต์ของตัวเองแยกจากแม่แบบ
- ขนาดกระดาษยังถูกต้อง A4 595.28 × 841.89 pt, ฟอนต์ emb=yes sub=yes — ปัญหาอยู่ที่ชุด glyph/CMap ที่ตัดมา ไม่ใช่ขนาดหน้า
- ตามคำสั่งของเจ้าของระบบ: รายงานหลักฐานก่อน และ **ไม่เขียนทับหรือสร้างไฟล์ใหม่ทับเอกสารที่ออกแล้ว** — คลังเอกสารจึงแสดงไฟล์ตามที่จัดเก็บไว้โดยไม่แก้ไข

สถานะ: PARTIAL — อ่านประเภทเอกสารและไฟล์จริงด้วยแกนเจ้าของได้แล้ว แต่ยังไม่มีการยืนยันบนหน้าจอ/X-account ด้วยบัญชีจริง

---

หมายเหตุปิด (ซ้ำ)
- ทะเบียนนี้ปรับปรุงจาก REGISTRY_SERVICE_GROUPS.md เท่านั้น
- ไม่สร้างทะเบียนใหม่, ไม่เริ่มตรวจสอบโครงการใหม่ทั้งหมด, ไม่ย้ายไฟล์, ไม่สร้างระบบซ้ำ, ไม่แก้ฐานข้อมูล, ไม่ย้อนกลับตรวจงานที่ยืนยันแล้ว
- ชื่อบริการบน Cloudflare ที่ยืนยันได้ยังคงไว้ตามREGISTRY_SERVICE_GROUPS.md: dnaos-core-runtime, dnaos-api-gateway, line-observe-preview
- ชื่ออื่นๆ ที่ยังไม่ระบุในไฟล์ในเครื่องให้บอกไว้ใน Application นั้นๆ และรอช่วงเชื่อมต่อ/ตรวจสอบสภาพแวดล้อมจริง
