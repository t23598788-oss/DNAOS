# บันทึกอ้างอิง URL จาก Source Code ก่อนจัดหมวดเผยแพร่

ข้อความเดิมที่ยังไม่ได้ยืนยันการผูก Runtime เก็บเพื่อให้ตรวจย้อนกลับ ไม่ใช่คู่มือ API พร้อมใช้งาน ไม่เผยแพร่บน Developer Portal. [README ฉบับต้นทาง](https://github.com/t23598788-oss/DNAOS/blob/b5efc032573e4b60bda23790291604f58920ab6e/README.md#nav-primary-url)

<a id="nav-primary-url"></a>
### โดเมนหลักและช่องทางรับ–ส่งคำสั่ง DNA OS
[สารบัญหลัก](#guide-navigation) · [API Reference](#nav-api-reference) · [วิธีเรียก API](#nav-api-call)

**Canonical Base URL: `https://dnaos.dev`**

DNA OS ใช้โดเมนหลักเดียวเป็นจุดอ้างอิงสำหรับการเชื่อมต่อภายนอกและการส่งคำสั่งเข้าสู่ระบบประมวลผล โดยแยกหน้าที่ด้วย path และ HTTP method ไม่สร้าง URL สาธารณะแยกตามเครื่องยนต์แต่ละตัว ผู้ให้บริการภายนอก เช่น LINE มี API ของตนเอง ส่วน DNA OS มีช่องทางรับเหตุการณ์และคำสั่งของตนเอง การเชื่อมต่อระหว่างสองระบบใช้สัญญาข้อมูลและสิทธิ์ของแต่ละช่องทาง

| หมวด | เส้นทางภายใต้ Base URL | หน้าที่ / Source Code |
|---|---|---|
| จุดส่งคำสั่งหลัก | `POST /api/gateway` | รับ capability_id และ input แล้วส่งไปยัง handler ที่กำหนดในระบบ — [Gateway handler](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/business-onboarding/index.ts#L503-L523) |
| อ่านรายการความสามารถ | `GET /v1/tools` | อ่าน tool manifest ของ Worker — [Tool manifest](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/business-onboarding/index.ts#L35-L78) |
| สัญญาเครื่องมือสำหรับ AI | `GET /api/v1/spec` | อ่าน tool specification จาก Command Registry — [Spec handler](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/v1/spec/route.ts#L38-L84) |
| ประมวลผลคำสั่งแบบ Query | `POST /api/v1/query` | รับ command และ args ตรวจ token และขอบเขตบัญชี ก่อน dispatch — [Query handler](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/v1/query/route.ts#L74-L226) |
| รับเหตุการณ์ LINE | `POST /api/gateway/observe/line` | รับ webhook ตามลายเซ็นและส่งเหตุการณ์เข้าสู่ Event Bus — [LINE ingress](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/gateway/observe/line/route.ts#L31-L67) |
| รับข้อมูลการเชื่อมต่ออื่น | `/api/gateway/observe/*` | แยกตามผู้ให้บริการและสัญญาของ handler — [กลุ่ม Gateway API](#api-group-gateway) |
| ยืนยันตัวตน | `/v1/auth/*` | OTP, session และการจัดการตัวตน — [Auth routes](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/auth-entry/cloudflare.config.ts#L17-L26) |
| คู่มือ API | `/api-reference.md` | เอกสารอ้างอิงสำหรับนักพัฒนา — [เส้นทางเอกสาร](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/landing-entry/wrangler.jsonc#L8-L22) |

ตารางนี้จัดหมวด URL ตามโครงสร้างที่กำหนดและ handler ต้นฉบับ การผูก path เข้ากับ runtime ใช้ deployment configuration ของบริการนั้น ไม่ถือว่าการมีชื่อ URL ในคู่มือเป็นการเปิดสิทธิ์เรียกใช้ ทุกคำสั่งต้องผ่านสัญญาและการตรวจสิทธิ์ของ handler ที่เกี่ยวข้อง

**รูปแบบคำสั่งของ Gateway หลัก**

```javascript
const response = await fetch("https://dnaos.dev/api/gateway", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${accessToken}`
  },
  body: JSON.stringify({
    capability_id: capabilityId,
    input: input
  })
});
const result = await response.json();
```

ตัวอย่างแสดงรูปแบบ envelope ตาม Source Code; capabilityId และ input ต้องเลือกจาก manifest และ contract ของความสามารถนั้น ส่วน accessToken เป็นตัวแปรของบัญชีที่ได้รับอนุญาต ไม่ใส่ค่าจริงในเอกสาร การเชื่อมต่อบางประเภทใช้ adapter identity หรือ session ตามสัญญาของตนเอง ไม่ใช้ Bearer token แทนหลักฐานประเภทอื่น

**ช่องทาง LINE → DNA OS**

ตัวรับ LINE เดิมตรวจลายเซ็นและส่งข้อมูลต้นฉบับต่อไปยัง `DNA_OS_APP_URL + /api/gateway/observe/line` ตาม [forwardLineInbound](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/supabase/functions/_shared/connect-forward.ts#L18-L35). เมื่อกำหนด base URL เป็นโดเมนหลัก ช่องทางอ้างอิงคือ `https://dnaos.dev/api/gateway/observe/line`. ส่วนการตอบกลับลูกค้าใช้ LINE Messaging API ตาม [คู่มือ LINE OA](#nav-concept-9-3) ไม่ใช้ URL ของ DNA OS แทน API ของ LINE.

**การกำหนดปลายทางและการส่งต่อ**

- [System Links](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/config/system-links.ts#L9-L17): อ่าน origin จาก NEXT_PUBLIC_APP_URL
- [API Gateway Worker](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/api-gateway/index.ts#L49-L98): ส่งต่อ method, path และ request ไปยัง CORE_RUNTIME ที่กำหนด และปฏิเสธเส้นทาง internal จากด้านหน้า
- [Runtime Router](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/engines/integration-gateway/runtime-router.ts): เลือก runtime ตาม capability ของ provider

โดเมนและ URL สาธารณะเป็นสัญญาการเชื่อมต่อของ DNA OS; runtime binding และค่ารหัสลับอยู่ในการตั้งค่าที่ได้รับอนุญาต ไม่ฝังในตัวอย่างโค้ดหรือคู่มือสาธารณะ

