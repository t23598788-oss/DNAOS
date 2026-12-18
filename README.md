<p><img src="https://dnaos.dev/assets/brand/dna-os/v1/dna-os-horizontal-mono.svg" alt="DNA OS" width="148" height="60"></p>

<a id="dnaos-guide"></a>
# DNA OS Developer Guide
<a id="guide-navigation"></a>

**สารบัญนำทางหลัก — DNA OS Developer Guide**

- **[SELF-OBSERVATION](#nav-concept)**
  - [การมองเห็นความคิดของตนเอง และการเฝ้าระวังความคิดและการกระทำ](#nav-concept-1)
  - [1. ประสบการณ์ การสร้างเหตุ และความสัมพันธ์](#nav-concept-2)
  - [2. ความโลภ ความต้องการ และธรรมชาติของมนุษย์](#nav-concept-3)
  - [3. มวล พลังงาน แรง และความเร่ง](#nav-concept-4)
  - [4. เวลา การไหล และการสะท้อนกลับ](#nav-concept-5)
  - [5. ผู้สังเกตการณ์ และการเฝ้าระวังผู้สังเกตการณ์](#nav-concept-6)
  - [6. กฎ กติกา อำนาจ และสภาพแวดล้อม](#nav-concept-7)
  - [7. การถ่ายทอดความคิดเป็นสถาปัตยกรรมคอมพิวเตอร์](#nav-concept-8)
  - [8. ปัญญา วิธีคิด วิสัยทัศน์ และการออกแบบ DNA OS](#nav-concept-9)
- **[โครงสร้างสถาปัตยกรรม (Layered Architecture)](#nav-architecture)**
  - [1. Core](#nav-architecture-1)
  - [2. Gateway](#nav-architecture-2)
  - [3. Registry](#nav-architecture-3)
  - [4. Engines](#nav-architecture-4)
  - [5. Plugins](#nav-architecture-5)
  - [6. Services](#nav-architecture-6)
  - [7. Cognitive](#nav-architecture-7)
  - [8. Presenter](#nav-architecture-8)
  - [9. Browser](#nav-architecture-9)
- **[AI Execution Protocol (อ่านก่อนเริ่มงานทุกครั้ง)](#nav-protocol)**
  - [เส้นทางการทำงาน](#nav-protocol-1)
  - [หลักการตรวจสอบก่อนดำเนินงาน](#nav-protocol-2)
  - [ขอบเขตสำหรับ Development Agent และ Stop Conditions](#nav-protocol-3)
  - [บทเรียนจากการตรวจสอบ 17 ธันวาคม 2026](#nav-protocol-4)
- **[คู่มือและสารบัญระบบ](#nav-manuals)**
- **[คำสั่งที่สำคัญสำหรับนักพัฒนา](#nav-commands)**

**เข้าถึงงานโดยตรง:** [ลงทะเบียนและยืนยันตัวตน DBD](#nav-concept-7-1) · [ควบคุมเครื่องจักร GPS/SIM/Relay](#equipment-gps-relay) · [LINE OA และเส้นทางข้อความ](#nav-concept-9-3) · [เครื่องยนต์คำนวณและเอกสาร](#nav-concept-9-5) · [รับรอง AI จากเหตุการณ์](#nav-concept-9-7) · [ดัชนี Engines](#nav-architecture-4) · [คู่มือพัฒนา](#nav-manuals)

ทุกหัวข้อด้านล่างมีทางกลับสารบัญและหัวข้อที่เกี่ยวข้อง; ลิงก์หัวข้อเดิมและเลข engine เดิมยังคงอยู่ เพื่อให้อ้างอิงจากคู่มือ Production ภายหลังได้โดยไม่เปลี่ยนกลไกของระบบ

**มาตรฐานแผนภาพต้นแบบ:** ใช้ SVG แบบคงที่ที่สร้างไว้ล่วงหน้าใน `docs/assets/diagrams/` จัดกึ่งกลางตามความกว้างของพื้นที่อ่าน ไม่ใช้ JavaScript, Animation, ปุ่มซูม หรือการลากแผนภาพ แผนภาพเก็บนิยามเดิมไว้ใน SVG description; เนื้อหาและลิงก์ Source Code เดิมไม่เปลี่ยน เมื่อเผยแพร่ Production ให้ใช้ไฟล์ SVG ชุดเดียวกันพร้อมรูปแบบ responsive แบบไม่ต้องประมวลผลกราฟขณะเปิดหน้าเอกสาร.




> **วิธีอ่านส่วนเพิ่มเติม (ผู้ก่อตั้งยืนยัน 17 ธันวาคม 2026):** V1–V6 คือองค์ประกอบที่ออกแบบร่วมกันตั้งแต่วันแรก ไม่ใช่เวอร์ชันที่แทนกันตามเวลา. แผนภาพอธิบาย source path หรือความสัมพันธ์เชิงหน้าที่ที่ระบุไว้; เส้นประไม่ใช่การเรียกฟังก์ชันที่ยืนยันแล้ว. โค้ดเป็น excerpt จากสาขานี้ ไม่ใช่โค้ดใหม่สำหรับรัน; หลักฐานย้อนหลังต้องอ่านคู่วันที่ สภาพแวดล้อม และ commit/deployment เดิม. ไม่ยก Local/build เป็น Production และไม่ใช้ประวัติ Deployment เป็นอำนาจอนุมัติปัจจุบัน.

<a id="nav-concept"></a>
## [SELF-OBSERVATION](core/runtime/self-awareness.ts#L375-L496)
[สารบัญหลัก](#guide-navigation)

**นำทางในหัวข้อนี้:** [การมองเห็นความคิดของตนเอง และการเฝ้าระวังความคิดและการกระทำ](#nav-concept-1) · [1. ประสบการณ์ การสร้างเหตุ และความสัมพันธ์](#nav-concept-2) · [2. ความโลภ ความต้องการ และธรรมชาติของมนุษย์](#nav-concept-3) · [3. มวล พลังงาน แรง และความเร่ง](#nav-concept-4) · [4. เวลา การไหล และการสะท้อนกลับ](#nav-concept-5) · [5. ผู้สังเกตการณ์ และการเฝ้าระวังผู้สังเกตการณ์](#nav-concept-6) · [6. กฎ กติกา อำนาจ และสภาพแวดล้อม](#nav-concept-7) · [7. การถ่ายทอดความคิดเป็นสถาปัตยกรรมคอมพิวเตอร์](#nav-concept-8) · [8. ปัญญา วิธีคิด วิสัยทัศน์ และการออกแบบ DNA OS](#nav-concept-9)



<a id="nav-concept-1"></a>
### การมองเห็นความคิดของตนเอง และการเฝ้าระวังความคิดและการกระทำ
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept)

**นำทางในหัวข้อนี้:** [เส้นทางปฏิบัติและหลักฐาน](#nav-self-observation-flow)



**Observation of Thought, Self-Observation & Action Monitoring**

> **วิธีอ่านลิงก์:** หัวข้อปรัชญาเชื่อมไปยังกลไกที่สัมพันธ์กับวิธีคิด ส่วนลิงก์ในเนื้อหาชี้ไปยังนิยาม กฎ หรือฟังก์ชันที่เกี่ยวข้องโดยตรง มิใช่การอ้างว่าความคิดมนุษย์หรือสมการทางฟิสิกส์เป็นฟังก์ชันในโค้ด ลิงก์บรรทัดอ้างอิงไฟล์ในสาขานี้ ณ การจัดทำเอกสาร ควรตรวจตำแหน่งอีกครั้งเมื่อโค้ดเปลี่ยนแปลง

จุดเริ่มต้นของ DNA OS ไม่ได้เกิดจากการมองเห็นความบกพร่องของผู้อื่น แต่เกิดจากการมองเห็นความคิดของตัวเอง

ผมมองเห็นความโลภของตัวเอง ความอยากได้ ความอยากมี ความทะเยอทะยาน ความเห็นแก่ตัว ความคิดที่จะเอาเปรียบผู้อื่น และความหลงว่าตัวเองมีความรู้ มีความสามารถ และสามารถเข้าไปแก้ไขปัญหาของทุกสิ่งได้

สิ่งเหล่านี้ไม่ได้เกิดขึ้นจากการศึกษาทฤษฎีเพียงอย่างเดียว แต่เกิดจากประสบการณ์ การลงมือกระทำ ความผิดพลาด ความเจ็บปวด ความสูญเสีย และผลกระทบที่ย้อนกลับมาหาตัวเองภายหลัง

ผมเริ่มมองเห็นว่าความคิดกับตัวตนไม่ได้เป็นสิ่งเดียวกัน ความคิดสามารถเกิดขึ้นได้โดยที่เรายังไม่ได้ลงมือกระทำอะไร แต่การก่อตัวของเหตุได้เกิดขึ้นแล้วตั้งแต่ภายในความคิด

เมื่อความคิดถูกส่งต่อไปเป็นเจตนา การตัดสินใจ และการกระทำ สิ่งที่เคยเป็นนามธรรมจึงเริ่มส่งผลกระทบต่อโลกที่เป็นรูปธรรม

สิ่งที่ต้องเฝ้าระวังจึงไม่ใช่เพียงการกระทำ แต่คือความคิดซึ่งเป็นจุดกำเนิดของการกระทำนั้นด้วย


<a id="nav-self-observation-flow"></a>

**SELF-OBSERVATION — เส้นทางปฏิบัติและหลักฐาน**

กลไกวินิจฉัยเรียก generateDigitalDNA และแสดงข้อมูลที่รวบรวม ไม่ใช่การอ้างว่าระบบมีจิตสำนึกหรือวัดความคิดมนุษย์.

<p align="center"><img src="docs/assets/diagrams/dnaos-01.svg" alt="runDiagnosis() · generateDigitalDNA() · สถานะกฎ / คำสั่ง / โมดูล" width="520"></p>

```typescript
export function runDiagnosis() {
  // ── Digital DNA ──
  const dna = generateDigitalDNA();
  header("DIGITAL DNA");
  line(`  ตัวตน              ${dna.identity}`);
  line(`  อายุระบบ           ${dna.age_days} วัน`);
  line(`  Constitution       ${dna.constitution_rules} ข้อ (บังคับใช้ ${dna.business_rules_enforced})`);
  line(`  Workflows          ${dna.workflows}`);
  line(`  Commands           ${dna.commands}`);
  line(`  Modules            ${dna.modules}`);
  line(`  Capabilities       ${dna.capabilities_active} active / ${dna.capabilities_missing} missing`);
```

ที่มา: [core/runtime/self-awareness.ts L375–385](core/runtime/self-awareness.ts#L375-L385)

**ขอบเขตหลักฐาน:** [DNA-000234](registry/CHANGELOG.json#L3879) (2026-12-12) มีบันทึกผลตรวจ architecture book และ TypeScript ที่ยังไม่ผ่าน; SOURCE ONLY: ตรวจจาก Source Code ในสาขานี้ ไม่ใช่ผลทดสอบ Production ใหม่.

---

<a id="nav-concept-2"></a>
### [1. ประสบการณ์ การสร้างเหตุ และความสัมพันธ์](core/runtime/trace.ts#L95-L175)
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept)

**นำทางในหัวข้อนี้:** [เหตุ → เหตุการณ์ → ร่องรอย](#nav-event-flow) · [จำแนกเหตุการณ์](#engine-01) · [บันทึกเหตุการณ์](#engine-02)



**Experience, Causality & Interdependence**

ทุกการกระทำคือการเข้าไปสร้างเหตุหรือเปลี่ยนแปลงเหตุปัจจัยที่มีอยู่ก่อนแล้ว

เหตุหนึ่งไม่ได้มีผลลัพธ์เพียงด้านเดียว การกระทำที่สร้างประโยชน์ให้บุคคลหนึ่งอาจเปลี่ยนเงื่อนไขของอีกบุคคลหนึ่งโดยที่เราไม่ได้ตั้งใจ และผลกระทบนั้นสามารถส่งต่อไปยังบุคคลอื่นได้อีกหลายทอด

ผมเคยเข้าไปช่วยแก้ไขปัญหาให้ผู้อื่นด้วยความเชื่อว่าตัวเองมีความรู้และความสามารถเพียงพอ แต่สิ่งที่ผมได้เรียนรู้คือ บางครั้งการเข้าไปช่วยเหลือไม่ได้ทำให้ต้นเหตุของปัญหาหมดไป กลับเป็นการยืดระยะเวลาของปัญหา และนำตัวเองเข้าไปเกี่ยวพันกับเหตุปัจจัยนั้นเพิ่มเติม

จากเหตุที่เดิมไม่ได้เกี่ยวข้องกับผม เมื่อผมเข้าไปแทรกแซง ผมก็กลายเป็นส่วนหนึ่งของความสัมพันธ์นั้นทันที

หากมองผ่านหลักเหตุปัจจัยทางพุทธศาสนา นี่คือความเข้าใจของผมเกี่ยวกับการเข้าไปเกี่ยวพันกับผลของการกระทำที่ผู้อื่นได้สร้างไว้แล้ว

ประสบการณ์เหล่านี้ทำให้ผมเริ่มเข้าใจความหมายของ Causality, Interdependence, Intervention, Consequence, Propagation และ Feedback ก่อนที่จะนำคำศัพท์เหล่านี้มาใช้ในการอธิบายระบบคอมพิวเตอร์

**เส้นทางเชื่อมแนวคิดสู่ระบบ:** [Runtime Event](core/runtime/engine.ts#L109-L124) · [Execution Trace / Lineage](core/runtime/trace.ts#L122-L205) · [Dependency Graph (ข้อกำหนดการเชื่อมโยง)](registry/dependency-graph.json#L3-L61) · [Impact Analyzer (งานพัฒนา)](scripts/impact-analyzer.ts#L48-L76)

ตัวอย่างความเชื่อมโยงในระบบ: Event และ Trace ใช้ติดตามการดำเนินงาน ส่วน Impact Analyzer ใน `scripts/` วิเคราะห์ผลกระทบของการเปลี่ยนไฟล์ เป็นคนละหน้าที่กับการตรวจผลกระทบทางธุรกิจ


<a id="nav-event-flow"></a>

**เหตุ → เหตุการณ์ → ร่องรอย — เส้นทางปฏิบัติและหลักฐาน**

Runtime มี command.received, command.completed, command.failed; emitExecutionEvent ใช้ context และไม่บันทึกเมื่อไม่มี context. ไม่อ้างว่าทุก API เรียก executeCommand.

<p align="center"><img src="docs/assets/diagrams/dnaos-02.svg" alt="Runtime command · startTrace / handler · Execution event · Trace / callback" width="520"></p>

```typescript
export function emitExecutionEvent(event: ExecutionEventInput): void {
  const context = executionContext.getStore();
  if (!context) return;

  const sequence = ++context.sequence;
  const trace = traceStore.get(context.traceId);
  const recorded: ExecutionEvent = {
    ...event,
    traceId: context.traceId,
    sequence,
    actorId: context.actorId,
    scopeMode: context.scopeMode,
    organizationIds: [...context.organizationIds],
    timestamp: new Date().toISOString(),
  };
  trace?.events.push(recorded);
  context.onEvent?.(recorded);
```

ที่มา: [core/runtime/trace.ts L122–138](core/runtime/trace.ts#L122-L138)

**ขอบเขตหลักฐาน:** [DNA-000215](registry/CHANGELOG.json#L3486) (2026-10-11) MCP → Dispatcher → Reader และการปฏิเสธคำสั่งนอกทะเบียนบน Mac; เป็น entry path ต่างจากตัวอย่าง runtime.


**การประมวลผลในหัวข้อนี้ — ข้อมูลรับเข้า วิธีทำงาน และผลส่งออก**

<a id="engine-01"></a>
#### จำแนกเหตุการณ์
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-2)



- **รับเข้า:** ข้อความดิบและบริบท
- **ประมวลผล:** สกัดข้อมูลเหตุการณ์จากข้อความโดยการจำแนก
- **ส่งออก:** ประเภท วัสดุ จำนวน หน่วย สถานที่ เวลา ความมั่นใจ


<p align="center"><img src="docs/assets/diagrams/dnaos-03.svg" alt="ข้อความดิบและบริบท · buildEventFromMessages · ประเภท วัสดุ จำนวน หน่วย สถานที่ เวลา ความมั่นใจ" width="520"></p>

```typescript
export interface ExtractedEvent {
  event_type: string | null
  material_text: string | null
  quantity: number | null
  quantity_unit: string | null
  destination: string | null
  schedule_text: string | null
  contact_name: string | null
  contact_phone: string | null
  status: string
  confidence: number
  context: Record<string, unknown>
```

[เปิด Source Code ต้นฉบับ — engines/events/event-builder.ts L44–55](engines/events/event-builder.ts#L44-L55)

<a id="engine-02"></a>
#### บันทึกเหตุการณ์
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-2)



- **รับเข้า:** รหัสเหตุการณ์ ประเภท เวลา ต้นทาง รายละเอียด ผู้ดำเนินการ
- **ประมวลผล:** ตรวจสถานะและบันทึกข้อมูล
- **ส่งออก:** ผลสำเร็จหรือข้อผิดพลาด รหัสและสถานะเหตุการณ์


<p align="center"><img src="docs/assets/diagrams/dnaos-04.svg" alt="รหัสเหตุการณ์ ประเภท เวลา ต้นทาง รายละเอียด ผู้ดำเนินการ · createBusinessEvent · ผลสำเร็จหรือข้อผิดพลาด รหัสและสถานะเหตุการณ์" width="520"></p>

```typescript
export async function createBusinessEvent(
  db: SupabaseClient,
  input: CreateBusinessEventInput,
): Promise<WriteResult<{ id: string; event_code: string; status: string }>> {
  if (!input.eventCode || !input.title) return { ok: false, error: "EVENT_REQUIRED_FIELDS" };
  const status = input.status ?? "created";
  if (!BUSINESS_EVENT_STATES.includes(status)) return { ok: false, error: `EVENT_UNKNOWN_STATE:${status}` };
```

[เปิด Source Code ต้นฉบับ — engines/canonical/event-write.ts L134–140](engines/canonical/event-write.ts#L134-L140)


---

<a id="nav-concept-3"></a>
### [2. ความโลภ ความต้องการ และธรรมชาติของมนุษย์](registry/CONSTITUTION.json#L213-L230)
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept)

**นำทางในหัวข้อนี้:** [เจตนา → อำนาจ → ข้อจำกัด](#nav-intent-flow) · [รับความต้องการจองสินค้า](#engine-03) · [ธุรกรรม](#engine-04)



**Greed, Desire, Ego & Human Nature**

ผมไม่ได้เริ่มต้นจากการพยายามเข้าใจความโลภของผู้อื่น แต่เริ่มจากการมองเห็นความโลภของตัวเอง

ความอยากได้ไม่ได้สิ้นสุดลงเมื่อได้รับสิ่งที่ต้องการ ความสำเร็จครั้งหนึ่งสามารถกลายเป็นปัจจัยที่ทำให้เกิดความต้องการครั้งใหม่ ความต้องการนำไปสู่การคิด การคิดนำไปสู่การกระทำ และผลลัพธ์ของการกระทำก็ย้อนกลับมาสร้างความต้องการเพิ่มเติมอีกครั้ง

เมื่อมองปรากฏการณ์เดียวกันในโลกธุรกิจ ผมเริ่มเห็นว่าความต้องการของมนุษย์เป็นแรงขับเคลื่อนของการซื้อ การขาย การลงทุน การแข่งขัน การสะสมทรัพยากร และการเคลื่อนตัวของเงิน

ผมเคยมองว่าหากสามารถรวบรวมมนุษย์ ทรัพยากร และความต้องการเหล่านี้ไว้ภายในโครงสร้างเดียวกัน ก็จะสามารถสร้างพลังงานทางเศรษฐกิจมหาศาลได้

ผมเคยคิดถึงมนุษย์ในฐานะมวลของพลังงาน และมองความโลภเป็นเชื้อเพลิงที่ทำให้ระบบขยายตัวอย่างต่อเนื่อง

แต่เมื่อย้อนกลับมามองความคิดของตัวเอง คำถามที่สำคัญกว่าการเข้าใจแรงขับเคลื่อนของมนุษย์คือ หากผมสามารถใช้ประโยชน์จากแรงขับเคลื่อนนั้นได้ แล้วใครจะควบคุมความโลภของผมเอง

นี่คือความสัมพันธ์ระหว่าง Human Nature, Desire, Greed, Self-Observation และ Self-Restraint

**เส้นทางเชื่อมแนวคิดสู่ระบบ:** [Owner Context](registry/owner-context.json#L22-L41) · [Constitution / Iron Rules](registry/CONSTITUTION.json#L213-L230) · [Authority Resolver](core/authority/resolve.ts#L107-L166) · [Rule 72](registry/rule-coverage.json#L127)

ความโลภ ความอยาก และ Ego เป็นรากฐานทางความคิด ไม่ใช่ค่าที่ระบบวัดหรือใช้คำนวณพฤติกรรมของผู้ใช้


<a id="nav-intent-flow"></a>

**เจตนา → อำนาจ → ข้อจำกัด — เส้นทางปฏิบัติและหลักฐาน**

ความโลภไม่ใช่ค่าที่ระบบวัด. การกระทำต้องผ่าน actor, action, resource และกฎ.

<p align="center"><img src="docs/assets/diagrams/dnaos-05.svg" alt="actor / action / resource · resolveAuthority() · deny · เงื่อนไขอนุญาต" width="740"></p>

```typescript
export function resolveAuthority(input: ResolveAuthorityInput): AuthorityDecision {
  const { actor, action, resource, grants = [] } = input;

  // R5 — no actor, no authority.
  if (!actor || !actor.profileId) return deny("ACTOR_REQUIRED");
  if (!isKnownAction(action)) return deny("ACTION_NOT_ALLOWED");
```

ที่มา: [core/authority/resolve.ts L107–112](core/authority/resolve.ts#L107-L112)

**ขอบเขตหลักฐาน:** [DNA-000212](registry/CHANGELOG.json#L3424) (2026-10-11) บันทึกการป้องกันการยืนยันการเงินซ้ำ ไม่ใช่การทดสอบทุกสาขา authority.


**การประมวลผลในหัวข้อนี้ — ข้อมูลรับเข้า วิธีทำงาน และผลส่งออก**

<a id="engine-03"></a>
#### รับความต้องการจองสินค้า
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-3)



- **รับเข้า:** เลขความต้องการ สินค้า คลัง ปริมาณ หน่วย เวลา คีย์กันซ้ำ
- **ประมวลผล:** ส่งคำสั่งจับคู่และจอง
- **ส่งออก:** ผลตอบกลับการจอง


<p align="center"><img src="docs/assets/diagrams/dnaos-06.svg" alt="เลขความต้องการ สินค้า คลัง ปริมาณ หน่วย เวลา คีย์กันซ้ำ · demand.stock.requested · ผลตอบกลับการจอง" width="520"></p>

```typescript
    const { response, data } = await callServiceRpc<Record<string, unknown>>(env, "match_and_reserve_stock_demand_for_adapter", {
      p_request_id: principal.requestId,
      p_demand_adapter_id: principal.adapterId,
      p_api_token: principal.apiToken,
      p_stock_adapter_id: env.STOCK_ADAPTER_ID,
      p_idempotency_key: input.idempotency_key,
      p_demand_reference: input.demand_reference,
      p_external_item_code: input.item_code,
      p_external_warehouse_key: input.warehouse_key,
      p_requested_qty: input.quantity,
      p_stock_uom: input.stock_uom,
      p_requested_at: input.requested_at,
    });
```

[เปิด Source Code ต้นฉบับ — workers/demand-ingest/index.ts L84–96](workers/demand-ingest/index.ts#L84-L96)

<a id="engine-04"></a>
#### ธุรกรรม
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-3)



- **รับเข้า:** บริษัทลูกค้า สถานที่ โครงการ ประเภทธุรกรรม ผู้ดำเนินการ คีย์กันซ้ำ
- **ประมวลผล:** ตรวจบริบทและบันทึกคำสั่งซื้อ
- **ส่งออก:** คำสั่งซื้อ เลขโครงการ กลุ่มเอกสาร สถานะ replay


<p align="center"><img src="docs/assets/diagrams/dnaos-07.svg" alt="บริษัทลูกค้า สถานที่ โครงการ ประเภทธุรกรรม ผู้ดำเนินการ คีย์กันซ้ำ · createTransaction · คำสั่งซื้อ เลขโครงการ กลุ่มเอกสาร สถานะ replay" width="520"></p>

```typescript
    action: "transaction.created",
    entity_type: "customer_order",
    entity_id: String(order.id),
    actor,
    company_id: ctx.customer_company_id,
    new_value: { order_no: orderNo, project_id: projectId, document_group_id: groupId, customer_site_id: ctx.customer_site_id },
  });

  return { order: order as Record<string, unknown>, project_id: projectId, document_group_id: groupId, idempotent_replay: false };
```

[เปิด Source Code ต้นฉบับ — engines/canonical/transaction-write.ts L237–245](engines/canonical/transaction-write.ts#L237-L245)


---

<a id="nav-concept-4"></a>
### [3. มวล พลังงาน แรง และความเร่ง](engines/cost.ts#L30-L80)
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept)

**นำทางในหัวข้อนี้:** [E = mc² — การแปลงมวลเป็นพลังงาน](#nav-concept-4-1) · [F = ma — แรงและการเคลื่อนตัว](#nav-concept-4-2) · [จำแนกวัสดุ](#engine-05) · [ค้นหาแหล่งวัสดุ](#engine-06) · [ระยะทาง](#engine-07) · [เลือกประเภทรถ](#engine-08) · [ความจุรถ](#engine-09) · [น้ำมัน](#engine-10) · [ต้นทุน](#engine-11) · [เสนอราคาวัสดุ](#engine-12) · [บันทึกราคาวัสดุ](#engine-13) · [ราคาขาย](#engine-14) · [บันทึกการใช้ทรัพยากร](#engine-15)



**Mass, Energy, Force & Acceleration**

วิธีคิดของผมเริ่มเชื่อมโยงเข้ากับหลักการทางฟิสิกส์และกลศาสตร์ เพราะผมไม่ได้มองธุรกิจเป็นเพียงการซื้อสินค้าแล้วนำไปขาย แต่ผมมองเห็นการเคลื่อนตัวของทรัพยากร ความต้องการ เวลา เงิน และข้อมูล

<a id="nav-concept-4-1"></a>
#### E = mc² — การแปลงมวลเป็นพลังงาน
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-4)



ผมนำสมการนี้มาใช้เป็นอุปมาในการอธิบายศักยภาพทางเศรษฐกิจ

- **E — Energy:** พลังงานทางเศรษฐกิจและกระแสเงินสด
- **m — Mass:** มวลของมนุษย์ ธุรกิจ และทรัพยากรที่เชื่อมโยงกัน
- **c² — Desire Squared:** ความต้องการของมนุษย์ในฐานะตัวคูณกำลังสองตามกรอบความคิดของผม

ผมมองว่าการเพิ่มจำนวนมนุษย์และทรัพยากรเพียงอย่างเดียวไม่ใช่สิ่งที่กำหนดศักยภาพทั้งหมด แต่ความสัมพันธ์และความต้องการระหว่างองค์ประกอบเหล่านั้นสามารถเพิ่มแรงขับเคลื่อนของระบบได้อีกหลายมิติ

เลขยกกำลังสองจึงถูกนำมาใช้เพื่อสื่อถึงการขยายตัวของศักยภาพที่ไม่ได้เพิ่มขึ้นตามจำนวนองค์ประกอบเพียงอย่างเดียว

<a id="nav-concept-4-2"></a>
#### F = ma — แรงและการเคลื่อนตัว
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-4)



หากพลังงานคือศักยภาพที่มีอยู่ แรงคือสิ่งที่เกี่ยวข้องกับการทำให้ทรัพยากรเกิดการเคลื่อนตัว

- **F — Force:** แรงขับเคลื่อนจากอุปสงค์และความต้องการทางเศรษฐกิจ
- **m — Mass:** มวลของทรัพยากรและผู้ประกอบการ
- **a — Acceleration:** ความเร่งของกระบวนการดำเนินงาน

ข้อมูลที่เคลื่อนตัวได้เร็วขึ้น การประสานงานที่ใช้เวลาน้อยลง และการลดขั้นตอนที่ไม่จำเป็น สามารถเปลี่ยนความเร็วของการดำเนินธุรกิจได้

ผมจึงเริ่มมองเห็นความสัมพันธ์ระหว่าง Mass, Energy, Force, Acceleration, Direction และ Flow

สมการเหล่านี้เป็นอุปมาทางความคิดที่ผมนำมาประยุกต์ใช้ในการมองระบบเศรษฐกิจ ไม่ใช่การเปลี่ยนความหมายของสมการฟิสิกส์ดั้งเดิม

**เส้นทางเชื่อมแนวคิดสู่ระบบ:** [แหล่งวัสดุ / ราคาฐาน](engines/quote-price.ts#L53-L99) · [ระยะทางจากพิกัด](engines/distance.ts#L17-L38) · [ความจุและจำนวนเที่ยว](engines/capacity.ts#L22-L55) · [พลังงานน้ำมัน](engines/fuel.ts#L21-L75) · [ต้นทุนรวม](engines/cost.ts#L30-L80) · [นโยบายราคา](docs/PRICING_DOMAIN.md) · [อัตราค่าบริการ](engines/commission.ts#L39-L69) · [สูตรราคาอีกเส้นทาง](engines/pricing.ts#L24-L67)

สมการทางฟิสิกส์ข้างต้นเป็นอุปมา ส่วนสูตรคอมพิวเตอร์ที่เชื่อมกับทรัพยากรจริงอ่านได้จากฟังก์ชันเหล่านี้ โดย `material.quote` ประสานงานผ่าน [Dispatcher](engines/validation/dispatcher.ts#L107-L181) ซึ่งเรียกหาแหล่งวัสดุ ความจุ ต้นทุน และอัตราค่าบริการ ไม่ได้เรียก `calcPricing()` ทุกครั้ง





**การประมวลผลในหัวข้อนี้ — ข้อมูลรับเข้า วิธีทำงาน และผลส่งออก**

<a id="engine-05"></a>
#### จำแนกวัสดุ
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-4)



- **รับเข้า:** ชื่อวัสดุ รายการชนิดวัสดุ
- **ประมวลผล:** ค้นหาชื่อที่ตรงหรือใกล้เคียง ถ้ากำกวมคืนตัวเลือก
- **ส่งออก:** วัสดุที่ตรงกันหรือรายการตัวเลือก


<p align="center"><img src="docs/assets/diagrams/dnaos-08.svg" alt="ชื่อวัสดุ รายการชนิดวัสดุ · resolveMaterial · วัสดุที่ตรงกันหรือรายการตัวเลือก" width="520"></p>

```typescript
export function resolveMaterial(input: string, materialTypes: MaterialTypeRow[]): MaterialMatch {
  const normInput = normalize(input)

  // Exact name match first.
  const exact = materialTypes.find((m) => normalize(m.name) === normInput)
  if (exact) return { input, matched: exact, candidates: [] }

  // Substring match in either direction (handles "ดินลูกรัง" vs registered
  // "ลูกรัง", or "หินคลุก" matching "หินคลุก" exactly, or partial names).
  const candidates = materialTypes.filter(
    (m) => normalize(m.name).includes(normInput) || normInput.includes(normalize(m.name))
  )

  if (candidates.length === 1) return { input, matched: candidates[0], candidates: [] }
  if (candidates.length > 1) return { input, matched: null, candidates } // ambiguous — human picks
  return { input, matched: null, candidates: [] } // no match at all — human enters manually
```

[เปิด Source Code ต้นฉบับ — engines/material-resolver.ts L31–46](engines/material-resolver.ts#L31-L46)

<a id="engine-06"></a>
#### ค้นหาแหล่งวัสดุ
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-4)



- **รับเข้า:** พิกัดและประเภทวัสดุ
- **ประมวลผล:** ค้นหาแหล่งที่ใกล้ที่สุดด้วย Haversine
- **ส่งออก:** แหล่งวัสดุ ระยะทาง


<p align="center"><img src="docs/assets/diagrams/dnaos-09.svg" alt="พิกัดและประเภทวัสดุ · findNearestPit · แหล่งวัสดุ ระยะทาง" width="520"></p>

```typescript
  return {
    distance_km: nearest?.distance_km ?? 0,
    nearest_pit: nearest,
    audit: audit("distance.nearest_pit", { lat, lng, materialTypeId }, { formula: "haversine, no minimum floor" }, { nearest, pits_checked: pits?.length ?? 0 }),
```

[เปิด Source Code ต้นฉบับ — engines/distance.ts L74–77](engines/distance.ts#L74-L77)

<a id="engine-07"></a>
#### ระยะทาง
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-4)



- **รับเข้า:** พิกัดต้นทางและปลายทาง
- **ประมวลผล:** คำนวณระยะทางบนผิวโลก ไม่ใช่ระยะทางถนน
- **ส่งออก:** ระยะทางกิโลเมตร


<p align="center"><img src="docs/assets/diagrams/dnaos-10.svg" alt="พิกัดต้นทางและปลายทาง · haversine · ระยะทางกิโลเมตร" width="520"></p>

```typescript
export function haversine(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
```

[เปิด Source Code ต้นฉบับ — engines/distance.ts L17–25](engines/distance.ts#L17-L25)

<a id="engine-08"></a>
#### เลือกประเภทรถ
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-4)



- **รับเข้า:** ระยะทางกิโลเมตร
- **ประมวลผล:** เลือกประเภทรถตามเกณฑ์ระยะทาง
- **ส่งออก:** ประเภทรถ สเปก เหตุผล


<p align="center"><img src="docs/assets/diagrams/dnaos-11.svg" alt="ระยะทางกิโลเมตร · selectVehicle · ประเภทรถ สเปก เหตุผล" width="520"></p>

```typescript
export function selectVehicle(input: VehicleSelectorInput): VehicleSelectorResult {
  let type: "รถหกล้อ" | "รถสิบล้อ" | "รถพ่วง";
  let reason: string;

  if (input.distance_km <= 30) {
    type = "รถหกล้อ";
    reason = `ระยะ ${input.distance_km} กม. (≤30) — รถเล็กคล่องตัวกว่า ได้ปริมาณต่อเวลามากกว่า`;
  } else if (input.distance_km <= 100) {
    type = "รถสิบล้อ";
    reason = `ระยะ ${input.distance_km} กม. (31–100) — สมดุลระหว่างความจุและค่าน้ำมัน`;
  } else {
    type = "รถพ่วง";
    reason = `ระยะ ${input.distance_km} กม. (>100) — รถใหญ่ลดต้นทุนต่อคิวในระยะไกล`;
  }

  const spec = SPECS[type];
  const rules = { distance_km: input.distance_km, thresholds: "≤30: หกล้อ, 31-100: สิบล้อ, >100: พ่วง" };

  return {
    recommended_type: type,
    spec,
    reason,
    audit: audit("vehicle-selector", input, rules, { recommended_type: type }),
```

[เปิด Source Code ต้นฉบับ — engines/vehicle-selector.ts L29–51](engines/vehicle-selector.ts#L29-L51)

<a id="engine-09"></a>
#### ความจุรถ
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-4)



- **รับเข้า:** ปริมาณวัสดุ ประเภทรถ (ถ้ามี)
- **ประมวลผล:** หารปริมาณด้วยความจุแล้วปัดขึ้น
- **ส่งออก:** ความจุรถ จำนวนเที่ยว


<p align="center"><img src="docs/assets/diagrams/dnaos-12.svg" alt="ปริมาณวัสดุ ประเภทรถ (ถ้ามี) · calcCapacity · ความจุรถ จำนวนเที่ยว" width="520"></p>

```typescript
  const trips = Math.ceil(input.quantity / capacity);

  const rules = { vehicle_capacity_cubic: capacity, source, formula: "ceil(quantity / capacity)" };

  return {
    vehicle_capacity: capacity,
    trips_required: trips,
    audit: audit("capacity", input, rules, { trips_required: trips }),
```

[เปิด Source Code ต้นฉบับ — engines/capacity.ts L48–55](engines/capacity.ts#L48-L55)

<a id="engine-10"></a>
#### น้ำมัน
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-4)



- **รับเข้า:** ระยะทางขาเดียว จำนวนเที่ยว ประเภทรถ (ถ้ามี)
- **ประมวลผล:** ระยะทางไปกลับหารอัตราสิ้นเปลือง คูณราคาน้ำมันและจำนวนเที่ยว
- **ส่งออก:** ลิตรต่อเที่ยว ต้นทุนต่อเที่ยว ต้นทุนรวม

ตรวจความสดของราคาน้ำมันก่อนคำนวณ: `assertNotStale([fuelPriceVerified]);` ([Source](engines/fuel.ts#L21-L34))


<p align="center"><img src="docs/assets/diagrams/dnaos-13.svg" alt="ระยะทางขาเดียว จำนวนเที่ยว ประเภทรถ (ถ้ามี) · calcFuel · ลิตรต่อเที่ยว ต้นทุนต่อเที่ยว ต้นทุนรวม" width="520"></p>

```typescript
  const roundTripKm = input.distance_km * 2;
  const litersPerTrip = roundTripKm / consumptionRate;
  const costPerTrip = litersPerTrip * fuelPrice;
  const totalCost = costPerTrip * input.trips;

  const rules = {
    fuel_price_per_liter: fuelPrice,
    fuel_price_refreshed_at: fuelPriceVerified.refreshed_at ?? "unknown",
    consumption_rate_km_per_liter: consumptionRate,
    formula: "(distance*2/rate)*price",
  };

  return {
    fuel_liters_per_trip: parseFloat(litersPerTrip.toFixed(2)),
    fuel_cost_per_trip: parseFloat(costPerTrip.toFixed(2)),
    total_fuel_cost: parseFloat(totalCost.toFixed(2)),
    audit: audit("fuel", input, rules, { fuel_liters_per_trip: litersPerTrip, fuel_cost_per_trip: costPerTrip, total_fuel_cost: totalCost }),
```

[เปิด Source Code ต้นฉบับ — engines/fuel.ts L59–75](engines/fuel.ts#L59-L75)

<a id="engine-11"></a>
#### ต้นทุน
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-4)



- **รับเข้า:** ปริมาณ ระยะทาง จำนวนเที่ยว ประเภทวัสดุ แหล่งผลิต ประเภทรถ
- **ประมวลผล:** ตรวจราคาวัสดุ คูณปริมาณ แล้วบวกต้นทุนน้ำมัน
- **ส่งออก:** ต้นทุนวัสดุ ราคาต่อหน่วย ค่าน้ำมัน ต้นทุนรวม


<p align="center"><img src="docs/assets/diagrams/dnaos-14.svg" alt="ปริมาณ ระยะทาง จำนวนเที่ยว ประเภทวัสดุ แหล่งผลิต ประเภทรถ · calcCost · ต้นทุนวัสดุ ราคาต่อหน่วย ค่าน้ำมัน ต้นทุนรวม" width="520"></p>

```typescript
  assertAllKnown([materialVerified]);

  const materialCost = input.quantity * materialPrice;

  const fuel = await calcFuel({
    distance_km: input.distance_km,
    trips: input.trips,
    vehicle_type_id: input.vehicle_type_id,
  });

  const totalCost = materialCost + fuel.total_fuel_cost;

  const rules = {
    material_price_per_unit: materialPrice,
    formula: "(qty * material_price) + fuel_cost — real GPS distance x real pump fuel price, no fixed driver-wage constant (owner correction, 2026-07-25)",
  };

  return {
    material_cost: parseFloat(materialCost.toFixed(2)),
    material_unit_price: materialPrice,
    fuel_cost: fuel.total_fuel_cost,
    total_cost: parseFloat(totalCost.toFixed(2)),
    audit: audit("cost", input, rules, { material_cost: materialCost, fuel_cost: fuel.total_fuel_cost, total_cost: totalCost }),
```

[เปิด Source Code ต้นฉบับ — engines/cost.ts L58–80](engines/cost.ts#L58-L80)

<a id="engine-12"></a>
#### เสนอราคาวัสดุ
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-4)



- **รับเข้า:** ชื่อวัสดุ ปริมาณ พิกัด
- **ประมวลผล:** ค้นหาวัสดุและราคาจากแหล่ง คูณปริมาณ ไม่รวมขนส่ง
- **ส่งออก:** ราคาต่อหน่วย หน่วย แหล่ง ระยะทาง ข้อความผล


<p align="center"><img src="docs/assets/diagrams/dnaos-15.svg" alt="ชื่อวัสดุ ปริมาณ พิกัด · tryQuoteMaterialPrice · ราคาต่อหน่วย หน่วย แหล่ง ระยะทาง ข้อความผล" width="520"></p>

```typescript
  const total = unitPrice * quantity;

  return {
    ok: true,
    text: `${material.name} ที่บ่อ "${nearest_pit.name}" (ห่างประมาณ ${nearest_pit.distance_km.toFixed(1)} กม.) ราคา ${unitPrice.toLocaleString()} บาท/คิว รวม ${quantity} คิว = ${total.toLocaleString()} บาท (ยังไม่รวมค่าขนส่งครับ)`,
    materialName: material.name,
    unitPrice,
    quantityUnit: "คิว",
    pitProfileId: nearest_pit.id,
    distanceKm: nearest_pit.distance_km,
```

[เปิด Source Code ต้นฉบับ — engines/quote-price.ts L89–98](engines/quote-price.ts#L89-L98)

<a id="engine-13"></a>
#### บันทึกราคาวัสดุ
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-4)



- **รับเข้า:** แหล่งผลิต วัสดุ ราคา ผู้ดำเนินการ อำนาจ หลักฐาน
- **ประมวลผล:** บันทึกการเปลี่ยนราคาโดยกลไก atomic ที่กำหนด
- **ส่งออก:** สถานะเปลี่ยนราคา เลขรายการ ราคาเดิม


<p align="center"><img src="docs/assets/diagrams/dnaos-16.svg" alt="แหล่งผลิต วัสดุ ราคา ผู้ดำเนินการ อำนาจ หลักฐาน · ApplyPriceAtomicInput / ApplyPriceAtomicResult · สถานะเปลี่ยนราคา เลขรายการ ราคาเดิม" width="520"></p>

```typescript
export interface ApplyPriceAtomicInput {
  pit_profile_id: string;
  material_type_id: string;
  price: number;
  actor: string;
  actor_profile_id: string;
  authority: Record<string, unknown>;
  evidence: Record<string, unknown>;
}

export interface ApplyPriceAtomicResult {
  changed: boolean;
  price_id: string;
  audit_id: string | null;
  previous_price: number | null;
}
```

[เปิด Source Code ต้นฉบับ — engines/canonical/material-price-write.ts L99–114](engines/canonical/material-price-write.ts#L99-L114)

<a id="engine-14"></a>
#### ราคาขาย
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-4)



- **รับเข้า:** ต้นทุนรวม ต้นทุนวัสดุ ค่าน้ำมัน จำนวนเที่ยว ความเร่งด่วน
- **ประมวลผล:** คิดค่าสึกหรอ ส่วนเพิ่ม ค่าบริการ ค่าด่วน และ VAT ตามสูตรในไฟล์
- **ส่งออก:** ราคาก่อน VAT ราคาขาย กำไร ค่าบริการ ราคาต่อเที่ยว


<p align="center"><img src="docs/assets/diagrams/dnaos-17.svg" alt="ต้นทุนรวม ต้นทุนวัสดุ ค่าน้ำมัน จำนวนเที่ยว ความเร่งด่วน · calcPricing · ราคาก่อน VAT ราคาขาย กำไร ค่าบริการ ราคาต่อเที่ยว" width="520"></p>

```typescript
  const totalWithWear = input.total_cost + wearCost;
  const markup = totalWithWear * (markupPercent / 100);
  const systemFee = totalWithWear * (systemFeePercent / 100);
  const urgentFee = input.is_urgent ? totalWithWear * (urgentFeePercent / 100) : 0;
  const profit = markup - systemFee;

  const sellingExVAT = totalWithWear + markup + urgentFee;
  const vat = sellingExVAT * 0.07;
  const sellingPrice = sellingExVAT + vat;
  const pricePerTrip = input.trips > 0 ? sellingPrice / input.trips : sellingPrice;
```

[เปิด Source Code ต้นฉบับ — engines/pricing.ts L38–47](engines/pricing.ts#L38-L47)

<a id="engine-15"></a>
#### บันทึกการใช้ทรัพยากร
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-4)



- **รับเข้า:** แหล่งเหตุการณ์ ทรัพยากร งาน เวลาเริ่ม ชั่วโมง หลักฐาน ผู้ดำเนินการ
- **ประมวลผล:** คำนวณราคาตามอัตราทรัพยากร ตรวจรายการซ้ำ
- **ส่งออก:** เลขธุรกรรม สถานะซ้ำ ต้นทุนและราคาต่อหน่วย ต้นทุนรวม


<p align="center"><img src="docs/assets/diagrams/dnaos-18.svg" alt="แหล่งเหตุการณ์ ทรัพยากร งาน เวลาเริ่ม ชั่วโมง หลักฐาน ผู้ดำเนินการ · recordResourceTransaction · เลขธุรกรรม สถานะซ้ำ ต้นทุนและราคาต่อหน่วย ต้นทุนรวม" width="520"></p>

```typescript
export interface ResourceTransactionResult {
  resource_transaction_id: string;
  duplicate: boolean;
  unit_cost: number;
  unit_price: number;
  fuel_price_reference: number;
  gross_cost: number;
}

export interface MachineryRatesConfig {
  base_rate_per_hour: number;
  fuel_consumption_lph: number;
  markup_margin: number;
```

[เปิด Source Code ต้นฉบับ — engines/canonical/resource-transaction-write.ts L49–61](engines/canonical/resource-transaction-write.ts#L49-L61)


---

<a id="nav-concept-5"></a>
### [4. เวลา การไหล และการสะท้อนกลับ](engines/time.ts#L15-L31)
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept)

**นำทางในหัวข้อนี้:** [เวลา](#engine-16) · [ชั่วโมงเครื่องจักร](#engine-17) · [รับการเคลื่อนไหวสต็อก](#engine-18) · [เปิดงานรถ](#engine-19) · [ติดตามรถ](#engine-20)



**Time, Velocity, Flow & Feedback Loop**

เวลาเป็นองค์ประกอบที่มีความสัมพันธ์กับทุกเหตุการณ์

ระยะเวลาระหว่างการสร้างเหตุและการปรากฏผลทำให้มนุษย์อาจมองไม่เห็นความสัมพันธ์ระหว่างสิ่งที่ตนเองเคยกระทำกับสิ่งที่กำลังเกิดขึ้นในปัจจุบัน

ในโลกธุรกิจ เวลาที่สูญเสียไปกับการค้นหาข้อมูล การเจรจา การขนส่ง การจัดทำเอกสาร การติดตามหนี้ และการรอคอยการตัดสินใจ ล้วนเกี่ยวข้องกับต้นทุนและการไหลของทรัพยากร

เมื่อระยะเวลาของกระบวนการเปลี่ยน ความเร็วในการดำเนินงานก็เปลี่ยน เมื่อความเร็วเปลี่ยน การหมุนเวียนของเงินและทรัพยากรก็สามารถเปลี่ยนตามไปด้วย

ผลลัพธ์ของเหตุการณ์หนึ่งจึงไม่ได้เป็นเพียงจุดสิ้นสุด แต่สามารถกลายเป็นปัจจัยของเหตุการณ์ถัดไป

นี่คือความหมายที่ผมเชื่อมโยงเข้ากับ Feedback Loop, Closed-loop System และ Infinity Loop

ความต้องการสร้างการดำเนินงาน การดำเนินงานสร้างผลลัพธ์ ผลลัพธ์เปลี่ยนความต้องการ และความต้องการสร้างการดำเนินงานครั้งใหม่

แต่การทำให้วงจรนี้เคลื่อนตัวเร็วขึ้นโดยไม่มีข้อจำกัด อาจทำให้ผลกระทบที่ไม่พึงประสงค์ขยายตัวเร็วขึ้นด้วยเช่นกัน

**เส้นทางเชื่อมแนวคิดสู่ระบบ:** [Time Engine](engines/time.ts#L15-L31) · [Runtime Events](core/runtime/engine.ts#L109-L124) · [Trace / Replay](core/runtime/trace.ts#L175-L225) · [Cognitive Reflection](cognitive/reflection/engine.ts#L41) · [Evaluation](cognitive/evaluation/engine.ts#L41)

Time Engine คำนวณเวลาจากระยะทาง ความเร็ว จำนวนเที่ยว และเวลาขนถ่าย ส่วนการทบทวนและบันทึกเหตุการณ์เป็นกลไกที่สัมพันธ์กับแนวคิด Feedback; ไม่ได้หมายความว่ามีวงจรเพิ่มรายรับไม่สิ้นสุดหรือเวลาถูกคิดเป็นเงินในทุกเส้นทางราคา





**การประมวลผลในหัวข้อนี้ — ข้อมูลรับเข้า วิธีทำงาน และผลส่งออก**

<a id="engine-16"></a>
#### เวลา
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-5)



- **รับเข้า:** ระยะทางขาเดียว จำนวนเที่ยว
- **ประมวลผล:** หารระยะทางด้วยความเร็ว คูณสอง บวกเวลาขนถ่าย แล้วคูณจำนวนเที่ยว
- **ส่งออก:** ชั่วโมงต่อเที่ยว ชั่วโมงรวม


<p align="center"><img src="docs/assets/diagrams/dnaos-19.svg" alt="ระยะทางขาเดียว จำนวนเที่ยว · calcTime · ชั่วโมงต่อเที่ยว ชั่วโมงรวม" width="520"></p>

```typescript
  const driveHours = input.distance_km / avgSpeed;
  const loadHours = loadUnloadMin / 60;
  const roundTrip = (driveHours * 2) + loadHours;
  const total = roundTrip * input.trips;

  const rules = { avg_speed_kmh: avgSpeed, load_unload_minutes: loadUnloadMin, formula: "(distance/speed)*2 + load_time" };

  return {
    hours_per_trip: parseFloat(roundTrip.toFixed(2)),
    total_hours: parseFloat(total.toFixed(2)),
    audit: audit("time", input, rules, { hours_per_trip: roundTrip, total_hours: total }),
```

[เปิด Source Code ต้นฉบับ — engines/time.ts L20–30](engines/time.ts#L20-L30)

<a id="engine-17"></a>
#### ชั่วโมงเครื่องจักร
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-5)

**นำทางในหัวข้อนี้:** [เครื่องจักรจริง: GPS / SIM / Relay / Telemetry และการซ่อมบำรุง](#equipment-gps-relay)



- **รับเข้า:** สัญญาณก่อนหน้าและปัจจุบัน พร้อมเวลาและสถานะเครื่องยนต์
- **ประมวลผล:** หาผลต่างเวลาเมื่อเข้าเงื่อนไขและจำกัดช่วงห่างสูงสุด
- **ส่งออก:** ชั่วโมงที่เพิ่มและค่าก่อนจำกัด


<p align="center"><img src="docs/assets/diagrams/dnaos-20.svg" alt="สัญญาณก่อนหน้าและปัจจุบัน พร้อมเวลาและสถานะเครื่องยนต์ · computeEngineHoursDelta · ชั่วโมงที่เพิ่มและค่าก่อนจำกัด" width="520"></p>

```typescript
export function computeEngineHoursDelta(previous: TelemetryPing | null, incoming: TelemetryPing): EngineHoursDelta {
  if (!previous || !previous.engineRunning || !incoming.engineRunning) {
    return { deltaHours: 0, cappedFromHours: null }
  }

  const prevMs = new Date(previous.recordedAt).getTime()
  const curMs = new Date(incoming.recordedAt).getTime()
  if (!Number.isFinite(prevMs) || !Number.isFinite(curMs) || curMs <= prevMs) {
    // Out-of-order or malformed timestamp — never subtract hours or trust
    // a negative/zero delta as real running time.
    return { deltaHours: 0, cappedFromHours: null }
  }

  const rawHours = (curMs - prevMs) / (1000 * 60 * 60)
  if (rawHours > MAX_GAP_HOURS) {
    return { deltaHours: MAX_GAP_HOURS, cappedFromHours: rawHours }
  }
  return { deltaHours: rawHours, cappedFromHours: null }
```

[เปิด Source Code ต้นฉบับ — engines/equipment/engine-hours.ts L42–59](engines/equipment/engine-hours.ts#L42-L59)

<a id="equipment-gps-relay"></a>

##### เครื่องจักรจริง: GPS / SIM / Relay / Telemetry และการซ่อมบำรุง
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#engine-17)

**นำทางในหัวข้อนี้:** [ทะเบียน Source Code เครื่องจักร](#nav-equipment-source) · [งานติดตั้งและคู่มือ](#nav-equipment-install)



แนวคิดผู้ก่อตั้ง: การสร้างเครื่องยนต์ประมวลผลเป็นคนละชั้นกับการประดิษฐ์และติดตั้งฮาร์ดแวร์จริง ระบบรับสัญญาณจากเครื่องจักรทางกายภาพผ่านอุปกรณ์ GPS/Relay และเครือข่ายโทรศัพท์มือถือ แล้วแปลงเป็นข้อมูล เวลา สถานะ และเหตุการณ์สำหรับการประมวลผล ในทิศทางกลับกัน ระบบกำหนดสิทธิ์และส่งคำสั่งผ่านช่องทางสื่อสารของอุปกรณ์ ไม่ใช่ให้ AI ควบคุมวงจรไฟฟ้าโดยตรง งานต่อจากการออกแบบเครื่องยนต์คือการติดตั้งอุปกรณ์จริง กำหนดรหัสและรูปแบบสัญญาณให้ตรงกับอุปกรณ์ตามคู่มือผู้ผลิต และรับข้อมูลจากการใช้งานจริง

<p align="center"><img src="docs/assets/diagrams/dnaos-21.svg" alt="เครื่องจักรจริง + GPS/Relay + SIM · ผู้ให้บริการสื่อสาร / ตัวแปลงสัญญาณ · Telemetry API · บันทึกสัญญาณตาม IMEI · Engine Hours · ชั่วโมงสะสม · Maintenance Engine · ใบงานและผลการควบคุม · ผู้มีสิทธิ์ / LINE · กำหนดสิทธิ์ต่อเครื่องจักร · Relay Command" width="740"></p>

เส้นทึบแสดงการเรียกหรือการใช้ข้อมูลที่ปรากฏในโค้ด เส้นประแสดงจุดประสานระหว่างช่องทางสื่อสาร ฮาร์ดแวร์ และคำสั่งตามแนวคิดเดิม การตอบรับจากผู้ให้บริการส่งข้อความและการเกิดผลที่เครื่องจักรเป็นข้อมูลคนละประเภท

<a id="nav-equipment-source"></a>

**ทะเบียนตำแหน่ง Source Code ของกลไกเดิม**

| ความสามารถ | รับเข้า → ประมวลผล → ส่งออก | ต้นทาง |
|---|---|---|
| ลงทะเบียนเครื่องจักร | รหัสทรัพยากร ชื่อ SIM IMEI ข้อมูลกล่อง → บันทึกและอ้างอิงเครื่องจักร → รายการเครื่องจักรและสิทธิ์ | [Equipment API](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/equipment/route.ts#L19-L79) |
| หน้าควบคุมและจัดการเครื่องจักร | รายการเครื่องจักร ผู้ติดต่อ สิทธิ์ ใบงาน → แสดงสถานะและข้อมูลประกอบ → หน้าจัดการ | [Equipment Page](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/admin/equipment/page.tsx#L46-L258) |
| สิทธิ์คนขับและ LINE | บัญชี LINE เครื่องจักร สถานะสิทธิ์ → บันทึกความสัมพันธ์คนขับต่อเครื่องจักรและปรับ Rich Menu → สิทธิ์ที่กำหนด | [Permission API](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/equipment/toggle-permission/route.ts#L61-L111) · [LINE Rich Menu](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/registry/line-richmenu.ts#L30) |
| รับคำขอควบคุม | ผู้กระทำ เครื่องจักร สิทธิ์ → ตรวจสิทธิ์และส่งต่อไปยังเครื่องยนต์ Relay → ผลการส่งคำสั่ง | [Trigger Start](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/equipment/trigger-start/route.ts#L25-L61) |
| เครื่องยนต์ส่งคำสั่ง Relay | การกระทำและข้อมูลอุปกรณ์ → สร้างข้อความตามสัญญาการสื่อสารและส่งผ่าน SMS Gateway → ผลตอบกลับของผู้ให้บริการ | [Relay Command](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/engines/equipment/relay-command.ts#L19-L54) |
| รับสัญญาณเครื่องจักร | IMEI ค่าแรงดันไฟฟ้า เวลาที่บันทึก → ระบุเครื่องจักร บันทึกสัญญาณและเรียก Engine Hours → สถานะและชั่วโมงที่เพิ่ม | [Telemetry API](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/internal/equipment/telemetry/route.ts#L25-L90) |
| ประมวลผลเวลา | สัญญาณก่อนหน้าและปัจจุบัน → คำนวณช่วงเวลาทำงานตามเกณฑ์เดิม → ชั่วโมงสะสม | [Engine Hours](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/engines/equipment/engine-hours.ts#L25-L126) |
| การซ่อมบำรุง | ชั่วโมงสะสมและสถานะใบงาน → ตรวจรอบซ่อมบำรุงตามเวลาที่กำหนด → เปิดใบงานและส่งคำขอควบคุมตามกติกา | [Maintenance Cron](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/supabase/functions/equipment-maintenance-cron/index.ts#L34-L152) |
| สะพานคำสั่งควบคุม | คำขอจากงานซ่อมบำรุง → เรียก Relay Engine เดิม → ผลการส่งคำสั่ง | [Internal Lock Bridge](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/internal/equipment/lock-command/route.ts#L26-L66) |
| ใบงานซ่อมบำรุง | รายการเครื่องจักรและใบงาน → อ่านสถานะงาน → แสดงรายการ | [Maintenance Tickets](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/equipment/maintenance-tickets/route.ts#L17-L29) |
| ปิดใบงาน | ใบงานที่ได้รับอนุญาต → บันทึกการปิดงาน เริ่มรอบชั่วโมงใหม่ และประมวลผลคำขอควบคุมที่เกี่ยวข้อง → สถานะใบงาน | [Close Ticket](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/equipment/maintenance-tickets/[id]/close/route.ts#L20-L80) |

<a id="nav-equipment-install"></a>

**จุดอ้างอิงสำหรับงานติดตั้งและคู่มือพัฒนาภายหลัง:** [หน้าจัดการอุปกรณ์](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/admin/equipment/page.tsx#L197-L258) · [ตัวอย่างการตั้งค่าการเชื่อมต่อ](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/.env.local.example#L90-L109) · [ตัวแปลงคำสั่งและช่องทางสื่อสาร](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/engines/equipment/relay-command.ts) · [สัญญาข้อมูลรับเข้า](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/internal/equipment/telemetry/route.ts). อุปกรณ์ที่ระบุในโค้ดคือ GPSDD GDD070 การกำหนดโปรโตคอลจริงและการติดตั้งอ้างคู่มือผู้ผลิตและการปฏิบัติงานของผู้ชำนาญด้านเครื่องจักร ไม่ใช้คำสั่งตัวอย่างแทนคู่มือฮาร์ดแวร์จริง เอกสารเดิมชื่อ `docs/equipment-maintenance-lock-module.md` ถูกอ้างถึงในคอมเมนต์ของโค้ด แต่ไม่พบไฟล์ในสองสาขาที่ตรวจ จึงไม่ได้สร้างลิงก์เสียหรือแต่งเนื้อหาคู่มือขึ้นแทน

**ตำแหน่งสัมพันธ์กับแนวคิดเดิม:** หัวข้อ 1 การสร้างเหตุและบันทึกเหตุการณ์ — สัญญาณที่เข้ามาและผลการกระทำ; หัวข้อ 3 มวล พลังงาน และทรัพยากร — เครื่องจักรเป็นทรัพยากร; หัวข้อ 4 เวลาและการไหล — ชั่วโมงเครื่องยนต์และรอบซ่อมบำรุง; หัวข้อ 5 การเฝ้ามอง — การรับสัญญาณกลับ; หัวข้อ 6 กฎและอำนาจ — สิทธิ์ของคนขับและผู้ควบคุม; หัวข้อ 8.2 — คำสั่งและการกระทำ; หัวข้อ 8.5 — เอกสารที่อ้างเหตุการณ์จริง เมื่อผู้ก่อตั้งกำหนดความหมายของเหตุการณ์ สามารถนำหลักฐานจากกลไกเหล่านี้มาเชื่อมกับ [Event Bus เดิม](engines/integration-gateway/event-bus/bus.ts#L31-L49) โดยแยกคำขอ ผลส่งคำสั่ง และสัญญาณตอบกลับ ไม่ถือว่าทุกเส้นทางเรียก Event Bus อยู่แล้ว

ชุดลิงก์การพัฒนานี้ชี้ไปที่สาขา `release/reconciliation-20261211` เพื่อให้ตรงกับ Source Code ที่อ่าน ไม่เพิ่มเครื่องยนต์ใหม่ ไม่แก้กลไกเดิม ไม่เปลี่ยนค่าควบคุม และไม่ส่งคำสั่งไปยังเครื่องจักร

<a id="engine-18"></a>
#### รับการเคลื่อนไหวสต็อก
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-5)



- **รับเข้า:** รหัสสินค้า คลัง ปริมาณเปลี่ยน หน่วย เวลา เอกสาร คีย์กันซ้ำ
- **ประมวลผล:** ตรวจข้อมูลและส่งคำสั่งบันทึกการเคลื่อนไหว
- **ส่งออก:** ผลตอบกลับการบันทึก


<p align="center"><img src="docs/assets/diagrams/dnaos-22.svg" alt="รหัสสินค้า คลัง ปริมาณเปลี่ยน หน่วย เวลา เอกสาร คีย์กันซ้ำ · stock.movement.recorded · ผลตอบกลับการบันทึก" width="520"></p>

```typescript
    const { response, data } = await callServiceRpc<Record<string, unknown>>(env, "ingest_stock_movement_for_adapter", {
      p_request_id: principal.requestId,
      p_adapter_id: principal.adapterId,
      p_api_token: principal.apiToken,
      p_idempotency_key: input.idempotency_key,
      p_external_entry_key: input.external_entry_key,
      p_external_item_code: input.item_code,
      p_external_warehouse_key: input.warehouse_key,
      p_quantity_delta: input.quantity_delta,
      p_stock_uom: input.stock_uom,
      p_occurred_at: input.occurred_at,
      p_source_document_key: input.source_document_key,
    });
```

[เปิด Source Code ต้นฉบับ — workers/stock-ingest/index.ts L89–101](workers/stock-ingest/index.ts#L89-L101)

<a id="engine-19"></a>
#### เปิดงานรถ
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-5)



- **รับเข้า:** เลขคำสั่งซื้อ
- **ประมวลผล:** ตรวจ PAID และงานที่ยังเปิดอยู่
- **ส่งออก:** ผลเปิดงาน เลขงาน หรือเหตุผล


<p align="center"><img src="docs/assets/diagrams/dnaos-23.svg" alt="เลขคำสั่งซื้อ · dispatchOrder · ผลเปิดงาน เลขงาน หรือเหตุผล" width="520"></p>

```typescript
  // 2. Only a paid order has a truck. Not an error: an unpaid order is simply
  //    not dispatchable yet.
  const status = typeof order.status === "string" ? order.status : "";
  if (status !== "PAID") {
    return { dispatched: false, reason: `order status ${status} is not PAID` };
  }

  // 3. One dedicated truck per order. A job that has not reached DELIVERED is
  //    still in flight, so there is nothing to dispatch.
  const { data: activeJobs, error: jobsError } = await db
    .from("truck_jobs")
    .select("id")
    .eq("order_id", orderId)
    .neq("current_status", "DELIVERED")
    .limit(1);

  if (jobsError) {
    throw new Error(
      `order-dispatcher: failed to read truck_jobs for order ${orderId}: ${jobsError.message}`,
    );
  }

  const existing = (activeJobs ?? [])[0];
  if (existing) {
    return {
      dispatched: false,
      jobId: String(existing.id),
      reason: "already dispatched",
    };
  }

  // 4. Open the stream. broadcastJob writes the job at BROADCASTED and logs
  //    JOB_BROADCASTED as actor "system".
  const job = await broadcastJob(orderId, { db });

  return { dispatched: true, jobId: job.id };
```

[เปิด Source Code ต้นฉบับ — engines/integration-gateway/workers/order-dispatcher.ts L98–133](engines/integration-gateway/workers/order-dispatcher.ts#L98-L133)

<a id="engine-20"></a>
#### ติดตามรถ
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-5)



- **รับเข้า:** งาน สถานะใหม่ ผู้ดำเนินการ
- **ประมวลผล:** ตรวจลำดับสถานะที่อนุญาต
- **ส่งออก:** สถานะงานที่ปรับและเหตุการณ์


<p align="center"><img src="docs/assets/diagrams/dnaos-24.svg" alt="งาน สถานะใหม่ ผู้ดำเนินการ · updateJobStatus · สถานะงานที่ปรับและเหตุการณ์" width="520"></p>

```typescript
const NEXT_STATUS: Record<TruckJobStatus, TruckJobStatus | null> = {
  BROADCASTED: "ACCEPTED",
  ACCEPTED: "EN_ROUTE_TO_PICKUP",
  EN_ROUTE_TO_PICKUP: "PICKED_UP",
  PICKED_UP: "EN_ROUTE_TO_CUSTOMER",
  EN_ROUTE_TO_CUSTOMER: "AT_SITE",
  AT_SITE: "DELIVERED",
  DELIVERED: null,
};
```

[เปิด Source Code ต้นฉบับ — engines/integration-gateway/workers/truck-tracker.ts L42–50](engines/integration-gateway/workers/truck-tracker.ts#L42-L50)


---

<a id="nav-concept-6"></a>
### [5. ผู้สังเกตการณ์ และการเฝ้าระวังผู้สังเกตการณ์](core/runtime/self-awareness.ts#L375-L496)
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept)

**นำทางในหัวข้อนี้:** [ผู้สังเกตการณ์ → ตรวจสอบย้อนกลับ](#nav-observer-flow) · [ยืนยันส่งมอบ](#engine-21)



**The Observer, Observation & Self-Observation**

ผมเคยมองแนวคิดเรื่องผู้สังเกตการณ์ในฟิสิกส์ควอนตัมเป็นอุปมาของการมองระบบจากภาพรวม แทนการมองเพียงเหตุการณ์ที่ตัวเองกำลังดำเนินการอยู่

เมื่อมองเห็นโครงสร้างการไหล ผมสามารถพิจารณาได้ว่าทรัพยากรกำลังเคลื่อนตัวไปในทิศทางใด จุดใดเกิดการสูญเสีย จุดใดเกิดข้อจำกัด และองค์ประกอบใดมีความสัมพันธ์ต่อกัน

แต่การเป็นผู้สังเกตการณ์ไม่ได้ทำให้ผมปราศจากความโลภ ความลำเอียง หรือความต้องการส่วนตัว

หากผู้สังเกตการณ์มีอำนาจควบคุมโครงสร้างทั้งหมด ผู้สังเกตการณ์เองก็สามารถกลายเป็นผู้สร้างผลกระทบที่ใหญ่ที่สุดได้เช่นกัน

ผมจึงต้องย้อนกลับมาเฝ้าระวังความคิดของผู้สังเกตการณ์ ซึ่งก็คือตัวผมเอง

จาก Observation จึงนำมาสู่ Self-Observation

จากความต้องการควบคุมการไหลของทรัพยากร จึงนำมาสู่ความจำเป็นในการกำหนดข้อจำกัดของผู้ที่มีอำนาจควบคุมทรัพยากรเหล่านั้น

**เส้นทางเชื่อมแนวคิดสู่ระบบ:** [Self-Awareness / Diagnosis](core/runtime/self-awareness.ts#L375-L496) · [Existence / Known Mistakes](registry/existence.json#L3-L5) · [Core Learning / Rule 100](registry/CONSTITUTION.json#L229-L230) · [Config Audit Trail](core/config-loader.ts#L82-L99) · [Runtime Trace](core/runtime/trace.ts#L122-L175)


<a id="nav-observer-flow"></a>

**ผู้สังเกตการณ์ → ตรวจสอบย้อนกลับ — เส้นทางปฏิบัติและหลักฐาน**

การสังเกตสถานะและเก็บ trace ช่วยตรวจเหตุ; ทะเบียนบทเรียนแยกการตรวจด้วยกลไกจริงจาก manual detection. ไม่อนุญาต AI แก้กฎเอง.

<p align="center"><img src="docs/assets/diagrams/dnaos-25.svg" alt="Execution event · Trace · ตรวจสาเหตุ · บทเรียนในทะเบียนเดิม" width="520"></p>

```typescript
export function addStep(traceId: string, step: Omit<TraceStep, "seq" | "timestamp">): void {
  const trace = traceStore.get(traceId);
  if (!trace) return;

  trace.steps.push({
    ...step,
    seq: trace.steps.length + 1,
    timestamp: new Date().toISOString(),
  });
}
```

ที่มา: [core/runtime/trace.ts L141–150](core/runtime/trace.ts#L141-L150)

**ขอบเขตหลักฐาน:** [existence.json](registry/existence.json); [DNA-000215](registry/CHANGELOG.json#L3486) (2026-10-11) ตัวอย่าง handler ขาด declaration จึงถูกปฏิเสธ.


**การประมวลผลในหัวข้อนี้ — ข้อมูลรับเข้า วิธีทำงาน และผลส่งออก**

<a id="engine-21"></a>
#### ยืนยันส่งมอบ
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-6)



- **รับเข้า:** เลขจอง เอกสาร เวลาสร้างเอกสาร เวลาถึง เวลาเกิดเหตุ คีย์กันซ้ำ
- **ประมวลผล:** ส่งคำสั่งยืนยันการส่งมอบ
- **ส่งออก:** ผลตอบกลับการยืนยัน


<p align="center"><img src="docs/assets/diagrams/dnaos-26.svg" alt="เลขจอง เอกสาร เวลาสร้างเอกสาร เวลาถึง เวลาเกิดเหตุ คีย์กันซ้ำ · fulfillment.delivery.confirmed · ผลตอบกลับการยืนยัน" width="520"></p>

```typescript
    const { response, data } = await callServiceRpc<Record<string, unknown>>(env, "confirm_stock_fulfillment_for_adapter", {
      p_request_id: principal.requestId,
      p_adapter_id: principal.adapterId,
      p_api_token: principal.apiToken,
      p_reservation_id: input.reservation_id,
      p_idempotency_key: input.idempotency_key,
      p_document_reference: input.document_reference,
      p_document_created_at: input.document_created_at,
      p_arrived_at: input.arrived_at,
      p_occurred_at: input.occurred_at,
      p_received_at: receivedAt,
    });
```

[เปิด Source Code ต้นฉบับ — workers/fulfillment-ingest/index.ts L87–98](workers/fulfillment-ingest/index.ts#L87-L98)


---

<a id="nav-concept-7"></a>
### [6. กฎ กติกา อำนาจ และสภาพแวดล้อม](registry/CONSTITUTION.json#L35-L106)
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept)

**นำทางในหัวข้อนี้:** [อำนาจ → Preview → Execute](#nav-authority-flow) · [การลงทะเบียนครั้งแรกและการยืนยันตัวตนทางธุรกิจ](#nav-concept-7-1) · [ภาษี](#engine-22) · [จัดสรรยอดชำระ](#engine-23) · [เปลี่ยนสถานะธุรกรรม](#engine-24)



**Constitution, Governance, Authority & System Environment**

หากผมเป็นผู้ตัดสินใจทุกอย่างภายในระบบด้วยตัวเอง การตัดสินใจของผมย่อมมีโอกาสได้รับอิทธิพลจากความคิด ความต้องการ และผลประโยชน์ของตัวเอง

ฝ่ายหนึ่งอาจสมหวัง ขณะที่อีกฝ่ายหนึ่งผิดหวัง และผมเองอาจเลือกเข้าข้างสิ่งที่เป็นประโยชน์ต่อตัวผมโดยไม่ทันมองเห็นความลำเอียงนั้น

ผมจึงเลือกออกแบบสนามหรือสภาพแวดล้อมที่มีกฎและกติกา เพื่อให้ผู้ที่เข้ามามีส่วนร่วมสามารถใช้สิทธิ์ อำนาจ หน้าที่ และความสามารถของตนเองได้ตามเงื่อนไขร่วมกัน

โดยไม่ต้องให้ผมเข้าไปตัดสินใจแทนทุกคนในทุกเหตุการณ์

[Constitution](registry/CONSTITUTION.json) จึงเป็นกฎของสภาพแวดล้อม [Governance](registry/EXECUTION_CONTRACT.json#L36) คือการกำกับการดำเนินงานภายใต้กฎ [Authority](core/authority/resolve.ts#L107-L166) คืออำนาจที่เกิดขึ้นตามสิทธิ์และหน้าที่ และ [Contract](registry/EXECUTION_CONTRACT.json) คือข้อตกลงที่ทำให้องค์ประกอบต่าง ๆ สามารถดำเนินงานร่วมกันได้

ผู้สร้างเองก็ต้องเฝ้าระวังความคิดและการใช้อำนาจของตัวเองภายในสภาพแวดล้อมที่ตนสร้างขึ้น

นี่คือเหตุผลของการสร้างข้อจำกัด ไม่ใช่เพราะต้องการลดความสามารถของระบบ แต่เพราะความสามารถที่ปราศจากข้อจำกัดสามารถก่อให้เกิดผลกระทบต่อสิ่งอื่นได้อย่างต่อเนื่อง

**เส้นทางเชื่อมแนวคิดสู่ระบบ:** [กฎสูงสุด / Iron Rules](registry/CONSTITUTION.json#L213-L230) · [สิทธิ์จากตัวตน](engines/authority/session-scope.ts#L24-L66) · [Data Scope](core/authority/data-scope.ts#L85-L125) · [Gateway / Rule 72](gateway/actions.ts#L836-L873) · [Command Registry](registry/command-registry.json) · [Dependency Policy](registry/dependency-graph.json#L3-L61)


<a id="nav-concept-7-1"></a>
#### การลงทะเบียนครั้งแรกและการยืนยันตัวตนทางธุรกิจ
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-7)



การเข้ามามีส่วนร่วมในสภาพแวดล้อมที่มีกฎ เริ่มจากการระบุว่าใครเป็นผู้กระทำ ใครเป็นเจ้าของบัญชี และบุคคลนั้นมีสิทธิ์ผูกข้อมูลกิจการใดกับบัญชีของตน การพบชื่อบริษัทในทะเบียนสาธารณะเป็นการรับรู้ข้อมูลจากโลกจริง ไม่ใช่การมอบอำนาจให้ผู้ค้นหาเป็นเจ้าของบริษัทนั้น

ในหน้าตั้งค่าบัญชีเดิม ระบบแยกข้อมูลบุคคลออกจากข้อมูลกิจการ ผู้ใช้ที่ผ่านการยืนยันอีเมลและมีตัวตนบัญชีตรงกันสามารถค้นเลขทะเบียนนิติบุคคลจาก DBD เพื่ออ่านข้อมูลทางการประกอบการลงทะเบียน

<p align="center"><img src="docs/assets/diagrams/dnaos-27.svg" alt="ผู้ใช้เข้าสู่บัญชี · ตรวจตัวตนบัญชีและอีเมล · Account &amp; Business Registration · กรอกเลขทะเบียนนิติบุคคล 13 หลัก · Open DBD: ค้นทะเบียนสาธารณะ · ชื่อกิจการ / ที่อยู่ / สถานะ / วัตถุประสงค์ / ทุน · ผู้ใช้ตรวจและยืนยันข้อมูลบนหน้าจอ · บันทึกข้อมูลที่ผู้ใช้แจ้ง: PENDING ตามเงื่อนไข · ขอเชื่อมทะเบียนทางการ: consent + บริษัทของบัญชี · ตรวจหลักฐานตัวบุคคลและสิทธิ์ผูกกิจการ · บันทึก VERIFIED และหลักฐานต้นทางเมื่อผ่านเงื่อนไข" width="740"></p>

เส้นทางค้นทะเบียนและการยืนยันบนหน้าจอเป็นกลไกที่แยกจากการบันทึกสิทธิ์ทางกฎหมาย เส้นประหมายถึงจุดที่การเชื่อมต้องอาศัยการเชื่อมต่อหรือผลตรวจหลักฐานที่กำหนดไว้ ไม่ใช่ลำดับการเรียกที่เกิดขึ้นครบแล้ว

**รับเข้า:** บัญชีที่ยืนยันแล้ว เลขทะเบียน 13 หลัก และคำขอของผู้ใช้

```typescript
  const auth = await requireVerifiedAccount()
  if (!auth || auth instanceof Response) return auth
  const { registrationNumber: raw } = await params
  const registrationNumber = normalizeRegistrationNumber(raw)
  if (!registrationNumber) return errorResponse("INVALID_REGISTRATION_NUMBER", 400)
```

ที่มา: [API ค้นทะเบียน L13–17](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/business-intelligence/entities/[registrationNumber]/route.ts#L13-L17) · [ตรวจบัญชี L20–27](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/business-intelligence/_lib/routeAuth.ts#L20-L27)

**ประมวลผล:** ตัวเชื่อม Open DBD เรียกข้อมูลตามเลขทะเบียน แปลงข้อมูลต้นทางให้อยู่ในรูปแบบกลาง และส่งคืนชื่อภาษาไทย/อังกฤษ ที่อยู่ สถานะกิจการ ประเภทนิติบุคคล วัตถุประสงค์หรือรหัสประเภทธุรกิจ ทุน วันที่จดทะเบียน และแหล่งอ้างอิง โดยสามารถขอพิกัดจากที่อยู่เพิ่มเติมได้

```typescript
      const normalized = normalizeOpenDbdPayload(raw, {
        requestedRegistrationNumber: registrationNumber,
        sourceReference: url,
      })
```

ที่มา: [Open DBD Adapter L115–135](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/engines/business-intelligence/adapters/openDbd.ts#L115-L135) · [ข้อมูลส่งออก L26–60](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/business-intelligence/entities/[registrationNumber]/route.ts#L26-L60)

**ส่งออก:** หน้าจอแสดงข้อมูลทะเบียนและเวลาที่เรียกข้อมูลให้ผู้ใช้ตรวจสอบ กลไกยืนยันบนหน้าจอตรวจสถานะกิจการ ACTIVE และให้ผู้ใช้กดยืนยัน แต่การกดยืนยันดังกล่าวยังไม่บันทึกข้อมูลเข้าบัญชี ส่วนเส้นทางบันทึกข้อมูลที่ผู้ใช้แจ้งแยกต่างหากจะกำหนดสถานะ PENDING โดยไม่สร้างหลักฐานทางการขึ้นเอง

ที่มา: [ค้นและแสดงข้อมูลทะเบียน](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/account/settings/BusinessSettingsForm.tsx#L112-L181) · [ยืนยันข้อมูลบนหน้าจอ L414–435](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/account/settings/BusinessSettingsForm.tsx#L414-L435) · [บันทึก PENDING L248–291](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/account/settings/route.ts#L248-L291)

**อำนาจในการผูกกิจการ:** การยืนยันตัวบุคคลกับการมีสิทธิ์ผูกนิติบุคคลเป็นคนละเรื่อง โค้ดเชื่อมทะเบียนทางการรับ company_id และ consent ตรวจว่าบริษัทอยู่ในขอบเขตเจ้าของบัญชี และตรวจหลักฐานทั้งสองประเภทก่อนบันทึก VERIFIED

```typescript
  const person = isRecord(snapshot.person_identity) ? snapshot.person_identity : null
  if (!person || person.verified !== true || !nonEmpty(person.evidence_ref)) {
    reasons.push("PERSON_IDENTITY_EVIDENCE_REQUIRED")
  }
  const authority = isRecord(snapshot.linking_authority) ? snapshot.linking_authority : null
  if (!authority || authority.verified !== true || !nonEmpty(authority.evidence_ref)) {
    reasons.push("LINKING_AUTHORITY_EVIDENCE_REQUIRED")
  }
```

ที่มา: [ตรวจหลักฐาน L234–241](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/account/_lib/companyLegalIdentity.ts#L234-L241) · [ตรวจเจ้าของบัญชีและ consent](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/account/company-registry/connect/route.ts#L26-L69) · [ข้อมูลที่บันทึกหลังผ่านการตรวจ](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/account/company-registry/connect/route.ts#L79-L140)

**ตำแหน่งเชื่อมกับแนวคิดและระบบเหตุการณ์เดิม:** ข้อมูลบัญชีและสิทธิ์เป็นบริบทของผู้กระทำในหัวข้อ 6 นี้ ส่วนการค้นทะเบียน การยืนยันของผู้ใช้ และการบันทึกผลทางการเป็นการกระทำคนละเหตุการณ์ตามหลักหัวข้อ 1 (ประสบการณ์ การสร้างเหตุ และความสัมพันธ์) หากนำไปประกอบเอกสารรับรองตามหัวข้อ 8.5 ต้องอ้างผลที่เกิดขึ้นของแต่ละการกระทำ ไม่ใช้ผลค้นทะเบียนหรือการกดตรวจหน้าจอแทนหลักฐานอำนาจทางกฎหมาย และไม่สร้างใบรับรองก่อนเกิดเหตุการณ์ที่เอกสารนั้นจะบันทึก

ตำแหน่งต่อยอดที่เสนอคือผลตอบกลับของการค้นทะเบียนหรือการบันทึกยืนยันที่สำเร็จตามประเภทเหตุการณ์ แล้วอ้างอิงหลักฐานผ่าน [Event Bus เดิม](engines/integration-gateway/event-bus/bus.ts#L31-L49) และกลไกเอกสารตามหัวข้อ 8.5 เมื่อผู้ก่อตั้งกำหนดความหมายของเหตุการณ์แล้ว โค้ดเส้นทางบัญชีที่อ่านในครั้งนี้ไม่ได้เรียก publish() ของ Event Bus โดยตรง และตัวรับการยืนยัน DBD/BDEX ใน [requestOfficialRegistryVerification L259–277](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/account/_lib/companyLegalIdentity.ts#L259-L277) คืนสถานะยังไม่กำหนดค่าหรือยังไม่อนุมัติ adapter จึงแยกไว้จากการค้น Open DBD ที่มีการเรียก HTTP จริง

Source Code ส่วนการลงทะเบียนนี้อ่านจากสาขา release/reconciliation-20261211; ลิงก์จึงชี้สาขาต้นฉบับโดยตรง ไม่ได้ย้ายหรือสร้างโมดูลในสาขาเอกสาร และไม่แก้กลไกการยืนยันตัวตนเดิม

<a id="nav-authority-flow"></a>

**อำนาจ → Preview → Execute — เส้นทางปฏิบัติและหลักฐาน**

Gateway ตรวจ preview token ก่อน execute; ใช้ payload ที่อนุมัติจริง. ไม่รับรองว่าทุก caller เดินผ่านเส้นทางนี้.

<p align="center"><img src="docs/assets/diagrams/dnaos-28.svg" alt="dispatchAction · preview / issueToken · มนุษย์ยืนยัน · consumeToken · execute action · reject" width="740"></p>

```typescript
  if (mode === "execute") {
    if (!req.preview_token) {
      return { ok: false, mode, action, error: "ต้อง preview ก่อน — ไม่มี preview_token" };
    }
    const guard = await consumeToken(req.preview_token, action);
    if (!guard.valid) {
      return { ok: false, mode, action, error: guard.error! };
    }
    // Rule 72's whole point: execute must run on exactly what was previewed
    // and approved, not whatever the caller sends at confirm time — bug
    // found 2026-07-11: consumeToken() used to discard the stored payload,
    // so every confirm ran executeDocumentCreate() with an empty payload.
    payload = guard.payload ?? payload;
  }
```

ที่มา: [gateway/actions.ts L840–853](gateway/actions.ts#L840-L853)

**ขอบเขตหลักฐาน:** [DNA-000212](registry/CHANGELOG.json#L3424) (2026-10-11) บันทึก token ใช้ครั้งเดียวข้าม instance และผลตรวจการเงินย้อนหลัง.


**การประมวลผลในหัวข้อนี้ — ข้อมูลรับเข้า วิธีทำงาน และผลส่งออก**

<a id="engine-22"></a>
#### ภาษี
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-7)



- **รับเข้า:** จำนวนเงิน เปิดหรือปิด VAT แบบรวม/ไม่รวม VAT อัตราหัก ณ ที่จ่าย
- **ประมวลผล:** แยกฐานและ VAT ตามโหมด หัก WHT จากยอดรวม
- **ส่งออก:** ฐานภาษี VAT ยอดรวม WHT ยอดสุทธิ


<p align="center"><img src="docs/assets/diagrams/dnaos-29.svg" alt="จำนวนเงิน เปิดหรือปิด VAT แบบรวม/ไม่รวม VAT อัตราหัก ณ ที่จ่าย · calcTax · ฐานภาษี VAT ยอดรวม WHT ยอดสุทธิ" width="520"></p>

```typescript
  if (!vatEnabled) {
    baseAmount = input.amount;
    vatAmount = 0;
    grossAmount = input.amount;
  } else if (vatMode === "inclusive") {
    grossAmount = input.amount;
    baseAmount = input.amount / (1 + vatRate / 100);
    vatAmount = grossAmount - baseAmount;
  } else {
    baseAmount = input.amount;
    vatAmount = baseAmount * (vatRate / 100);
    grossAmount = baseAmount + vatAmount;
  }

  const withholdingAmount = baseAmount * (whtPercent / 100);
  const netAmount = grossAmount - withholdingAmount;

  const rules = { vat_rate: vatRate, vat_enabled: vatEnabled, vat_mode: vatMode, withholding_percent: whtPercent };

  return {
    base_amount: parseFloat(baseAmount.toFixed(2)),
    vat_amount: parseFloat(vatAmount.toFixed(2)),
    gross_amount: parseFloat(grossAmount.toFixed(2)),
    withholding_amount: parseFloat(withholdingAmount.toFixed(2)),
    net_amount: parseFloat(netAmount.toFixed(2)),
    audit: audit("tax", input, rules, { base_amount: baseAmount, vat_amount: vatAmount, net_amount: netAmount }),
```

[เปิด Source Code ต้นฉบับ — engines/tax.ts L31–56](engines/tax.ts#L31-L56)

<a id="engine-23"></a>
#### จัดสรรยอดชำระ
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-7)



- **รับเข้า:** หลักฐานชำระ รายการจัดสรรยอด ผู้ดำเนินการ
- **ประมวลผล:** ตรวจประเภทหลักฐาน ยอด และการจัดสรรซ้ำก่อนบันทึก
- **ส่งออก:** เลขการจัดสรร สถานะใบแจ้งหนี้ ยอดหนี้


<p align="center"><img src="docs/assets/diagrams/dnaos-30.svg" alt="หลักฐานชำระ รายการจัดสรรยอด ผู้ดำเนินการ · confirmPayment · เลขการจัดสรร สถานะใบแจ้งหนี้ ยอดหนี้" width="520"></p>

```typescript
export interface ConfirmPaymentInput {
  receipt_document_id: string;
  allocations: PaymentAllocationInput[];
  actor: string;
  /** when the evidence side has no debt_event yet, the caller can anchor it on a real ledger row */
  debt_event_anchor?: { event_type: "receipt_received" | "interest_penalty_received"; amount: number; note?: string | null } | null;
}

export interface ConfirmPaymentResult {
  receipt_document_id: string;
  allocations_written: number;
  allocation_ids: string[];
  debt_event_id: string | null;
  refreshed: {
    receipt_allocation_state: "unallocated" | "partial" | "allocated";
    invoices: { invoice_id: string; paid_amount: number; invoice_status: string }[];
    debt_snapshot: Record<string, unknown> | null;
  };
```

[เปิด Source Code ต้นฉบับ — engines/canonical/payment-write.ts L31–48](engines/canonical/payment-write.ts#L31-L48)

<a id="engine-24"></a>
#### เปลี่ยนสถานะธุรกรรม
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-7)



- **รับเข้า:** ประเภทธุรกรรม สถานะเหตุการณ์ คำสั่ง
- **ประมวลผล:** ค้นหาการเปลี่ยนสถานะที่อนุญาต
- **ส่งออก:** สถานะถัดไป เหตุการณ์ ป้ายชื่อ


<p align="center"><img src="docs/assets/diagrams/dnaos-31.svg" alt="ประเภทธุรกรรม สถานะเหตุการณ์ คำสั่ง · resolveTransition · สถานะถัดไป เหตุการณ์ ป้ายชื่อ" width="520"></p>

```typescript
export function getAvailableActions(txType: string, currentEvent: string) {
  const workflow = getWorkflow(txType);
  const next = getNextStep(workflow, currentEvent);
  return next ? [next] : [];
}

/** ยืนยันว่า action นี้ถูก state และ tx_type นั้น */
export function resolveTransition(txType: string, currentEvent: string, action: string) {
  const workflow = getWorkflow(txType);
  const next = getNextStep(workflow, currentEvent);
  if (!next || next.action !== action) return undefined;
  return { to: next.event, biz_event: next.biz_event, label: next.action_label };
}
```

[เปิด Source Code ต้นฉบับ — engines/transactions/state-machine.ts L13–25](engines/transactions/state-machine.ts#L13-L25)


---

<a id="nav-concept-8"></a>
### [7. การถ่ายทอดความคิดเป็นสถาปัตยกรรมคอมพิวเตอร์](registry/architecture.json#L22-L31)
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept)

**นำทางในหัวข้อนี้:** [สถาปัตยกรรมตั้งต้นและหน้าที่ปัจจุบัน](#nav-original-architecture)



**From Human Thought to System Architecture**

ความคิดของมนุษย์เป็นนามธรรม เช่นเดียวกับคำสั่งและตรรกะภายในคอมพิวเตอร์ แต่เมื่อสิ่งเหล่านี้ถูกนำไปดำเนินงาน ผลลัพธ์สามารถปรากฏเป็นรูปธรรมในโลกธุรกิจได้

การเปลี่ยนตัวเลขราคาเพียงหนึ่งรายการอาจส่งผลต่อกำไร กำลังซื้อ การแข่งขัน การหมุนเวียนของเงิน การขนส่ง และความสัมพันธ์ระหว่างผู้ประกอบการ

การสร้างความสัมพันธ์ระหว่างข้อมูลสองรายการอาจส่งผลต่อสิทธิ์ ความเป็นเจ้าของ ความรับผิดชอบ และอำนาจในการดำเนินงาน

ผมจึงนำ [Identity](core/auth/requireAuth.ts#L12-L32), [Authority](core/authority/resolve.ts#L107-L166), [Authorization](core/authority/data-scope.ts#L85-L125), [Contract](engines/validation/dispatcher.ts#L379-L390), [Dependency Graph](registry/dependency-graph.json#L3-L61), [Routing](core/runtime/engine.ts#L58-L107), [Data Integrity](core/config-loader.ts#L104-L153), [Change Propagation](scripts/impact-analyzer.ts#L48-L76) และ [Impact Analysis](engines/impact/engine.ts#L21-L93) มาใช้เป็นภาษาทางเทคนิคในการถ่ายทอดความสัมพันธ์เหล่านี้

[Registry](registry/module-registry.json) ทำให้ระบบรับรู้ถึงสิ่งที่มีอยู่ [Core](core/runtime/engine.ts#L38-L107) ประสานการทำงาน [Gateway](gateway/actions.ts#L836-L873) ควบคุมเงื่อนไขของการกระทำ [Engines](engines/validation/dispatcher.ts#L393-L493) ประมวลผลตามกฎและหน้าที่ของตนเอง [Cognitive](cognitive/pipeline.ts) เชื่อมเจตนาเข้ากับกระบวนการดำเนินงาน [Presenter](presenter/formatter.ts) ถ่ายทอดผลลัพธ์กลับสู่ความเข้าใจของมนุษย์ ขณะที่ [Services](services/supabase/queries.ts#L7-L24), [Plugins](plugins/drivers/base.ts#L16-L58) และ [Browser](registry/architecture.json#L31) เป็นองค์ประกอบที่เชื่อมโยงการทำงานกับสภาพแวดล้อมที่เกี่ยวข้อง

ทั้งหมดนี้ไม่ได้มีความหมายเพียงเพราะชื่อของโมดูล แต่มีความหมายจากความสัมพันธ์ เหตุการณ์ กฎ และผลกระทบที่เกิดขึ้นเมื่อองค์ประกอบเหล่านั้นทำงานร่วมกัน

หลัก [Preview → Token → Execute](gateway/actions.ts#L73-L121) จึงมีความหมายมากกว่าลำดับการเรียกคำสั่ง เพราะเป็นการนำหลักการเฝ้าระวังความคิดและการกระทำมาถ่ายทอดเป็นเงื่อนไขก่อนเกิดการดำเนินงาน

การเข้าใจเจตนาไม่ใช่การได้รับอนุญาตให้กระทำ การมองเห็นความสัมพันธ์ไม่ใช่การได้รับอำนาจให้เปลี่ยนแปลงความสัมพันธ์ และการมีความสามารถไม่ได้หมายความว่าควรใช้ความสามารถนั้นโดยไม่มีข้อจำกัด

**เส้นทางเชื่อมแนวคิดสู่ระบบ:** [Architecture (9 Layers)](registry/architecture.json#L22-L31) · [Allowed Imports](registry/dependency-graph.json#L5-L61) · [Capability Registry](registry/capability-registry.json) · [Architecture Book (nodes/edges)](registry/architecture-book.json) · [Data Scope / Command Dispatch](engines/validation/dispatcher.ts#L393-L451)

Impact Analysis ทางธุรกิจที่ลิงก์ไว้เป็นการสรุปผลกระทบการเงินและปฏิบัติการ ส่วน Change Propagation ที่ลิงก์ไว้เป็นเครื่องมือประเมิน dependency ในงานพัฒนา ไม่ใช่หลักฐานว่าทุกธุรกรรมผ่านตัวป้องกันผลกระทบเดียวกัน


<a id="nav-original-architecture"></a>

**สถาปัตยกรรมตั้งต้นและหน้าที่ปัจจุบัน — เส้นทางปฏิบัติและหลักฐาน**

V1–V6 เป็นองค์ประกอบออกแบบร่วมกันตั้งแต่วันแรกตามคำยืนยันของผู้ก่อตั้ง ไม่ใช่ลำดับเวอร์ชัน. โครงสร้าง 9 ชั้นเป็นการจัดกลุ่มหน้าที่ในทะเบียนปัจจุบัน; ไม่จับคู่ V1–V6 กับ 9 ชั้นแบบหนึ่งต่อหนึ่งโดยเดา. เส้นประคือความสัมพันธ์เชิงหน้าที่ ไม่ใช่ call graph.

<p align="center"><img src="docs/assets/diagrams/dnaos-32.svg" alt="Registry / Constitution · Core · Gateway · Engines · Cognitive · Services · Presenter · Plugins - optional · Browser - declared" width="740"></p>

```typescript
  // Resolve handler
  const resolveStart = Date.now();
  const handler = commandHandlers[cmd.command];
  if (!handler) {
    events.push(emitEvent("command.unknown", "runtime", traceId, { command: cmd.command }));
    addStep(traceId, { layer: "runtime", module: "engine", action: "resolve.handler", input: { command: cmd.command }, duration_ms: Date.now() - resolveStart, error: `unknown command: ${cmd.command}` });
    completeTrace(traceId, "failed");
    return { success: false, command: cmd.command, traceId, timestamp, source: "runtime", error: `unknown command: ${cmd.command}`, events };
  }

  addStep(traceId, { layer: "runtime", module: "engine", action: "resolve.handler", input: { command: cmd.command }, duration_ms: Date.now() - resolveStart });
```

ที่มา: [core/runtime/engine.ts L78–88](core/runtime/engine.ts#L78-L88)

**ขอบเขตหลักฐาน:** [Architecture](registry/architecture.json) · [Dependency Graph](registry/dependency-graph.json) · [DNA-000234](registry/CHANGELOG.json#L3879) (2026-12-12) ผลตรวจ commit 7b40677f; mapping ตั้งต้นรายองค์ประกอบยังต้องตรวจต้นฉบับเพิ่มเติม.

---

<a id="nav-concept-9"></a>
### [8. ปัญญา วิธีคิด วิสัยทัศน์ และการออกแบบ DNA OS](registry/owner-context.json#L22-L41)
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept)

**นำทางในหัวข้อนี้:** [8.1 ความคิดของมนุษย์กับการทำงานของ AI](#nav-concept-9-1) · [8.2 จากความคิดสู่คำสั่ง และจากคำสั่งสู่การกระทำ](#nav-concept-9-2) · [8.3 ระบบเป็นผู้ควบคุม AI ไม่ใช่ AI เป็นผู้ควบคุมระบบ](#nav-concept-9-4) · [8.4 ความสัมพันธ์ระหว่าง AI กับ Business Logic](#nav-concept-9-5) · [8.5 ความฉลาดที่เกิดจากข้อจำกัด](#nav-concept-9-6)



**Wisdom, Mindset, Vision & System Design**

DNA OS ไม่ได้เกิดจากความพยายามสร้างเทคโนโลยีใหม่ แต่เกิดจากการนำความเข้าใจในธรรมชาติของมนุษย์ เหตุปัจจัย เวลา พลังงาน แรง ความสัมพันธ์ และผลกระทบ มาถ่ายทอดเป็นสถาปัตยกรรมที่คอมพิวเตอร์สามารถนำไปปฏิบัติได้

<a id="nav-concept-9-1"></a>
#### [8.1 ความคิดของมนุษย์กับการทำงานของ AI](services/ai/gateway.ts#L67-L90)
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-9)

**นำทางในหัวข้อนี้:** [AI Gateway และขอบเขตผลกระทบ](#nav-ai-gateway-flow)



**Human Thought, Perception & Artificial Intelligence**

การที่ผมมองเห็นความคิดของตัวเอง ทำให้ผมเริ่มเข้าใจบทบาทของ AI ในอีกมิติหนึ่ง

ความคิดของมนุษย์เป็นนามธรรม ความคิดเพียงอย่างเดียวไม่สามารถเคลื่อนย้ายทรัพยากร เปลี่ยนแปลงวัตถุ หรือดำเนินงานในโลกกายภาพได้ หากปราศจากกลไกที่นำความคิดนั้นไปสู่การกระทำ

มนุษย์รับรู้โลกภายนอกผ่านดวงตา หู ผิวหนัง และอวัยวะรับสัมผัสต่าง ๆ ข้อมูลจากสิ่งแวดล้อมถูกส่งผ่านระบบประสาทเข้าสู่สมอง ขณะที่การเคลื่อนไหวและการกระทำต้องอาศัยระบบประสาท กล้ามเนื้อ และอวัยวะที่ทำหน้าที่ร่วมกัน

ความสามารถในการดำเนินชีวิตของมนุษย์จึงไม่ได้เกิดจากสมองเพียงองค์ประกอบเดียว แต่เกิดจากความสัมพันธ์ระหว่างการรับรู้ การประมวลผล การส่งสัญญาณ การควบคุม และการปฏิบัติงานของร่างกายทั้งหมด

ผมนำความสัมพันธ์นี้มาเปรียบเทียบกับการนำ AI เข้ามาทำงานร่วมกับระบบคอมพิวเตอร์

โมเดลภาษาสามารถรับข้อมูล ประมวลผลภาษา และสร้างข้อความหรือโครงสร้างข้อมูลตอบกลับมาได้ แต่ผลลัพธ์นั้นยังไม่ใช่การกระทำในโลกธุรกิจ

หากปราศจากเครื่องมือ ช่องทางเชื่อมต่อ ข้อมูล สิทธิ์ และกลไกดำเนินงาน โมเดลภาษาไม่สามารถนำข้อความที่สร้างขึ้นไปเปลี่ยนแปลงทรัพยากร เงิน เอกสาร หรือความสัมพันธ์ทางธุรกิจได้ด้วยตนเอง

**เส้นทางเชื่อมแนวคิดสู่ระบบ:** [AI Gateway / Effect Guard](services/ai/gateway.ts#L67-L90) · [AI Provider Invocation](services/ai/gateway.ts#L90-L205) · [Cognitive Executor](cognitive/executor/index.ts#L24-L65)

ความสามารถในการสร้างข้อความจึงไม่ใช่ความสามารถในการดำเนินงาน และความสามารถในการประมวลผลภาษาไม่ใช่อำนาจในการตัดสินใจแทนผู้ประกอบการ


<a id="nav-ai-gateway-flow"></a>

**AI Gateway → ขอบเขตผลกระทบ — เส้นทางปฏิบัติและหลักฐาน**

AI ต้องมี context, capability และ effect ที่อนุญาต; analysis/classification/draft ไม่ใช่สิทธิ์เปลี่ยนยอดเงินหรือเขียนธุรกรรม.

<p align="center"><img src="docs/assets/diagrams/dnaos-33.svg" alt="AI request · assertSafeRequest · analysis / classification / draft · deny" width="740"></p>

```typescript
function assertSafeRequest(request: AiGatewayRequest): void {
  if (!request.origin || !request.ownerId || !request.sessionId) throw new Error("AI_GATEWAY_CONTEXT_REQUIRED");
  if (!request.capability || !loadAiAdapterRegistry().capabilities[request.capability]) throw new Error("AI_GATEWAY_CAPABILITY_NOT_REGISTERED");
  if (!["analysis", "classification", "draft"].includes(request.effect)) throw new Error("AI_GATEWAY_EFFECT_DENIED");
  if (!request.prompt || request.prompt.length > 200_000) throw new Error("AI_GATEWAY_PROMPT_INVALID");
}
```

ที่มา: [services/ai/gateway.ts L67–72](services/ai/gateway.ts#L67-L72)

**ขอบเขตหลักฐาน:** SOURCE ONLY: ตรวจจาก Source Code ในสาขานี้ ไม่ใช่ผลทดสอบ Production ใหม่.

<a id="nav-concept-9-2"></a>
#### [8.2 จากความคิดสู่คำสั่ง และจากคำสั่งสู่การกระทำ](services/ai/translator.ts#L143-L160)
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-9)

**นำทางในหัวข้อนี้:** [คำพูด → Command → Entry](#nav-command-flow) · [ตัวอย่างเหตุการณ์จากภาษามนุษย์: ลูกค้า LINE → LINE OA ของธุรกิจ → DNA OS](#nav-concept-9-3)



**Thought, Language, Command & Execution**

เมื่อมนุษย์มีความคิด ความคิดนั้นสามารถถูกถ่ายทอดออกมาเป็นภาษาพูดหรือภาษาเขียน แต่ข้อความที่มนุษย์พูดออกมาไม่ได้หมายความว่ามนุษย์กำลังอนุญาตให้เกิดการกระทำทุกครั้ง

มนุษย์อาจกำลังอธิบายแนวคิด ตั้งคำถาม พิจารณาทางเลือก แสดงความคิดเห็น หรือออกคำสั่งให้ดำเนินงานจริง

หาก AI ไม่เข้าใจความแตกต่างระหว่างบริบทเหล่านี้ แล้วนำข้อความทุกประเภทไปแปลงเป็นคำสั่งที่ถูกดำเนินการทันที ความคิดที่ยังอยู่ระหว่างการพิจารณาก็อาจถูกส่งต่อไปสร้างเหตุการณ์ในโลกจริงโดยที่เจ้าของความคิดยังไม่ได้อนุญาต

นี่คือปัญหาเดียวกับที่ผมได้เรียนรู้จากการมองเห็นความคิดและการกระทำของตัวเอง

ผมจึงกำหนดบทบาทของ AI ภายใน DNA OS ให้เป็นเครื่องมือแปลภาษามนุษย์เข้าสู่ภาษาที่ระบบสามารถรับรู้ได้ (Language Translation & Structured Command Generation)

เมื่อมีเจตนาที่ต้องการเรียกใช้ความสามารถของระบบ AI จะทำหน้าที่ถ่ายทอดเจตนานั้นออกมาเป็น [JSON Command](services/ai/translator.ts#L143-L160) ตาม Contract และโครงสร้างที่ DNA OS กำหนดไว้

AI ไม่ใช่ผู้สร้าง Contract ไม่ใช่ผู้กำหนดความหมายของคำสั่ง ไม่ใช่ผู้อนุมัติคำสั่ง และไม่ใช่ผู้ดำเนินการทางธุรกิจด้วยตนเอง

JSON Command ที่ AI ส่งกลับมาจึงเป็นเพียงข้อมูลคำขอ ไม่ใช่อำนาจในการดำเนินงาน

**เส้นทางเชื่อมแนวคิดสู่ระบบ:** [Translator (Intent + Entity → Command)](services/ai/translator.ts#L143-L160) · [Command Registry](registry/command-registry.json#L3-L51) · [Validate Input](engines/validation/dispatcher.ts#L379-L390) · [External Command Entry / Data Scope](app/api/v1/query/route.ts#L174-L178)

Translator ที่พบเป็นการจับ intent/entity และสร้างโครงสร้างคำสั่ง ส่วน AI Gateway ควบคุมการเรียกโมเดล ทั้งสองไม่ใช่ฟังก์ชันเดียวกัน

**การแปลความคิดเป็นคำสั่ง ไม่เท่ากับการอนุญาตให้นำคำสั่งนั้นไปกระทำ**


<a id="nav-command-flow"></a>

**คำพูด → Command → Entry — เส้นทางปฏิบัติและหลักฐาน**

translate ใช้ intent patterns และ entity extraction; API query เป็นอีกจุดรับ command โดยตรง ไม่อ้างว่า API นี้เรียก translate เอง.

<p align="center"><img src="docs/assets/diagrams/dnaos-34.svg" alt="ข้อความ · translate() · command / args · API query · resolveTokenDataScope · dispatch()" width="740"></p>

```typescript
  for (const pattern of intentPatterns) {
    if (pattern.patterns.some((p) => p.test(t))) {
      const entities = pattern.extract(text);
      const command = intentToCommand[pattern.intent];

      return {
        ok: true,
        intent: pattern.intent,
        entities,
        confidence: 0.9,
        raw: text,
        command: { version: 1, command, args: entities as Record<string, unknown> },
      };
```

ที่มา: [services/ai/translator.ts L146–158](services/ai/translator.ts#L146-L158)

```typescript
  const scope = await resolveTokenDataScope(callerProfile)
  const result = await runWithDataScope(scope, () => dispatch(rawCommand, args, false))
```

ที่มา: [app/api/v1/query/route.ts L177–178](app/api/v1/query/route.ts#L177-L178)

**ขอบเขตหลักฐาน:** [DNA-000215](registry/CHANGELOG.json#L3486) (2026-10-11) เส้นทาง MCP → Dispatcher → Reader ผ่านในสภาพแวดล้อมเดิม.



<a id="nav-concept-9-3"></a>
##### ตัวอย่างเหตุการณ์จากภาษามนุษย์: ลูกค้า LINE → LINE OA ของธุรกิจ → DNA OS
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-9-2)

**นำทางในหัวข้อนี้:** [HTTPS และ JSON](#nav-line-1) · [ระบุ OA และตรวจผู้ส่ง](#nav-line-2) · [บันทึกข้อมูลเหตุการณ์](#nav-line-3) · [ประมวลผลภาษาและ AI](#nav-line-4) · [ตอบกลับโทรศัพท์ลูกค้า](#nav-line-5)



LINE ที่ลูกค้าใช้คือแอปพลิเคชันแชทบนโทรศัพท์ ส่วน LINE Official Account (OA) คือบัญชีทางการของร้านค้า โรงงาน หรือผู้ให้บริการที่ลูกค้าสนทนาด้วย ทั้งสองมีหน้าที่ต่างกัน เจ้าของธุรกิจแต่ละรายสามารถนำ OA ของตนมาเชื่อมผ่าน DNA OS Connect ตามข้อมูลบัญชีและสิทธิ์ของตนเอง โดยไม่จำเป็นต้องใช้ OA ของ DNA OS เป็นบัญชีร้านค้าร่วมกัน

ตัวอย่างข้อความเพื่ออธิบายรูปแบบ: ลูกค้าพิมพ์ “ขอทราบราคาสินค้า 10 ชิ้น และเวลาจัดส่ง” หรือ “ขอจองบริการวันศุกร์” ข้อความเป็นภาษามนุษย์ ไม่ใช่โค้ดคอมพิวเตอร์ และไม่จำกัดเฉพาะธุรกิจวัสดุก่อสร้าง ตัวอย่างเหล่านี้อธิบายเจตนา ไม่ใช่การประกาศว่ามีคำสั่งสำหรับสินค้าหรือบริการทุกประเภทแล้ว

<p align="center"><img src="docs/assets/diagrams/dnaos-35.svg" alt="ลูกค้า: LINE บนโทรศัพท์ · LINE OA ของร้านค้า / ผู้ให้บริการ · LINE Platform ส่ง HTTPS POST / JSON Webhook · DNA OS: ระบุ OA จาก destination และตรวจลายเซ็น · ตัวรับเหตุการณ์ · บันทึกข้อความและ OA ต้นทาง · ส่งข้อมูลไป Observe / Event Bus · ประมวลผลข้อความตามประเภทและเงื่อนไข · เครื่องมือที่มีอยู่ / คำตอบตามกฎ · AI task: จำแนกหรือสกัดข้อมูลเพิ่มเติม · ข้อความหรือ Flex JSON · ผลการสกัดข้อมูล / Callback · LINE Messaging API" width="740"></p>

ภาพนี้แสดงเส้นทาง LINE ที่พบในโค้ด ไม่ได้บังคับว่าเหตุการณ์ Observe ต้องเรียกเครื่องยนต์ทุกตัว หรือว่าข้อความทุกข้อความต้องเรียก AI

<a id="nav-line-1"></a>

**1. ภาษาที่ LINE ส่งเข้ามา — HTTPS และ JSON**

เมื่อผู้ใช้ส่งข้อความ LINE Platform ส่งข้อมูล Webhook มายัง URL ที่กำหนดสำหรับ Messaging API ของ OA นั้น ตัวอย่างโครงสร้างย่อ (ค่ารหัสเป็นเพียงตัวอย่าง):

```json
{
  "destination": "U_OA_EXAMPLE",
  "events": [
    {
      "type": "message",
      "webhookEventId": "EVENT_EXAMPLE",
      "source": { "type": "user", "userId": "U_CUSTOMER_EXAMPLE" },
      "message": {
        "type": "text",
        "id": "MESSAGE_EXAMPLE",
        "text": "ขอทราบราคาสินค้า 10 ชิ้น และเวลาจัดส่ง"
      },
      "replyToken": "REPLY_TOKEN_EXAMPLE"
    }
  ]
}
```

`destination` ระบุบัญชี OA ที่รับข้อความ ส่วน `source.userId` ระบุผู้ส่ง ข้อความอยู่ใน `message.text` และ `replyToken` ใช้ตอบกลับเหตุการณ์นั้น ไม่ใช่สิทธิ์เข้าถึงข้อมูลธุรกิจ

<a id="nav-line-2"></a>

**2. ระบุ OA และตรวจผู้ส่งก่อนประมวลผล**

```typescript
  if (payload.destination) {
    const account = await resolveAccountCredential(supabase, PROVIDER, payload.destination)
    const resolvedSecret = account?.credentialResolved ? account.credential?.channel_secret ?? null : null
    const resolvedToken = account?.credentialResolved ? account.credential?.channel_access_token ?? null : null
    if (resolvedSecret) {
      channelSecret = resolvedSecret
      channelAccessToken = resolvedToken
    }
  }
```

ที่มา: [LINE Webhook L57–65](supabase/functions/line-webhook-v2/index.ts#L57-L65) · [บัญชีภายนอกและ Credential ของแต่ละบัญชี](engines/connect/accounts.ts#L30-L80)

ระบบใช้ข้อมูลบัญชีภายนอกในการค้นหา Channel Secret เพื่อตรวจลายเซ็นของ Webhook และอ่าน Channel Access Token สำหรับบัญชีที่ระบุ ข้อมูลลับอยู่ฝั่งระบบ ไม่อยู่ในข้อความลูกค้าหรือคำสั่ง AI ตัวรับเดิมมีค่าเริ่มต้นของบัญชีหลักอยู่ด้วย; ต้องอ่านโค้ดส่วนนี้ตามจริง ไม่ตีความว่า OA ที่ไม่รู้จักได้รับสิทธิ์ใช้บัญชีหลัก

```typescript
  const gate = await signatureGate(rawBody, signature, channelSecret)
  if (!gate.ok) {
    return new Response(gate.body, { status: gate.status, headers: CORS })
  }
```

ที่มา: [การตรวจลายเซ็น L69–72](supabase/functions/line-webhook-v2/index.ts#L69-L72)

<a id="nav-line-3"></a>

**3. บันทึกข้อมูลเหตุการณ์เข้าสู่ระบบ**

```typescript
  const saved = await saveEvent(ctx.supabase, {
    event:   ctx.event,
    userId:  ctx.userId,
    groupId: ctx.groupId,
    channelDestination: ctx.channelDestination,
    rawType: "text",
    rawText: text,
  })
```

ที่มา: [Text Handler L19–26](supabase/functions/line-webhook-v2/handlers/text.ts#L19-L26) · [Event Store](supabase/functions/line-webhook-v2/events/store.ts#L102-L149)

ข้อมูลที่บันทึกประกอบด้วยข้อความ ผู้ส่ง บัญชี OA ต้นทาง และข้อมูลเหตุการณ์ กลไกบันทึกตรวจเหตุการณ์ซ้ำด้วย ตัวรับ Webhook ยังส่ง raw body และลายเซ็นไปยัง Observe ingress ผ่าน `forwardLineInbound()` ซึ่งแปลงรูปแบบของ LINE เป็นเหตุการณ์กลาง `message.received`, `document.received`, `location.received` หรือประเภทอื่นตามชนิดข้อมูล ก่อนบันทึกผ่าน Event Bus ขา Observe เป็นการบันทึกเหตุการณ์ ไม่ใช่คำอนุมัติให้เขียนธุรกรรม

[Forward](supabase/functions/_shared/connect-forward.ts#L18-L35) · [Normalize LINE Event](engines/integration-gateway/adapters/line.ts#L67-L145) · [Observe ingress](app/api/gateway/observe/line/route.ts#L31-L67) · [Event Bus](engines/integration-gateway/event-bus/bus.ts#L31-L49) · [Evidence Store](engines/integration-gateway/evidence/store.ts#L11-L30)

<a id="nav-line-4"></a>

**4. ภาษามนุษย์ถูกประมวลผลอย่างไร และ AI อยู่ตรงไหน**

Text Handler มีทางเลือกตามข้อความ เช่น ค้นสถานะงาน ประวัติซื้อ ยอดหนี้ ข้อมูลการชำระเงิน และคำตอบตามกฎ ไม่ได้ส่งทุกข้อความให้ AI คิดคำตอบเอง [Tool Router](supabase/functions/line-webhook-v2/engines/tool-router.ts#L36-L53) · [Text Handler](supabase/functions/line-webhook-v2/handlers/text.ts#L88-L205)

สำหรับข้อความที่เข้าทางประมวลผลเพิ่มเติม โค้ดบันทึกงาน AI เป็นข้อมูลที่มีชนิดงาน ข้อความ และเลขอ้างอิงเหตุการณ์:

```typescript
    await ctx.supabase.from("ai_tasks").insert({
      kind: "handle_text",
      line_user_id: ctx.userId,
      line_event_id: saved?.id ?? null,
      input_text: text,
      status: "pending",
```

ที่มา: [Text Handler L237–242](supabase/functions/line-webhook-v2/handlers/text.ts#L237-L242) (ช่วงโค้ดต้นฉบับ)

เครื่องยนต์ AI ที่ทำหน้าที่สกัดข้อมูลเหตุการณ์ระบุความสามารถ `text.entity_extract` และผลกระทบ `classification` ผลลัพธ์เป็นข้อมูลมีโครงสร้าง ไม่ใช่การอนุมัติธุรกรรม [Event Builder](engines/events/event-builder.ts#L75-L118) · [AI Callback](supabase/functions/ai-callback/index.ts#L110-L147)

ในส่วนรับคำสั่งภายใน DNA OS มีรูปแบบ Command Envelope ที่ประกอบด้วย `version`, `command` และ `args` ตาม [Translator](services/ai/translator.ts#L143-L160) ซึ่งเป็นกลไกแยกจาก LINE Webhook ไม่ควรเหมารวมว่าข้อความ LINE ทุกข้อความเรียก Translator โดยตรง เครื่องยนต์ที่เกี่ยวข้องรับค่าตาม Input ของตนและส่งผลตาม Output ดังที่อธิบายในหัวข้ออื่นของเอกสารนี้

<a id="nav-line-5"></a>

**5. ภาษาที่ส่งกลับไปยังโทรศัพท์ลูกค้า**

ผลสำหรับลูกค้าเป็นข้อความภาษามนุษย์ หรือ Flex Message ที่มีรูปแบบการ์ด ส่วนคำสั่งที่ส่งไป LINE เป็น HTTPS POST ที่มี JSON:

```typescript
  const res = await fetch('https://api.line.me/v2/bot/message/reply', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${lineAccessToken}` },
    body: JSON.stringify({ replyToken, messages }),
  })
```

ที่มา: [Response Gateway L153–157](supabase/functions/line-webhook-v2/engines/response.ts#L153-L157)

ตัวอย่างรูปแบบส่งกลับ (ข้อความประกอบเพื่อแสดงรูปแบบ ไม่ใช่ผลคำนวณจริง):

```json
{
  "replyToken": "REPLY_TOKEN_EXAMPLE",
  "messages": [
    { "type": "text", "text": "กรุณาระบุชื่อสินค้าและสถานที่จัดส่ง" }
  ]
}
```

กรณีหลาย OA ต้องส่งผ่านบัญชีที่ตรงกับเหตุการณ์ต้นทาง จุดที่อ่านได้จากโค้ดเดิมคือขาเข้ามี `channelDestination` และ `channelAccessToken` ใน HandlerContext แต่ `replyMessages()` เรียก `getLineChannelAccessToken()` โดยไม่ส่งตัวระบุ OA และตัวรับ Token กลางกำหนด slug เป็น `line` จึงแสดงสองตำแหน่งนี้แยกกันเพื่อให้ผู้ก่อตั้งเห็นจุดกำหนดบัญชีขาออก ไม่เปลี่ยน Source Code ในเอกสารนี้

[Response L139–164](supabase/functions/line-webhook-v2/engines/response.ts#L139-L164) · [LINE Token Client](supabase/functions/_shared/line-client.ts#L16-L30) · [Token Route](app/api/internal/line/token/route.ts#L34-L78)

<a id="nav-concept-9-4"></a>
#### [8.3 ระบบเป็นผู้ควบคุม AI ไม่ใช่ AI เป็นผู้ควบคุมระบบ](services/ai/gateway.ts#L67-L90)
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-9)

**นำทางในหัวข้อนี้:** [ข้อห้ามที่บังคับจริง](#nav-ai-control-flow)



**System-Controlled AI, Execution Boundary & Governance**

ผมไม่ได้ออกแบบ DNA OS ให้มี AI เป็นแกนกลางที่คอยคิด ตัดสินใจ และสั่งให้องค์ประกอบต่าง ๆ ทำงานตามผลลัพธ์ที่ AI สร้างขึ้น

ในทางกลับกัน ผมออกแบบให้ DNA OS เป็นผู้กำหนดว่า AI จะถูกเรียกใช้เมื่อใด รับข้อมูลอะไร ประมวลผลภายในขอบเขตใด และต้องส่งผลลัพธ์กลับมาในรูปแบบใด

ระบบเป็นผู้กำหนด Contract ระบบเป็นผู้กำหนดความสามารถที่อนุญาต ระบบเป็นผู้ตรวจสอบคำสั่ง และระบบเป็นผู้ควบคุมการดำเนินงานตามกฎเกณฑ์ที่กำหนดไว้

AI ไม่ได้รับอนุญาตให้กำหนดเส้นทางการเข้าถึงข้อมูลด้วยตนเอง ไม่สามารถสร้างสิทธิ์ให้ตนเอง ไม่สามารถเปลี่ยนแปลง Business Logic และไม่สามารถสร้างช่องทางดำเนินงานที่อยู่นอกเหนือขอบเขตของ DNA OS

การเข้าถึงฐานข้อมูล การเปลี่ยนแปลงราคา การสร้างหนี้ การชำระเงิน การสร้างเอกสาร และการกำหนดความสัมพันธ์ระหว่างผู้ประกอบการ ต้องเป็นหน้าที่ของกลไกที่ระบบกำหนด ไม่ใช่ผลจากการตัดสินใจของโมเดลภาษา

ผมจึงนำ [AI Bridge](services/ai/gateway.ts#L67-L90), [Command Registry](registry/command-registry.json), [Contract Validation](engines/validation/dispatcher.ts#L379-L390), [Authority](core/authority/resolve.ts#L107-L166), [Data Scope](core/authority/data-scope.ts#L85-L125), [Gateway](gateway/actions.ts#L836-L873) และ [Execution Boundary](app/api/v1/query/route.ts#L174-L178) มาใช้ร่วมกัน เพื่อกำหนดขอบเขตและปิดช่องทางที่ AI อาจใช้ข้ามกฎของระบบ

หาก AI ต้องการข้อมูล ระบบจะเป็นผู้พิจารณาว่าข้อมูลใดสามารถถูกส่งไปให้ AI ประมวลผลได้ตามสิทธิ์และวัตถุประสงค์ที่ได้รับอนุญาต

หาก AI ส่งคำขอกลับมา ระบบจะเป็นผู้ตรวจสอบว่าคำขอนั้นมีความหมายอย่างไร อยู่ภายใต้ Contract ใด มีสิทธิ์ดำเนินการหรือไม่ และต้องผ่านกลไกควบคุมใดก่อนเกิดการกระทำ

**เส้นทางเชื่อมแนวคิดสู่ระบบ:** [AI effect: analysis / classification / draft](services/ai/gateway.ts#L67-L89) · [Session / API Token Scope](engines/authority/session-scope.ts#L24-L66) · [Dispatcher: unknown command / scope / confirmation](engines/validation/dispatcher.ts#L393-L451) · [Token Guard](gateway/actions.ts#L73-L121)

AI จึงไม่ใช่ผู้ที่ถือครองเครื่องมือทั้งหมดแล้วเลือกใช้งานได้ตามความต้องการของตนเอง แต่เป็นองค์ประกอบที่ถูกเรียกใช้ภายในสภาพแวดล้อมที่ DNA OS เป็นผู้ควบคุม


<a id="nav-ai-control-flow"></a>

**ข้อห้ามที่บังคับจริง — เส้นทางปฏิบัติและหลักฐาน**

ปฏิเสธคำสั่งนอก registry, tenant read ที่ไม่ผ่าน scope และคำสั่งที่ต้องยืนยันแต่ยังไม่ยืนยัน.

<p align="center"><img src="docs/assets/diagrams/dnaos-36.svg" alt="dispatch · registered? · scope verified? · confirmation / inputs · handler · deny" width="740"></p>

```typescript
  const def = commands[command];

  if (!def) {
    return {
      ok: false,
      command,
      data: null,
      requires_confirmation: false,
      violations: [`command "${command}" ไม่อยู่ใน registry — Shadow Command ถูกปฏิเสธ`],
    };
  }
```

ที่มา: [engines/validation/dispatcher.ts L399–409](engines/validation/dispatcher.ts#L399-L409)

```typescript
  const scope = accessScope ?? currentDataScope();
  if (isTenantScopedRead(command) && !scopeCanReadTenantData(scope)) {
    emitExecutionEvent({
      event: "tool.selected",
      toolId: command,
      sourceReference: `registry/command-registry.json#${command}`,
      status: "denied",
    });
```

ที่มา: [engines/validation/dispatcher.ts L414–421](engines/validation/dispatcher.ts#L414-L421)

```typescript
  if (def.requires_confirmation && !confirmed) {
    return {
      ok: false,
      command,
      data: null,
      requires_confirmation: true,
      violations: violations.length > 0
        ? violations
        : [`command "${command}" ต้องได้รับการยืนยันจากมนุษย์ก่อน (Rule 72)`],
    };
  }

  if (violations.length > 0) {
    return { ok: false, command, data: null, requires_confirmation: def.requires_confirmation, violations };
  }
```

ที่มา: [engines/validation/dispatcher.ts L437–451](engines/validation/dispatcher.ts#L437-L451)

**ขอบเขตหลักฐาน:** [DNA-000215](registry/CHANGELOG.json#L3486) (2026-10-11) partner.delete ถูกปฏิเสธ; ไม่ยืนยันทุกกรณีสิทธิ์.

<a id="nav-concept-9-5"></a>
#### [8.4 ความสัมพันธ์ระหว่าง AI กับ Business Logic](engines/validation/dispatcher.ts#L107-L181)
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-9)

**นำทางในหัวข้อนี้:** [material.quote → เครื่องยนต์ธุรกิจ](#nav-business-flow) · [คำนวณใบเสนอราคาเต็มรูปแบบ](#engine-25) · [ดอกเบี้ยทบต้น](#engine-26) · [ตรวจค้างชำระ](#engine-27) · [คำนวณหนี้เต็มรูปแบบ](#engine-28) · [สรุปการเงิน](#engine-29) · [หลักฐานสินเชื่อภายใน](#engine-30) · [บันทึกรายจ่าย](#engine-31) · [ภาระจ่ายคู่ค้า](#engine-32) · [ยอดเอกสาร](#engine-33) · [สร้างเอกสาร](#engine-34) · [สร้างไฟล์เอกสาร](#engine-35)



**Language Processing, Deterministic Business Logic & [Data Integrity](core/config-loader.ts#L104-L153)**

ตัวอย่างเช่น เมื่อผู้ประกอบการพูดว่า ต้องการลดราคาสินค้าลง 10 เปอร์เซ็นต์

หน้าที่ของ AI คือการถ่ายทอดข้อความดังกล่าวให้อยู่ในรูปแบบคำขอที่ระบบเข้าใจได้ โดยระบุเจตนา สินค้าที่เกี่ยวข้อง และอัตราการลดราคาตามโครงสร้างที่กำหนด

AI ไม่ใช่ผู้คำนวณราคาขายสุดท้าย ไม่ใช่ผู้ประเมินต้นทุน ไม่ใช่ผู้กำหนดกำไร และไม่ใช่ผู้เปลี่ยนแปลงราคาสินค้า

เมื่อคำขอเข้าสู่กระบวนการของ DNA OS ระบบจะนำ [Identity](core/auth/requireAuth.ts#L12-L32), [Authority](core/authority/resolve.ts#L107-L166), [Contract](engines/validation/dispatcher.ts#L379-L390), [Routing](core/runtime/engine.ts#L58-L107), [Dependency Graph](registry/dependency-graph.json#L3-L61), [Pricing Engine](engines/pricing.ts#L24-L67), Data Integrity และ [Impact Analysis](engines/impact/engine.ts#L21-L93) มาทำงานร่วมกันตามบริบทของเหตุการณ์นั้น

ระบบต้องรับรู้ว่าใครเป็นผู้ส่งคำขอ ผู้ส่งมีอำนาจดำเนินการหรือไม่ การเปลี่ยนแปลงราคาจะกระทบกับข้อมูลและความสัมพันธ์ใด และผลลัพธ์ที่เกิดขึ้นจะสอดคล้องกับกฎทางธุรกิจหรือไม่

สำหรับการกระทำที่ต้องได้รับการยืนยัน กลไก [Preview → Token → Execute](gateway/actions.ts#L836-L873) ถูกนำมาใช้เพื่อควบคุมการเปลี่ยนผ่านจากคำขอไปสู่การกระทำจริง

ผลลัพธ์ทางธุรกิจจึงเกิดจากข้อมูล กฎเกณฑ์ และกระบวนการประมวลผลของ DNA OS ไม่ใช่เกิดจากการคาดการณ์หรือข้อความที่ AI สร้างขึ้น

เมื่อเปลี่ยนโมเดล AI เครื่องยนต์คำนวณราคาไม่ควรเปลี่ยนความหมายของราคา เครื่องยนต์จัดการหนี้ไม่ควรเปลี่ยนความหมายของหนี้ และกฎเกณฑ์ทางธุรกิจไม่ควรเปลี่ยนไปตามพฤติกรรมของโมเดลภาษา

นี่คือเหตุผลที่ผมออกแบบให้ DNA OS เป็นอิสระจากโมเดล AI และไม่ผูกแกนกลางของระบบไว้กับความสามารถของปัญญาประดิษฐ์ตัวใดตัวหนึ่ง

**เส้นทางเชื่อมแนวคิดสู่ระบบ:** [material.quote: ไม่ต้องยืนยันเพื่อคำนวณ](registry/command-registry.json#L40-L51) · [เส้นทางราคา / ขนส่ง](engines/validation/dispatcher.ts#L107-L181) · [การปฏิเสธเมื่ออัตราค่าบริการไม่ถูกต้อง](engines/commission.ts#L39-L69) · [ปฏิเสธราคาน้ำมันล้าสมัย](engines/fuel.ts#L21-L34) · [ยอดเอกสารและส่วนลด](engines/documents/document-editor.ts#L128-L139) · [การบันทึกเอกสารตามยอดที่คำนวณ](engines/canonical/document-write.ts#L78-L103) · [Gateway: การเปลี่ยนสถานะ](gateway/actions.ts#L836-L873) · [Rule 72](registry/rule-coverage.json#L127)

จุดเชื่อมสำหรับตรวจความสอดคล้อง: การคำนวณราคาไม่ต้องรอมนุษย์ตาม Command Registry แต่ Rule 72 เดิมกำหนดการยืนยันการเขียนข้อมูล โค้ดยังมี markup/commission และฟังก์ชันคำนวณส่วนลดเอกสาร จึงไม่ควรตีความว่ามีกฎปฏิเสธส่วนลดทุกเส้นทางแล้ว


<a id="nav-business-flow"></a>

**material.quote → เครื่องยนต์ธุรกิจ — เส้นทางปฏิบัติและหลักฐาน**

getMaterialTypes → resolveMaterial → getCustomerGps → tryQuoteMaterialPrice; ถ้าข้อมูลไม่ครบส่ง error/candidates. เมื่อมี pit และ distance เรียก calcCapacity แล้ว calcCost (ซึ่งเรียก calcFuel); อ่าน commission และคืนผลคำนวณ. ไม่ได้สร้างเอกสารหรือยืนยันเงินจริงด้วยคำสั่งนี้.

<p align="center"><img src="docs/assets/diagrams/dnaos-37.svg" alt="material.quote · resolveMaterial · getCustomerGps · tryQuoteMaterialPrice · calcCapacity · calcCost / calcFuel · readCommissionRate · total_price · error / candidates" width="740"></p>

```typescript
    if (quote.pitProfileId != null && quote.distanceKm != null) {
      const capacity = await calcCapacity({ quantity });
      const cost = await calcCost({
        distance_km: quote.distanceKm,
        quantity,
        trips: capacity.trips_required,
        material_type_id: match.matched.id,
        pit_profile_id: quote.pitProfileId,
      });
      transportCost = cost.fuel_cost;
      trips = capacity.trips_required;
    }
```

ที่มา: [engines/validation/dispatcher.ts L138–149](engines/validation/dispatcher.ts#L138-L149)

```typescript
    const rate = await readCommissionRate();
    const unitPriceCustomer = quote.unitPrice * (1 + rate);
    const materialTotal = quote.unitPrice * quantity * (1 + rate);
    const transportTotal = transportCost * (1 + rate);
```

ที่มา: [engines/validation/dispatcher.ts L160–163](engines/validation/dispatcher.ts#L160-L163)

**ผลส่งออก:** คำสั่ง `material.quote` คืนข้อมูลราคาและต้นทุนที่คำนวณได้ ไม่ใช่คำสั่งส่งข้อความ LINE หรือยืนยันการชำระเงิน



**การประมวลผลในหัวข้อนี้ — ข้อมูลรับเข้า วิธีทำงาน และผลส่งออก**

<a id="engine-25"></a>
##### คำนวณใบเสนอราคาเต็มรูปแบบ
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-9-5)



- **รับเข้า:** พิกัดหน้างาน วัสดุ ปริมาณ ประเภทรถ ความเร่งด่วน ตัวเลือกภาษี
- **ประมวลผล:** คืนผลคำนวณรวมตามฟังก์ชันเดิม
- **ส่งออก:** แหล่งผลิต ระยะทาง เที่ยว เวลา ต้นทุน ราคาขาย กำไร ภาษี ยอดสุทธิ


<p align="center"><img src="docs/assets/diagrams/dnaos-38.svg" alt="พิกัดหน้างาน วัสดุ ปริมาณ ประเภทรถ ความเร่งด่วน ตัวเลือกภาษี · calcFullQuote · แหล่งผลิต ระยะทาง เที่ยว เวลา ต้นทุน ราคาขาย กำไร ภาษี ยอดสุทธิ" width="520"></p>

```typescript
  return {
    distance_km: dist.distance_km,
    pit_name: dist.nearest_pit?.name ?? "-",
    pit_id: dist.nearest_pit?.id ?? "-",
    trips: cap.trips_required,
    vehicle_capacity: cap.vehicle_capacity,
    hours_total: time.total_hours,
    material_cost: cost.material_cost,
    fuel_cost: cost.fuel_cost,
    wear_cost: pricing.wear_cost,
    total_cost: cost.total_cost,
    selling_price_ex_vat: pricing.selling_price_ex_vat,
    selling_price: pricing.selling_price,
    profit: pricing.profit,
    vat_amount: tax.vat_amount,
    net_amount: tax.net_amount,
    audits,
  };
}
```

[เปิด Source Code ต้นฉบับ — engines/index.ts L94–112](engines/index.ts#L94-L112)

<a id="engine-26"></a>
##### ดอกเบี้ยทบต้น
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-9-5)



- **รับเข้า:** เงินต้น ค่าธรรมเนียม อัตรารายวัน จำนวนวันเกินกำหนด
- **ประมวลผล:** ฐานเงินคูณ (1 + อัตรารายวัน) ยกกำลังจำนวนวัน
- **ส่งออก:** ฐาน มูลค่าปัจจุบัน ดอกเบี้ย สูตร


<p align="center"><img src="docs/assets/diagrams/dnaos-39.svg" alt="เงินต้น ค่าธรรมเนียม อัตรารายวัน จำนวนวันเกินกำหนด · calcCompoundInterest · ฐาน มูลค่าปัจจุบัน ดอกเบี้ย สูตร" width="520"></p>

```typescript
export function calcCompoundInterest(input: InterestInput): InterestResult {
  const base = input.principal + input.fee;
  const currentValue = base * Math.pow(1 + input.dailyRate, input.daysOverdue);
  const interestAccrued = currentValue - base;

  return {
    base,
    currentValue: round(currentValue),
    interestAccrued: round(interestAccrued),
    formula: `(${fmt(input.principal)}+${fmt(input.fee)}) × (1+${input.dailyRate.toFixed(6)})^${input.daysOverdue} = ${fmt(round(currentValue))}`,
  };
```

[เปิด Source Code ต้นฉบับ — engines/debt/interest.ts L17–27](engines/debt/interest.ts#L17-L27)

<a id="engine-27"></a>
##### ตรวจค้างชำระ
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-9-5)



- **รับเข้า:** วันครบกำหนด ชั่วโมงผ่อนผัน เวลาที่ตรวจ
- **ประมวลผล:** เปรียบเทียบกับเวลาหมดผ่อนผัน
- **ส่งออก:** สถานะค้างชำระ เวลาเกินกำหนด


<p align="center"><img src="docs/assets/diagrams/dnaos-40.svg" alt="วันครบกำหนด ชั่วโมงผ่อนผัน เวลาที่ตรวจ · checkOverdue · สถานะค้างชำระ เวลาเกินกำหนด" width="520"></p>

```typescript
export function checkOverdue(
  dueDate: Date,
  gracePeriodHours: number,
  asOf: Date = new Date()
): OverdueCheck {
  const graceExpiry = new Date(dueDate.getTime() + gracePeriodHours * 3600_000);
  const isOverdue = asOf.getTime() > graceExpiry.getTime();
  const hoursOverdue = isOverdue
    ? Math.floor((asOf.getTime() - graceExpiry.getTime()) / 3600_000)
    : 0;

  return { isOverdue, dueDate, graceExpiry, hoursOverdue };
}
```

[เปิด Source Code ต้นฉบับ — engines/debt/overdue.ts L15–27](engines/debt/overdue.ts#L15-L27)

<a id="engine-28"></a>
##### คำนวณหนี้เต็มรูปแบบ
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-9-5)



- **รับเข้า:** เงินต้น ค่าธรรมเนียม วันครบกำหนด ยอดจ่าย สถานะ วันที่ตรวจ
- **ประมวลผล:** คำนวณดอกเบี้ย ค่าติดตาม ค่าธรรมเนียม และยอดเหลือ
- **ส่งออก:** เงินต้น ดอกเบี้ย ค่าธรรมเนียม ยอดหนี้ ยอดคงเหลือ


<p align="center"><img src="docs/assets/diagrams/dnaos-41.svg" alt="เงินต้น ค่าธรรมเนียม วันครบกำหนด ยอดจ่าย สถานะ วันที่ตรวจ · calcDebtFull · เงินต้น ดอกเบี้ย ค่าธรรมเนียม ยอดหนี้ ยอดคงเหลือ" width="520"></p>

```typescript
  const totalOutstanding = input.principal + input.feeAmount + interestAccrued + collectionFee + transactionFee;
  const remaining = Math.max(0, totalOutstanding - paid);

  const rules = {
    interest_rate: interestRate,
    grace_period_hours: gracePeriodHours,
    collection_fee_rate: collectionFeeRate,
    collection_fee_limit: collectionFeeLimit,
    transaction_fee_rate: transactionFeeRate,
  };

  return {
    principal: input.principal,
    fee: input.feeAmount,
    transactionFee: round(transactionFee),
    status: input.status,
    daysOverdue: days,
    isOverdue: overdueCheck.isOverdue,
    interestAccrued: round(interestAccrued),
    collectionFee: round(collectionFee),
    collectionCapped,
    totalOutstanding: round(totalOutstanding),
```

[เปิด Source Code ต้นฉบับ — engines/debt/engine.ts L98–119](engines/debt/engine.ts#L98-L119)

<a id="engine-29"></a>
##### สรุปการเงิน
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-9-5)



- **รับเข้า:** รายได้ตามเอกสาร เงินรับยืนยัน ค่าน้ำมัน หนี้ สลิปรอตรวจ ค่าใช้จ่าย
- **ประมวลผล:** คำนวณส่วนต่างรายได้และกระแสเงินสดจากตัวเลขรับเข้า
- **ส่งออก:** สรุปกำไรขาดทุน เงินสด ลูกหนี้ ช่องข้อมูลที่ไม่มีค่า (null)


<p align="center"><img src="docs/assets/diagrams/dnaos-42.svg" alt="รายได้ตามเอกสาร เงินรับยืนยัน ค่าน้ำมัน หนี้ สลิปรอตรวจ ค่าใช้จ่าย · buildFinancialStatements · สรุปกำไรขาดทุน เงินสด ลูกหนี้ ช่องข้อมูลที่ไม่มีค่า (null)" width="520"></p>

```typescript
  return {
    profit_and_loss: {
      revenue_documented: revenueDocumented,
      expenses_recorded: money(expensesRecorded),
      gross_cash_margin: money(paymentsReceivedVerified - expensesRecorded),
      net_document_margin: money(revenueDocumented - expensesRecorded),
    },
    statement_of_financial_position: {
      cash_verified: paymentsReceivedVerified,
      receivables_known: money(receivablesKnown),
      pending_verification_assets: unverifiedTransferSlips,
      liabilities_known: null,
      equity_known: null,
      data_gap_note:
        "งบฐานะการเงินนี้แสดงเฉพาะเงินสดที่ยืนยันแล้ว ลูกหนี้/ยอดค้างรับที่ระบบมี และสลิปที่รอตรวจสอบ ระบบยังไม่มีบัญชีทุน สินทรัพย์ถาวร และหนี้สินโครงสร้างจริง จึงไม่เติมตัวเลขฝั่ง liabilities/equity",
    },
    cash_basis: {
      cash_in_verified: paymentsReceivedVerified,
      cash_out_recorded: money(expensesRecorded),
      net_cash_movement: money(paymentsReceivedVerified - expensesRecorded),
    },
```

[เปิด Source Code ต้นฉบับ — engines/accounting/financial-statements.ts L49–69](engines/accounting/financial-statements.ts#L49-L69)

<a id="engine-30"></a>
##### หลักฐานสินเชื่อภายใน
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-9-5)



- **รับเข้า:** เลขข้อตกลง เลขเอกสาร ผู้ดำเนินการ เอกสารเดิมถ้ามี
- **ประมวลผล:** จัดทำหลักฐานเอกสารข้อตกลง
- **ส่งออก:** เลขเอกสาร รุ่นเอกสาร อ้างอิงต้นทาง และไฟล์หลักฐาน


<p align="center"><img src="docs/assets/diagrams/dnaos-43.svg" alt="เลขข้อตกลง เลขเอกสาร ผู้ดำเนินการ เอกสารเดิมถ้ามี · createInternalCreditEvidenceDocument · เลขเอกสาร รุ่นเอกสาร อ้างอิงต้นทาง และไฟล์หลักฐาน" width="520"></p>

```typescript
export async function createInternalCreditEvidenceDocument(input: { agreement_id: string; document_no: string; actor: string; existing_document_id?: string }, deps: Pick<InternalCreditEvidenceDeps, "getAgreement" | "getReceiptBindings" | "getAcceptance" | "getDebtSnapshot" | "createDocument" | "createVersion" | "linkInboundSource" | "storeDocumentArtifacts" | "insertBinding" | "getArtifactIds">): Promise<CreditEvidenceDocumentResult> {
  const agreement = await deps.getAgreement(input.agreement_id); if (!agreement) throw new Error("CREDIT_AGREEMENT_NOT_FOUND: ไม่พบสัญญา");
  const [receipts, acceptance] = await Promise.all([deps.getReceiptBindings(agreement.id), deps.getAcceptance(agreement.id)]);
  const active = receipts.filter((r) => r.review_status === "accepted" && disbursement.has(r.classification));
  if (agreement.status !== "accepted" || acceptance?.status !== "accepted" || !active.length || !equalMoney(active.reduce((sum, r) => sum + Number(r.credited_amount ?? 0), 0), agreement.principal_amount)) throw new Error("CREDIT_EVIDENCE_PENDING_REVIEW: สัญญา สลิป หรือ LINE acceptance ยังไม่ครบถ้วน");
  const document = input.existing_document_id ? { document_id: input.existing_document_id, document_no: input.document_no, version: await deps.createVersion({ document_kind: "standalone_document", document_id: input.existing_document_id, actor: input.actor, status: "active", note: `credit agreement ${agreement.agreement_no} v${agreement.agreement_version}` }) } : await deps.createDocument({ kind: "standalone_document", document_no: text(input.document_no, "CREDIT_DOCUMENT_NO_REQUIRED"), document_type: "credit_agreement", customer_company_id: agreement.borrower_company_id, issue_date: agreement.agreed_at, reference_no: agreement.evidence_ref, notes: `Internal evidence only. Agreement ${agreement.agreement_no} v${agreement.agreement_version}; LINE acceptance ${acceptance.agreement_reference}.`, rows: [{ qty: 1, unitPrice: agreement.principal_amount }], vatEnabled: false, items: [{ description: `Principal evidence — ${agreement.agreement_no}`, qty: 1, unit: "agreement", unit_price: agreement.principal_amount }], actor: input.actor, status: "active" });
  await Promise.all(active.map((r) => deps.linkInboundSource({ receipt_document_id: r.receipt_document_id, document_kind: "standalone_document", document_id: document.document_id, actor: input.actor, evidence_ref: agreement.evidence_ref })));
  const preview = await deps.storeDocumentArtifacts(document.document_id, { type: "credit_agreement", docNumber: document.document_no, date: agreement.agreed_at, company: { name: agreement.lender_name }, customer: { name: agreement.borrower_name }, reference: agreement.evidence_ref, items: [{ description: `Principal evidence (${active.length} reviewed disbursement slip${active.length === 1 ? "" : "s"})`, qty: 1, unit: "agreement", unitPrice: agreement.principal_amount }], serviceFee: agreement.service_fee_amount, notes: `Agreement ${agreement.agreement_no} v${agreement.agreement_version}; LINE acceptance ${acceptance.agreement_reference}; immutable review evidence.`, status: "INTERNAL EVIDENCE" }, { document_version_id: document.version.id, actor: input.actor, produced_by: "canonical/internal-credit-evidence" });
  const artifactIds = await deps.getArtifactIds(document.version.id); const snapshot = await deps.getDebtSnapshot(agreement.borrower_company_id);
  await deps.insertBinding({ credit_agreement_id: agreement.id, credit_acceptance_id: acceptance.id, standalone_document_id: document.document_id, document_version_id: document.version.id, source_reference: agreement.evidence_ref, financial_snapshot: snapshot ?? {}, artifact_pdf_id: artifactIds.pdf, artifact_image_id: artifactIds.image, created_by: input.actor });
  return { agreement_id: agreement.id, document_id: document.document_id, document_version_id: document.version.id, source_reference: agreement.evidence_ref, artifact_pdf_id: artifactIds.pdf, artifact_image_id: artifactIds.image, preview: { pdfUrl: preview.pdfUrl, imageUrl: preview.imageUrl } };
}
```

[เปิด Source Code ต้นฉบับ — engines/canonical/internal-credit-evidence.ts L53–64](engines/canonical/internal-credit-evidence.ts#L53-L64)

<a id="engine-31"></a>
##### บันทึกรายจ่าย
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-9-5)



- **รับเข้า:** ประเภทเอกสาร ยอด ผู้ขาย วันจ่าย หลักฐาน ภาษี ผู้ดำเนินการ
- **ประมวลผล:** ตรวจและบันทึกรายจ่าย
- **ส่งออก:** เลขรายการค่าใช้จ่าย


<p align="center"><img src="docs/assets/diagrams/dnaos-44.svg" alt="ประเภทเอกสาร ยอด ผู้ขาย วันจ่าย หลักฐาน ภาษี ผู้ดำเนินการ · recordCompanyExpense · เลขรายการค่าใช้จ่าย" width="520"></p>

```typescript
export interface RecordCompanyExpenseInput {
  /** evidence document kind — exactly what the source flow classified (no default) */
  document_type: string;
  amount: number;
  vendor_name?: string | null;
  /** YYYY-MM-DD as read from the evidence — null stays null, never invented */
  expense_date?: string | null;
  /** set only when the expense row is anchored to a real inbound receipt */
  receipt_document_id?: string | null;
  submitted_by_line_user_id?: string | null;
  submitted_by_name?: string | null;
  submitted_by_role?: string | null;
  /** channel provenance — writer-owned allow-list (DB default 'line_chat' เมื่อไม่ส่ง):
   * admin_manual = หน้าจอ Admin กรอกเอง · line_chat = ทีมส่งในแชต · subscription_email_sync = ระบบตรวจเมล */
  source?: string | null;
  /** evidence breakdown (มี column จริงตั้งแต่ 2026-07-31) — เก็บ as-is ไม่คำนวณเอง ไม่บวกเพิ่ม */
  amount_pre_vat?: number | null;
  vat_amount?: number | null;
  tax_invoice_no?: string | null;
  notes?: string | null;
  actor: string;
  provenance?: Record<string, unknown> | null;
}

export interface CompanyExpenseResult {
  expense_id: string;
}
```

[เปิด Source Code ต้นฉบับ — engines/canonical/expense-write.ts L47–73](engines/canonical/expense-write.ts#L47-L73)

<a id="engine-32"></a>
##### ภาระจ่ายคู่ค้า
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-9-5)



- **รับเข้า:** คู่ค้า ยอด รายละเอียด เหตุการณ์ ผู้ดำเนินการ
- **ประมวลผล:** บันทึกคำขอจ่ายเป็นสถานะ pending
- **ส่งออก:** เลขรายการภาระจ่าย


<p align="center"><img src="docs/assets/diagrams/dnaos-45.svg" alt="คู่ค้า ยอด รายละเอียด เหตุการณ์ ผู้ดำเนินการ · requestPartnerPayable · เลขรายการภาระจ่าย" width="520"></p>

```typescript
export interface RequestPartnerPayableInput {
  partner_company_id?: string | null;
  /** evidence: ชื่อพาร์ตเนอร์ตามที่ระบบมี — ห้ามว่าง */
  partner_name: string;
  partner_line_user_id?: string | null;
  amount: number;
  description?: string | null;
  business_event_id?: string | null;
  actor: string;
  provenance?: Record<string, unknown> | null;
}

export interface PartnerPayableResult {
  payable_id: string;
}
```

[เปิด Source Code ต้นฉบับ — engines/canonical/expense-write.ts L126–140](engines/canonical/expense-write.ts#L126-L140)

<a id="engine-33"></a>
##### ยอดเอกสาร
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-9-5)



- **รับเข้า:** รายการสินค้า จำนวน ราคา ส่วนลด โหมด VAT WHT
- **ประมวลผล:** คำนวณยอดเอกสารจากรายการรับเข้า
- **ส่งออก:** ฐานภาษี ส่วนลด VAT WHT ยอดสุทธิ


<p align="center"><img src="docs/assets/diagrams/dnaos-46.svg" alt="รายการสินค้า จำนวน ราคา ส่วนลด โหมด VAT WHT · computeCanonicalTotals · ฐานภาษี ส่วนลด VAT WHT ยอดสุทธิ" width="520"></p>

```typescript
export function computeCanonicalTotals(input: Pick<WriteDocumentInput, "rows" | "discountAmount" | "vatEnabled" | "vatMode" | "withholdingTaxPercent">) {
  const draft = {
    rows: input.rows,
    discountAmount: input.discountAmount ?? 0,
    vatEnabled: input.vatEnabled,
    vatMode: input.vatMode ?? "exclusive",
    withholdingTaxPercent: input.withholdingTaxPercent ?? 0,
  } as unknown as DocumentDraftInput;
  const totals = calculateDocumentTotals(draft);
  return {
    subtotal: totals.subtotal,
    discount_amount: totals.discountAmount,
    taxable_base: totals.baseAmount,
    vat_mode: input.vatMode ?? (input.vatEnabled ? "exclusive" : "exclusive"),
    vat_rate: input.vatEnabled ? 7 : 0,
    vat_amount: totals.vatAmount,
    gross_amount: totals.grossAmount,
    wht_rate: round2((input.withholdingTaxPercent ?? 0) / 100),
    wht_amount: totals.withholdingAmount,
    net_payable: totals.netAmount,
  };
```

[เปิด Source Code ต้นฉบับ — engines/canonical/document-write.ts L78–98](engines/canonical/document-write.ts#L78-L98)

<a id="engine-34"></a>
##### สร้างเอกสาร
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-9-5)



- **รับเข้า:** ข้อมูลเอกสาร
- **ประมวลผล:** จัดรูปแบบเอกสาร
- **ส่งออก:** ประเภท ป้ายชื่อ เลขเอกสาร HTML สรุปยอด


<p align="center"><img src="docs/assets/diagrams/dnaos-47.svg" alt="ข้อมูลเอกสาร · generateDoc · ประเภท ป้ายชื่อ เลขเอกสาร HTML สรุปยอด" width="520"></p>

```typescript
export interface DocResult {
  type: DocType;
  label: { th: string; en: string };
  docNumber: string;
  html: string;
  summary: { subtotal: number; shipping: number; serviceFee: number; discount: number; beforeVat: number; vat: number; total: number; paid: number; remaining: number };
}

export function generateDoc(data: DocData): DocResult {
```

[เปิด Source Code ต้นฉบับ — engines/documents/engine.ts L23–31](engines/documents/engine.ts#L23-L31)

<a id="engine-35"></a>
##### สร้างไฟล์เอกสาร
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-9-5)



- **รับเข้า:** ข้อมูลเอกสาร
- **ประมวลผล:** สร้างภาพและ PDF
- **ส่งออก:** ภาพ PDF ชื่อไฟล์


<p align="center"><img src="docs/assets/diagrams/dnaos-48.svg" alt="ข้อมูลเอกสาร · createDocumentArtifacts · ภาพ PDF ชื่อไฟล์" width="520"></p>

```typescript
export async function createDocumentArtifacts(data: DocData): Promise<DocumentArtifacts> {
  ensureThaiFontForSvg()
  const svg = documentSvg(data)
  const [image, pdf] = await Promise.all([
    sharp(Buffer.from(svg)).png().toBuffer(),
    createPdf(data),
  ])
  const safeNumber = (data.docNumber ?? "document").replace(/[^a-zA-Z0-9_-]/g, "_")
  return { image, pdf, fileName: `${safeNumber}.pdf` }
}
```

[เปิด Source Code ต้นฉบับ — engines/documents/artifact.ts L241–250](engines/documents/artifact.ts#L241-L250)

<a id="nav-concept-9-6"></a>
#### [8.5 ความฉลาดที่เกิดจากข้อจำกัด](registry/CONSTITUTION.json#L213-L230)
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-9)

**นำทางในหัวข้อนี้:** [ข้อจำกัด → ปฏิเสธ → เรียนรู้](#nav-constraints-flow) · [การรับรองโมเดล AI จากเหตุการณ์ที่เกิดขึ้นจริง (แนวคิดผู้ก่อตั้ง 18 ธันวาคม 2026)](#nav-concept-9-7)



**Intelligence Through Constraints**

**DNA OS is the Control Plane, not an AI Model.**

ระบบไม่ได้ฉลาดเพราะ AI แต่ฉลาดเพราะข้อจำกัดที่กำหนดให้ทุกองค์ประกอบรับผิดชอบต่อหน้าที่ ความสัมพันธ์ และขอบเขตการกระทำของตนเอง

ข้อจำกัดไม่ได้ถูกสร้างขึ้นเพื่อลดความสามารถของ AI แต่ถูกสร้างขึ้นเพื่อไม่ให้ความสามารถในการประมวลผลภาษากลายเป็นอำนาจในการสร้างเหตุการณ์ เปลี่ยนแปลงความสัมพันธ์ หรือตัดสินใจแทนมนุษย์โดยปราศจากการควบคุม

เช่นเดียวกับการที่ผมมองเห็นความคิดของตัวเอง ผมสามารถคิดได้หลายอย่าง แต่ไม่ได้หมายความว่าทุกความคิดควรถูกส่งต่อไปสู่การกระทำ

AI สามารถสร้างข้อความและคำสั่งได้หลายรูปแบบ แต่ไม่ได้หมายความว่าทุกข้อความและทุกคำสั่งควรได้รับอนุญาตให้ดำเนินการ

ความหมายของ Self-Observation จึงถูกถ่ายทอดจากการเฝ้าระวังความคิดของมนุษย์ ไปสู่การเฝ้าระวังคำขอ คำสั่ง ความสัมพันธ์ และผลกระทบที่อาจเกิดขึ้นจากการทำงานของคอมพิวเตอร์

ผมไม่ได้ต้องการให้ AI มาเป็นผู้เฝ้าระวังระบบแทนผม แต่ต้องการสร้างระบบที่มีกฎและกลไกเฝ้าระวังการดำเนินงานของตนเอง รวมถึงการทำงานของ AI และผู้สร้างระบบด้วย

เมื่อไม่มี AI แกนกลางของ DNA OS ก็ยังคงมีความหมาย กฎเกณฑ์ ความสัมพันธ์ และหน้าที่ในการประสานการดำเนินงานตามสถาปัตยกรรมเดิม

เมื่อมี AI เข้ามาทำงานร่วมกัน AI ก็ต้องอยู่ภายใต้กฎและข้อจำกัดของสภาพแวดล้อมเดียวกัน

ผมไม่ได้ออกแบบ AI ให้เป็นสมองที่มีอำนาจเหนือทุกองค์ประกอบ แต่ผมออกแบบโครงสร้างการทำงานร่วมกันของทุกองค์ประกอบให้สามารถรับรู้ ประมวลผล ประสานงาน และควบคุมการกระทำได้ตามหน้าที่ของตนเอง

ทั้งหมดนี้เกิดขึ้นจากความคิดของผมเอง และย้อนกลับมาสู่สิ่งที่ผมต้องเฝ้าระวังมากที่สุด นั่นคือความคิดและการกระทำของตัวผมเอง

**การมองเห็นความคิดของตนเอง การเฝ้าระวังความคิด และการเฝ้าระวังการกระทำ ไม่ให้ไปสร้างความเดือดร้อนแก่ผู้อื่นในทุกมิติ**

นี่คือที่มาของ DNA OS

**เส้นทางเชื่อมแนวคิดสู่ระบบ:** [Owner Context: AI Role](registry/owner-context.json#L22-L41) · [Constitution / Constraints](registry/CONSTITUTION.json#L213-L230) · [AI Gateway](services/ai/gateway.ts#L67-L90) · [Rule-based Dispatcher](engines/validation/dispatcher.ts#L393-L451) · [Execution Contract](registry/EXECUTION_CONTRACT.json#L22-L36)


<a id="nav-constraints-flow"></a>

**ข้อจำกัด → ปฏิเสธ → เรียนรู้ — เส้นทางปฏิบัติและหลักฐาน**

ผลผิดพลาดต้องคงเป็นหลักฐาน ไม่เปลี่ยน FAIL เป็น PASS และไม่ใช้ความต้องการแทนสิทธิ์.

<p align="center"><img src="docs/assets/diagrams/dnaos-49.svg" alt="command · registry / scope / confirmation · reject · ตรวจหลักฐาน" width="740"></p>

```typescript
  if (def.requires_confirmation && !confirmed) {
    return {
      ok: false,
      command,
      data: null,
      requires_confirmation: true,
      violations: violations.length > 0
        ? violations
        : [`command "${command}" ต้องได้รับการยืนยันจากมนุษย์ก่อน (Rule 72)`],
    };
  }

  if (violations.length > 0) {
    return { ok: false, command, data: null, requires_confirmation: def.requires_confirmation, violations };
  }
```

ที่มา: [engines/validation/dispatcher.ts L437–451](engines/validation/dispatcher.ts#L437-L451)

**ขอบเขตหลักฐาน:** [DNA-000215](registry/CHANGELOG.json#L3486) (2026-10-11) ปฏิเสธคำสั่งนอกทะเบียน; [DNA-000234](registry/CHANGELOG.json#L3879) (2026-12-12) TypeScript 64 errors ณ 7b40677f.


<a id="nav-concept-9-7"></a>
##### การรับรองโมเดล AI จากเหตุการณ์ที่เกิดขึ้นจริง (แนวคิดผู้ก่อตั้ง 18 ธันวาคม 2026)
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-concept-9-6)

**นำทางในหัวข้อนี้:** [ตำแหน่ง Source Code เดิม](#nav-ai-cert-source) · [จุดต่อ Event Bus](#nav-ai-cert-event)



DNA OS ไม่ได้สร้างขึ้นเพื่อขอให้โมเดล AI รับรองความเป็นไปได้ของระบบ แต่เป็นโครงสร้างที่ให้โมเดล AI เข้ามาทำงานร่วมกับเทคโนโลยีอื่นและการดำเนินงานในโลกกายภาพ เมื่อเกิดการกระทำและผลลัพธ์ขึ้นแล้ว จึงบันทึกเหตุการณ์และสร้างเอกสารรับรองจากสิ่งที่เกิดขึ้น เช่นเดียวกับเอกสารทางธุรกิจที่มีเหตุการณ์ต้นทางของตนเอง ใบรับรองไม่ใช่คำประกาศความสามารถล่วงหน้าหรือคำประเมินของโมเดลเกี่ยวกับตนเอง

<a id="nav-ai-cert-source"></a>

**ตำแหน่งต่อยอดจาก Source Code เดิม**

| ตำแหน่ง | ข้อมูลและหน้าที่ที่มีอยู่ในโค้ด |
|---|---|
| [AI Gateway](services/ai/gateway.ts#L149-L196) และ [AI Evidence Contract](services/ai/adapterContract.ts#L77-L114) | เลขคำขอ เจ้าของ Session ความสามารถ ผู้ให้บริการ โมเดล เลขหลักฐาน เวลา สถานะ requested / completed / failed / denied |
| [Runtime Command](core/runtime/engine.ts#L58-L104) และ [Execution Trace](core/runtime/trace.ts#L48-L77) | คำสั่ง ผู้กระทำ ขอบเขตบัญชี เครื่องมือ ร่องรอย ผลลัพธ์ และข้อผิดพลาด |
| [Event Bus](engines/integration-gateway/event-bus/bus.ts#L31-L49) | รับ GatewayEvent ตรวจรูปแบบและช่องทาง ส่งเข้า Runtime แล้วบันทึกเหตุการณ์ |
| [Event Evidence Store](engines/integration-gateway/evidence/store.ts#L11-L30) | บันทึกเหตุการณ์ตาม event_id พร้อมหลักฐานและเวลา |
| [Business Event Writer](engines/canonical/event-write.ts#L93-L172) | บันทึกเหตุการณ์ธุรกิจพร้อมต้นทาง ผู้กระทำ และข้อมูลประกอบ |
| [Document Writer](engines/canonical/document-write.ts#L35-L73) และ [Generated Artifact](engines/canonical/artifact-write.ts#L47-L111) | กลไกเอกสาร รุ่นเอกสาร ไฟล์ที่สร้าง และ SHA-256 สำหรับตรวจสอบไฟล์ |

<a id="nav-ai-cert-event"></a>

**จุดที่จะต่อจาก Event Bus เดิม**

```typescript
  dispatchEvent(`gateway.${event.capability}`, `integration-gateway:${event.provider}`, event);

  const write = await recordGatewayEvent(db, event);
  if (!write.ok) return { ok: false, reason: write.error };
```

ที่มา: [Event Bus L39–42](engines/integration-gateway/event-bus/bus.ts#L39-L42)

ตำแหน่งอ้างอิงสำหรับนำเหตุการณ์ไปประกอบเอกสารคือหลังการบันทึกหลักฐานสำเร็จ ไม่ใช่ก่อนการกระทำหรือเพียงจุดที่ Runtime ส่งเหตุการณ์เข้าหน่วยความจำ เพราะ L39 เกิดก่อนการบันทึกที่ L41–42 สำหรับประเภท propose ยังมีขั้นตอนบันทึกข้อเสนอที่ L44–47 ซึ่งไม่ใช่ผลการดำเนินงานจริง

<p align="center"><img src="docs/assets/diagrams/dnaos-50.svg" alt="AI Gateway: provider / model / requestId / evidenceId · Runtime: command / traceId / ผลการทำงาน · เหตุการณ์และหลักฐานผลที่เกิดขึ้นจริง · Event Bus เดิม: publish · บันทึกหลักฐานสำเร็จ: recordGatewayEvent · ข้อมูลประกอบเอกสารรับรองผลการปฏิบัติงาน · เอกสารและไฟล์อ้างอิงเหตุการณ์" width="740"></p>

ลูกศรทึบคือการเรียกบันทึกที่ปรากฏใน Event Bus เดิม ลูกศรประคือจุดเชื่อมตามแนวคิดที่บันทึกไว้ ไม่ใช่การอ้างว่ามีการเรียกใช้ครบแล้ว หรือการกำหนดให้สร้างโมดูลใหม่

- [AI Gateway L178–196](services/ai/gateway.ts#L178-L196): completed หมายถึงการเรียกโมเดลคืนผลแล้ว ไม่ใช่การยืนยันว่างานธุรกิจหรือการกระทำในโลกกายภาพสำเร็จ ต้องอ้างอิงผลของงานนั้นเอง
- [emitDefaultEvidence L74–87](services/ai/gateway.ts#L74-L87): ใช้ upsert สถานะสุขภาพระบบด้วย service_key เดียว จึงเป็นสถานะล่าสุด ไม่ใช่ประวัติการเรียกโมเดลครบทุกครั้ง ส่วน [GatewayEvent contract](engines/integration-gateway/contracts/event.ts#L22-L104) มีชุด provider และ capability ที่กำหนดไว้ แต่ยังไม่มีเหตุการณ์ผลการปฏิบัติงานของโมเดล AI โดยเฉพาะ จุดนี้ต้องนำความหมายที่ผู้ก่อตั้งกำหนดไปเชื่อมกับทะเบียนเหตุการณ์เดิม
- เชื่อมเลขอ้างอิงคำขอ ร่องรอยการทำงาน และเหตุการณ์จริง โดยไม่ถือว่ารหัสเหล่านี้เชื่อมกันอยู่แล้วในโค้ดปัจจุบัน
- เอกสารรับรองต้องเกิดจากผลการปฏิบัติงานที่อ้างกลับได้ ระบุโมเดลที่ทำงานจริง งานที่ได้รับมอบหมาย เครื่องมือที่ใช้ ผลที่เกิดขึ้น เวลา และหลักฐานต้นทาง ไม่เปลี่ยนผลล้มเหลวให้เป็นผลสำเร็จ และไม่เปิดเผยข้อมูลของบัญชีอื่น

บันทึกนี้เป็นตำแหน่งต่อยอดตามแนวคิดผู้ก่อตั้ง ไม่ได้เพิ่มประเภทเอกสาร คำสั่ง Event ฐานข้อมูล หรือกลไกใหม่ และไม่ได้กำหนดเกณฑ์รับรองแทนผู้ก่อตั้ง


---

<a id="nav-architecture"></a>
## โครงสร้างสถาปัตยกรรม (Layered Architecture)
[สารบัญหลัก](#guide-navigation)

**นำทางในหัวข้อนี้:** [1. Core](#nav-architecture-1) · [2. Gateway](#nav-architecture-2) · [3. Registry](#nav-architecture-3) · [4. Engines](#nav-architecture-4) · [5. Plugins](#nav-architecture-5) · [6. Services](#nav-architecture-6) · [7. Cognitive](#nav-architecture-7) · [8. Presenter](#nav-architecture-8) · [9. Browser](#nav-architecture-9)



DNA OS ใช้สถาปัตยกรรมแบบ Layered ซึ่งแต่ละชั้น (Layer) มีหน้าที่และความรับผิดชอบที่ชัดเจนตามที่ระบุไว้ใน `registry/architecture.json`. [2]

<a id="nav-architecture-1"></a>
### [1. Core](registry/architecture.json#L23)
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-architecture)

**นำทางในหัวข้อนี้:** [resolve handler](#nav-core-flow)


*   **หน้าที่**: เป็นแกนกลางของ Runtime, ไม่เคยเปลี่ยนแปลง (never forks) และเป็นศูนย์รวมของกฎเกณฑ์และความจริงสูงสุด (Single Source of Truth) ของระบบ. [2, 16]
*   **หลักการสำคัญ**: Core จะรู้จักแค่ "สัญญา" (Contract) ของโมดูล แต่ไม่รู้จักตัวตนหรือชื่อของโมดูลนั้นๆ โดยตรง (Law 1). [16]
*   **โมดูลตัวอย่าง**:
    *   [`runtime/engine`](core/runtime/engine.ts#L38-L109): เครื่องยนต์หลักสำหรับโหลด Registry, รันคำสั่ง และกระจาย Event. [4]
    *   [`runtime/self-awareness`](core/runtime/self-awareness.ts#L375-L496): ระบบรู้จักและอธิบาย DNA ของตัวเองได้. [4]
    *   [`config-loader`](core/config-loader.ts#L24-L79): โหลด Business Rules และการตั้งค่าต่างๆ จากฐานข้อมูล. [4]
    *   [`connector-loader`](core/connector-loader.ts#L57-L94): จัดการ Dynamic Registry สำหรับการเชื่อมต่อภายนอก (Connectors). [18]

**เส้นทางเชื่อมแนวคิดสู่ระบบ:** [Runtime register/execute](core/runtime/engine.ts#L58-L107) · [Registry resolution](core/runtime/engine.ts#L38-L56) · [Trace](core/runtime/trace.ts#L95-L175)


<a id="nav-core-flow"></a>

**Core — resolve handler — เส้นทางปฏิบัติและหลักฐาน**

Runtime resolve handler จาก commandHandlers; unknown command ถูกปฏิเสธก่อนเรียก handler.

<p align="center"><img src="docs/assets/diagrams/dnaos-51.svg" alt="RuntimeCommand · commandHandlers · handler · completeTrace · unknown / failed" width="740"></p>

```typescript
  // Resolve handler
  const resolveStart = Date.now();
  const handler = commandHandlers[cmd.command];
  if (!handler) {
    events.push(emitEvent("command.unknown", "runtime", traceId, { command: cmd.command }));
    addStep(traceId, { layer: "runtime", module: "engine", action: "resolve.handler", input: { command: cmd.command }, duration_ms: Date.now() - resolveStart, error: `unknown command: ${cmd.command}` });
    completeTrace(traceId, "failed");
    return { success: false, command: cmd.command, traceId, timestamp, source: "runtime", error: `unknown command: ${cmd.command}`, events };
  }

  addStep(traceId, { layer: "runtime", module: "engine", action: "resolve.handler", input: { command: cmd.command }, duration_ms: Date.now() - resolveStart });
```

ที่มา: [core/runtime/engine.ts L78–88](core/runtime/engine.ts#L78-L88)

**ขอบเขตหลักฐาน:** SOURCE ONLY: ตรวจจาก Source Code ในสาขานี้ ไม่ใช่ผลทดสอบ Production ใหม่.

<a id="nav-architecture-2"></a>
### [2. Gateway](registry/architecture.json#L24)
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-architecture)

**นำทางในหัวข้อนี้:** [Gateway อนุมัติ](#nav-gateway-flow)


*   **หน้าที่**: เป็นประตูเพียงบานเดียวสำหรับการเขียนข้อมูลที่ต้องมีการยืนยัน (Confirmed Writes) เช่น การชำระเงิน, การสร้างเอกสาร หรือการจัดการ Connectors. [2]
*   **หลักการสำคัญ**: ใช้รูปแบบ [`preview → token → execute`](gateway/actions.ts#L836-L873) เพื่อให้มนุษย์ยืนยันการกระทำที่มีความเสี่ยง ([Rule 72](registry/rule-coverage.json#L127)). [12]
*   **โมดูลตัวอย่าง**:
    *   [`gateway/actions`](gateway/actions.ts#L836-L873): จัดการ Action API สำหรับการ preview และ execute การกระทำต่างๆ. [4]
    *   [`gateway/connectors`](gateway/connectors.ts#L96-L202): เป็นส่วนที่เขียนข้อมูลของ Connector และบังคับใช้กฎของ Lifecycle. [18]

**เส้นทางเชื่อมแนวคิดสู่ระบบ:** [Token issuance and consumption](gateway/actions.ts#L73-L121) · [Payment preview](gateway/actions.ts#L239-L273) · [Document preview](gateway/actions.ts#L348-L379) · [Dispatch execute](gateway/actions.ts#L836-L873) · [Connector Lifecycle](registry/connector-lifecycle.json) · [Connector Loader](core/connector-loader.ts#L144-L161)

Gateway Actions ที่ตรวจพบควบคุม payment, document.create และ debt.create ส่วน Connector Gateway มีเส้นทางจัดการ lifecycle ของตนเอง ไม่สรุปว่าทุกฟังก์ชันใช้ token flow เดียวกัน


<a id="nav-gateway-flow"></a>

**Gateway — อนุมัติ — เส้นทางปฏิบัติและหลักฐาน**

issueToken เก็บ action/payload/expiry; consumeToken ตรวจและ claim ครั้งเดียว; dispatchAction ใช้ payload ที่อนุมัติ.

<p align="center"><img src="docs/assets/diagrams/dnaos-52.svg" alt="preview · issueToken · consumeToken · execute · reject" width="740"></p>

```typescript
  if (mode === "execute") {
    if (!req.preview_token) {
      return { ok: false, mode, action, error: "ต้อง preview ก่อน — ไม่มี preview_token" };
    }
    const guard = await consumeToken(req.preview_token, action);
    if (!guard.valid) {
      return { ok: false, mode, action, error: guard.error! };
    }
    // Rule 72's whole point: execute must run on exactly what was previewed
    // and approved, not whatever the caller sends at confirm time — bug
    // found 2026-07-11: consumeToken() used to discard the stored payload,
    // so every confirm ran executeDocumentCreate() with an empty payload.
    payload = guard.payload ?? payload;
  }
```

ที่มา: [gateway/actions.ts L840–853](gateway/actions.ts#L840-L853)

**ขอบเขตหลักฐาน:** [DNA-000212](registry/CHANGELOG.json#L3424) (2026-10-11) บันทึกการตรวจและปรับ token ใน Production เดิม.

<a id="nav-architecture-3"></a>
### [3. Registry](registry/architecture.json#L30)
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-architecture)

**นำทางในหัวข้อนี้:** [Registry คำสั่งที่มีอำนาจ](#nav-registry-flow)


*   **หน้าที่**: เป็นศูนย์รวมทะเบียนของระบบ (Source of Truth for Runtime) ที่ทุกโมดูลต้องมาลงทะเบียนเพื่อให้ Core รู้จัก. [2]
*   **หลักการสำคัญ**: ระบบจะไม่มี "Shadow System" หรือโมดูลที่ไม่ได้ลงทะเบียน. [4] Registry แบ่งตามโดเมนต่างๆ เช่น `communication`, `execution`, `trace` และแต่ละโดเมนจะมี `_loader`, `_resolver`, `_schema`, `_validator` ของตัวเอง. [4]
*   **โมดูลตัวอย่าง**:
    *   [`registry/modules`](registry/modules.json): ทะเบียนของทุกโมดูลในระบบ. [2]
    *   [`registry/commands`](registry/command-registry.json): ทะเบียนของทุกคำสั่งที่ระบบรู้จัก. [2]
    *   [`registry/database/*`](registry/database): ทะเบียนสำหรับ Metadata Layer ที่เชื่อมระหว่างโค้ดกับฐานข้อมูล. [2]

**เส้นทางเชื่อมแนวคิดสู่ระบบ:** [Module Registry](registry/module-registry.json) · [Command Registry](registry/command-registry.json) · [Capability Registry](registry/capability-registry.json) · [Architecture Book](registry/architecture-book.json) · [Events](registry/events.json)


<a id="nav-registry-flow"></a>

**Registry — คำสั่งที่มีอำนาจ — เส้นทางปฏิบัติและหลักฐาน**

การมี handler จริงไม่เพียงพอหากไม่มี declaration ใน command registry.

<p align="center"><img src="docs/assets/diagrams/dnaos-53.svg" alt="command · registry · validateInput / dispatch · reject" width="740"></p>

```typescript
  const def = commands[command];

  if (!def) {
    return {
      ok: false,
      command,
      data: null,
      requires_confirmation: false,
      violations: [`command "${command}" ไม่อยู่ใน registry — Shadow Command ถูกปฏิเสธ`],
    };
  }
```

ที่มา: [engines/validation/dispatcher.ts L399–409](engines/validation/dispatcher.ts#L399-L409)

**ขอบเขตหลักฐาน:** [DNA-000215](registry/CHANGELOG.json#L3486) (2026-10-11) พบ partner.timeline มี handler แต่ไม่มี declaration.

<a id="nav-architecture-4"></a>
### [4. Engines](registry/architecture.json#L25)
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-architecture)

**นำทางในหัวข้อนี้:** [ดัชนีเครื่องยนต์เดิม](#nav-engine-index)


*   **หน้าที่**: เป็นส่วนคำนวณ Business Logic ต่างๆ เช่น ราคา, ภาษี, ดอกเบี้ย, สถานะ, รวมถึงการตรวจสอบความถูกต้อง (Validation) และจัดการ Workflow ของเอกสารและธุรกรรม. [2]
*   **หลักการสำคัญ**: ห้าม hardcode ค่าทางธุรกิจ แต่ต้องดึงจาก [`config-loader`](core/config-loader.ts#L24-L79) เสมอ. [12]
*   **โมดูลตัวอย่าง**:
    *   [`engines/pricing`](engines/pricing.ts#L24-L67): คำนวณราคาขายจาก ต้นทุน + markup. [4]
    *   [`engines/debt/engine`](engines/debt/engine.ts#L51-L125): เครื่องยนต์หลักสำหรับจัดการหนี้ คำนวณสถานะ, ดอกเบี้ย, และยอดรวม. [4]
    *   [`engines/partner/timeline`](engines/partner/timeline.ts#L73-L162): สร้าง Timeline ของคู่ค้าโดยรวมเอกสารและ Business Events เข้าด้วยกัน. [4]
    *   [`engines/connectors/tester`](engines/connectors/tester.ts): ทำหน้าที่ทดสอบการเชื่อมต่อกับบริการภายนอกจริงๆ (Real network call). [18]

**เส้นทางเชื่อมแนวคิดสู่ระบบ:** [Material Resolver](engines/material-resolver.ts#L31-L48) · [Quote handler](engines/validation/dispatcher.ts#L107-L181) · [Cost](engines/cost.ts#L30-L80) · [Fuel](engines/fuel.ts#L21-L75) · [Document totals](engines/documents/document-editor.ts#L128-L139) · [Business Impact](engines/impact/engine.ts#L21-L93)





<a id="nav-engine-index"></a>

**ดัชนีเครื่องยนต์ตามหัวข้อเดิม (35 รายการ)**

รายละเอียดอยู่ในหัวข้อแนวคิดเดิมด้านบน ดัชนีนี้ไม่ใช่โมดูลหรือทะเบียนใหม่

- **1 ประสบการณ์และเหตุการณ์:** [จำแนกเหตุการณ์](#engine-01) · [บันทึกเหตุการณ์](#engine-02)
- **2 ความต้องการและธุรกรรม:** [รับความต้องการจองสินค้า](#engine-03) · [ธุรกรรม](#engine-04)
- **3 มวล พลังงาน และทรัพยากร:** [จำแนกวัสดุ](#engine-05) · [ค้นหาแหล่งวัสดุ](#engine-06) · [ระยะทาง](#engine-07) · [เลือกประเภทรถ](#engine-08) · [ความจุรถ](#engine-09) · [น้ำมัน](#engine-10) · [ต้นทุน](#engine-11) · [เสนอราคาวัสดุ](#engine-12) · [บันทึกราคาวัสดุ](#engine-13) · [ราคาขาย](#engine-14) · [บันทึกการใช้ทรัพยากร](#engine-15)
- **4 เวลาและการไหล:** [เวลา](#engine-16) · [ชั่วโมงเครื่องจักร](#engine-17) · [GPS / SIM / Relay / Telemetry และซ่อมบำรุง](#equipment-gps-relay) · [รับการเคลื่อนไหวสต็อก](#engine-18) · [เปิดงานรถ](#engine-19) · [ติดตามรถ](#engine-20)
- **5 การสังเกตและหลักฐาน:** [ยืนยันส่งมอบ](#engine-21)
- **6 กฎและการเงิน:** [ภาษี](#engine-22) · [จัดสรรยอดชำระ](#engine-23) · [เปลี่ยนสถานะธุรกรรม](#engine-24)
- **8.4 Business Logic:** [คำนวณใบเสนอราคาเต็มรูปแบบ](#engine-25) · [ดอกเบี้ยทบต้น](#engine-26) · [ตรวจค้างชำระ](#engine-27) · [คำนวณหนี้เต็มรูปแบบ](#engine-28) · [สรุปการเงิน](#engine-29) · [หลักฐานสินเชื่อภายใน](#engine-30) · [บันทึกรายจ่าย](#engine-31) · [ภาระจ่ายคู่ค้า](#engine-32) · [ยอดเอกสาร](#engine-33) · [สร้างเอกสาร](#engine-34) · [สร้างไฟล์เอกสาร](#engine-35)

<a id="nav-architecture-5"></a>
### [5. Plugins](registry/architecture.json#L29)
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-architecture)

**นำทางในหัวข้อนี้:** [Developer Accessories และ LINE OA](#nav-plugin-flow)


*   **หน้าที่**: พื้นที่ส่วนขยายและเครื่องมือเสริม (Developer Accessories) เช่น local App Drivers, Computer Use และ macOS Automation; ไม่ใช่แกนหลักของธุรกิจหรือเส้นทาง LINE OA. [2]
*   **หลักการสำคัญ**: Plugin ห้ามเรียกใช้ Core หรือ Plugin อื่นโดยตรง แต่ต้องสื่อสารผ่าน Gateway ด้วย Event เท่านั้น (Law 2 & 3). [16]
*   **โมดูลตัวอย่าง**:
    *   [`plugins/drivers/base`](plugins/drivers/base.ts#L16-L58): Driver พื้นฐานสำหรับเปิด/โฟกัส/ปิดแอปและตรวจสถานะบนเครื่องพัฒนา macOS. [4]
    *   [`plugins/drivers/line`](plugins/drivers/line.ts): เครื่องมือเสริมจำลองการโต้ตอบ UI ของ LINE Desktop ผ่าน AppleScript; ไม่ใช่ LINE OA API และไม่ยืนยันว่าคำสั่ง UI ใช้งานสำเร็จจริง. [4]
    *   `platform/mac`: ชื่อในทะเบียนเดิมสำหรับ local computer-use operations; ไม่ใช่ข้อกำหนดของ Production. [4]

**เส้นทางเชื่อมแนวคิดสู่ระบบ:** [Base Driver](plugins/drivers/base.ts#L16-L58) · [LINE Driver](plugins/drivers/line.ts) · [Shell / macOS operations](plugins/runtime/shell.ts#L8-L50) · [Plugin dependencies](registry/dependency-graph.json#L45-L50)

ชื่อ `platform/mac` ในข้อความเดิมไม่พบไฟล์ `.ts` ตามตำแหน่งที่ตรวจ จึงเชื่อมไปยังฟังก์ชัน macOS ที่พบจริงโดยไม่เปลี่ยนชื่อเดิมในเอกสาร


<a id="nav-plugin-flow"></a>

**Plugins — Developer Accessories กับ LINE OA — เส้นทางปฏิบัติและหลักฐาน**

macOS เป็นเครื่องที่ผู้พัฒนาใช้ทดสอบ; desktop driver เป็นเครื่องมือ local computer use ไม่ใช่ LINE OA API. LINE OA ใช้ Webhook และ Messaging API; legacy handlers ใน webhook เดิมยังมีอยู่ ไม่อ้างว่าทุก handler ย้ายเสร็จแล้ว.

รายละเอียดเส้นทางลูกค้า LINE OA และ Webhook อธิบายไว้ใน [หัวข้อ 8.2](#82-จากความคิดสู่คำสั่ง-และจากคำสั่งสู่การกระทำ) เพื่อไม่ให้เกิดคำอธิบายเส้นทางธุรกิจซ้ำในชั้น Plugins.



```typescript
  async launch(): Promise<StepResult> {
    const s = Date.now();
    try {
      await openApp(this.macName);
      await waitUntilRunning(this.macName);
      return ok("launch", this.appName, s, { launched: this.appName });
    } catch (e) { return fail("launch", this.appName, s, (e as Error).message); }
  }
```

ที่มา: [plugins/drivers/base.ts L23–30](plugins/drivers/base.ts#L23-L30)

```typescript
  const gate = await signatureGate(rawBody, signature, channelSecret)
```

ที่มา: [supabase/functions/line-webhook-v2/index.ts L69–69](supabase/functions/line-webhook-v2/index.ts#L69-L69)

```typescript
  const forward = forwardLineInbound(rawBody, signature)
```

ที่มา: [supabase/functions/line-webhook-v2/index.ts L134–134](supabase/functions/line-webhook-v2/index.ts#L134-L134)

[Messaging API reply / push](supabase/functions/line-webhook-v2/engines/response.ts#L153-L200)

**ขอบเขตหลักฐาน:** [DNA-000183](registry/CHANGELOG.json#L2902) (2026-09-23) 53/53 และ negative controls 5/5 แต่ additive/no deploy; [DNA-000205](registry/CHANGELOG.json#L3286) (2026-10-10) signed webhook tests; [DNA-000207](registry/CHANGELOG.json#L3326) (2026-10-10) Railway production 8b6a0a33 ส่ง LINE สำเร็จ ไม่ใช่ Desktop Driver.

<a id="nav-architecture-6"></a>
### [6. Services](registry/architecture.json#L28)
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-architecture)

**นำทางในหัวข้อนี้:** [Connector Run Gate](#nav-services-flow)


*   **หน้าที่**: เป็นขอบเขตของการทำ I/O (Input/Output) ทั้งหมด เช่น การเชื่อมต่อฐานข้อมูล (DB), Realtime, สะพานเชื่อมต่อ AI และ Middleware ต่างๆ. [2]
*   **หลักการสำคัญ**: Layer อื่นๆ (ยกเว้น Core และ Gateway บางส่วน) ห้าม import `@supabase/supabase-js` โดยตรง แต่ต้องเรียกผ่าน Services Layer. [12]
*   **โมดูลตัวอย่าง**:
    *   [`services/supabase/queries`](services/supabase/queries.ts#L7-L24): เป็นที่เดียวสำหรับสร้าง Supabase client และฟังก์ชัน Query ทั้งหมด. [4]
    *   `services/ai/bridge-openai`: ใช้ GPT-4o-mini ในการแปลภาษาไทยเป็น JSON command. [4]
    *   `services/middleware/auth`: Middleware สำหรับตรวจสอบสิทธิ์ผู้ใช้ผ่าน Bearer token. [4]

**เส้นทางเชื่อมแนวคิดสู่ระบบ:** [Supabase queries](services/supabase/queries.ts#L7-L24) · [Translator](services/ai/translator.ts#L143-L160) · [AI Gateway](services/ai/gateway.ts#L67-L205) · [Require Auth](core/auth/requireAuth.ts#L12-L32) · [Service dependencies](registry/dependency-graph.json#L55-L57)

ชื่อ `services/ai/bridge-openai` และ `services/middleware/auth` ในคำอธิบายเดิมไม่พบไฟล์ `.ts` ณ ตำแหน่งที่ระบุ จึงใช้ลิงก์ไปยังกลไกปัจจุบันที่อ่านได้ ไม่อ้างว่าไฟล์เก่ายังคงอยู่


<a id="nav-services-flow"></a>

**Services — Connector Run Gate — เส้นทางปฏิบัติและหลักฐาน**

ก่อน Run ต้องพบ Connector ผ่าน Test และ Enable; ไม่ใช่การเปิดแอปบน macOS.

<p align="center"><img src="docs/assets/diagrams/dnaos-54.svg" alt="service caller · requireConnector · connected and enabled · run · reject" width="740"></p>

```typescript
  if (c.status !== "connected") {
    await logConnectorLifecycleEvent(db, c.id, "run_rejected", { note: `caller=${caller}`, newValue: `status=${c.status}` });
    throw new ConnectorRejectedError(slug, `ยังไม่ผ่าน Test (status ปัจจุบัน: ${c.status})`);
  }
  if (!c.enabled) {
    await logConnectorLifecycleEvent(db, c.id, "run_rejected", { note: `caller=${caller}`, newValue: "enabled=false" });
    throw new ConnectorRejectedError(slug, "ยังไม่ได้ Enable — ต้องกด Enable จากหน้า /admin/connectors ก่อน");
  }

  await logConnectorLifecycleEvent(db, c.id, "run", { note: `caller=${caller}` });
  return c;
```

ที่มา: [core/connector-loader.ts L150–160](core/connector-loader.ts#L150-L160)

**ขอบเขตหลักฐาน:** [DNA-000205](registry/CHANGELOG.json#L3286) (2026-10-10) บันทึก Connect กับ LINE เดิม; ไม่ยืนยันทุก branch ของ Run Gate.


<a id="nav-architecture-7"></a>
### [7. Cognitive](registry/architecture.json#L26)
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-architecture)

**นำทางในหัวข้อนี้:** [วางแผนและเรียกเครื่องมือ](#nav-cognitive-flow)


*   **หน้าที่**: ประสานกระบวนการทำความเข้าใจเจตนา วางแผน ดำเนินงาน และทบทวนผล (Cognitive Pipeline: Intent → Plan → Execute → Reflect).
*   **หลักการสำคัญ**: แผนการดำเนินงานต้องอยู่ภายใต้สัญญาและกฎเกณฑ์ของระบบ การเข้าใจเจตนาไม่ใช่การได้รับอำนาจในการอนุมัติธุรกรรมแทนผู้ใช้.
*   **โมดูลตัวอย่าง**:
    *   [`cognitive/intent`](cognitive/intent/index.ts) และ [`cognitive/objective`](cognitive/objective/manager.ts#L113): จัดการเจตนาและเป้าหมายของการดำเนินงาน.
    *   [`cognitive/pipeline`](cognitive/pipeline.ts): ประสานกระบวนการตั้งแต่รับเจตนาจนถึงการทบทวนผล.
    *   [`cognitive/planner`](cognitive/planner/engine.ts#L106): วางแผนลำดับการทำงาน.
    *   [`cognitive/executor`](cognitive/executor/index.ts#L24-L65): ดำเนินงานตามแผนผ่านกลไกที่เกี่ยวข้อง.
    *   [`cognitive/reflection`](cognitive/reflection/engine.ts#L41) และ [`cognitive/evaluation`](cognitive/evaluation/engine.ts#L41): ทบทวนและประเมินผล.
*   **ความหมายในโลกธุรกิจ**: เมื่อผู้ประกอบการต้องการติดตามยอดค้างชำระของคู่ค้า การเข้าใจเจตนาว่าต้องการตรวจสอบหนี้ ไม่ใช่สั่งตัดหนี้หรือเปลี่ยนยอดเงิน เป็นจุดเริ่มต้นของการวางแผน การเรียกข้อมูลและการประมวลผลต้องสัมพันธ์กับ Registry, Engines และขอบเขตสิทธิ์ของผู้สั่งงาน โดย Gateway คงบทบาทในการควบคุมการกระทำที่ต้องได้รับการยืนยัน.

**เส้นทางเชื่อมแนวคิดสู่ระบบ:** [Objective](cognitive/objective/manager.ts#L113) · [Planner](cognitive/planner/engine.ts#L106) · [Executor / material.quote](cognitive/executor/index.ts#L604-L652) · [Document preview](cognitive/executor/index.ts#L415-L453) · [Reflection](cognitive/reflection/engine.ts#L41)

ไฟล์ intent/index.ts ที่ลิงก์ไว้เป็นจุดประกาศ (stub); intent catalog ที่ใช้ใน pipeline อ่านได้จาก [cognitive/pipeline.ts](cognitive/pipeline.ts#L25-L53)


<a id="nav-cognitive-flow"></a>

**Cognitive — วางแผนและเรียกเครื่องมือ — เส้นทางปฏิบัติและหลักฐาน**

executePlan หยุดเมื่อถามผู้ใช้หรือไม่มี step; เรียงกลุ่มและ step; แยก registry command กับ direct reader. ไม่อ้างว่าทุก step ไป dispatcher โดยตรง.

<p align="center"><img src="docs/assets/diagrams/dnaos-55.svg" alt="ExecutionPlan · ask_user / empty? · sort steps · registry command / direct reader · runStep · no execution" width="740"></p>

```typescript
export async function executePlan(plan: ExecutionPlan, worldState: WorldState): Promise<StepResult[]> {
  if (plan.ask_user || plan.steps.length === 0) return [];

  const results: StepResult[] = [];

  for (const step of [...plan.steps].sort((a, b) => a.group - b.group || a.id - b.id)) {
    const started = Date.now();
    const registryCommand = toRegistryCommand(step.tool);
    const usesRegistryCommand = Boolean(registryCommand && isRegistered(registryCommand));
    const directReader = !usesRegistryCommand && DIRECT_READ_TOOLS.has(step.tool);
    const sourceReference = `cognitive/executor/index.ts#${step.tool}`;
```

ที่มา: [cognitive/executor/index.ts L34–44](cognitive/executor/index.ts#L34-L44)

**ขอบเขตหลักฐาน:** [DNA-000215](registry/CHANGELOG.json#L3486) (2026-10-11) หลักฐาน MCP/Reader ไม่ใช่ทุก Cognitive workflow.

<a id="nav-architecture-8"></a>
### [8. Presenter](registry/architecture.json#L27)
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-architecture)

**นำทางในหัวข้อนี้:** [แสดงผล](#nav-presenter-flow)


*   **หน้าที่**: สรุป จัดรูปแบบ และอธิบายผลที่ผ่านการประมวลผลมาแล้ว (Post-hoc Summarization / Explanation).
*   **หลักการสำคัญ**: Presenter ไม่ใช่ผู้กำหนดผลทางธุรกิจ และห้าม import จาก Engines ตามกฎ `presenter_no_engines` ใน [Dependency Graph](registry/dependency-graph.json#L41-L44). การสร้าง Timeline เป็นหน้าที่ของ Engines ไม่ใช่ Presenter.
*   **โมดูลตัวอย่าง**:
    *   [`presenter/enricher`](presenter/enricher.ts#L17): จัดเตรียมข้อมูลประกอบการนำเสนอ.
    *   [`presenter/formatter`](presenter/formatter.ts): จัดรูปแบบผลลัพธ์ให้เหมาะกับการสื่อสาร.
    *   [`presenter/ranker`](presenter/ranker.ts#L41): จัดลำดับข้อมูลสำหรับนำเสนอ.
    *   [`presenter/explainer`](presenter/explainer.ts): อธิบายที่มา วิธีคำนวณ และเวลาของข้อมูล.
*   **ความหมายในโลกธุรกิจ**: เมื่อข้อมูลหนี้ของคู่ค้าผ่านการประมวลผลแล้ว ผู้ประกอบการต้องเข้าใจยอดค้างชำระและที่มาของยอดนั้นเพื่อใช้วางแผนกระแสเงินสด Presenter มีหน้าที่ถ่ายทอดผลดังกล่าวให้อ่านเข้าใจได้ โดยไม่เปลี่ยนยอดหนี้หรือสร้างความหมายทางการเงินใหม่แทนกระบวนการที่รับผิดชอบ.

**เส้นทางเชื่อมแนวคิดสู่ระบบ:** [Formatter](presenter/formatter.ts) · [Ranker](presenter/ranker.ts#L41) · [Explainer](presenter/explainer.ts) · [Presenter dependency](registry/dependency-graph.json#L41-L44) · [Partner Timeline (Engine)](engines/partner/timeline.ts#L73-L162)


<a id="nav-presenter-flow"></a>

**Presenter — แสดงผล — เส้นทางปฏิบัติและหลักฐาน**

formatDocumentCreateResult อ่านยอดจาก summary และจัดรูปแบบ; fallback 0 ไม่ใช่สิทธิ์สร้างยอดใหม่ หากผลไม่ครบต้องตรวจต้นทาง.

<p align="center"><img src="docs/assets/diagrams/dnaos-56.svg" alt="document result · formatDocumentCreateResult · formatted total" width="520"></p>

```typescript
export function formatDocumentCreateResult(record: Record<string, unknown>): FormattedResult {
  const summary = record.summary as Record<string, unknown> | undefined;
  const total = Number(summary?.total ?? 0);
  const documentNumber = String(record.document_number ?? "-");
  const partyName = String(record.party_name ?? "-");
```

ที่มา: [presenter/formatter.ts L75–79](presenter/formatter.ts#L75-L79)

**ขอบเขตหลักฐาน:** [DNA-000210](registry/CHANGELOG.json#L3377) (2026-10-10) กู้คืนไฟล์เอกสารบน Railway production f05b903e; ไม่ใช่ผลทดสอบ formatter โดยตรง.

<a id="nav-architecture-9"></a>
### [9. Browser](registry/architecture.json#L31)
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-architecture)

**นำทางในหัวข้อนี้:** [ขอบเขต Browser](#nav-browser-flow) · [ประวัติ Deployment และหลักฐาน](#nav-deployment-history)


*   **หน้าที่**: เป็นขอบเขตสถาปัตยกรรมสำหรับการทำงานที่เหมาะสมกับเบราว์เซอร์ (Browser Safe).
*   **หลักการสำคัญ**: การนำการสังเกตหรือการแสดงผลไปสู่เบราว์เซอร์ไม่ใช่การให้อำนาจแก่เบราว์เซอร์ในการเปลี่ยนกฎหรือข้ามกลไกควบคุมของระบบ.
*   **โมดูลที่ระบุในทะเบียน**:
    *   `observatory/index.html`: จุดที่ระบุไว้สำหรับ Observatory.
*   **ความหมายในโลกธุรกิจ**: การมองเห็นสถานะของการดำเนินงานผ่านหน้าจอเปรียบได้กับการมองแผงควบคุมของกิจการ ผู้ใช้งานรับรู้สิ่งที่กำลังเกิดขึ้นเพื่อประกอบการตัดสินใจ แต่การรับรู้ข้อมูลกับการมีอำนาจสั่งเปลี่ยนแปลงข้อมูลไม่ใช่สิ่งเดียวกัน.
*   **สถานะตามทะเบียนสถาปัตยกรรม**: Browser Safe เป็นชั้นที่ประกาศไว้ใน [`registry/architecture.json`](registry/architecture.json#L31) (declared, not yet built).

**เส้นทางเชื่อมแนวคิดสู่ระบบ:** [Browser declaration](registry/architecture.json#L31) · [Existing status / Existence](registry/existence.json#L687)

ไม่มีลิงก์ไปยัง `observatory/index.html` เพราะตำแหน่งที่ตรวจไม่พบไฟล์ และทะเบียนระบุว่า declared, not yet built



<a id="nav-browser-flow"></a>

**Browser — ขอบเขตที่ประกาศไว้**

<p align="center"><img src="docs/assets/diagrams/dnaos-57.svg" alt="Architecture Registry · Browser Safe - declared · Observatory - not yet built" width="520"></p>

ทะเบียนระบุ Browser Safe (declared, not yet built) ([architecture.json](registry/architecture.json#L31)); ไม่พบ observatory/index.html จากการตรวจเดิม จึงไม่แทรกโค้ดสมมติ. [DNA-000220](registry/CHANGELOG.json#L3582) (2026-12-11) Workspace ที่เคย Deploy ไม่ใช่หลักฐานว่าชั้น Observatory ถูกสร้างแล้ว.
แหล่งอ้างอิงของชั้นที่ 7–9: [Architecture Registry](registry/architecture.json), [Dependency Graph](registry/dependency-graph.json).



<a id="nav-deployment-history"></a>

**ประวัติ Deployment และสถานะของหลักฐาน — ไม่ใช่คำสั่ง Deploy**

| ประเภทหลักฐาน | บันทึกเดิม | ขอบเขต |
|---|---|---|
| Historical Production: Railway | [DNA-000207](registry/CHANGELOG.json#L3326) (2026-10-10); [DNA-000210](registry/CHANGELOG.json#L3377) (2026-10-10) | ส่ง LINE และกู้เอกสาร ณ deployment ที่บันทึก |
| Historical Production: Cloudflare | [DNA-000229](registry/CHANGELOG.json#L3775) (2026-11-24); [DNA-000220](registry/CHANGELOG.json#L3582) (2026-12-11); [DNA-000221](registry/CHANGELOG.json#L3619) (2026-12-11) | auth entry และ Workspace slices; ไม่ยืนยันทุก API/session |
| Local/test | [DNA-000215](registry/CHANGELOG.json#L3486) (2026-10-11); [DNA-000183](registry/CHANGELOG.json#L2902) (2026-09-23) | MCP/Dispatcher และ LINE Connect tests; ไม่ใช่ Production PASS |
| Known gaps | [DNA-000232](registry/CHANGELOG.json#L3839) (2026-11-24); [DNA-000234](registry/CHANGELOG.json#L3879) (2026-12-12) | stale routes และ TypeScript 64 errors ณ 7b40677f |

[VALIDATION_RESULTS](registry/VALIDATION_RESULTS.json) และ [CHANGELOG](registry/CHANGELOG.json) เป็นทะเบียนเดิม; จำนวนรายการไม่ใช่จำนวน Production PASS. ก่อน Deploy ตรวจ route และ deployment contract ปัจจุบันจากหลักฐานที่ได้รับอนุญาต. Railway, Vercel, Cloudflare หรือ Local ในบันทึกเก่าไม่ใช่คำสั่งเลือกปลายทาง. ไม่คัดข้อมูลลูกค้า token หรือ provider message ID มาใส่ README.

<a id="nav-protocol"></a>
## AI Execution Protocol (อ่านก่อนเริ่มงานทุกครั้ง)
[สารบัญหลัก](#guide-navigation)

**นำทางในหัวข้อนี้:** [เส้นทางการทำงาน](#nav-protocol-1) · [หลักการตรวจสอบก่อนดำเนินงาน](#nav-protocol-2) · [ขอบเขตสำหรับ Development Agent และ Stop Conditions](#nav-protocol-3) · [บทเรียนจากการตรวจสอบ 17 ธันวาคม 2026](#nav-protocol-4)



**One Entry. One Architecture. One Registry. One Source of Truth.**

ศูนย์บัญชาการอยู่ที่ `registry/` — ใช้ทะเบียนและกลไกเดิมเป็นแหล่งอ้างอิงร่วมกัน ห้ามสร้างไฟล์สถานะ ระบบควบคุม หรือสถาปัตยกรรมคู่ขนาน

DNA OS is the Control Plane, not an AI Model. ผู้ก่อตั้งกำหนดเจตนา ความหมายและกฎของระบบ Runtime บังคับใช้กฎ ส่วน AI และเครื่องมือปฏิบัติงานทำงานภายในขอบเขตที่ได้รับมอบหมาย ไม่ใช่ผู้กำหนดกฎหรือความสัมพันธ์ทางธุรกิจแทนผู้ก่อตั้ง

<a id="nav-protocol-1"></a>
### เส้นทางการทำงาน
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-protocol)



```text
README.md
   ↓
registry/owner-context.json + registry/CONSTITUTION.json
   ← เจตนา หลักการ กฎและอำนาจในการตัดสินใจ
   ↓
registry/EXECUTION_CONTRACT.json
   ← วิธีปฏิบัติงาน ขอบเขต และเงื่อนไขการส่งมอบ
   ↓
registry/CURRENT_STATE.json + registry/HANDOFF.json
   ← สถานะล่าสุด งานเดิมที่ค้าง และ next_step
   ↓
registry/TASK_QUEUE.json + registry/SCHEDULER.json
registry/AI_REGISTRY.json + registry/AI_SESSIONS.json + registry/LOCK_MANAGER.json
   ← ขอบเขตงาน ผู้รับผิดชอบ และการป้องกันงานทับซ้อน
   ↓
registry/architecture.json + registry/module-registry.json
registry/capability-registry.json + registry/command-registry.json
registry/dependency-graph.json + registry/existence.json
   ← กลไกเดิม ความสัมพันธ์ ข้อจำกัด และบทเรียนของระบบ
   ↓
INSPECT → TRACE → IMPACT → REPORT
   ↓
ผู้ก่อตั้งยืนยันความหมายและขอบเขต (เมื่อมีประเด็นต้องตัดสินใจ)
   ↓
EXECUTE เฉพาะงานที่ได้รับอนุญาต → VERIFY
   ↓
บันทึกผลและบทเรียนผ่านทะเบียนเดิมตาม Execution Contract
   ↓
ส่งมอบสถานะ / ปลดล็อกเฉพาะงานของตน / STOP
```

หากมีงานเดิมค้าง ให้ตรวจสถานะและ `next_step` ก่อนเริ่มงาน ห้ามข้าม Plan Lock หรือทับงานผู้อื่น การอ่านเพื่อตรวจสอบ (READ ONLY) ให้จบที่ REPORT → STOP โดยไม่อัปเดตไฟล์สถานะหรือขยายขอบเขตเอง การบันทึกสถานะและการล็อกงานสำหรับงานที่ได้รับอนุญาตให้เปลี่ยนแปลง ต้องดำเนินตามลำดับของ Execution Contract เดิม

<a id="nav-protocol-2"></a>
### หลักการตรวจสอบก่อนดำเนินงาน
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-protocol)



- **เจตนาและบริบทมาก่อนการแก้ไข:** ทำความเข้าใจเหตุการณ์ทางธุรกิจและความหมายที่ผู้ก่อตั้งกำหนด ตรวจสอบเส้นทางที่เกี่ยวข้องจากตัวตน สิทธิ์ สัญญาข้อมูล คำสั่ง ความสัมพันธ์ การประมวลผล จนถึงผลกระทบ ไม่ตัดสินจากชื่อไฟล์ ชื่อโมดูล หรือความคล้ายกันของข้อมูลเพียงอย่างเดียว
- **Connect before Create, Compose before Expand (Rule 101):** อ่านทะเบียนและคำอธิบายตนเองของโมดูล (หากมี) ก่อนตรวจ Source Code ใช้กลไกเดิมก่อนเสนอสร้างใหม่ ห้ามสร้าง Shadow System, Registry, Engine, Capability หรือ Business Logic ซ้ำ
- **ตรวจสอบความสัมพันธ์และผลกระทบ:** การมีข้อมูลอยู่ในระบบไม่ใช่การอนุญาตให้นำไปสร้างความสัมพันธ์ การเป็นเจ้าของระเบียนไม่เท่ากับการเป็นเจ้าของกิจการหรือมีอำนาจดำเนินการแทนนิติบุคคล ห้ามเชื่อมบัญชีกับบริษัทโดยอัตโนมัติเพียงเพราะข้อมูลมีอยู่เดิม ชื่อสอดคล้องกัน หรือมีประเภท CORE เมื่อยังไม่มีความหมายและเงื่อนไขที่ผู้ก่อตั้งกำหนด
- **รักษาเส้นทางควบคุม:** ตรวจสอบ Identity, Authority, Data Scope, Contract, Registry, Dependency Graph, Data Integrity และ Impact Analysis ในบริบทของเหตุการณ์เดียวกัน การกระทำที่ต้องได้รับการยืนยันต้องเคารพ Gateway และกฎ Preview → Token → Execute (Rule 72) ห้ามใช้ช่องทางอื่นเพื่อข้ามข้อจำกัดเดิม
- **แยกขอบเขตอำนาจของ AI:** AI ที่ทำงานภายใน DNA OS อยู่ภายใต้กฎของระบบ ส่วน AI Development Agent เป็นผู้ช่วยพัฒนาภายนอก ไม่ได้รับสิทธิ์เข้าถึงข้อมูลธุรกิจหรืออำนาจของผู้ใช้งานโดยอัตโนมัติ

<a id="nav-protocol-3"></a>
### ขอบเขตสำหรับ Development Agent และ Stop Conditions
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-protocol)



- งานตรวจสอบให้ใช้ Source Code เอกสาร ทะเบียน และหลักฐานเดิมในขอบเขตที่อนุญาตเท่านั้น ไม่เดา ไม่สมมติ ไม่ hardcode และไม่ใช้ผลการอ่านโค้ดแทนผลการทดสอบจริง
- ห้าม Development Agent อ่านหรือเขียนฐานข้อมูลโดยตรง ห้ามเข้าถึง Credentials, Secrets หรือ Keychain ห้ามสร้าง session หรือสวมสิทธิ์ผู้ใช้ ใช้เฉพาะ API/UI เดิมที่ได้รับอนุญาตอย่างชัดเจน
- ห้ามแก้ Schema, Migration, Security Controls, สิทธิ์ข้ามบัญชี หรือ Production และห้าม Build, Commit, Push หรือ Deploy นอกขอบเขตที่ได้รับอนุญาต ห้ามหาช่องทางเลี่ยงเมื่อถูกปฏิเสธสิทธิ์
- หากพบความเสี่ยงต่อข้อมูลธุรกิจ เงิน ธุรกรรม ตัวตน สิทธิ์ ความสัมพันธ์ หรือ Production ให้หยุดก่อนลงมือ รายงานหลักฐาน จุดติดขัด ผลกระทบ และประเด็นที่ต้องให้ผู้ก่อตั้งตัดสินใจ ห้ามแก้ไขเองเพียงเพราะตรวจพบปัญหา
- การตรวจหน้าจอธุรกิจให้ใช้ Browser/UI ตามขอบเขตที่ได้รับอนุญาต ไม่ใช้ Terminal หรือ API response เป็นตัวแทนผลการตรวจหน้าจอ และไม่แสดงรายละเอียดหลังบ้านบน Workspace ของผู้ใช้งาน

<a id="nav-protocol-4"></a>
### บทเรียนจากการตรวจสอบ 17 ธันวาคม 2026
[สารบัญหลัก](#guide-navigation) · [หัวข้อแม่](#nav-protocol)



กรณี Account Settings และ Business Registration แสดงให้เห็นว่าการดึงข้อมูลบริษัทที่มีอยู่เดิมและการสมัครยืนยันตัวตนผู้ประกอบการมีความหมายต่างกัน การเชื่อมโยงข้อมูลต้องอาศัยเหตุการณ์ เจตนา และอำนาจที่ถูกต้อง ไม่ใช่ความสอดคล้องของข้อมูลเพียงอย่างเดียว การตรวจ Source Code ยังพบเส้นทางบันทึก Account Settings ที่ไม่ผ่านวงจร Gateway หลักตามรายงานการตรวจสอบ Local จึงต้องรายงานให้ผู้ก่อตั้งพิจารณาก่อนกำหนดแนวทาง ไม่ถือเป็นการอนุญาตให้แก้ไขระบบ

เมื่อได้รับอนุญาตให้บันทึกผล ให้ใช้ `registry/CHANGELOG.json`, `registry/CURRENT_STATE.json`, `registry/HANDOFF.json` และ `registry/existence.json` ตามหน้าที่และ Execution Contract เดิม (Rule 100) โดยระบุหลักฐาน ขอบเขต ผลกระทบ สถานะจริง และงานถัดไป ห้ามสร้างทะเบียนบทเรียนหรือไฟล์สถานะซ้ำ

เอกสารส่วนนี้เป็นแนวทางปฏิบัติงานและข้อกำหนดจากผู้ก่อตั้ง ไม่ใช่การประกาศกฎหมายเลขใหม่หรือการเปลี่ยน Constitution, Execution Contract หรือสถาปัตยกรรม

**เอกสารแกนกลาง:** [Owner Context](registry/owner-context.json) · [Constitution](registry/CONSTITUTION.json) · [Execution Contract](registry/EXECUTION_CONTRACT.json) · [Current State](registry/CURRENT_STATE.json) · [Architecture](registry/architecture.json) · [Dependency Graph](registry/dependency-graph.json) · [Existence / Knowledge](registry/existence.json)



<a id="nav-manuals"></a>
## คู่มือและสารบัญระบบ
[สารบัญหลัก](#guide-navigation)

**ดัชนีหัวข้อในคู่มือเดิมที่ตรวจพบ:**

- [เอกสาร Cloudflare — traffic และ 404](docs/CLOUDFLARE_TRAFFIC_AUDIT_2026-11-23.md#traffic-summary)
- [แผนที่ Auth — Route map](docs/DNA_OS_AUTH_ROUTE_MAP_2026-11-23.md#route-map)
- [แผนที่ Auth — Services and connections](docs/DNA_OS_AUTH_ROUTE_MAP_2026-11-23.md#services-and-connections)
- [แผนที่ Auth — Build and release order](docs/DNA_OS_AUTH_ROUTE_MAP_2026-11-23.md#build-and-release-order)
- [ประวัติการพัฒนา — Event timeline](docs/DEVELOPMENT_PROVENANCE_LEDGER.md#event-timeline)
- [ประวัติการพัฒนา — Recording a bundle](docs/DEVELOPMENT_PROVENANCE_LEDGER.md#recording-a-bundle)
- [อีเมลยืนยันตัวตน — Delivery route](docs/AUTH_EMAIL_TEMPLATES_2026-11-23.md#delivery-route)
- [อีเมลยืนยันตัวตน — Release boundary](docs/AUTH_EMAIL_TEMPLATES_2026-11-23.md#release-boundary)
- [ไฟล์เทมเพลต Auth](supabase/templates/dna-os-auth-v1/README.md#files)
- [ดัชนีเทมเพลต](supabase/templates/dna-os-auth-v1/template-index.json)

**คู่มือและกลไกที่อยู่ใน README:** [ลงทะเบียน DBD](#nav-concept-7-1) · [เครื่องจักรและตำแหน่งติดตั้ง](#nav-equipment-install) · [LINE OA](#nav-concept-9-3) · [การรับรอง AI](#nav-ai-cert-event) · [คำสั่งนักพัฒนา](#nav-commands)




- [รายงานตรวจ Cloudflare traffic และ 404](docs/CLOUDFLARE_TRAFFIC_AUDIT_2026-11-23.md) — ตัวเลขคำขอ 24 ชั่วโมง, path/host ที่ล้มเหลว, Worker routes ที่ใช้งานจริง และลำดับแก้โดยไม่เปลี่ยน DNS
- [แผนที่เส้นทางล็อกอินและจุดเชื่อมบริการ](docs/DNA_OS_AUTH_ROUTE_MAP_2026-11-23.md) — จุดเริ่มต้นอ้างอิงของตัวตนงาน: หน้า `/login`, Worker, Supabase Auth, อีเมล, ซอร์สโค้ด และประวัติปล่อย Production ในฐานข้อมูล
- [คู่มือประวัติการพัฒนาและบันทึกฐานข้อมูล](docs/DEVELOPMENT_PROVENANCE_LEDGER.md) — วิธีจัดชุดการเปลี่ยนแปลง ผูก hash ของไฟล์กับ commit และบันทึกเวลาเหตุการณ์ลง Supabase
- [คู่มือระบบและแผนผังการส่งอีเมลยืนยันตัวตน](docs/AUTH_EMAIL_TEMPLATES_2026-11-23.md) — รวมเส้นทาง Supabase Auth → Resend, จุดตั้งค่า Production, และข้อกำหนดเรื่องรหัสลับ
- [ชุดเทมเพลตอีเมล Auth ทั้ง 13 แบบ](supabase/templates/dna-os-auth-v1/README.md) — ไฟล์ต้นฉบับและสารบัญจับคู่เหตุการณ์กับเทมเพลต
- [ดัชนีเครื่องอ่านได้ของเทมเพลตและเส้นทางส่ง](supabase/templates/dna-os-auth-v1/template-index.json)

<a id="nav-commands"></a>
## คำสั่งที่สำคัญสำหรับนักพัฒนา
[สารบัญหลัก](#guide-navigation) · [แนวทางปฏิบัติงาน AI](#nav-protocol) · [ทะเบียนระบบ](#nav-architecture-3)

มาตรฐานการบันทึกเวอร์ชันตาม DNA-000234/235 วันที่ 12 ธันวาคม 2026: **DNA OS Governance Gate เป็นกลไกหลักในการตรวจสอบก่อนบันทึกเวอร์ชัน ส่วน GitHub Actions เป็นเครื่องมือประกอบ** ตาม [CURRENT_STATE](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/registry/CURRENT_STATE.json) และ [Execution Contract](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/registry/EXECUTION_CONTRACT.json). คำสั่งทั้งหมดด้านล่างอ้างอิง [package.json ของสาขาพัฒนา](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/package.json).

**1. ตรวจสอบและอ่านสถานะ**

| คำสั่ง | หน้าที่ | Source Code |
|---|---|---|
| `npm run verify-env` | ตรวจสอบเครื่องมือและสภาพแวดล้อมก่อน audit | [verify-environment.sh](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/scripts/verify-environment.sh) |
| `npm run status` | แสดง Dashboard, Intelligence และ Existence | [dashboard](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/scripts/dashboard.sh) · [intelligence](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/scripts/intelligence.sh) · [existence](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/scripts/existence.sh) |
| `npm run diagnosis` | วินิจฉัยระบบจากทะเบียนและกลไกเดิม | [self-awareness.ts](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/core/runtime/self-awareness.ts) |
| `npm run history:read` | อ่านประวัติการพัฒนาตามสัญญาของเครื่องมือ | [read-development-history.ts](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/scripts/read-development-history.ts) |
| `npm run architecture:check` | ตรวจไฟล์กราฟและสรุปสถาปัตยกรรม | [check-system-control-graph.ts](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/scripts/check-system-control-graph.ts) |
| `npm run lint` | ตรวจมาตรฐานโค้ดด้วย ESLint | [package.json](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/package.json) |
| `npm run type-check` | ตรวจ TypeScript ด้วย tsc --noEmit | [package.json](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/package.json) |
| `npm run dead-code` | ตรวจหาโค้ดที่ไม่ได้ใช้งานด้วย Knip | [package.json](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/package.json) |
| `npm run duplicates` | ตรวจหาโค้ดซ้ำด้วย jscpd | [package.json](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/package.json) |

**2. ตรวจสอบก่อนบันทึกเวอร์ชัน**

| คำสั่ง | หน้าที่ | Source Code |
|---|---|---|
| `npm run precommit` | เรียกชุดตรวจสอบแบบ full ตามค่าเริ่มต้น รวมการซิงค์ทะเบียนและสร้าง Architecture Book | [pre-commit-check.sh](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/scripts/pre-commit-check.sh) |
| Git pre-commit hook | เรียกชุดตรวจสอบเดียวกันในโหมด commit ซึ่งตรวจ staged/worktree และขอบเขตการเปลี่ยนแปลง | [.githooks/pre-commit](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/.githooks/pre-commit) |
| `npm run guard` | เรียก Governance checks รวม pre-commit แบบ full | [governance.sh](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/scripts/governance.sh) |

ทั้ง precommit และ guard มีขั้นตอนสร้างหรืออัปเดตไฟล์ทะเบียน/รายงาน จึงไม่ใช่คำสั่ง READ ONLY. การติดตั้ง hook อ้างอิง prepare ใน package.json ซึ่งกำหนด core.hooksPath เป็น .githooks. ไม่ข้าม hook หรือถือว่าการผ่าน Governance เท่ากับผ่าน TypeScript, Build หรือผลการปฏิบัติงานจริงทุกประเภท.

**3. สร้างและประสานทะเบียนเดิม (ดำเนินการเมื่อได้รับอนุญาต)**

| คำสั่ง | หน้าที่ | Source Code |
|---|---|---|
| `npm run sync` | ซิงค์ Module Registry แล้วสร้าง Architecture Book, System Control Graph และ Governance Summary | [sync-registry](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/scripts/sync-registry.ts) · [build-arch-book](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/scripts/build-arch-book.ts) · [build-system-control-graph](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/scripts/build-system-control-graph.ts) · [build-governance-summary](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/scripts/build-governance-summary.ts) |
| `npm run arch-health` | สร้าง Architecture Book, รายงานสุขภาพ และ System Control Graph | [arch-health-report](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/scripts/arch-health-report.ts) |
| `npm run state:reconcile -- --dry-run` | ตรวจการประสานสถานะโดยไม่บันทึกผลลงไฟล์สถานะตามโหมด dry-run | [state-reconcile.ts](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/scripts/state-reconcile.ts) |
| `npm run state:reconcile` | ประสานและบันทึก MASTER_EXECUTION_STATE, CURRENT_STATE และ HANDOFF ตามเงื่อนไขของเครื่องมือ | [state-reconcile.ts](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/scripts/state-reconcile.ts) |

**4. ตรวจเงื่อนไข Build และ Release**

| คำสั่ง | หน้าที่ | Source Code |
|---|---|---|
| `npm run deploy-gate` | ตรวจ Governance, Release Baseline และ Dev Loop; อาจบันทึกรายงานปัญหาหรือหลักฐานตามสภาพแวดล้อมที่ตั้งค่า | [deploy-gate.ts](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/scripts/deploy-gate.ts) |
| `npm run build` | npm เรียก prebuild ซึ่งใช้ deploy-gate ก่อน next build | [package.json](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/package.json) |

Build และ Deploy เป็นคนละขั้นตอนกับการบันทึกเวอร์ชัน และต้องได้รับอนุญาตตามขอบเขตงาน ไม่ใช่คำสั่งที่ต้องรันทุกครั้งเมื่อเปิดคู่มือหรืออ่านทะเบียน.

**ข้อกำหนดการใช้งาน:** เริ่มจากอ่านขอบเขตงานและทะเบียนเดิม ตรวจสภาพแวดล้อม เลือกคำสั่งตามวัตถุประสงค์ บันทึกผลตามหลักฐานจริง ไม่เผยแพร่ Credentials และไม่ใช้คำสั่งที่เปลี่ยนแปลงทะเบียนหรือ Production นอกขอบเขตที่ได้รับอนุญาต.

รายการนี้เป็นสารบัญคำสั่งหลัก ไม่ใช่ทะเบียนคำสั่งใหม่; คำสั่งทั้งหมดและคำสั่งทดสอบเฉพาะกลไกอยู่ใน [package.json](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/package.json) โดยตรง. อัปเดตเอกสารจากการอ่าน Source Code วันที่ 18 ธันวาคม 2026 ไม่ใช่รายงานผลการรันคำสั่ง.
