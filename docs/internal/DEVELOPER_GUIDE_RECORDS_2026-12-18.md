# บันทึกภายใน — Developer Guide

จัดหมวดหมู่ 18 ธันวาคม 2026 จาก [README ก่อนจัดหมวดหมู่](https://github.com/t23598788-oss/DNAOS/blob/dabe0bbbcfc5de3a231b4259d7793fb5183575b2/README.md) เพื่อแยกรายงานย้อนหลังออกจากคู่มือพัฒนา ไม่ใช่ทะเบียนสถานะหรือผลทดสอบชุดใหม่ ไม่รวมไฟล์นี้หรือรายงานภายในในชุดเผยแพร่ Developer Portal; การจัดโฟลเดอร์ไม่ใช่การกำหนดสิทธิ์การเข้าถึง GitHub.

## แหล่งบันทึกเดิม

- [รายงาน Cloudflare](../CLOUDFLARE_TRAFFIC_AUDIT_2026-11-23.md)
- [CHANGELOG](../../registry/CHANGELOG.json)
- [VALIDATION_RESULTS](../../registry/VALIDATION_RESULTS.json)
- [CURRENT_STATE](../../registry/CURRENT_STATE.json)
- [HANDOFF](../../registry/HANDOFF.json)
- [Existence / Knowledge](../../registry/existence.json)

## เนื้อหาที่แยกจากคู่มือ

### 1. ประวัติ Deployment และการตรวจสอบ

<a id="nav-deployment-history"></a>

**ประวัติ Deployment และสถานะของหลักฐาน — ไม่ใช่คำสั่ง Deploy**

| ประเภทหลักฐาน | บันทึกเดิม | ขอบเขต |
|---|---|---|
| Historical Production: Railway | [DNA-000207](../../registry/CHANGELOG.json#L3326) (2026-10-10); [DNA-000210](../../registry/CHANGELOG.json#L3377) (2026-10-10) | ส่ง LINE และกู้เอกสาร ณ deployment ที่บันทึก |
| Historical Production: Cloudflare | [DNA-000229](../../registry/CHANGELOG.json#L3775) (2026-11-24); [DNA-000220](../../registry/CHANGELOG.json#L3582) (2026-12-11); [DNA-000221](../../registry/CHANGELOG.json#L3619) (2026-12-11) | auth entry และ Workspace slices; ไม่ยืนยันทุก API/session |
| Local/test | [DNA-000215](../../registry/CHANGELOG.json#L3486) (2026-10-11); [DNA-000183](../../registry/CHANGELOG.json#L2902) (2026-09-23) | MCP/Dispatcher และ LINE Connect tests; ไม่ใช่ Production PASS |
| Known gaps | [DNA-000232](../../registry/CHANGELOG.json#L3839) (2026-11-24); [DNA-000234](../../registry/CHANGELOG.json#L3879) (2026-12-12) | stale routes และ TypeScript 64 errors ณ 7b40677f |

[VALIDATION_RESULTS](../../registry/VALIDATION_RESULTS.json) และ [CHANGELOG](../../registry/CHANGELOG.json) เป็นทะเบียนเดิม; จำนวนรายการไม่ใช่จำนวน Production PASS. ก่อน Deploy ตรวจ route และ deployment contract ปัจจุบันจากหลักฐานที่ได้รับอนุญาต. Railway, Vercel, Cloudflare หรือ Local ในบันทึกเก่าไม่ใช่คำสั่งเลือกปลายทาง. ไม่คัดข้อมูลลูกค้า token หรือ provider message ID มาใส่ README.

---

### 2. บทเรียน Account Settings และ Business Registration

<a id="nav-protocol-4"></a>
### บทเรียนจากการตรวจสอบ 17 ธันวาคม 2026
[สารบัญหลัก](../../README.md#guide-navigation) · [หัวข้อแม่](../../README.md#nav-protocol)



กรณี Account Settings และ Business Registration แสดงให้เห็นว่าการดึงข้อมูลบริษัทที่มีอยู่เดิมและการสมัครยืนยันตัวตนผู้ประกอบการมีความหมายต่างกัน การเชื่อมโยงข้อมูลต้องอาศัยเหตุการณ์ เจตนา และอำนาจที่ถูกต้อง ไม่ใช่ความสอดคล้องของข้อมูลเพียงอย่างเดียว การตรวจ Source Code ยังพบเส้นทางบันทึก Account Settings ที่ไม่ผ่านวงจร Gateway หลักตามรายงานการตรวจสอบ Local จึงต้องรายงานให้ผู้ก่อตั้งพิจารณาก่อนกำหนดแนวทาง ไม่ถือเป็นการอนุญาตให้แก้ไขระบบ

---

### 3. การมองเห็นความคิดของตนเอง และการเฝ้าระวังความคิดและการกระทำ

**ขอบเขตหลักฐาน:** [DNA-000234](../../registry/CHANGELOG.json#L3879) (2026-12-12) มีบันทึกผลตรวจ architecture book และ TypeScript ที่ยังไม่ผ่าน; SOURCE ONLY: ตรวจจาก Source Code ในสาขานี้ ไม่ใช่ผลทดสอบ Production ใหม่.

---

### 4. 1. ประสบการณ์ การสร้างเหตุ และความสัมพันธ์

**ขอบเขตหลักฐาน:** [DNA-000215](../../registry/CHANGELOG.json#L3486) (2026-10-11) MCP → Dispatcher → Reader และการปฏิเสธคำสั่งนอกทะเบียนบน Mac; เป็น entry path ต่างจากตัวอย่าง runtime.

---

### 5. 2. ความโลภ ความต้องการ และธรรมชาติของมนุษย์

**ขอบเขตหลักฐาน:** [DNA-000212](../../registry/CHANGELOG.json#L3424) (2026-10-11) บันทึกการป้องกันการยืนยันการเงินซ้ำ ไม่ใช่การทดสอบทุกสาขา authority.

---

### 6. 5. ผู้สังเกตการณ์ และการเฝ้าระวังผู้สังเกตการณ์

**ขอบเขตหลักฐาน:** [existence.json](../../registry/existence.json); [DNA-000215](../../registry/CHANGELOG.json#L3486) (2026-10-11) ตัวอย่าง handler ขาด declaration จึงถูกปฏิเสธ.

---

### 7. การลงทะเบียนครั้งแรกและการยืนยันตัวตนทางธุรกิจ

**ขอบเขตหลักฐาน:** [DNA-000212](../../registry/CHANGELOG.json#L3424) (2026-10-11) บันทึก token ใช้ครั้งเดียวข้าม instance และผลตรวจการเงินย้อนหลัง.

---

### 8. 7. การถ่ายทอดความคิดเป็นสถาปัตยกรรมคอมพิวเตอร์

**ขอบเขตหลักฐาน:** [Architecture](../../registry/architecture.json) · [Dependency Graph](../../registry/dependency-graph.json) · [DNA-000234](../../registry/CHANGELOG.json#L3879) (2026-12-12) ผลตรวจ commit 7b40677f; mapping ตั้งต้นรายองค์ประกอบยังต้องตรวจต้นฉบับเพิ่มเติม.

---

### 9. 8.1 ความคิดของมนุษย์กับการทำงานของ AI

**ขอบเขตหลักฐาน:** SOURCE ONLY: ตรวจจาก Source Code ในสาขานี้ ไม่ใช่ผลทดสอบ Production ใหม่.

---

### 10. 8.2 จากความคิดสู่คำสั่ง และจากคำสั่งสู่การกระทำ

**ขอบเขตหลักฐาน:** [DNA-000215](../../registry/CHANGELOG.json#L3486) (2026-10-11) เส้นทาง MCP → Dispatcher → Reader ผ่านในสภาพแวดล้อมเดิม.

---

### 11. 8.3 ระบบเป็นผู้ควบคุม AI ไม่ใช่ AI เป็นผู้ควบคุมระบบ

**ขอบเขตหลักฐาน:** [DNA-000215](../../registry/CHANGELOG.json#L3486) (2026-10-11) partner.delete ถูกปฏิเสธ; ไม่ยืนยันทุกกรณีสิทธิ์.

---

### 12. 8.5 ความฉลาดที่เกิดจากข้อจำกัด

**ขอบเขตหลักฐาน:** [DNA-000215](../../registry/CHANGELOG.json#L3486) (2026-10-11) ปฏิเสธคำสั่งนอกทะเบียน; [DNA-000234](../../registry/CHANGELOG.json#L3879) (2026-12-12) TypeScript 64 errors ณ 7b40677f.

---

### 13. 1. Core

**ขอบเขตหลักฐาน:** SOURCE ONLY: ตรวจจาก Source Code ในสาขานี้ ไม่ใช่ผลทดสอบ Production ใหม่.

---

### 14. 2. Gateway

**ขอบเขตหลักฐาน:** [DNA-000212](../../registry/CHANGELOG.json#L3424) (2026-10-11) บันทึกการตรวจและปรับ token ใน Production เดิม.

---

### 15. 3. Registry

**ขอบเขตหลักฐาน:** [DNA-000215](../../registry/CHANGELOG.json#L3486) (2026-10-11) พบ partner.timeline มี handler แต่ไม่มี declaration.

---

### 16. 5. Plugins

**ขอบเขตหลักฐาน:** [DNA-000183](../../registry/CHANGELOG.json#L2902) (2026-09-23) 53/53 และ negative controls 5/5 แต่ additive/no deploy; [DNA-000205](../../registry/CHANGELOG.json#L3286) (2026-10-10) signed webhook tests; [DNA-000207](../../registry/CHANGELOG.json#L3326) (2026-10-10) Railway production 8b6a0a33 ส่ง LINE สำเร็จ ไม่ใช่ Desktop Driver.

---

### 17. 6. Services

**ขอบเขตหลักฐาน:** [DNA-000205](../../registry/CHANGELOG.json#L3286) (2026-10-10) บันทึก Connect กับ LINE เดิม; ไม่ยืนยันทุก branch ของ Run Gate.

---

### 18. 7. Cognitive

**ขอบเขตหลักฐาน:** [DNA-000215](../../registry/CHANGELOG.json#L3486) (2026-10-11) หลักฐาน MCP/Reader ไม่ใช่ทุก Cognitive workflow.

---

### 19. 8. Presenter

**ขอบเขตหลักฐาน:** [DNA-000210](../../registry/CHANGELOG.json#L3377) (2026-10-10) กู้คืนไฟล์เอกสารบน Railway production f05b903e; ไม่ใช่ผลทดสอบ formatter โดยตรง.

---

### 20. ประวัติการตรวจตำแหน่ง Source Code

ชื่อ `platform/mac` ในข้อความเดิมไม่พบไฟล์ `.ts` ตามตำแหน่งที่ตรวจ จึงเชื่อมไปยังฟังก์ชัน macOS ที่พบจริงโดยไม่เปลี่ยนชื่อเดิมในเอกสาร

---

### 21. ประวัติการตรวจตำแหน่ง Source Code

ชื่อ `services/ai/bridge-openai` และ `services/middleware/auth` ในคำอธิบายเดิมไม่พบไฟล์ `.ts` ณ ตำแหน่งที่ระบุ จึงใช้ลิงก์ไปยังกลไกปัจจุบันที่อ่านได้ ไม่อ้างว่าไฟล์เก่ายังคงอยู่

---

### 22. ประวัติการตรวจตำแหน่ง Source Code

ไม่มีลิงก์ไปยัง `observatory/index.html` เพราะตำแหน่งที่ตรวจไม่พบไฟล์ และทะเบียนระบุว่า declared, not yet built

---

### 23. ประวัติการตรวจตำแหน่ง Source Code

ทะเบียนระบุ Browser Safe (declared, not yet built) ([architecture.json](../../registry/architecture.json#L31)); ไม่พบ observatory/index.html จากการตรวจเดิม จึงไม่แทรกโค้ดสมมติ. [DNA-000220](../../registry/CHANGELOG.json#L3582) (2026-12-11) Workspace ที่เคย Deploy ไม่ใช่หลักฐานว่าชั้น Observatory ถูกสร้างแล้ว.

---

### 24. บันทึกการค้นคู่มือฮาร์ดแวร์

**จุดอ้างอิงสำหรับงานติดตั้งและคู่มือพัฒนาภายหลัง:** [หน้าจัดการอุปกรณ์](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/admin/equipment/page.tsx#L197-L258) · [ตัวอย่างการตั้งค่าการเชื่อมต่อ](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/.env.local.example#L90-L109) · [ตัวแปลงคำสั่งและช่องทางสื่อสาร](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/engines/equipment/relay-command.ts) · [สัญญาข้อมูลรับเข้า](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/internal/equipment/telemetry/route.ts). อุปกรณ์ที่ระบุในโค้ดคือ GPSDD GDD070 การกำหนดโปรโตคอลจริงและการติดตั้งอ้างคู่มือผู้ผลิตและการปฏิบัติงานของผู้ชำนาญด้านเครื่องจักร ไม่ใช้คำสั่งตัวอย่างแทนคู่มือฮาร์ดแวร์จริง เอกสารเดิมชื่อ `docs/equipment-maintenance-lock-module.md` ถูกอ้างถึงในคอมเมนต์ของโค้ด แต่ไม่พบไฟล์ในสองสาขาที่ตรวจ จึงไม่ได้สร้างลิงก์เสียหรือแต่งเนื้อหาคู่มือขึ้นแทน

---

### 25. สารบัญคู่มือและรายงานเดิม

**ดัชนีหัวข้อในคู่มือเดิมที่ตรวจพบ:**

- [เอกสาร Cloudflare — traffic และ 404](../../docs/CLOUDFLARE_TRAFFIC_AUDIT_2026-11-23.md#traffic-summary)
- [แผนที่ Auth — Route map](../../docs/DNA_OS_AUTH_ROUTE_MAP_2026-11-23.md#route-map)
- [แผนที่ Auth — Services and connections](../../docs/DNA_OS_AUTH_ROUTE_MAP_2026-11-23.md#services-and-connections)
- [แผนที่ Auth — Build and release order](../../docs/DNA_OS_AUTH_ROUTE_MAP_2026-11-23.md#build-and-release-order)
- [ประวัติการพัฒนา — Event timeline](../../docs/DEVELOPMENT_PROVENANCE_LEDGER.md#event-timeline)
- [ประวัติการพัฒนา — Recording a bundle](../../docs/DEVELOPMENT_PROVENANCE_LEDGER.md#recording-a-bundle)
- [อีเมลยืนยันตัวตน — Delivery route](../../docs/AUTH_EMAIL_TEMPLATES_2026-11-23.md#delivery-route)
- [อีเมลยืนยันตัวตน — Release boundary](../../docs/AUTH_EMAIL_TEMPLATES_2026-11-23.md#release-boundary)
- [ไฟล์เทมเพลต Auth](../../supabase/templates/dna-os-auth-v1/README.md#files)
- [ดัชนีเทมเพลต](../../supabase/templates/dna-os-auth-v1/template-index.json)

**คู่มือและกลไกที่อยู่ใน README:** [ลงทะเบียน DBD](../../README.md#nav-concept-7-1) · [เครื่องจักรและตำแหน่งติดตั้ง](../../README.md#nav-equipment-install) · [LINE OA](../../README.md#nav-concept-9-3) · [การรับรอง AI](../../README.md#nav-ai-cert-event) · [คำสั่งนักพัฒนา](../../README.md#nav-commands)




- [รายงานตรวจ Cloudflare traffic และ 404](../../docs/CLOUDFLARE_TRAFFIC_AUDIT_2026-11-23.md) — ตัวเลขคำขอ 24 ชั่วโมง, path/host ที่ล้มเหลว, Worker routes ที่ใช้งานจริง และลำดับแก้โดยไม่เปลี่ยน DNS
- [แผนที่เส้นทางล็อกอินและจุดเชื่อมบริการ](../../docs/DNA_OS_AUTH_ROUTE_MAP_2026-11-23.md) — จุดเริ่มต้นอ้างอิงของตัวตนงาน: หน้า `/login`, Worker, Supabase Auth, อีเมล, ซอร์สโค้ด และประวัติปล่อย Production ในฐานข้อมูล
- [คู่มือประวัติการพัฒนาและบันทึกฐานข้อมูล](../../docs/DEVELOPMENT_PROVENANCE_LEDGER.md) — วิธีจัดชุดการเปลี่ยนแปลง ผูก hash ของไฟล์กับ commit และบันทึกเวลาเหตุการณ์ลง Supabase
- [คู่มือระบบและแผนผังการส่งอีเมลยืนยันตัวตน](../../docs/AUTH_EMAIL_TEMPLATES_2026-11-23.md) — รวมเส้นทาง Supabase Auth → Resend, จุดตั้งค่า Production, และข้อกำหนดเรื่องรหัสลับ
- [ชุดเทมเพลตอีเมล Auth ทั้ง 13 แบบ](../../supabase/templates/dna-os-auth-v1/README.md) — ไฟล์ต้นฉบับและสารบัญจับคู่เหตุการณ์กับเทมเพลต
- [ดัชนีเครื่องอ่านได้ของเทมเพลตและเส้นทางส่ง](../../supabase/templates/dna-os-auth-v1/template-index.json)

---

### 26. สารบัญเดิม

- [บทเรียนจากการตรวจสอบ 17 ธันวาคม 2026](../../README.md#nav-protocol-4)

---

### 27. สารบัญเดิม

**นำทางในหัวข้อนี้:** [ขอบเขต Browser](../../README.md#nav-browser-flow) · [ประวัติ Deployment และหลักฐาน](../../README.md#nav-deployment-history)

---

### 28. สารบัญเดิม

**นำทางในหัวข้อนี้:** [เส้นทางการทำงาน](../../README.md#nav-protocol-1) · [หลักการตรวจสอบก่อนดำเนินงาน](../../README.md#nav-protocol-2) · [ขอบเขตสำหรับ Development Agent และ Stop Conditions](../../README.md#nav-protocol-3) · [บทเรียนจากการตรวจสอบ 17 ธันวาคม 2026](../../README.md#nav-protocol-4)

---

### 29. หลักการอ่านฉบับเดิม

> **วิธีอ่านส่วนเพิ่มเติม (ผู้ก่อตั้งยืนยัน 17 ธันวาคม 2026):** V1–V6 คือองค์ประกอบที่ออกแบบร่วมกันตั้งแต่วันแรก ไม่ใช่เวอร์ชันที่แทนกันตามเวลา. แผนภาพอธิบาย source path หรือความสัมพันธ์เชิงหน้าที่ที่ระบุไว้; เส้นประไม่ใช่การเรียกฟังก์ชันที่ยืนยันแล้ว. โค้ดเป็น excerpt จากสาขานี้ ไม่ใช่โค้ดใหม่สำหรับรัน; หลักฐานย้อนหลังต้องอ่านคู่วันที่ สภาพแวดล้อม และ commit/deployment เดิม. ไม่ยก Local/build เป็น Production และไม่ใช้ประวัติ Deployment เป็นอำนาจอนุมัติปัจจุบัน.
