<p><img src="https://dnaos.dev/assets/brand/dna-os/v1/dna-os-horizontal-mono.svg" alt="DNA OS" width="148" height="60"></p>

<a id="dnaos-guide"></a>
# DNA OS Developer Guide
<a id="guide-navigation"></a>
<a id="nav-publication-map"></a>

**สารบัญ — เอกสารตาม URL ของ DNA OS**

- [01. https://dnaos.dev/ — เว็บไซต์หลัก — ภาพรวมและแนวคิด](#nav-pub-01)
- [02. https://dnaos.dev/products — แอปพลิเคชันและความสามารถธุรกิจ](#nav-pub-02)
- [03. https://dnaos.dev/install — เริ่มใช้งานแอปพลิเคชันและบัญชี](#nav-pub-03)
- [04. https://dnaos.dev/workspace — แอปพลิเคชันภายในบัญชี — คู่มือธุรกิจ](#nav-pub-04)
- [05. https://dnaos.dev/ai-services — บริการประมวลผลของ DNA OS](#nav-pub-05)
- [06. https://dnaos.dev/developers — นักพัฒนา — สถาปัตยกรรมและการพัฒนา](#nav-pub-06)
- [07. https://dnaos.dev/developers/api/spec — API Reference — ช่องทางเรียกใช้](#nav-pub-07)
- [08. https://dnaos.dev/developers/integrations — คู่มือเชื่อมต่อ — บริการภายนอกและตัวเชื่อม](#nav-pub-08)
- [09. https://dnaos.dev/terms — ข้อกำหนดบริการและความเป็นส่วนตัว](#nav-pub-09)
- [10. https://dnaos.dev/sitemap.xml — สารบัญและการค้นพบเว็บไซต์](#nav-pub-10)
- [11. https://dnaos.dev/quickstart — เส้นทางเดิม / ยังไม่พร้อม — รอเจ้าของตัดสินใจ](#nav-pub-11)

เอกสารฉบับนี้จัดเนื้อหาต้นฉบับไว้ภายในหมวด URL โดยตรงเพื่อให้ผู้ก่อตั้งอ่านและตัดสินใจก่อนเผยแพร่. สถานะ URL อ้างอิงรายงาน Agent วันที่ 18 ธันวาคม 2026 ไม่ใช่การทดสอบรอบใหม่. หน้า 200 ไม่ได้ยืนยันว่าเครื่องยนต์หรือบริการทำงานผ่านแล้ว. ผู้ใช้งานธุรกิจใช้เครื่องมือสำเร็จรูป นักพัฒนาเข้าถึงการเชื่อมต่อตามสิทธิ์; การประมวลผลภายนอกอยู่ภายใต้กฎของ DNA OS. ไม่กำหนดราคา ไม่เปิดบริการ และไม่สร้าง URL ใหม่จากเอกสารนี้.

**รูปแบบใช้ร่วมกับหน้า Production:** หัวข้อ URL ด้านล่างคือขอบเขตของหน้าเอกสารจริง เนื้อหาภายในหมวดเป็นต้นฉบับสำหรับหน้าดังกล่าว. เมื่อผู้ก่อตั้งอนุมัติและทดสอบผ่าน ให้นำเฉพาะเนื้อหาที่อนุญาตขึ้นตาม URL เดิม โดยใช้ชื่อหัวข้อ รูปแบบแผนภาพและโค้ดตัวอย่างตรงกัน. หน้า Production จึงลิงก์กลับมาที่ commit/anchor ของต้นฉบับที่อนุญาตเท่านั้น; ห้ามถือว่าลิงก์ Source Code ทั้งหมดใน README เป็นรายการอนุมัติเผยแพร่. ไม่เปิดเผยข้อมูลบัญชี รหัสลับ ระบบภายใน หรือเส้นทางเก็บไฟล์ส่วนตัว. Repository นี้เป็นพื้นที่ที่ต้องควบคุมสิ่งที่จะบันทึกด้วย; การติดป้าย “ภายใน” ไม่ใช่การควบคุมสิทธิ์.

**วิธีอ่านสถานะ:** หน้า Production ที่ Agent รายงานว่า 200 คือหน้าเปิดได้ ไม่ใช่หลักฐานว่าความสามารถหรือ API ผ่านการทดสอบ. เนื้อหาที่มีใน README แต่ยังไม่ตรวจเทียบเนื้อหา Production ให้ถือเป็นต้นฉบับรอตรวจ; URL ที่รายงาน 404 หรือมีเฉพาะ Local/Source ยังไม่พร้อมเปิดใช้งาน. ไม่สร้างหรือเปลี่ยน URL จริงจากเอกสารนี้.

<a id="nav-pub-01"></a>
## 01. [https://dnaos.dev/](https://dnaos.dev/) — เว็บไซต์หลัก — ภาพรวมและแนวคิด
[กลับสารบัญ](#guide-navigation)

<a id="nav-concept"></a>
### [SELF-OBSERVATION](core/runtime/self-awareness.ts#L375-L496)




**นำทางในหัวข้อนี้:** [การมองเห็นความคิดของตนเอง และการเฝ้าระวังความคิดและการกระทำ](#nav-concept-1) · [1. ประสบการณ์ การสร้างเหตุ และความสัมพันธ์](#nav-concept-2) · [2. ความโลภ ความต้องการ และธรรมชาติของมนุษย์](#nav-concept-3) · [3. มวล พลังงาน แรง และความเร่ง](#nav-concept-4) · [4. เวลา การไหล และการสะท้อนกลับ](#nav-concept-5) · [5. ผู้สังเกตการณ์ และการเฝ้าระวังผู้สังเกตการณ์](#nav-concept-6) · [6. กฎ กติกา อำนาจ และสภาพแวดล้อม](#nav-concept-7) · [7. การถ่ายทอดความคิดเป็นสถาปัตยกรรมคอมพิวเตอร์](#nav-concept-8) · [8. ปัญญา วิธีคิด วิสัยทัศน์ และการออกแบบ DNA OS](#nav-concept-9)




<a id="nav-concept-1"></a>
#### การมองเห็นความคิดของตนเอง และการเฝ้าระวังความคิดและการกระทำ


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

<p align="center"><img src="docs/assets/diagrams/dnaos-01.svg" alt="runDiagnosis() · generateDigitalDNA() · สถานะกฎ / คำสั่ง / โมดูล" width="800"></p>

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


---


<a id="nav-concept-2"></a>
#### [1. ประสบการณ์ การสร้างเหตุ และความสัมพันธ์](core/runtime/trace.ts#L95-L175)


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

<p align="center"><img src="docs/assets/diagrams/dnaos-02.svg" alt="Runtime command · startTrace / handler · Execution event · Trace / callback" width="841"></p>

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



**การประมวลผลในหัวข้อนี้ — ข้อมูลรับเข้า วิธีทำงาน และผลส่งออก**


<a id="nav-concept-3"></a>
#### [2. ความโลภ ความต้องการ และธรรมชาติของมนุษย์](registry/CONSTITUTION.json#L213-L230)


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

<p align="center"><img src="docs/assets/diagrams/dnaos-05.svg" alt="actor / action / resource · resolveAuthority() · deny · เงื่อนไขอนุญาต" width="841"></p>

```typescript
export function resolveAuthority(input: ResolveAuthorityInput): AuthorityDecision {
  const { actor, action, resource, grants = [] } = input;

  // R5 — no actor, no authority.
  if (!actor || !actor.profileId) return deny("ACTOR_REQUIRED");
  if (!isKnownAction(action)) return deny("ACTION_NOT_ALLOWED");
```

ที่มา: [core/authority/resolve.ts L107–112](core/authority/resolve.ts#L107-L112)



**การประมวลผลในหัวข้อนี้ — ข้อมูลรับเข้า วิธีทำงาน และผลส่งออก**


<a id="nav-concept-4"></a>
#### [3. มวล พลังงาน แรง และความเร่ง](engines/cost.ts#L30-L80)


**นำทางในหัวข้อนี้:** [E = mc² — การแปลงมวลเป็นพลังงาน](#nav-concept-4-1) · [F = ma — แรงและการเคลื่อนตัว](#nav-concept-4-2) · [จำแนกวัสดุ](#engine-05) · [ค้นหาแหล่งวัสดุ](#engine-06) · [ระยะทาง](#engine-07) · [เลือกประเภทรถ](#engine-08) · [ความจุรถ](#engine-09) · [น้ำมัน](#engine-10) · [ต้นทุน](#engine-11) · [เสนอราคาวัสดุ](#engine-12) · [บันทึกราคาวัสดุ](#engine-13) · [ราคาขาย](#engine-14) · [บันทึกการใช้ทรัพยากร](#engine-15)



**Mass, Energy, Force & Acceleration**

วิธีคิดของผมเริ่มเชื่อมโยงเข้ากับหลักการทางฟิสิกส์และกลศาสตร์ เพราะผมไม่ได้มองธุรกิจเป็นเพียงการซื้อสินค้าแล้วนำไปขาย แต่ผมมองเห็นการเคลื่อนตัวของทรัพยากร ความต้องการ เวลา เงิน และข้อมูล


<a id="nav-concept-4-1"></a>
##### E = mc² — การแปลงมวลเป็นพลังงาน




ผมนำสมการนี้มาใช้เป็นอุปมาในการอธิบายศักยภาพทางเศรษฐกิจ

- **E — Energy:** พลังงานทางเศรษฐกิจและกระแสเงินสด
- **m — Mass:** มวลของมนุษย์ ธุรกิจ และทรัพยากรที่เชื่อมโยงกัน
- **c² — Desire Squared:** ความต้องการของมนุษย์ในฐานะตัวคูณกำลังสองตามกรอบความคิดของผม

ผมมองว่าการเพิ่มจำนวนมนุษย์และทรัพยากรเพียงอย่างเดียวไม่ใช่สิ่งที่กำหนดศักยภาพทั้งหมด แต่ความสัมพันธ์และความต้องการระหว่างองค์ประกอบเหล่านั้นสามารถเพิ่มแรงขับเคลื่อนของระบบได้อีกหลายมิติ

เลขยกกำลังสองจึงถูกนำมาใช้เพื่อสื่อถึงการขยายตัวของศักยภาพที่ไม่ได้เพิ่มขึ้นตามจำนวนองค์ประกอบเพียงอย่างเดียว


<a id="nav-concept-4-2"></a>
##### F = ma — แรงและการเคลื่อนตัว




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


<a id="nav-concept-5"></a>
#### [4. เวลา การไหล และการสะท้อนกลับ](engines/time.ts#L15-L31)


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


<a id="nav-concept-6"></a>
#### [5. ผู้สังเกตการณ์ และการเฝ้าระวังผู้สังเกตการณ์](core/runtime/self-awareness.ts#L375-L496)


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

<p align="center"><img src="docs/assets/diagrams/dnaos-25.svg" alt="Execution event · Trace · ตรวจสาเหตุ · บทเรียนในทะเบียนเดิม" width="841"></p>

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



**การประมวลผลในหัวข้อนี้ — ข้อมูลรับเข้า วิธีทำงาน และผลส่งออก**


<a id="nav-concept-7"></a>
#### [6. กฎ กติกา อำนาจ และสภาพแวดล้อม](registry/CONSTITUTION.json#L35-L106)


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



<a id="nav-authority-flow"></a>

**อำนาจ → Preview → Execute — เส้นทางปฏิบัติและหลักฐาน**

Gateway ตรวจ preview token ก่อน execute; ใช้ payload ที่อนุมัติจริง. ไม่รับรองว่าทุก caller เดินผ่านเส้นทางนี้.

<p align="center"><img src="docs/assets/diagrams/dnaos-28.svg" alt="dispatchAction · preview / issueToken · มนุษย์ยืนยัน · consumeToken · execute action · reject" width="841"></p>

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



**การประมวลผลในหัวข้อนี้ — ข้อมูลรับเข้า วิธีทำงาน และผลส่งออก**


<a id="nav-concept-8"></a>
#### [7. การถ่ายทอดความคิดเป็นสถาปัตยกรรมคอมพิวเตอร์](registry/architecture.json#L22-L31)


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

<p align="center"><img src="docs/assets/diagrams/dnaos-32.svg" alt="Registry / Constitution · Core · Gateway · Engines · Cognitive · Services · Presenter · Plugins - optional · Browser - declared" width="841"></p>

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


---


<a id="nav-concept-9"></a>
#### [8. ปัญญา วิธีคิด วิสัยทัศน์ และการออกแบบ DNA OS](registry/owner-context.json#L22-L41)


**นำทางในหัวข้อนี้:** [8.1 ความคิดของมนุษย์กับการทำงานของ AI](#nav-concept-9-1) · [8.2 จากความคิดสู่คำสั่ง และจากคำสั่งสู่การกระทำ](#nav-concept-9-2) · [8.3 ระบบเป็นผู้ควบคุม AI ไม่ใช่ AI เป็นผู้ควบคุมระบบ](#nav-concept-9-4) · [8.4 ความสัมพันธ์ระหว่าง AI กับ Business Logic](#nav-concept-9-5) · [8.5 ความฉลาดที่เกิดจากข้อจำกัด](#nav-concept-9-6)



**Wisdom, Mindset, Vision & System Design**

DNA OS ไม่ได้เกิดจากความพยายามสร้างเทคโนโลยีใหม่ แต่เกิดจากการนำความเข้าใจในธรรมชาติของมนุษย์ เหตุปัจจัย เวลา พลังงาน แรง ความสัมพันธ์ และผลกระทบ มาถ่ายทอดเป็นสถาปัตยกรรมที่คอมพิวเตอร์สามารถนำไปปฏิบัติได้


<a id="nav-concept-9-5"></a>
##### [8.4 ความสัมพันธ์ระหว่าง AI กับ Business Logic](engines/validation/dispatcher.ts#L107-L181)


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

<p align="center"><img src="docs/assets/diagrams/dnaos-37.svg" alt="material.quote · resolveMaterial · getCustomerGps · tryQuoteMaterialPrice · calcCapacity · calcCost / calcFuel · readCommissionRate · total_price · error / candidates" width="841"></p>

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


<a id="nav-concept-9-6"></a>
##### [8.5 ความฉลาดที่เกิดจากข้อจำกัด](registry/CONSTITUTION.json#L213-L230)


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

<p align="center"><img src="docs/assets/diagrams/dnaos-49.svg" alt="command · registry / scope / confirmation · reject · ตรวจหลักฐาน" width="841"></p>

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



<a id="nav-pub-02"></a>
<a id="mission-11-landing-service-directory"></a>
### Mission 11 — Landing Page & Service Directory (หมวด 01, Frozen 2026-12-18)

Baseline: commit 6526a515, capabilities 202, service packages 15 (A–O), sitemap 44. รายงานฉบับเต็ม: [MISSION_11](docs/internal/MISSION_11_LANDING_SERVICE_DIRECTORY_2026-12-18.md).

**สรุป Mission 11 (หมวด 01):**
- Landing Page จริง = `/` (landing-preview/index.html) → CTA Sign in → `/login` (CURRENT, Supabase OTP single auth).
- หน้าจอ CURRENT: /, /solutions, /report, /products, /products/catalog, /marketplace, /ai-services, /install, /start, /developers/integrations, /login, /register, /terms, /privacy, /legal/*
- LEGACY: /admin/login (shim → /login), /api/auth/auto-login (retired 410)
- PLACEHOLDER: /business-workspace-template/login (static prototype, ไม่ผูก Supabase Auth)
- UNPUBLISHED: /download (ปิดการเผยแพร่จากเมนูสาธารณะและ Sitemap; คำสั่ง CLI และเครื่องยนต์คงอยู่ในหมวดนักพัฒนา; ยังไม่มีไฟล์ดาวน์โหลดจริง)
- BROKEN: /quickstart, /examples, /playground, /observer, /integrations, /api/spec, desktop-* (11), meta-mcp (404)
- DUPLICATE: portals.json main/nav (13 items รวม /admin/login) vs Landing จริง (5 items); /integrations vs /marketplace
- UNVERIFIED: /workspace (auth-gated)

**Login หลายรุ่น**: ระบบ Auth จริงมีเพียง Supabase Auth OTP ที่ /login. /admin/login เป็น shim ของระบบเดียวกัน. /business-workspace-template/login ไม่ใช้ระบบเดียวกัน (placeholder). /api/auth/auto-login ถูกยกเลิก (password-grant ถอดออก). ไม่แก้เครื่องยนต์ Authentication.

**ข้อเสนอ Main URL ต่อบริการ (ไม่แสดง sub-links ทั้งหมดบนหน้าแรก)**: / (home) · /solutions · /report · /products · /products/catalog · /marketplace · /ai-services · /install · /start · /developers/integrations · /login · /register · /terms · /privacy · /sitemap.xml.

**รายการที่ต้องตัดสินใจ**: redirect 301 (/integrations→/marketplace, /api/spec→/api/v1/spec, /quickstart→/developers/quickstart); HIDE/ARCHIVE BROKEN pages; SHELL portals; archive prototype login; sync portals.json nav; ทดสอบ /workspace (UNVERIFIED). /download ปิดการเผยแพร่แล้ว (คำสั่ง CLI อยู่ในหมวดนักพัฒนา).

**Finalize Category 01 (2026-12-18)**: ตรึง Landing (`/landing-preview/index.html`) เป็นหน้าหลัก; `landing_nav` 5 items (ทะเบียนกลางชุดเดียว); `/login` single entry point; ลบ Observer (BROKEN) จาก nav; แก้ `_main_nav_note`. รายการเปลี่ยนแปลงก่อน/หลังครบใน [MISSION_11](docs/internal/MISSION_11_LANDING_SERVICE_DIRECTORY_2026-12-18.md) §7. รออนุมัติก่อน Deploy.

---

## 02. [https://dnaos.dev/products](https://dnaos.dev/products) — แอปพลิเคชันและความสามารถธุรกิจ
[กลับสารบัญ](#guide-navigation)

- [https://dnaos.dev/products](https://dnaos.dev/products) — ภาพรวมเครื่องมือธุรกิจ — 200 ตามรายงาน. เติมคู่มือผู้ประกอบการจากหน้าจอจริง
- [https://dnaos.dev/products/catalog](https://dnaos.dev/products/catalog) — รายการสินค้าและทรัพยากร — 200 ตามรายงาน. แยกสินค้าเจ้าของบัญชีจากบริการประมวลผล DNA OS
- [https://dnaos.dev/solutions](https://dnaos.dev/solutions) — แนวทางดำเนินงานธุรกิจ — 200 ตามรายงาน. เติมคู่มือเอกสาร การเงิน ขนส่ง และทรัพยากรจากการใช้งานจริง
- [https://dnaos.dev/marketplace](https://dnaos.dev/marketplace) — ช่องทางค้นหาและเชื่อมต่อ — 200 ตามรายงาน. ตรวจเนื้อหาจริงและสิทธิ์; ไม่รับรองธุรกรรม
- [https://dnaos.dev/report](https://dnaos.dev/report) — รายงาน — 200 ตามรายงาน. ตรวจข้อมูลและผลลัพธ์ตามบัญชี

<a id="nav-business-service-composition"></a>
### กลุ่มบริการธุรกิจ — องค์ประกอบเดิมที่นำมาประกอบ

**ฉบับสำหรับผู้ก่อตั้งตรวจสอบ (18 ธันวาคม 2026)** — สังเคราะห์ภารกิจ 5–7 ไม่ใช่การประกาศเปิดบริการ ไม่ใช่ทะเบียนใหม่ และไม่ใช่จำนวนความสามารถทั้งหมด. ชื่อกลุ่มเป็นการจัดเนื้อหา ไม่ใช่ชื่อโมดูลหรือ URL ใหม่. ความสัมพันธ์ที่เสนอให้ประกอบร่วมกันยังไม่เท่ากับเส้นทางเรียกใช้งานที่พิสูจน์แล้ว.

| กลุ่มและผลลัพธ์ธุรกิจ | องค์ประกอบเดิม / จุดอ้างอิงกลาง | ต้นฉบับเพิ่มเติมที่รายงานระบุ | ประกอบและตรวจร่วมกัน |
|---|---|---|---|
| ลูกค้าและคู่ค้า — ระบุผู้ติดต่อและกิจการ | [บัญชีและกิจการ](#nav-pub-03), ข้อมูลคู่ค้าและประวัติ | [timeline](engines/partner/timeline.ts), [partner binding](engines/canonical/partner-binding-write.ts), [identity](engines/connect/identity.ts) | ชื่อ/เลขภาษี/ประวัติ; แยกตัวตนผู้ใช้จากตัวตนคู่ค้า; binding เดิมมีสถานะ unused ตามรายงาน |
| รับความต้องการและเสนอราคา — ได้ข้อมูลเพียงพอและราคาที่คำนวณได้ | [จำแนกเหตุการณ์](#engine-01), [บันทึกเหตุการณ์](#engine-02), [จำแนกวัสดุ](#engine-05), [ต้นทุน](#engine-11), [เสนอราคา](#engine-12), [ราคาขาย](#engine-14), [ใบเสนอราคาเต็มรูปแบบ](#engine-25) | [auto-create](engines/jobs/auto-create.ts), [draft builders](engines/documents/draft-builders.ts), [quotation queue nudge](supabase/functions/quotation-queue-nudge/index.ts) | สอบถามวัสดุ/ปริมาณ/สถานที่ที่ขาด, ต้นทุน, ราคา, ร่างเอกสาร, การยืนยัน; ไม่กำหนดค่าบริการจากค่าคอมมิชชันในโค้ด |
| ทรัพยากรและสต็อก — ค้นหา จอง และบันทึกการเคลื่อนไหว | [จองสินค้า](#engine-03), [แหล่งวัสดุ](#engine-06), [บันทึกราคา](#engine-13), [ใช้ทรัพยากร](#engine-15), [สต็อก](#engine-18) | [place discovery](engines/place-discovery.ts), [resource transaction](engines/canonical/resource-transaction-write.ts) | ตรวจแหล่งผลิต คลัง หน่วย ปริมาณ สิทธิ์ และการจอง; ข้อสรุป MATRIX ว่า inventory MISSING ขัดกับต้นฉบับเดิม ต้องเทียบขอบเขต ไม่สร้างระบบซ้ำ |
| งานและการขนส่ง — เปิดงาน จัดสรรรถ ติดตามและส่งมอบ | [ธุรกรรม](#engine-04), [ระยะทาง](#engine-07), [รถ](#engine-08), [ความจุ](#engine-09), [น้ำมัน](#engine-10), [เวลา](#engine-16), [เปิดงานรถ](#engine-19), [ติดตามรถ](#engine-20), [ส่งมอบ](#engine-21), [สถานะ](#engine-24) | [auto-create](engines/jobs/auto-create.ts), [job adapter](engines/jobs/business-job-adapter.ts), [job recovery](engines/jobs/job-recovery.ts) | งานจากเหตุการณ์, ข้อมูลขาด, การยืนยัน, หลักฐานส่งมอบ; ตรวจ state machine และการผูกงานกับคำสั่งซื้อเดิมก่อนแก้ |
| เอกสารธุรกิจ — ร่าง ออก แก้ ยกเลิก จัดเก็บและส่ง | [ยอดเอกสาร](#engine-33), [สร้างเอกสาร](#engine-34), [สร้างไฟล์](#engine-35), [วงจรจัดเก็บ](#nav-doc-storage) | [document writer](engines/canonical/document-write.ts), [draft builders](engines/documents/draft-builders.ts), [document link](engines/transactions/document-link.ts), [workflow](engines/transactions/workflows.ts) | ประเภทเอกสาร, ข้อมูลคู่ค้า, รุ่น, ยอด, ไฟล์, การอนุมัติและช่องทางส่ง; ใช้ต้นฉบับเดียวร่วมกับบริการอื่น |
| วางบิลและข้อมูลภาษี — แยกประเภทเอกสาร | [ภาษี](#engine-22), [ยอดเอกสาร](#engine-33), [เอกสาร](#engine-34) | [คำสั่งเดิม](cognitive/pipeline.ts#L154-L166), [ประเภทเอกสาร](engines/documents/types.ts), [ปุ่มเดิม](app/admin/line-customers/page.tsx#L611-L612) | แยกใบวางบิล ใบแจ้งหนี้ ใบกำกับภาษี และใบเสร็จ; ตรวจการถามชื่อ/ที่อยู่/เลขภาษีตามต้นฉบับ ไม่ถือว่าใบวางบิลเป็นใบกำกับภาษี |
| ลูกหนี้และติดตาม — ยอดค้าง ดอกเบี้ยและการแจ้งเตือน | [ดอกเบี้ย](#engine-26), [ค้างชำระ](#engine-27), [หนี้](#engine-28) | [debt writer](engines/canonical/debt-write.ts), [debt reminder](supabase/functions/debt-reminder-cron/index.ts), [debt notice](engines/documents/debt-notice-draft.ts) | ยอดจากข้อมูลจริง, เงื่อนไขติดตาม, หลักฐานชำระ; ไม่ส่งข้อความทดสอบถึงลูกค้าจริง |
| ชำระเงินและกระทบยอด — ยืนยันหลักฐานและจัดสรรยอด | [จัดสรรชำระ](#engine-23), [จัดเก็บเอกสาร](#nav-doc-storage) | [receipt confirm](engines/canonical/receipt-confirm-flow.ts), [payment acknowledgement](gateway/payment-acknowledgement.ts), [bank reconcile](supabase/functions/bank-statement-reconcile/index.ts) | ตรวจยอดและการจัดสรร, ใบเสร็จ, การกระทบยอด; ไม่รับถือเงินแทนผู้ใช้ |
| จัดซื้อ ค่าใช้จ่าย และเจ้าหนี้ — บันทึกภาระและภาษีซื้อ | [รายจ่าย](#engine-31), [ภาระจ่าย](#engine-32), [ภาษี](#engine-22) | [expense writer](engines/canonical/expense-write.ts), [back-to-back](supabase/functions/back-to-back/index.ts) | ตรวจความสัมพันธ์ใบสั่งซื้อ ภาษีซื้อ และภาระคู่ค้าเดิม; ไม่มีการจ่ายเงินจริงในการตรวจ |
| การเงินและรายงาน — อ่านยอดและผลการดำเนินงาน | [สรุปการเงิน](#engine-29), [หลักฐานสินเชื่อ](#engine-30) | [unified finance](services/finance/unified-list.ts), [impact engine](engines/impact/engine.ts) | แยกข้อมูลจริงและผลคำนวณ, ยอดรายบัญชี; impact cards เป็นองค์ประกอบเดิมที่รายงานว่าไม่มี UI consumer |
| เครื่องจักรและอุปกรณ์ — ชั่วโมงและการบำรุงรักษา | [ชั่วโมงเครื่องจักร](#engine-17) | [maintenance](supabase/functions/equipment-maintenance-cron/index.ts) | สถานะและหลักฐานการบำรุงรักษา; ห้ามสั่งเครื่องจักรจริงระหว่างตรวจ |
| ข้อมูลและข่าวกรองธุรกิจ — ข้อมูลกิจการและการเปลี่ยนแปลง | [บัญชีและกิจการ](#nav-pub-03) | [business intelligence](engines/business-intelligence/) | แยกการค้นข้อมูล การปรับรูปแบบ ความสด และการเปลี่ยนแปลง; ไม่ถือว่าการค้นข้อมูลคือการยืนยันนิติบุคคล |

องค์ประกอบที่ใช้ข้ามบริการ: [การประมวลผลและมิเตอร์](#nav-pub-05), [สถาปัตยกรรมและสิทธิ์](#nav-pub-06), [ช่องทาง API](#nav-pub-07), [การเชื่อมต่อ](#nav-pub-08). หน้าจอแยกอธิบายใน [หมวด 04](#nav-pub-04) ไม่ใช่องค์ประกอบที่ต้องมีทุกความสามารถ.

#### จุดตรวจเฉพาะ — การสอบถามลูกค้าและเอกสารภาษี

ตรวจต้นฉบับในสาขาเอกสารแล้ว: [ปุ่มใบวางบิล L611–612](app/admin/line-customers/page.tsx#L611-L612) ส่งข้อความ “ออกใบกำกับภาษีให้คุณ…”; [create_billing L154–166](cognitive/pipeline.ts#L154-L166) ถามผู้รับเมื่อขาดชื่อ. รายงานภารกิจ 6 ระบุขั้น identity.resolve → debt.query → billing.create → document.present → pdf.export → line.send เป็นนิยาม workflow; ไม่รับรองว่าทุกขั้นส่งผลจริง. ประเภท billing ตามรายงานคือใบวางบิล BN ไม่ใช่หลักฐานการออกใบกำกับภาษีจริง. ต้องค้นต้นฉบับกระบวนการเก็บเลขภาษี ชื่อ ที่อยู่ และคำยืนยันของลูกค้าที่ผู้ก่อตั้งเคยใช้ ก่อนนำมาประกอบกับเครื่องยนต์เอกสารเดิม.

อีกกระบวนการหนึ่งคือ [การถามข้อมูลเปิดงานที่ขาด](engines/jobs/auto-create.ts) สำหรับวัสดุ/ปริมาณ/สถานที่. ห้ามลากเส้นเชื่อมเข้ากับกระบวนการภาษีโดยไม่มี call site จริง.

### เครื่องยนต์และความสามารถด้านธุรกิจ — ต้นฉบับสำหรับตรวจสอบก่อนเผยแพร่

เนื้อหาเครื่องยนต์ด้านล่างเป็นหลักฐานทางเทคนิคสำหรับผู้ก่อตั้งพิจารณา ไม่ใช่คู่มือผู้ใช้สำเร็จรูปที่อนุมัติเผยแพร่แล้ว. คู่มือธุรกิจต้องแสดงความสามารถและผลลัพธ์ ไม่แสดงโครงสร้างภายในหรือโค้ดแก่ผู้ใช้ทั่วไป.

<a id="engine-01"></a>
#### จำแนกเหตุการณ์




- **รับเข้า:** ข้อความดิบและบริบท
- **ประมวลผล:** สกัดข้อมูลเหตุการณ์จากข้อความโดยการจำแนก
- **ส่งออก:** ประเภท วัสดุ จำนวน หน่วย สถานที่ เวลา ความมั่นใจ


<p align="center"><img src="docs/assets/diagrams/dnaos-03.svg" alt="ข้อความดิบและบริบท · buildEventFromMessages · ประเภท วัสดุ จำนวน หน่วย สถานที่ เวลา ความมั่นใจ" width="800"></p>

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




- **รับเข้า:** รหัสเหตุการณ์ ประเภท เวลา ต้นทาง รายละเอียด ผู้ดำเนินการ
- **ประมวลผล:** ตรวจสถานะและบันทึกข้อมูล
- **ส่งออก:** ผลสำเร็จหรือข้อผิดพลาด รหัสและสถานะเหตุการณ์


<p align="center"><img src="docs/assets/diagrams/dnaos-04.svg" alt="รหัสเหตุการณ์ ประเภท เวลา ต้นทาง รายละเอียด ผู้ดำเนินการ · createBusinessEvent · ผลสำเร็จหรือข้อผิดพลาด รหัสและสถานะเหตุการณ์" width="800"></p>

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


<a id="engine-03"></a>
#### รับความต้องการจองสินค้า




- **รับเข้า:** เลขความต้องการ สินค้า คลัง ปริมาณ หน่วย เวลา คีย์กันซ้ำ
- **ประมวลผล:** ส่งคำสั่งจับคู่และจอง
- **ส่งออก:** ผลตอบกลับการจอง


<p align="center"><img src="docs/assets/diagrams/dnaos-06.svg" alt="เลขความต้องการ สินค้า คลัง ปริมาณ หน่วย เวลา คีย์กันซ้ำ · demand.stock.requested · ผลตอบกลับการจอง" width="800"></p>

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




- **รับเข้า:** บริษัทลูกค้า สถานที่ โครงการ ประเภทธุรกรรม ผู้ดำเนินการ คีย์กันซ้ำ
- **ประมวลผล:** ตรวจบริบทและบันทึกคำสั่งซื้อ
- **ส่งออก:** คำสั่งซื้อ เลขโครงการ กลุ่มเอกสาร สถานะ replay


<p align="center"><img src="docs/assets/diagrams/dnaos-07.svg" alt="บริษัทลูกค้า สถานที่ โครงการ ประเภทธุรกรรม ผู้ดำเนินการ คีย์กันซ้ำ · createTransaction · คำสั่งซื้อ เลขโครงการ กลุ่มเอกสาร สถานะ replay" width="800"></p>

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


<a id="engine-05"></a>
#### จำแนกวัสดุ




- **รับเข้า:** ชื่อวัสดุ รายการชนิดวัสดุ
- **ประมวลผล:** ค้นหาชื่อที่ตรงหรือใกล้เคียง ถ้ากำกวมคืนตัวเลือก
- **ส่งออก:** วัสดุที่ตรงกันหรือรายการตัวเลือก


<p align="center"><img src="docs/assets/diagrams/dnaos-08.svg" alt="ชื่อวัสดุ รายการชนิดวัสดุ · resolveMaterial · วัสดุที่ตรงกันหรือรายการตัวเลือก" width="800"></p>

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




- **รับเข้า:** พิกัดและประเภทวัสดุ
- **ประมวลผล:** ค้นหาแหล่งที่ใกล้ที่สุดด้วย Haversine
- **ส่งออก:** แหล่งวัสดุ ระยะทาง


<p align="center"><img src="docs/assets/diagrams/dnaos-09.svg" alt="พิกัดและประเภทวัสดุ · findNearestPit · แหล่งวัสดุ ระยะทาง" width="800"></p>

```typescript
  return {
    distance_km: nearest?.distance_km ?? 0,
    nearest_pit: nearest,
    audit: audit("distance.nearest_pit", { lat, lng, materialTypeId }, { formula: "haversine, no minimum floor" }, { nearest, pits_checked: pits?.length ?? 0 }),
```

[เปิด Source Code ต้นฉบับ — engines/distance.ts L74–77](engines/distance.ts#L74-L77)


<a id="engine-07"></a>
#### ระยะทาง




- **รับเข้า:** พิกัดต้นทางและปลายทาง
- **ประมวลผล:** คำนวณระยะทางบนผิวโลก ไม่ใช่ระยะทางถนน
- **ส่งออก:** ระยะทางกิโลเมตร


<p align="center"><img src="docs/assets/diagrams/dnaos-10.svg" alt="พิกัดต้นทางและปลายทาง · haversine · ระยะทางกิโลเมตร" width="800"></p>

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




- **รับเข้า:** ระยะทางกิโลเมตร
- **ประมวลผล:** เลือกประเภทรถตามเกณฑ์ระยะทาง
- **ส่งออก:** ประเภทรถ สเปก เหตุผล


<p align="center"><img src="docs/assets/diagrams/dnaos-11.svg" alt="ระยะทางกิโลเมตร · selectVehicle · ประเภทรถ สเปก เหตุผล" width="800"></p>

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




- **รับเข้า:** ปริมาณวัสดุ ประเภทรถ (ถ้ามี)
- **ประมวลผล:** หารปริมาณด้วยความจุแล้วปัดขึ้น
- **ส่งออก:** ความจุรถ จำนวนเที่ยว


<p align="center"><img src="docs/assets/diagrams/dnaos-12.svg" alt="ปริมาณวัสดุ ประเภทรถ (ถ้ามี) · calcCapacity · ความจุรถ จำนวนเที่ยว" width="800"></p>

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




- **รับเข้า:** ระยะทางขาเดียว จำนวนเที่ยว ประเภทรถ (ถ้ามี)
- **ประมวลผล:** ระยะทางไปกลับหารอัตราสิ้นเปลือง คูณราคาน้ำมันและจำนวนเที่ยว
- **ส่งออก:** ลิตรต่อเที่ยว ต้นทุนต่อเที่ยว ต้นทุนรวม

ตรวจความสดของราคาน้ำมันก่อนคำนวณ: `assertNotStale([fuelPriceVerified]);` ([Source](engines/fuel.ts#L21-L34))


<p align="center"><img src="docs/assets/diagrams/dnaos-13.svg" alt="ระยะทางขาเดียว จำนวนเที่ยว ประเภทรถ (ถ้ามี) · calcFuel · ลิตรต่อเที่ยว ต้นทุนต่อเที่ยว ต้นทุนรวม" width="800"></p>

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




- **รับเข้า:** ปริมาณ ระยะทาง จำนวนเที่ยว ประเภทวัสดุ แหล่งผลิต ประเภทรถ
- **ประมวลผล:** ตรวจราคาวัสดุ คูณปริมาณ แล้วบวกต้นทุนน้ำมัน
- **ส่งออก:** ต้นทุนวัสดุ ราคาต่อหน่วย ค่าน้ำมัน ต้นทุนรวม


<p align="center"><img src="docs/assets/diagrams/dnaos-14.svg" alt="ปริมาณ ระยะทาง จำนวนเที่ยว ประเภทวัสดุ แหล่งผลิต ประเภทรถ · calcCost · ต้นทุนวัสดุ ราคาต่อหน่วย ค่าน้ำมัน ต้นทุนรวม" width="800"></p>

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




- **รับเข้า:** ชื่อวัสดุ ปริมาณ พิกัด
- **ประมวลผล:** ค้นหาวัสดุและราคาจากแหล่ง คูณปริมาณ ไม่รวมขนส่ง
- **ส่งออก:** ราคาต่อหน่วย หน่วย แหล่ง ระยะทาง ข้อความผล


<p align="center"><img src="docs/assets/diagrams/dnaos-15.svg" alt="ชื่อวัสดุ ปริมาณ พิกัด · tryQuoteMaterialPrice · ราคาต่อหน่วย หน่วย แหล่ง ระยะทาง ข้อความผล" width="800"></p>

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




- **รับเข้า:** แหล่งผลิต วัสดุ ราคา ผู้ดำเนินการ อำนาจ หลักฐาน
- **ประมวลผล:** บันทึกการเปลี่ยนราคาโดยกลไก atomic ที่กำหนด
- **ส่งออก:** สถานะเปลี่ยนราคา เลขรายการ ราคาเดิม


<p align="center"><img src="docs/assets/diagrams/dnaos-16.svg" alt="แหล่งผลิต วัสดุ ราคา ผู้ดำเนินการ อำนาจ หลักฐาน · ApplyPriceAtomicInput / ApplyPriceAtomicResult · สถานะเปลี่ยนราคา เลขรายการ ราคาเดิม" width="800"></p>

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




- **รับเข้า:** ต้นทุนรวม ต้นทุนวัสดุ ค่าน้ำมัน จำนวนเที่ยว ความเร่งด่วน
- **ประมวลผล:** คิดค่าสึกหรอ ส่วนเพิ่ม ค่าบริการ ค่าด่วน และ VAT ตามสูตรในไฟล์
- **ส่งออก:** ราคาก่อน VAT ราคาขาย กำไร ค่าบริการ ราคาต่อเที่ยว


<p align="center"><img src="docs/assets/diagrams/dnaos-17.svg" alt="ต้นทุนรวม ต้นทุนวัสดุ ค่าน้ำมัน จำนวนเที่ยว ความเร่งด่วน · calcPricing · ราคาก่อน VAT ราคาขาย กำไร ค่าบริการ ราคาต่อเที่ยว" width="800"></p>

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




- **รับเข้า:** แหล่งเหตุการณ์ ทรัพยากร งาน เวลาเริ่ม ชั่วโมง หลักฐาน ผู้ดำเนินการ
- **ประมวลผล:** คำนวณราคาตามอัตราทรัพยากร ตรวจรายการซ้ำ
- **ส่งออก:** เลขธุรกรรม สถานะซ้ำ ต้นทุนและราคาต่อหน่วย ต้นทุนรวม


<p align="center"><img src="docs/assets/diagrams/dnaos-18.svg" alt="แหล่งเหตุการณ์ ทรัพยากร งาน เวลาเริ่ม ชั่วโมง หลักฐาน ผู้ดำเนินการ · recordResourceTransaction · เลขธุรกรรม สถานะซ้ำ ต้นทุนและราคาต่อหน่วย ต้นทุนรวม" width="800"></p>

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


<a id="engine-16"></a>
#### เวลา




- **รับเข้า:** ระยะทางขาเดียว จำนวนเที่ยว
- **ประมวลผล:** หารระยะทางด้วยความเร็ว คูณสอง บวกเวลาขนถ่าย แล้วคูณจำนวนเที่ยว
- **ส่งออก:** ชั่วโมงต่อเที่ยว ชั่วโมงรวม


<p align="center"><img src="docs/assets/diagrams/dnaos-19.svg" alt="ระยะทางขาเดียว จำนวนเที่ยว · calcTime · ชั่วโมงต่อเที่ยว ชั่วโมงรวม" width="800"></p>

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


**นำทางในหัวข้อนี้:** [เครื่องจักรจริง: GPS / SIM / Relay / Telemetry และการซ่อมบำรุง](#equipment-gps-relay)



- **รับเข้า:** สัญญาณก่อนหน้าและปัจจุบัน พร้อมเวลาและสถานะเครื่องยนต์
- **ประมวลผล:** หาผลต่างเวลาเมื่อเข้าเงื่อนไขและจำกัดช่วงห่างสูงสุด
- **ส่งออก:** ชั่วโมงที่เพิ่มและค่าก่อนจำกัด


<p align="center"><img src="docs/assets/diagrams/dnaos-20.svg" alt="สัญญาณก่อนหน้าและปัจจุบัน พร้อมเวลาและสถานะเครื่องยนต์ · computeEngineHoursDelta · ชั่วโมงที่เพิ่มและค่าก่อนจำกัด" width="800"></p>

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


<a id="engine-18"></a>
#### รับการเคลื่อนไหวสต็อก




- **รับเข้า:** รหัสสินค้า คลัง ปริมาณเปลี่ยน หน่วย เวลา เอกสาร คีย์กันซ้ำ
- **ประมวลผล:** ตรวจข้อมูลและส่งคำสั่งบันทึกการเคลื่อนไหว
- **ส่งออก:** ผลตอบกลับการบันทึก


<p align="center"><img src="docs/assets/diagrams/dnaos-22.svg" alt="รหัสสินค้า คลัง ปริมาณเปลี่ยน หน่วย เวลา เอกสาร คีย์กันซ้ำ · stock.movement.recorded · ผลตอบกลับการบันทึก" width="800"></p>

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




- **รับเข้า:** เลขคำสั่งซื้อ
- **ประมวลผล:** ตรวจ PAID และงานที่ยังเปิดอยู่
- **ส่งออก:** ผลเปิดงาน เลขงาน หรือเหตุผล


<p align="center"><img src="docs/assets/diagrams/dnaos-23.svg" alt="เลขคำสั่งซื้อ · dispatchOrder · ผลเปิดงาน เลขงาน หรือเหตุผล" width="800"></p>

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




- **รับเข้า:** งาน สถานะใหม่ ผู้ดำเนินการ
- **ประมวลผล:** ตรวจลำดับสถานะที่อนุญาต
- **ส่งออก:** สถานะงานที่ปรับและเหตุการณ์


<p align="center"><img src="docs/assets/diagrams/dnaos-24.svg" alt="งาน สถานะใหม่ ผู้ดำเนินการ · updateJobStatus · สถานะงานที่ปรับและเหตุการณ์" width="800"></p>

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


<a id="engine-21"></a>
#### ยืนยันส่งมอบ




- **รับเข้า:** เลขจอง เอกสาร เวลาสร้างเอกสาร เวลาถึง เวลาเกิดเหตุ คีย์กันซ้ำ
- **ประมวลผล:** ส่งคำสั่งยืนยันการส่งมอบ
- **ส่งออก:** ผลตอบกลับการยืนยัน


<p align="center"><img src="docs/assets/diagrams/dnaos-26.svg" alt="เลขจอง เอกสาร เวลาสร้างเอกสาร เวลาถึง เวลาเกิดเหตุ คีย์กันซ้ำ · fulfillment.delivery.confirmed · ผลตอบกลับการยืนยัน" width="800"></p>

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


<a id="engine-22"></a>
#### ภาษี




- **รับเข้า:** จำนวนเงิน เปิดหรือปิด VAT แบบรวม/ไม่รวม VAT อัตราหัก ณ ที่จ่าย
- **ประมวลผล:** แยกฐานและ VAT ตามโหมด หัก WHT จากยอดรวม
- **ส่งออก:** ฐานภาษี VAT ยอดรวม WHT ยอดสุทธิ


<p align="center"><img src="docs/assets/diagrams/dnaos-29.svg" alt="จำนวนเงิน เปิดหรือปิด VAT แบบรวม/ไม่รวม VAT อัตราหัก ณ ที่จ่าย · calcTax · ฐานภาษี VAT ยอดรวม WHT ยอดสุทธิ" width="800"></p>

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




- **รับเข้า:** หลักฐานชำระ รายการจัดสรรยอด ผู้ดำเนินการ
- **ประมวลผล:** ตรวจประเภทหลักฐาน ยอด และการจัดสรรซ้ำก่อนบันทึก
- **ส่งออก:** เลขการจัดสรร สถานะใบแจ้งหนี้ ยอดหนี้


<p align="center"><img src="docs/assets/diagrams/dnaos-30.svg" alt="หลักฐานชำระ รายการจัดสรรยอด ผู้ดำเนินการ · confirmPayment · เลขการจัดสรร สถานะใบแจ้งหนี้ ยอดหนี้" width="800"></p>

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




- **รับเข้า:** ประเภทธุรกรรม สถานะเหตุการณ์ คำสั่ง
- **ประมวลผล:** ค้นหาการเปลี่ยนสถานะที่อนุญาต
- **ส่งออก:** สถานะถัดไป เหตุการณ์ ป้ายชื่อ


<p align="center"><img src="docs/assets/diagrams/dnaos-31.svg" alt="ประเภทธุรกรรม สถานะเหตุการณ์ คำสั่ง · resolveTransition · สถานะถัดไป เหตุการณ์ ป้ายชื่อ" width="800"></p>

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


<a id="engine-25"></a>
##### คำนวณใบเสนอราคาเต็มรูปแบบ




- **รับเข้า:** พิกัดหน้างาน วัสดุ ปริมาณ ประเภทรถ ความเร่งด่วน ตัวเลือกภาษี
- **ประมวลผล:** คืนผลคำนวณรวมตามฟังก์ชันเดิม
- **ส่งออก:** แหล่งผลิต ระยะทาง เที่ยว เวลา ต้นทุน ราคาขาย กำไร ภาษี ยอดสุทธิ


<p align="center"><img src="docs/assets/diagrams/dnaos-38.svg" alt="พิกัดหน้างาน วัสดุ ปริมาณ ประเภทรถ ความเร่งด่วน ตัวเลือกภาษี · calcFullQuote · แหล่งผลิต ระยะทาง เที่ยว เวลา ต้นทุน ราคาขาย กำไร ภาษี ยอดสุทธิ" width="800"></p>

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




- **รับเข้า:** เงินต้น ค่าธรรมเนียม อัตรารายวัน จำนวนวันเกินกำหนด
- **ประมวลผล:** ฐานเงินคูณ (1 + อัตรารายวัน) ยกกำลังจำนวนวัน
- **ส่งออก:** ฐาน มูลค่าปัจจุบัน ดอกเบี้ย สูตร


<p align="center"><img src="docs/assets/diagrams/dnaos-39.svg" alt="เงินต้น ค่าธรรมเนียม อัตรารายวัน จำนวนวันเกินกำหนด · calcCompoundInterest · ฐาน มูลค่าปัจจุบัน ดอกเบี้ย สูตร" width="800"></p>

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




- **รับเข้า:** วันครบกำหนด ชั่วโมงผ่อนผัน เวลาที่ตรวจ
- **ประมวลผล:** เปรียบเทียบกับเวลาหมดผ่อนผัน
- **ส่งออก:** สถานะค้างชำระ เวลาเกินกำหนด


<p align="center"><img src="docs/assets/diagrams/dnaos-40.svg" alt="วันครบกำหนด ชั่วโมงผ่อนผัน เวลาที่ตรวจ · checkOverdue · สถานะค้างชำระ เวลาเกินกำหนด" width="800"></p>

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




- **รับเข้า:** เงินต้น ค่าธรรมเนียม วันครบกำหนด ยอดจ่าย สถานะ วันที่ตรวจ
- **ประมวลผล:** คำนวณดอกเบี้ย ค่าติดตาม ค่าธรรมเนียม และยอดเหลือ
- **ส่งออก:** เงินต้น ดอกเบี้ย ค่าธรรมเนียม ยอดหนี้ ยอดคงเหลือ


<p align="center"><img src="docs/assets/diagrams/dnaos-41.svg" alt="เงินต้น ค่าธรรมเนียม วันครบกำหนด ยอดจ่าย สถานะ วันที่ตรวจ · calcDebtFull · เงินต้น ดอกเบี้ย ค่าธรรมเนียม ยอดหนี้ ยอดคงเหลือ" width="800"></p>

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




- **รับเข้า:** รายได้ตามเอกสาร เงินรับยืนยัน ค่าน้ำมัน หนี้ สลิปรอตรวจ ค่าใช้จ่าย
- **ประมวลผล:** คำนวณส่วนต่างรายได้และกระแสเงินสดจากตัวเลขรับเข้า
- **ส่งออก:** สรุปกำไรขาดทุน เงินสด ลูกหนี้ ช่องข้อมูลที่ไม่มีค่า (null)


<p align="center"><img src="docs/assets/diagrams/dnaos-42.svg" alt="รายได้ตามเอกสาร เงินรับยืนยัน ค่าน้ำมัน หนี้ สลิปรอตรวจ ค่าใช้จ่าย · buildFinancialStatements · สรุปกำไรขาดทุน เงินสด ลูกหนี้ ช่องข้อมูลที่ไม่มีค่า (null)" width="800"></p>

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




- **รับเข้า:** เลขข้อตกลง เลขเอกสาร ผู้ดำเนินการ เอกสารเดิมถ้ามี
- **ประมวลผล:** จัดทำหลักฐานเอกสารข้อตกลง
- **ส่งออก:** เลขเอกสาร รุ่นเอกสาร อ้างอิงต้นทาง และไฟล์หลักฐาน


<p align="center"><img src="docs/assets/diagrams/dnaos-43.svg" alt="เลขข้อตกลง เลขเอกสาร ผู้ดำเนินการ เอกสารเดิมถ้ามี · createInternalCreditEvidenceDocument · เลขเอกสาร รุ่นเอกสาร อ้างอิงต้นทาง และไฟล์หลักฐาน" width="800"></p>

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




- **รับเข้า:** ประเภทเอกสาร ยอด ผู้ขาย วันจ่าย หลักฐาน ภาษี ผู้ดำเนินการ
- **ประมวลผล:** ตรวจและบันทึกรายจ่าย
- **ส่งออก:** เลขรายการค่าใช้จ่าย


<p align="center"><img src="docs/assets/diagrams/dnaos-44.svg" alt="ประเภทเอกสาร ยอด ผู้ขาย วันจ่าย หลักฐาน ภาษี ผู้ดำเนินการ · recordCompanyExpense · เลขรายการค่าใช้จ่าย" width="800"></p>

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




- **รับเข้า:** คู่ค้า ยอด รายละเอียด เหตุการณ์ ผู้ดำเนินการ
- **ประมวลผล:** บันทึกคำขอจ่ายเป็นสถานะ pending
- **ส่งออก:** เลขรายการภาระจ่าย


<p align="center"><img src="docs/assets/diagrams/dnaos-45.svg" alt="คู่ค้า ยอด รายละเอียด เหตุการณ์ ผู้ดำเนินการ · requestPartnerPayable · เลขรายการภาระจ่าย" width="800"></p>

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




- **รับเข้า:** รายการสินค้า จำนวน ราคา ส่วนลด โหมด VAT WHT
- **ประมวลผล:** คำนวณยอดเอกสารจากรายการรับเข้า
- **ส่งออก:** ฐานภาษี ส่วนลด VAT WHT ยอดสุทธิ


<p align="center"><img src="docs/assets/diagrams/dnaos-46.svg" alt="รายการสินค้า จำนวน ราคา ส่วนลด โหมด VAT WHT · computeCanonicalTotals · ฐานภาษี ส่วนลด VAT WHT ยอดสุทธิ" width="800"></p>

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




- **รับเข้า:** ข้อมูลเอกสาร
- **ประมวลผล:** จัดรูปแบบเอกสาร
- **ส่งออก:** ประเภท ป้ายชื่อ เลขเอกสาร HTML สรุปยอด


<p align="center"><img src="docs/assets/diagrams/dnaos-47.svg" alt="ข้อมูลเอกสาร · generateDoc · ประเภท ป้ายชื่อ เลขเอกสาร HTML สรุปยอด" width="800"></p>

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




- **รับเข้า:** ข้อมูลเอกสาร
- **ประมวลผล:** สร้างภาพและ PDF
- **ส่งออก:** ภาพ PDF ชื่อไฟล์


<p align="center"><img src="docs/assets/diagrams/dnaos-48.svg" alt="ข้อมูลเอกสาร · createDocumentArtifacts · ภาพ PDF ชื่อไฟล์" width="800"></p>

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

<a id="nav-doc-storage"></a>
### การเก็บข้อมูล เอกสารรับเข้า และไฟล์ที่ระบบสร้าง — แยกตามหน้าที่จริง

<p align="center"><img src="docs/assets/diagrams/dnaos-58.svg" alt="เอกสารรับเข้า ข้อมูลธุรกิจ การคำนวณและบันทึก รุ่นเอกสาร การสร้าง PNG PDF การเก็บไฟล์ metadata และผลตอบกลับ" width="841"></p>

**รูปสัญลักษณ์:** ไอคอนชิป = ประมวลผล, ไอคอนฐานข้อมูล = เก็บข้อมูลหรือไฟล์, ไอคอนโล่ = ตรวจความปลอดภัยหรือสิทธิ์, ไอคอนบุคคล/อุปกรณ์/เครือข่าย = ช่องทางใช้งาน, ไอคอนเอกสาร = ข้อมูลหรือไฟล์. กล่องใช้รูปสี่เหลี่ยมธรรมดา. ลูกศรทึบ = การทำงานที่พบในฟังก์ชันต้นฉบับ; เส้นประ = ความสัมพันธ์ระหว่างหน้าที่หรือเส้นทางที่ยังต้องตรวจ caller จริง. แผนภาพนี้ไม่ประกาศว่าเป็นเส้นทางเดียวที่ทุกเอกสารต้องผ่าน.

| หน้าที่ | รูปแบบข้อมูล / ผลลัพธ์ | ต้นฉบับสำหรับผู้พัฒนาตรวจ |
|---|---|---|
| รับและแยกหลักฐานต้นทาง | ข้อมูลเอกสารรับเข้า ช่องทาง สื่อ และ metadata ที่พิสูจน์ได้ | [recordInboundSource](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/engines/canonical/inbound-write.ts#L79-L155) |
| เชื่อมหลักฐานกับเอกสาร | ความสัมพันธ์ SOURCE เมื่อมีหลักฐานจริง | [linkInboundSource](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/engines/canonical/inbound-write.ts#L164-L195) |
| จัดเก็บเอกสารธุรกิจ | ข้อมูลเอกสาร รายการสินค้า และ snapshot ของรุ่นเอกสาร | [createDocument](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/engines/canonical/document-write.ts#L149-L345) · [createVersion](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/engines/canonical/document-write.ts#L410-L493) |
| สร้างและเก็บไฟล์ | PNG และ PDF; บันทึกไฟล์ที่สร้างจริง | [createDocumentArtifacts](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/engines/documents/artifact.ts#L241-L250) · [storeDocumentArtifacts](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/gateway/document-artifact-storage.ts#L31-L82) |
| ผูกไฟล์กับรุ่นเอกสาร | เมื่อมีรุ่นเอกสาร บันทึก metadata, hash, ขนาด และชนิดไฟล์; คืนข้อมูลไฟล์ | [persistGeneratedArtifact](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/engines/canonical/artifact-write.ts#L47-L111) |
| ส่งผลให้ช่องทางใช้งาน | Signed URL สำหรับภาพและ PDF; URL เปิดไฟล์ต้องอยู่ภายใต้สิทธิ์การเข้าถึง | [ผลตอบกลับจาก Gateway](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/gateway/document-artifact-storage.ts#L74-L82) |

ไฟล์รับเข้ากับไฟล์ที่ DNA OS สร้างเป็นคนละประเภท ไม่ใช้ metadata ของไฟล์รับเข้าแทนไฟล์ที่ระบบสร้าง. ตัวรับข้อมูลเอกสารเดิม [POST /api/document](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/document/route.ts) เรียก generateDoc; ยังไม่ถือว่า endpoint นี้ครอบคลุมขั้นตอนจัดเก็บทั้งหมด. ตรวจ caller, สิทธิ์บัญชี และทดสอบการรับเข้า/บันทึก/เปิดไฟล์จริงก่อนนำคู่มือเชื่อมต่อขึ้น Production.

สำหรับหน้าธุรกิจให้เผยแพร่เฉพาะความสามารถ ขั้นตอนและผลลัพธ์ที่ได้รับอนุญาต; ตาราง Source Code เป็นส่วนประกอบสำหรับตรวจต้นฉบับ ไม่ใช่รายการอนุมัติเปิดเผยทั้งหมด.

<a id="nav-pub-03"></a>
## 03. [https://dnaos.dev/install](https://dnaos.dev/install) — เริ่มใช้งานแอปพลิเคชันและบัญชี
[กลับสารบัญ](#guide-navigation)

- [https://dnaos.dev/install](https://dnaos.dev/install) — ติดตั้งแอป — 200 ตามรายงาน. ตรวจวิธีติดตั้งแอปสำหรับผู้ใช้; ไม่ใช้คำสั่งติดตั้งนักพัฒนาแทน
- [https://dnaos.dev/login](https://dnaos.dev/login) — เข้าสู่ระบบ — 200 ตามรายงาน. ตรวจขั้นตอนผ่านบัญชีจริงโดยไม่แก้ Auth
- [https://dnaos.dev/register](https://dnaos.dev/register) — สมัครใช้งาน — 200 ตามรายงาน. ตรวจขั้นตอนสมัครและสิทธิ์
- [https://dnaos.dev/download](https://dnaos.dev/download) — ดาวน์โหลด — 200 ตามรายงาน. แยกเครื่องมือผู้ใช้และนักพัฒนา; ตรวจไฟล์ดาวน์โหลดจริง

<a id="nav-concept-7-1"></a>
#### การลงทะเบียนครั้งแรกและการยืนยันตัวตนทางธุรกิจ






การเข้ามามีส่วนร่วมในสภาพแวดล้อมที่มีกฎ เริ่มจากการระบุว่าใครเป็นผู้กระทำ ใครเป็นเจ้าของบัญชี และบุคคลนั้นมีสิทธิ์ผูกข้อมูลกิจการใดกับบัญชีของตน การพบชื่อบริษัทในทะเบียนสาธารณะเป็นการรับรู้ข้อมูลจากโลกจริง ไม่ใช่การมอบอำนาจให้ผู้ค้นหาเป็นเจ้าของบริษัทนั้น

ในหน้าตั้งค่าบัญชีเดิม ระบบแยกข้อมูลบุคคลออกจากข้อมูลกิจการ ผู้ใช้ที่ผ่านการยืนยันอีเมลและมีตัวตนบัญชีตรงกันสามารถค้นเลขทะเบียนนิติบุคคลจาก DBD เพื่ออ่านข้อมูลทางการประกอบการลงทะเบียน

<p align="center"><img src="docs/assets/diagrams/dnaos-27.svg" alt="ผู้ใช้เข้าสู่บัญชี · ตรวจตัวตนบัญชีและอีเมล · Account &amp; Business Registration · กรอกเลขทะเบียนนิติบุคคล 13 หลัก · Open DBD: ค้นทะเบียนสาธารณะ · ชื่อกิจการ / ที่อยู่ / สถานะ / วัตถุประสงค์ / ทุน · ผู้ใช้ตรวจและยืนยันข้อมูลบนหน้าจอ · บันทึกข้อมูลที่ผู้ใช้แจ้ง: PENDING ตามเงื่อนไข · ขอเชื่อมทะเบียนทางการ: consent + บริษัทของบัญชี · ตรวจหลักฐานตัวบุคคลและสิทธิ์ผูกกิจการ · บันทึก VERIFIED และหลักฐานต้นทางเมื่อผ่านเงื่อนไข" width="841"></p>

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

<a id="nav-pub-04"></a>
## 04. [https://dnaos.dev/workspace](https://dnaos.dev/workspace) — แอปพลิเคชันภายในบัญชี — คู่มือธุรกิจ
[กลับสารบัญ](#guide-navigation)

- `/workspace` (Local/Source) — พื้นที่ดำเนินงาน — Local/ทะเบียน; Production ยังไม่ยืนยัน. ต้องตรวจหน้าจอผ่านบัญชีที่ได้รับอนุญาต
- `/workspace/plugins` (Local/Source) — เชื่อมต่อบริการของผู้ใช้ — Local/ทะเบียน; Production ยังไม่ยืนยัน. ตรวจรายการที่เชื่อมต่อและใช้งานได้จริง ไม่เปิดเผย credential
- `/workspace/account` (Local/Source) — บัญชีใน Workspace — Local/ทะเบียน; Production ยังไม่ยืนยัน. ตรวจหน้าจอจริง
- `/workspace/usage` (Local/Source) — ปริมาณการใช้งาน — Local/ทะเบียน; Production ยังไม่ยืนยัน. ตรวจมิเตอร์เดิมและการแสดงผลตามบัญชี
- `/workspace/business-intelligence` (Local/Source) — ข้อมูลธุรกิจ — Local/ทะเบียน; Production ยังไม่ยืนยัน. ตรวจสิทธิ์และข้อมูลที่แสดง
- `/account/settings` (Local/Source) — ตั้งค่าบัญชีและกิจการ — Local/ทะเบียน; Production ยังไม่ยืนยัน. ตรวจหน้าจอเดิม; ไม่สร้างใหม่
- `/account/change-password` (Local/Source) — การตั้งค่ารหัสผ่าน — Local/ทะเบียน; Production ยังไม่ยืนยัน. ตรวจว่ายังเป็นช่องทางที่รองรับจริง
- `/admin` (Local/Source) — หน้าจอปฏิบัติงานและวิศวกรรม — Local/ทะเบียน; Production ยังไม่ยืนยัน. ทะเบียนและไฟล์ไม่เท่ากับหน้าจอใช้งานจริง; ไม่เผยแพร่รายละเอียดภายใน
- `/business` (Local/Source) — Business Portal — Local/ทะเบียน; Production ยังไม่ยืนยัน. ทะเบียนระบุ shell; ตรวจสิทธิ์และหน้าจอ
- `/user` (Local/Source) — User Portal — Local/ทะเบียน; Production ยังไม่ยืนยัน. ทะเบียนระบุ shell
- `/partner` (Local/Source) — Partner Portal — Local/ทะเบียน; Production ยังไม่ยืนยัน. ทะเบียนระบุ shell

คู่มือภายในบัญชียังต้องตรวจผ่าน Browser ที่เข้าสู่ระบบแล้ว. รายการหน้าจอในทะเบียนไม่ใช่หลักฐานว่าทำงานได้. ห้ามสร้างหน้าจอใหม่แทนของเดิม.

<a id="nav-ui-purpose"></a>
### หน้าจอ — แยกตามหน้าที่ ไม่ใช่ความสามารถ

**เกณฑ์ตรวจ:** อ่านตัวควบคุมและเส้นทางจริงของหน้าจอ → การกระทำของผู้ใช้ → ช่องทางรับคำสั่ง → องค์ประกอบที่รับผิดชอบ → ผลลัพธ์ที่เห็นหรือบันทึก. หากเป็นหน้าที่แสดงข้อความ/สรุปเพียงอย่างเดียว ให้ระบุว่าอ่านได้และมีประโยชน์ต่อใคร ไม่ถือว่าเป็นเครื่องมือดำเนินงาน. หน้าเปล่า หน้า placeholder การ์ดสีน้ำตาลทึบที่ไม่มีการกระทำที่มีความหมาย และลิงก์ที่เปิดไม่ได้ ให้แยกเป็นรายการเสนอซ่อน/ปรับ/เก็บตามการอนุมัติ ไม่ลบเอง.

| หน้าที่หน้าจอ | เส้นทางเดิมที่รายงานระบุ (ตัวอย่าง ไม่รับรอง Production) | สิ่งที่ต้องตรวจใน Browser |
|---|---|---|
| ตั้งค่า | `/account/settings`, `/workspace/account` | ตั้งค่าอะไร บันทึกตรงไหน มีผลต่อบัญชีใด |
| เพิ่ม/แก้ไขข้อมูล | `/admin/partners`, `/admin/pits`, `/admin/sites`, `/admin/create-document` | เพิ่ม แก้ ยืนยัน ยกเลิก และผลจริง |
| ยืนยันตัวตน | `/login`, `/register` | ตัวตนปัจจุบันและขอบเขตบัญชี; ไม่กลับไปแก้ OTP |
| กำหนดสิทธิ์ | `/admin/roles`, `/admin/users` | ตรวจว่าเป็นหน้าตั้งสิทธิ์ที่ใช้จริงหรือรุ่นเดิม; ไม่รับรอง role พิเศษ |
| อธิบาย/อ่านข้อมูล | `/products`, `/solutions`, `/report` | มีเนื้อหาที่ผู้ใช้ต้องการหรือเป็นเพียงรายงานภายใน |
| การเงิน — อ่าน | `/admin/finance`, `/account/finance` | แสดงยอดจากบัญชีที่ได้รับอนุญาต ไม่เขียนข้อมูล |
| การเงิน — จัดการ | `/admin/transactions`, `/admin/receipts`, `/admin/debt-tracking`, `/admin/payables` | ปุ่มทำอะไร ตรวจสิทธิ์และผลลัพธ์ ไม่ทำธุรกรรมจริง |
| ควบคุมการดำเนินงาน | `/admin/jobs`, `/admin/quotation-queue`, `/admin/line-customers`, `/admin/equipment` | คำสั่งที่ใช้จริง สถานะ ผลตอบกลับ; ไม่เปิดเผยโครงสร้างภายในบนหน้าธุรกิจ |
| สถานะและรายงาน | `/workspace/usage`, `/workspace/business-intelligence` | ข้อมูลที่อ่านได้จริง, ความสด, เจ้าของข้อมูล, จุดวัดการใช้งาน |

#### ผลตรวจต้นฉบับหน้าจอเบื้องต้น (ไม่ใช่การทดสอบ Browser)

| URL | หน้าที่ที่พบจาก source ในสาขาเอกสาร | ข้อพิจารณา |
|---|---|---|
| [products](https://dnaos.dev/products) | [ProductsPage](app/products/page.tsx#L25-L45) อ่านทะเบียน portals แล้วแสดงการ์ดลิงก์ | หน้าเลือกทางเข้า ไม่ใช่เครื่องยนต์; ตรวจปลายทางทุกการ์ด |
| [solutions](https://dnaos.dev/solutions) | [SolutionsPage](app/solutions/page.tsx#L30-L55) แสดง business coverage | เป็นคำอธิบาย/สถานะ ไม่ใช่หน้าดำเนินธุรกิจ; พิจารณาว่าควรแสดงสาธารณะหรือไม่ |
| [report](https://dnaos.dev/report) | [ReportPage](app/report/page.tsx#L45-L105) แสดง coverage จากทะเบียน | รายงานระบบ ไม่ใช่รายงานการเงินลูกค้า; ตรวจความจำเป็นและขอบเขตเผยแพร่ |
| [workspace](https://dnaos.dev/workspace) | [WorkspacePage](app/workspace/page.tsx#L20-L55) มีการตรวจทางเข้าและแสดง WorkspaceFrame | ช่องทางดำเนินงานหลังยืนยันตัวตน; ต้องตรวจปุ่มและผลจริงด้วยบัญชีที่อนุญาต |
| `/admin/line-customers` | [หน้าปฏิบัติงานเดิม](app/admin/line-customers/page.tsx#L325-L528) มีคำสั่งสร้างเหตุการณ์ ถาม ส่งร่าง ยืนยัน และส่งเอกสาร | มีการกระทำจริงใน source; ไม่กดส่งหรือยืนยันธุรกรรมบน Production ระหว่างตรวจ |

รายงานภารกิจ 7 จำแนกหน้าโดยอาศัยชื่อ path และทะเบียน จึงยังไม่ใช่ผลตรวจหน้าจอครบทุกหน้า. ให้ตรวจ Browser จริงทีละ URL รวมถึงการ์ดสีทึบที่ผู้ก่อตั้งพบ โดยรายงาน URL, ชื่อหน้า, ข้อความ/ปุ่มที่เห็น, หน้าที่, ปลายทาง, สถานะจริง, ประโยชน์, หลักฐานภาพ และข้อเสนอ KEEP / HIDE / FIX / ARCHIVE / UNVERIFIED. ห้ามนับหน้าเป็นความสามารถ ห้ามใช้ HTTP 200 หรือ terminal แทนการตรวจ UI. ไม่ขอ OTP ใหม่โดยไม่จำเป็น; ใช้ session ที่เจ้าของอนุญาต หากเข้าไม่ได้ให้ระบุ BLOCKED.

**การเผยแพร่:** หน้าอธิบายที่ไม่ช่วยให้ผู้ใช้เข้าถึงบริการหรือเข้าใจผลลัพธ์ ไม่จำเป็นต้องแสดงบนเมนูสาธารณะ. ข้อเสนอซ่อนหน้าหรือเปลี่ยนลิงก์เป็นการตัดสินใจภายหลัง ไม่ได้เปลี่ยน URL, เมนู, สิทธิ์ หรือ Production ในฉบับนี้.

<a id="nav-pub-05"></a>
## 05. [https://dnaos.dev/ai-services](https://dnaos.dev/ai-services) — บริการประมวลผลของ DNA OS
[กลับสารบัญ](#guide-navigation)

- [https://dnaos.dev/ai-services](https://dnaos.dev/ai-services) — หน้าบริการเดิม — ชื่อและการนำเสนอรอผู้ก่อตั้ง — 200 ตามรายงาน. แยกบริการของ DNA OS จาก AI/Compute ภายนอก; ไม่ประกาศเป็นผลิตภัณฑ์ AI; ตรวจมิเตอร์เดิม ไม่กำหนดราคา

### หลักการประมวลผลและมิเตอร์

DNA OS จัดการทรัพยากรประมวลผลส่วนกลาง ผู้ใช้ธุรกิจไม่ต้องจัดหา AI Token หรือเซิร์ฟเวอร์เอง. มิเตอร์วัดการใช้จริงตามบัญชีและจุดประมวลผล; บัญชีผู้ก่อตั้งเป็นบัญชีแรกตามกติกาเดียวกัน. การตั้งราคาและเงื่อนไขเป็นอำนาจของผู้ก่อตั้ง ไม่รวมกับราคาสินค้า. ต้องตรวจมิเตอร์และหน้าตั้งค่าเดิมก่อนเปิดใช้งาน.

<a id="nav-concept-9-1"></a>
#### [8.1 ความคิดของมนุษย์กับการทำงานของ AI](services/ai/gateway.ts#L67-L90)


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

<p align="center"><img src="docs/assets/diagrams/dnaos-33.svg" alt="AI request · assertSafeRequest · analysis / classification / draft · deny" width="841"></p>

```typescript
function assertSafeRequest(request: AiGatewayRequest): void {
  if (!request.origin || !request.ownerId || !request.sessionId) throw new Error("AI_GATEWAY_CONTEXT_REQUIRED");
  if (!request.capability || !loadAiAdapterRegistry().capabilities[request.capability]) throw new Error("AI_GATEWAY_CAPABILITY_NOT_REGISTERED");
  if (!["analysis", "classification", "draft"].includes(request.effect)) throw new Error("AI_GATEWAY_EFFECT_DENIED");
  if (!request.prompt || request.prompt.length > 200_000) throw new Error("AI_GATEWAY_PROMPT_INVALID");
}
```

ที่มา: [services/ai/gateway.ts L67–72](services/ai/gateway.ts#L67-L72)



<a id="nav-concept-9-2"></a>
#### [8.2 จากความคิดสู่คำสั่ง และจากคำสั่งสู่การกระทำ](services/ai/translator.ts#L143-L160)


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

<p align="center"><img src="docs/assets/diagrams/dnaos-34.svg" alt="ข้อความ · translate() · command / args · API query · resolveTokenDataScope · dispatch()" width="800"></p>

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





<a id="nav-concept-9-4"></a>
#### [8.3 ระบบเป็นผู้ควบคุม AI ไม่ใช่ AI เป็นผู้ควบคุมระบบ](services/ai/gateway.ts#L67-L90)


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

<p align="center"><img src="docs/assets/diagrams/dnaos-36.svg" alt="dispatch · registered? · scope verified? · confirmation / inputs · handler · deny" width="841"></p>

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



<a id="nav-concept-9-7"></a>
##### การรับรองโมเดล AI จากเหตุการณ์ที่เกิดขึ้นจริง (แนวคิดผู้ก่อตั้ง 18 ธันวาคม 2026)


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

<p align="center"><img src="docs/assets/diagrams/dnaos-50.svg" alt="AI Gateway: provider / model / requestId / evidenceId · Runtime: command / traceId / ผลการทำงาน · เหตุการณ์และหลักฐานผลที่เกิดขึ้นจริง · Event Bus เดิม: publish · บันทึกหลักฐานสำเร็จ: recordGatewayEvent · ข้อมูลประกอบเอกสารรับรองผลการปฏิบัติงาน · เอกสารและไฟล์อ้างอิงเหตุการณ์" width="841"></p>

ลูกศรทึบคือการเรียกบันทึกที่ปรากฏใน Event Bus เดิม ลูกศรประคือจุดเชื่อมตามแนวคิดที่บันทึกไว้ ไม่ใช่การอ้างว่ามีการเรียกใช้ครบแล้ว หรือการกำหนดให้สร้างโมดูลใหม่

- [AI Gateway L178–196](services/ai/gateway.ts#L178-L196): completed หมายถึงการเรียกโมเดลคืนผลแล้ว ไม่ใช่การยืนยันว่างานธุรกิจหรือการกระทำในโลกกายภาพสำเร็จ ต้องอ้างอิงผลของงานนั้นเอง
- [emitDefaultEvidence L74–87](services/ai/gateway.ts#L74-L87): ใช้ upsert สถานะสุขภาพระบบด้วย service_key เดียว จึงเป็นสถานะล่าสุด ไม่ใช่ประวัติการเรียกโมเดลครบทุกครั้ง ส่วน [GatewayEvent contract](engines/integration-gateway/contracts/event.ts#L22-L104) มีชุด provider และ capability ที่กำหนดไว้ แต่ยังไม่มีเหตุการณ์ผลการปฏิบัติงานของโมเดล AI โดยเฉพาะ จุดนี้ต้องนำความหมายที่ผู้ก่อตั้งกำหนดไปเชื่อมกับทะเบียนเหตุการณ์เดิม
- เชื่อมเลขอ้างอิงคำขอ ร่องรอยการทำงาน และเหตุการณ์จริง โดยไม่ถือว่ารหัสเหล่านี้เชื่อมกันอยู่แล้วในโค้ดปัจจุบัน
- เอกสารรับรองต้องเกิดจากผลการปฏิบัติงานที่อ้างกลับได้ ระบุโมเดลที่ทำงานจริง งานที่ได้รับมอบหมาย เครื่องมือที่ใช้ ผลที่เกิดขึ้น เวลา และหลักฐานต้นทาง ไม่เปลี่ยนผลล้มเหลวให้เป็นผลสำเร็จ และไม่เปิดเผยข้อมูลของบัญชีอื่น

บันทึกนี้เป็นตำแหน่งต่อยอดตามแนวคิดผู้ก่อตั้ง ไม่ได้เพิ่มประเภทเอกสาร คำสั่ง Event ฐานข้อมูล หรือกลไกใหม่ และไม่ได้กำหนดเกณฑ์รับรองแทนผู้ก่อตั้ง


---

### องค์ประกอบประมวลผลที่ใช้ร่วมกัน

รายงานภารกิจ 6–7 ระบุ [cognitive pipeline](cognitive/pipeline.ts), [executor](cognitive/executor/index.ts), [memory](cognitive/memory/), [state](cognitive/state/), [usage services](services/usage/) เป็นองค์ประกอบเดิมสำหรับการแปลงคำขอ การประสานงาน และบันทึกการใช้ทรัพยากร. ไม่ใช่บริการ AI แยกตามจำนวนฟังก์ชัน และไม่รับรองมิเตอร์จากค่า cost_bearing. ตรวจเส้นทางเรียกจริงและบัญชีเจ้าของที่จุดประมวลผล. งานแปลภาษารุ่นเก่าที่ทะเบียนระบุว่า superseded ให้เก็บอ้างอิงประวัติ ไม่เปิดใช้งานซ้ำ.

<a id="nav-pub-06"></a>
## 06. [https://dnaos.dev/developers](https://dnaos.dev/developers) — นักพัฒนา — สถาปัตยกรรมและการพัฒนา
[กลับสารบัญ](#guide-navigation)

### https://dnaos.dev/developers — สถาปัตยกรรมและคู่มือนักพัฒนา

<a id="nav-architecture"></a>
### โครงสร้างสถาปัตยกรรม (Layered Architecture)




**นำทางในหัวข้อนี้:** [1. Core](#nav-architecture-1) · [2. Gateway](#nav-architecture-2) · [3. Registry](#nav-architecture-3) · [4. Engines](#nav-architecture-4) · [5. Plugins](#nav-architecture-5) · [6. Services](#nav-architecture-6) · [7. Cognitive](#nav-architecture-7) · [8. Presenter](#nav-architecture-8) · [9. Browser](#nav-architecture-9)



DNA OS ใช้สถาปัตยกรรมแบบ Layered ซึ่งแต่ละชั้น (Layer) มีหน้าที่และความรับผิดชอบที่ชัดเจนตามที่ระบุไว้ใน `registry/architecture.json`. [2]


<a id="nav-architecture-1"></a>
#### [1. Core](registry/architecture.json#L23)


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

<p align="center"><img src="docs/assets/diagrams/dnaos-51.svg" alt="RuntimeCommand · commandHandlers · handler · completeTrace · unknown / failed" width="800"></p>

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



<a id="nav-architecture-2"></a>
#### [2. Gateway](registry/architecture.json#L24)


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

<p align="center"><img src="docs/assets/diagrams/dnaos-52.svg" alt="preview · issueToken · consumeToken · execute · reject" width="800"></p>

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



<a id="nav-architecture-3"></a>
#### [3. Registry](registry/architecture.json#L30)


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

<p align="center"><img src="docs/assets/diagrams/dnaos-53.svg" alt="command · registry · validateInput / dispatch · reject" width="841"></p>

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



<a id="nav-architecture-4"></a>
#### [4. Engines](registry/architecture.json#L25)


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
#### [5. Plugins](registry/architecture.json#L29)


**นำทางในหัวข้อนี้:** [Developer Accessories](#nav-plugin-flow) · [การเชื่อมต่อ LINE OA](#nav-concept-9-3)

**หน้าที่:** ส่วนขยายและเครื่องมือสำหรับการพัฒนา เช่น App Drivers, Computer Use และ macOS Automation.

**หลักการ:** Plugin สื่อสารผ่าน Gateway ด้วย Event ตาม Law 2 & 3 ของสถาปัตยกรรม.

| เครื่องมือ | วิธีทำงาน | Source Code |
|---|---|---|
| Base Driver | เปิดแอป รอแอปเริ่มทำงาน โฟกัส ปิด และอ่านสถานะ | [Base Driver](plugins/drivers/base.ts#L16-L58) |
| LINE Desktop Driver | ค้นหา กดปุ่ม พิมพ์ และอ่านชื่อหน้าต่างผ่าน AppleScript | [LINE Driver](plugins/drivers/line.ts) |
| macOS Runtime | กลไกเรียกคำสั่งระบบและควบคุมแอปบนเครื่อง macOS | [Shell / macOS operations](plugins/runtime/shell.ts#L8-L50) |

**ความสัมพันธ์ของโมดูล:** [Plugin dependencies](registry/dependency-graph.json#L45-L50)


<a id="nav-plugin-flow"></a>

**Developer Accessories — การเรียกใช้งาน App Driver**

รับคำขอเปิดแอป → เรียก openApp → รอ waitUntilRunning → ส่งคืน StepResult พร้อมสถานะและระยะเวลาดำเนินการ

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

**การเชื่อมต่อ LINE OA สำหรับธุรกิจ:** ใช้ HTTPS Webhook รับเหตุการณ์ ตรวจลายเซ็น ระบุบัญชี OA ประมวลผลข้อความ และส่งคำตอบผ่าน LINE Messaging API โดยแยกจากเครื่องมือควบคุม LINE Desktop บน macOS. อ่านสัญญาข้อมูลและเส้นทาง Source Code ทั้งหมดที่ [หัวข้อ 8.2 — LINE OA](#nav-concept-9-3).


<a id="nav-architecture-6"></a>
#### [6. Services](registry/architecture.json#L28)


**นำทางในหัวข้อนี้:** [Connector Run Gate](#nav-services-flow)


*   **หน้าที่**: เป็นขอบเขตของการทำ I/O (Input/Output) ทั้งหมด เช่น การเชื่อมต่อฐานข้อมูล (DB), Realtime, สะพานเชื่อมต่อ AI และ Middleware ต่างๆ. [2]
*   **หลักการสำคัญ**: Layer อื่นๆ (ยกเว้น Core และ Gateway บางส่วน) ห้าม import `@supabase/supabase-js` โดยตรง แต่ต้องเรียกผ่าน Services Layer. [12]
*   **โมดูลตัวอย่าง**:
    *   [`services/supabase/queries`](services/supabase/queries.ts#L7-L24): เป็นที่เดียวสำหรับสร้าง Supabase client และฟังก์ชัน Query ทั้งหมด. [4]
    *   `services/ai/bridge-openai`: ใช้ GPT-4o-mini ในการแปลภาษาไทยเป็น JSON command. [4]
    *   `services/middleware/auth`: Middleware สำหรับตรวจสอบสิทธิ์ผู้ใช้ผ่าน Bearer token. [4]

**เส้นทางเชื่อมแนวคิดสู่ระบบ:** [Supabase queries](services/supabase/queries.ts#L7-L24) · [Translator](services/ai/translator.ts#L143-L160) · [AI Gateway](services/ai/gateway.ts#L67-L205) · [Require Auth](core/auth/requireAuth.ts#L12-L32) · [Service dependencies](registry/dependency-graph.json#L55-L57)




<a id="nav-services-flow"></a>

**Services — Connector Run Gate — เส้นทางปฏิบัติและหลักฐาน**

ก่อน Run ต้องพบ Connector ผ่าน Test และ Enable; ไม่ใช่การเปิดแอปบน macOS.

<p align="center"><img src="docs/assets/diagrams/dnaos-54.svg" alt="service caller · requireConnector · connected and enabled · run · reject" width="800"></p>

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




<a id="nav-architecture-7"></a>
#### [7. Cognitive](registry/architecture.json#L26)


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

<p align="center"><img src="docs/assets/diagrams/dnaos-55.svg" alt="ExecutionPlan · ask_user / empty? · sort steps · registry command / direct reader · runStep · no execution" width="800"></p>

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



<a id="nav-architecture-8"></a>
#### [8. Presenter](registry/architecture.json#L27)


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

<p align="center"><img src="docs/assets/diagrams/dnaos-56.svg" alt="document result · formatDocumentCreateResult · formatted total" width="800"></p>

```typescript
export function formatDocumentCreateResult(record: Record<string, unknown>): FormattedResult {
  const summary = record.summary as Record<string, unknown> | undefined;
  const total = Number(summary?.total ?? 0);
  const documentNumber = String(record.document_number ?? "-");
  const partyName = String(record.party_name ?? "-");
```

ที่มา: [presenter/formatter.ts L75–79](presenter/formatter.ts#L75-L79)



<a id="nav-architecture-9"></a>
#### [9. Browser](registry/architecture.json#L31)


**นำทางในหัวข้อนี้:** [ขอบเขต Browser](#nav-browser-flow)


*   **หน้าที่**: เป็นขอบเขตสถาปัตยกรรมสำหรับการทำงานที่เหมาะสมกับเบราว์เซอร์ (Browser Safe).
*   **หลักการสำคัญ**: การนำการสังเกตหรือการแสดงผลไปสู่เบราว์เซอร์ไม่ใช่การให้อำนาจแก่เบราว์เซอร์ในการเปลี่ยนกฎหรือข้ามกลไกควบคุมของระบบ.
*   **โมดูลที่ระบุในทะเบียน**:
    *   `observatory/index.html`: จุดที่ระบุไว้สำหรับ Observatory.
*   **ความหมายในโลกธุรกิจ**: การมองเห็นสถานะของการดำเนินงานผ่านหน้าจอเปรียบได้กับการมองแผงควบคุมของกิจการ ผู้ใช้งานรับรู้สิ่งที่กำลังเกิดขึ้นเพื่อประกอบการตัดสินใจ แต่การรับรู้ข้อมูลกับการมีอำนาจสั่งเปลี่ยนแปลงข้อมูลไม่ใช่สิ่งเดียวกัน.
*   **สถานะตามทะเบียนสถาปัตยกรรม**: Browser Safe เป็นชั้นที่ประกาศไว้ใน [`registry/architecture.json`](registry/architecture.json#L31) (declared, not yet built).

**เส้นทางเชื่อมแนวคิดสู่ระบบ:** [Browser declaration](registry/architecture.json#L31) · [Existing status / Existence](registry/existence.json#L687)





<a id="nav-browser-flow"></a>

**Browser — ขอบเขตที่ประกาศไว้**

<p align="center"><img src="docs/assets/diagrams/dnaos-57.svg" alt="Architecture Registry · Browser Safe - declared · Observatory - not yet built" width="800"></p>

สถานะ Browser Safe และ Observatory อ้างอิงตาม [Architecture Registry](registry/architecture.json#L31).
แหล่งอ้างอิงของชั้นที่ 7–9: [Architecture Registry](registry/architecture.json), [Dependency Graph](registry/dependency-graph.json).



### https://dnaos.dev/start — มาตรฐานและคำสั่งนักพัฒนา

<a id="nav-protocol"></a>
### AI Execution Protocol (อ่านก่อนเริ่มงานทุกครั้ง)




**นำทางในหัวข้อนี้:** [เส้นทางการทำงาน](#nav-protocol-1) · [หลักการตรวจสอบก่อนดำเนินงาน](#nav-protocol-2) · [ขอบเขตสำหรับ Development Agent และ Stop Conditions](#nav-protocol-3)



**One Entry. One Architecture. One Registry. One Source of Truth.**

ศูนย์บัญชาการอยู่ที่ `registry/` — ใช้ทะเบียนและกลไกเดิมเป็นแหล่งอ้างอิงร่วมกัน ห้ามสร้างไฟล์สถานะ ระบบควบคุม หรือสถาปัตยกรรมคู่ขนาน

DNA OS is the Control Plane, not an AI Model. ผู้ก่อตั้งกำหนดเจตนา ความหมายและกฎของระบบ Runtime บังคับใช้กฎ ส่วน AI และเครื่องมือปฏิบัติงานทำงานภายในขอบเขตที่ได้รับมอบหมาย ไม่ใช่ผู้กำหนดกฎหรือความสัมพันธ์ทางธุรกิจแทนผู้ก่อตั้ง


<a id="nav-protocol-1"></a>
#### เส้นทางการทำงาน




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
#### หลักการตรวจสอบก่อนดำเนินงาน




- **เจตนาและบริบทมาก่อนการแก้ไข:** ทำความเข้าใจเหตุการณ์ทางธุรกิจและความหมายที่ผู้ก่อตั้งกำหนด ตรวจสอบเส้นทางที่เกี่ยวข้องจากตัวตน สิทธิ์ สัญญาข้อมูล คำสั่ง ความสัมพันธ์ การประมวลผล จนถึงผลกระทบ ไม่ตัดสินจากชื่อไฟล์ ชื่อโมดูล หรือความคล้ายกันของข้อมูลเพียงอย่างเดียว
- **Connect before Create, Compose before Expand (Rule 101):** อ่านทะเบียนและคำอธิบายตนเองของโมดูล (หากมี) ก่อนตรวจ Source Code ใช้กลไกเดิมก่อนเสนอสร้างใหม่ ห้ามสร้าง Shadow System, Registry, Engine, Capability หรือ Business Logic ซ้ำ
- **ตรวจสอบความสัมพันธ์และผลกระทบ:** การมีข้อมูลอยู่ในระบบไม่ใช่การอนุญาตให้นำไปสร้างความสัมพันธ์ การเป็นเจ้าของระเบียนไม่เท่ากับการเป็นเจ้าของกิจการหรือมีอำนาจดำเนินการแทนนิติบุคคล ห้ามเชื่อมบัญชีกับบริษัทโดยอัตโนมัติเพียงเพราะข้อมูลมีอยู่เดิม ชื่อสอดคล้องกัน หรือมีประเภท CORE เมื่อยังไม่มีความหมายและเงื่อนไขที่ผู้ก่อตั้งกำหนด
- **รักษาเส้นทางควบคุม:** ตรวจสอบ Identity, Authority, Data Scope, Contract, Registry, Dependency Graph, Data Integrity และ Impact Analysis ในบริบทของเหตุการณ์เดียวกัน การกระทำที่ต้องได้รับการยืนยันต้องเคารพ Gateway และกฎ Preview → Token → Execute (Rule 72) ห้ามใช้ช่องทางอื่นเพื่อข้ามข้อจำกัดเดิม
- **แยกขอบเขตอำนาจของ AI:** AI ที่ทำงานภายใน DNA OS อยู่ภายใต้กฎของระบบ ส่วน AI Development Agent เป็นผู้ช่วยพัฒนาภายนอก ไม่ได้รับสิทธิ์เข้าถึงข้อมูลธุรกิจหรืออำนาจของผู้ใช้งานโดยอัตโนมัติ


<a id="nav-protocol-3"></a>
#### ขอบเขตสำหรับ Development Agent และ Stop Conditions




- งานตรวจสอบให้ใช้ Source Code เอกสาร ทะเบียน และหลักฐานเดิมในขอบเขตที่อนุญาตเท่านั้น ไม่เดา ไม่สมมติ ไม่ hardcode และไม่ใช้ผลการอ่านโค้ดแทนผลการทดสอบจริง
- ห้าม Development Agent อ่านหรือเขียนฐานข้อมูลโดยตรง ห้ามเข้าถึง Credentials, Secrets หรือ Keychain ห้ามสร้าง session หรือสวมสิทธิ์ผู้ใช้ ใช้เฉพาะ API/UI เดิมที่ได้รับอนุญาตอย่างชัดเจน
- ห้ามแก้ Schema, Migration, Security Controls, สิทธิ์ข้ามบัญชี หรือ Production และห้าม Build, Commit, Push หรือ Deploy นอกขอบเขตที่ได้รับอนุญาต ห้ามหาช่องทางเลี่ยงเมื่อถูกปฏิเสธสิทธิ์
- หากพบความเสี่ยงต่อข้อมูลธุรกิจ เงิน ธุรกรรม ตัวตน สิทธิ์ ความสัมพันธ์ หรือ Production ให้หยุดก่อนลงมือ รายงานหลักฐาน จุดติดขัด ผลกระทบ และประเด็นที่ต้องให้ผู้ก่อตั้งตัดสินใจ ห้ามแก้ไขเองเพียงเพราะตรวจพบปัญหา
- การตรวจหน้าจอธุรกิจให้ใช้ Browser/UI ตามขอบเขตที่ได้รับอนุญาต ไม่ใช้ Terminal หรือ API response เป็นตัวแทนผลการตรวจหน้าจอ และไม่แสดงรายละเอียดหลังบ้านบน Workspace ของผู้ใช้งาน

เมื่อได้รับอนุญาตให้บันทึกผล ให้ใช้ `registry/CHANGELOG.json`, `registry/CURRENT_STATE.json`, `registry/HANDOFF.json` และ `registry/existence.json` ตามหน้าที่และ Execution Contract เดิม (Rule 100) โดยระบุหลักฐาน ขอบเขต ผลกระทบ สถานะจริง และงานถัดไป ห้ามสร้างทะเบียนบทเรียนหรือไฟล์สถานะซ้ำ

เอกสารส่วนนี้เป็นแนวทางปฏิบัติงานและข้อกำหนดจากผู้ก่อตั้ง ไม่ใช่การประกาศกฎหมายเลขใหม่หรือการเปลี่ยน Constitution, Execution Contract หรือสถาปัตยกรรม

**เอกสารแกนกลาง:** [Owner Context](registry/owner-context.json) · [Constitution](registry/CONSTITUTION.json) · [Execution Contract](registry/EXECUTION_CONTRACT.json) · [Current State](registry/CURRENT_STATE.json) · [Architecture](registry/architecture.json) · [Dependency Graph](registry/dependency-graph.json) · [Existence / Knowledge](registry/existence.json)



<a id="nav-manuals"></a>
### คู่มือและสารบัญระบบ




**คู่มือการพัฒนาและเชื่อมต่อระบบ**

| หมวด | คู่มือและกลไก |
|---|---|
| สถาปัตยกรรมและ Source Code | [โครงสร้าง 9 ชั้น](#nav-architecture) · [ดัชนีเครื่องยนต์](#nav-engine-index) |
| การยืนยันตัวตนและเข้าสู่ระบบ | [แผนที่เส้นทาง Auth](docs/DNA_OS_AUTH_ROUTE_MAP_2026-11-23.md#route-map) · [เส้นทางเชื่อมบริการ](docs/DNA_OS_AUTH_ROUTE_MAP_2026-11-23.md#services-and-connections) |
| ลงทะเบียนผู้ประกอบการ | [การลงทะเบียนและยืนยันตัวตน DBD](#nav-concept-7-1) |
| การส่งอีเมลยืนยันตัวตน | [เส้นทางส่งอีเมล](docs/AUTH_EMAIL_TEMPLATES_2026-11-23.md#delivery-route) · [ชุดเทมเพลต Auth](supabase/templates/dna-os-auth-v1/README.md#files) · [ดัชนีเทมเพลต](supabase/templates/dna-os-auth-v1/template-index.json) |
| การเชื่อมต่อ LINE OA | [Webhook และการประมวลผลข้อความ](#nav-concept-9-3) |
| เครื่องจักรและฮาร์ดแวร์ | [กลไก GPS / SIM / Relay / Telemetry](#equipment-gps-relay) · [ตำแหน่งอ้างอิงการติดตั้ง](#nav-equipment-install) |
| AI และการประมวลผลธุรกิจ | [AI Gateway](#nav-concept-9-1) · [Business Logic](#nav-concept-9-5) · [การรับรองผลจากเหตุการณ์](#nav-concept-9-7) |
| การพัฒนาและบันทึกเวอร์ชัน | [มาตรฐานคำสั่งนักพัฒนา](#nav-commands) · [วิธีบันทึกชุดการเปลี่ยนแปลง](docs/DEVELOPMENT_PROVENANCE_LEDGER.md#recording-a-bundle) |
| การเตรียม Build และ Release | [คำสั่ง Build และ Release](#nav-commands) |

คู่มืออธิบายสัญญาข้อมูล กลไกและตำแหน่ง Source Code โดยแยกออกจากบันทึกปฏิบัติงาน รายงานตรวจสอบ และประวัติการเปลี่ยนแปลงของระบบ การเผยแพร่คู่มือ Production ใช้เฉพาะเนื้อหาและไฟล์ประกอบที่ได้รับอนุญาต ไม่รวมเอกสารภายในหรือรหัสลับ การเรียกใช้ API ยังคงอยู่ภายใต้สิทธิ์และเงื่อนไขของแต่ละเส้นทาง


<a id="nav-commands"></a>
### คำสั่งที่สำคัญสำหรับนักพัฒนา




มาตรฐานการบันทึกเวอร์ชันตาม DNA-000234/235 วันที่ 12 ธันวาคม 2026: **DNA OS Governance Gate เป็นกลไกหลักในการตรวจสอบก่อนบันทึกเวอร์ชัน ส่วน GitHub Actions เป็นเครื่องมือประกอบ** ตาม [CURRENT_STATE](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/registry/CURRENT_STATE.json) และ [Execution Contract](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/registry/EXECUTION_CONTRACT.json). คำสั่งทั้งหมดด้านล่างอ้างอิง [package.json ของสาขาพัฒนา](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/package.json).

**1. ตรวจสอบและอ่านสถานะ**

| คำสั่ง | หน้าที่ | Source Code |
|---|---|---|
| `npm run verify-env` | ตรวจสอบเครื่องมือและสภาพแวดล้อมก่อน audit | [verify-environment.sh](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/scripts/verify-environment.sh) |
| `npm run status` | แสดง Dashboard, Intelligence และ Existence | [dashboard](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/scripts/dashboard.sh) · [intelligence](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/scripts/intelligence.sh) · [existence](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/scripts/existence.sh) |
| `npm run dashboard` | Health + Risk Score (Dashboard หลัก) | [dashboard.sh](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/scripts/dashboard.sh) |
| `npm run intelligence` | Decision + Knowledge Coverage | [intelligence.sh](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/scripts/intelligence.sh) |
| `npm run existence-intelligence` | Existence Intelligence 16 ชั้น | [existence-intelligence.ts](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/core/runtime/existence-intelligence.ts) |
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
| `npm run backup` | Backup ทุกตาราง → backups/ (เครื่องมือสำหรับนักพัฒนา) | [backup.ts](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/scripts/backup.ts) |
| `npm run restore -- backups/DIR` | Restore จาก backup (เครื่องมือสำหรับนักพัฒนา) | [backup.ts](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/scripts/backup.ts) |

**4. ตรวจเงื่อนไข Build และ Release**

| คำสั่ง | หน้าที่ | Source Code |
|---|---|---|
| `npm run deploy-gate` | ตรวจ Governance, Release Baseline และ Dev Loop; อาจบันทึกรายงานปัญหาหรือหลักฐานตามสภาพแวดล้อมที่ตั้งค่า | [deploy-gate.ts](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/scripts/deploy-gate.ts) |
| `npm run build` | npm เรียก prebuild ซึ่งใช้ deploy-gate ก่อน next build | [package.json](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/package.json) |

Build และ Deploy เป็นคนละขั้นตอนกับการบันทึกเวอร์ชัน และต้องได้รับอนุญาตตามขอบเขตงาน ไม่ใช่คำสั่งที่ต้องรันทุกครั้งเมื่อเปิดคู่มือหรืออ่านทะเบียน.

**เส้นทางประมวลผลเครื่องมือนักพัฒนา (Mission 11, 2026-12-18)**: ตรวจสอบ 6 เครื่องมือ (guard, dashboard, intelligence, existence-intelligence, diagnosis, pre-commit-check) จาก Source Code แล้ว; ผล VERIFIED: guard, diagnosis; PARTIAL: dashboard, intelligence, existence-intelligence, pre-commit-check. ไม่มี Connect/API Gateway/MCP สำหรับ dashboard/intelligence/existence-intelligence/pre-commit-check (CLI เท่านั้น); guard ผ่าน /api/admin/workspace/automation; diagnosis ผ่าน /api/self-description. ไม่รองรับโครงการภายนอกหรือการแยกสิทธิ์ตามบัญชี. รายละเอียดและหลักฐานอยู่ใน `registry/portals.json` (download_center.note). ไม่สร้างเครื่องมือ/API/ราคา/หน้าจอใหม่.

**ตรวจสอบ Endpoint เดิม 2 รายการ (Mission 11, 2026-12-18)**: /api/admin/workspace/automation (auth admin tier; GET รายการคำสั่ง, POST รัน runAutomationCommand; ช่องทางตรง ไม่ผ่าน DNA OS Gateway กลาง แต่ใช้ whitelist/exec ร่วมกัน) และ /api/self-description (auth admin tier; GET getDiagnosisJSON(); ช่องทางตรง). ทั้งสองตอบ 401 โดยไม่มี session (ทดสอบ Local ด้วย dummy env). ไม่มี persistent usage log ที่ endpoint. หลักฐานการติดตั้งบน Production ยังไม่ได้ยืนยันอิสระ (อ้างอิง Source Code). รายละเอียดอยู่ใน `registry/portals.json` (download_center.note). ห้ามสร้าง Endpoint ใหม่ ห้ามเปลี่ยนสิทธิ์ ห้ามแก้ Authentication ห้ามเปิดเผยข้อมูลภายใน ห้าม Deploy.

**Gateway proposal channel full-cycle (Mission 11, 2026-12-18)**: /api/gateway/proposals/[id]/decide รองรับครบวงจร: proposal → owner-verified approval (Touch ID/device passcode) → runAutomationCommand (whitelist/exec ร่วมกับ direct route) → decideProposal (status/decided_by/decided_at/run_result incl. duration_ms) → recordApprovedProposal (release ledger). Direct vs Gateway: ทั้งสองใช้ AUTOMATION_COMMANDS + runAutomationCommand ร่วมกัน (ไม่ซ้ำ); Direct = admin tier เท่านั้น, ไม่มี owner verification, ไม่เขียน proposal store/ledger, คืนผลทันที; Gateway = admin tier + owner verification, ค้น proposal, ประมวลผล, บันทึกเหตุการณ์ + ระยะเวลา + ผล + identity, แล้ว release ledger. จุดนำกลับมาใช้ร่วม: automationCommands.ts (whitelist+exec), proposalStore.ts (decideProposal), devLoopSession.ts (recordApprovedProposal) — ทั้งหมดมีอยู่แล้ว, ไม่สร้างเครื่องยนต์/ช่องทางซ้ำ. รายละเอียดอยู่ใน `registry/portals.json` (download_center.note). ห้ามแก้ Source Code ห้ามเปลี่ยนสิทธิ์ ห้ามสร้าง API ใหม่ ห้ามกำหนดราคา ห้าม Deploy.

**Gateway proposal channel live test (Mission 11, 2026-12-18)**: BLOCKED — สภาพแวดล้อมทดสอบไม่พร้อม: Local Supabase ที่รันอยู่เป็น 'dnaos-oauth-lab.E2Ohfg' (project ต่าง), migrations ของ integration_gateway_proposals ไม่ยืนยัน; ไม่มีบัญชี admin ทดสอบโดยไม่ใช้ข้อมูล Production; owner verification ต้องใช้ DNA-OS-INFRASTRUCTURE transport ที่ไม่รัน locally. หลักฐานระดับ contract: owner-verification-decide-test.ts 19/19 PASS; owner-authority-contract-test.ts 9/9 PASS. ไม่สร้างระบบทดแทน. รายละเอียดอยู่ใน `registry/portals.json` (download_center.note).

**ตรวจสอบสภาพแวดล้อม Local 3 จุด (Mission 11, 2026-12-18)**: (1) /Users/tam/dna-runtime/app — BLOCKED: project จริง (branch release/reconciliation-20261211) แต่ .env.local ชี้ remote Supabase xeytcavxejhyzxwevgto.supabase.co; INFRA env ไม่ตั้งค่า; เปิดใช้ด้วย npm run dev. (2) Local Supabase port 54322 (dnaos-oauth-lab) — BLOCKED: มีเฉพาะ oauth_authorization_codes, oauth_clients, oauth_refresh_tokens, profiles; ไม่มี integration_gateway_proposals; เปิดใช้ด้วย cd /Users/tam/dnaos-oauth-lab.E2Ohfg && supabase start. (3) DNA-OS-INFRASTRUCTURE — BLOCKED: ไม่พบระบบในเครื่อง; port 8791 ไม่ตอบ (curl 000); INFRA_OWNER_VERIFICATION_URL และ OWNER_COMMAND_HTTP_SHARED_SECRET ไม่ตั้งค่า; default origin http://127.0.0.1:8791 path /owner/session/from-verification-artifact. สรุป: ทั้ง 3 จุด BLOCKED; ไม่สร้างฐานข้อมูล/บัญชี/Auth bypass/ระบบทดแทน. รายละเอียดอยู่ใน `registry/portals.json` (download_center.note).

**ตรวจสอบ GitHub DNA-OS-INFRASTRUCTURE (READ ONLY, Mission 11, 2026-12-18)**: Repo https://github.com/t23598788-oss/-DNA-OS-INFRASTRUCTURE- ตอบ HTTP 404 (API 404) — ไม่เปิดเผย; ไม่ Clone. ไม่พบ git clone ที่ชี้ไปยัง repo นี้ในเครื่อง. Artifact ที่เกี่ยวข้องเท่านั้น: /Users/tam/Desktop/DNA-OS-INFRASTRUCTURE (ไม่ใช่ git repo; มีเฉพาะ log ว่าง). สถานะ: SOURCE EXISTS=UNVERIFIED, DEPLOYED=UNVERIFIED, RUNNING=NO (port 8791 ไม่ตอบ), UNVERIFIED=YES. หลักฐานฝั่ง client (DNA OS): core/owner-verification-client.ts กำหนด OWNER_VERIFICATION_PATH=/owner/session/from-verification-artifact, DEFAULT_INFRA_ORIGIN=http://127.0.0.1:8791, INFRA_ORIGIN_ENV=INFRA_OWNER_VERIFICATION_URL, OWNER_COMMAND_SECRET_ENV=OWNER_COMMAND_HTTP_SHARED_SECRET. ห้าม Clone ห้ามติดตั้ง ห้ามสร้างระบบใหม่ ห้ามแก้ Authentication ห้ามเปลี่ยนฐานข้อมูล และห้าม Deploy.

**ข้อกำหนดการใช้งาน:** เริ่มจากอ่านขอบเขตงานและทะเบียนเดิม ตรวจสภาพแวดล้อม เลือกคำสั่งตามวัตถุประสงค์ บันทึกผลตามหลักฐานจริง ไม่เผยแพร่ Credentials และไม่ใช้คำสั่งที่เปลี่ยนแปลงทะเบียนหรือ Production นอกขอบเขตที่ได้รับอนุญาต.

รายการนี้เป็นสารบัญคำสั่งหลัก ไม่ใช่ทะเบียนคำสั่งใหม่; คำสั่งทั้งหมดและคำสั่งทดสอบเฉพาะกลไกอยู่ใน [package.json](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/package.json) โดยตรง. อัปเดตเอกสารจากการอ่าน Source Code วันที่ 18 ธันวาคม 2026 ไม่ใช่รายงานผลการรันคำสั่ง.


### https://dnaos.dev/developers/quickstart — การติดตั้งและตั้งค่า

<a id="nav-installation"></a>
### การติดตั้งและตั้งค่าสำหรับนักพัฒนา




| ขั้นตอน | วิธีดำเนินการ | อ้างอิงต้นทาง |
|---|---|---|
| เตรียม Source Code | ใช้ revision ที่ตรงกับคู่มือและทำงานใน development environment ที่ได้รับอนุญาต | [package.json](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/package.json) |
| ติดตั้ง dependencies | ใช้ npm ตาม dependencies และ lockfile ของ revision ที่เลือก; prepare ตั้งค่า Git hook ของระบบ | [package.json](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/package.json) · [pre-commit hook](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/.githooks/pre-commit) |
| ตั้งค่าการเชื่อมต่อ | ใช้ค่าจากสภาพแวดล้อมของตนตามไฟล์ตัวอย่าง ห้ามคัดลอกค่าจริงลงคู่มือหรือ client | [ชื่อและรูปแบบการตั้งค่า](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/.env.local.example) |
| ตรวจสภาพแวดล้อม | `npm run verify-env` | [verify-environment.sh](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/scripts/verify-environment.sh) |
| เปิด Development Server | `npm run dev` (Next.js) | [package.json](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/package.json) |
| เข้าสู่ระบบและลงทะเบียน | ใช้หน้า Login และบัญชีที่ได้รับอนุญาต | [การลงทะเบียน DBD](#nav-concept-7-1) · [Auth Worker](#nav-worker-api) |
| เรียกความสามารถ | เลือกเส้นทางและ HTTP method ที่ตรงกับสัญญาข้อมูลและสิทธิ์ | [API Reference](#nav-api-reference) |
| เชื่อมต่อบริการ | LINE OA, คลัง, ERP และฮาร์ดแวร์ ใช้ adapter และ Gateway ตามสัญญาของแต่ละบริการ | [LINE OA](#nav-concept-9-3) · [เครื่องจักร](#equipment-gps-relay) · [Worker API](#nav-worker-api) |
| Build / Release | ใช้คำสั่งและ Governance Gate ตามขอบเขตการเผยแพร่ที่ได้รับอนุญาต | [คำสั่งนักพัฒนา](#nav-commands) |

การติดตั้งและเปิดบริการเป็นงานคนละชั้นกับการออกแบบ API. Base URL ต้องมาจาก deployment binding ของบริการที่ผู้พัฒนาได้รับอนุญาต ไม่ใช้โดเมนเดียวแทนทุก runtime โดยอัตโนมัติ. การเผยแพร่คู่มือใช้เฉพาะไฟล์เอกสารและ Static SVG ที่อนุญาต ไม่รวมข้อมูลตั้งค่าจริงหรือบันทึกภายใน.

ตัวอย่างเรียก API อยู่ในหมวด API โดยตรง; ยังต้องทดสอบก่อนเผยแพร่.

### https://dnaos.dev/developers/authentication — บัญชีและ API Token

แยก Token ของบัญชี DNA OS จาก Provider Token. หน้ากรอก Provider Token มีอยู่ตามที่ผู้ก่อตั้งยืนยัน แต่ยังต้องตรวจเส้นทางเดิมจากทะเบียนและหน้าจอจริงก่อนเปิด Production. ห้ามสร้างหน้าใหม่หรือแสดง Token จริง.

### หลักการใช้ต้นฉบับร่วมกันและตรวจความซ้ำซ้อน

- ความสามารถ = ผลที่องค์ประกอบทำงานร่วมกัน; engine = เครื่องประมวลผล; function = ส่วนย่อย; workflow = การประสานลำดับ; API = ช่องทางข้อมูล; UI = ช่องทางมนุษย์; service = ผลลัพธ์ที่จัดเป็นบริการ. ไม่มีลำดับบังคับว่า engine ต้องผ่าน API หรือ UI ทุกครั้ง.
- ต้นฉบับเอกสาร การชำระเงิน หนี้ ธุรกรรม เหตุการณ์ ค่าใช้จ่าย และไฟล์ ให้อ้างอิง [หมวดธุรกิจ](#nav-business-service-composition) และ [จัดเก็บ](#nav-doc-storage) แห่งเดียว ไม่คัดลอกโค้ดไปทำบริการซ้ำ.
- รายงานภารกิจ 7 ระบุคู่ซ้ำที่ยืนยันในทะเบียน KM-002-line หนึ่งคู่; ยังมี clone metrics 303 รายการซึ่งไม่ใช่หลักฐาน duplicate implementation ทั้งหมด. ตรวจ caller และสถานะรุ่นก่อนเลือกต้นฉบับ.
- ทะเบียน [capability](registry/capability-registry.json), [module](registry/module-registry.json), [command](registry/command-registry.json), [business matrix](registry/BUSINESS_CAPABILITY_MATRIX.json), [existence](registry/existence.json) มีขอบเขตและระดับข้อมูลต่างกัน. ไม่บวกจำนวนเข้าด้วยกัน. ดัชนีเครื่องยนต์เดิมมี anchor engine-01 ถึง engine-35; การนับหัวข้อ Markdown 29 ไม่ใช่หลักฐานว่าเครื่องยนต์หาย.
- องค์ประกอบจัดเก็บ สิทธิ์ และการกำกับเดิมตามรายงาน: [storage](engines/storage/), [authority](engines/authority/), [workspace](engines/workspace/), [governance](engines/governance/). เป็นโครงสร้างใช้ร่วม ไม่ใช่หน้าจอหรือบริการธุรกิจที่ต้องเปิดทั้งหมด.
- รายงานการ deploy วันที่ 16 ธันวาคมยัง UNVERIFIED; ห้ามถือว่าจำนวนไฟล์ local/production หรือหน้า HTTP 200 เป็นหลักฐานรุ่นเดียวกัน. ตรวจ deployment fingerprint และ commit ที่ตรงกันก่อนประกาศเปิดบริการ.

<a id="nav-pub-07"></a>
## 07. [https://dnaos.dev/developers/api/spec](https://dnaos.dev/developers/api/spec) — API Reference — ช่องทางเรียกใช้
[กลับสารบัญ](#guide-navigation)

- [https://dnaos.dev/developers/api/spec](https://dnaos.dev/developers/api/spec) — คู่มือรายการคำสั่ง — 200 ตามรายงาน. ตรวจ contract ที่เปิดเผยจริง
- [https://dnaos.dev/developers/api/query](https://dnaos.dev/developers/api/query) — คู่มือเรียกคำสั่ง — 200 ตามรายงาน. POST ด้วยบัญชีที่ได้รับอนุญาตยังไม่ทดสอบ
- [https://dnaos.dev/developers/errors](https://dnaos.dev/developers/errors) — สถานะและข้อผิดพลาด — 200 ตามรายงาน. ตรวจ response จริงและจัดตัวอย่าง
- [https://dnaos.dev/api/v1/spec](https://dnaos.dev/api/v1/spec) — GET — Public API (ไม่ใช่หน้าเอกสาร) — 200 ตามรายงาน. Agent รายงาน 200; ตรวจขอบเขตคำสั่งปัจจุบัน
- [https://dnaos.dev/api/v1/query](https://dnaos.dev/api/v1/query) — POST — Account API (ไม่ใช่หน้าเอกสาร) — POST ยังไม่ทดสอบ. ต้องทดสอบด้วย Token ตามสิทธิ์

<a id="nav-api-reference"></a>
### API Reference — เส้นทางและ Source Code


ดัชนีนี้นำทางจาก HTTP method และ path ไปยัง handler ที่ลงทะเบียนใน [Architecture Book](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/registry/architecture-book.json) และ [Module Registry](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/registry/module-registry.json) ของสาขา development ที่ใช้อ้างอิง ไม่ใช่ทะเบียนใหม่ ไม่ใช่การประกาศว่า endpoint ทุกตัวเปิดสาธารณะ. กลุ่ม admin, internal, cron และการควบคุมเครื่องจักรเป็นข้อมูลอ้างอิงสำหรับผู้พัฒนาที่ได้รับสิทธิ์ ไม่ใช่คำแนะนำให้เรียกจากภายนอกหรือข้ามกลไกอนุญาต. ในชุดเผยแพร่สาธารณะให้แสดงเฉพาะ API contract ที่ได้รับอนุญาต. ตัวแปร path แบบ `[id]` ต้องแทนด้วยค่าที่ตรงกับสัญญาของ handler.


<a id="nav-primary-url"></a>
#### โดเมนหลักและสัญญาการเชื่อมต่อ


**DNA_BASE_URL: `https://dnaos.dev`** — โดเมนหลักตามหน้า Quickstart ที่ผู้ก่อตั้งระบุ

| ประเภท | เส้นทางอ้างอิง | หน้าที่ |
|---|---|---|
| คู่มือเริ่มต้น | [https://dnaos.dev/developers/quickstart](https://dnaos.dev/developers/quickstart) | ตั้งค่า Base URL และ API Token ของบัญชี |
| หน้ารายการคำสั่ง | [https://dnaos.dev/developers/api/spec](https://dnaos.dev/developers/api/spec) | หน้าคู่มือสำหรับอ่านรายการคำสั่งและพารามิเตอร์ |
| API สำหรับอ่านสัญญาคำสั่ง | `GET /api/v1/spec` | อ่านรายการคำสั่งจาก Command Registry ตาม [Source Code](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/v1/spec/route.ts) |
| API รับคำสั่ง Query | `POST /api/v1/query` | ตัวรับคำสั่งและคืนผลจาก Dispatcher ตาม [Source Code](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/v1/query/route.ts) |
| คู่มือเชื่อมต่อบริการ | [https://dnaos.dev/developers/integrations](https://dnaos.dev/developers/integrations) | เลือกบริการและอ่านวิธีเชื่อมต่อ |

หน้าเอกสารเป็นตัวนำทาง ส่วน API handler เป็นตัวประมวลผลหรือส่งต่อคำสั่งตาม contract. การนำ Source Code มาจัดหมวดไม่ใช่การยืนยันว่า Runtime ของแต่ละ API เปิดรับคำสั่งบนโดเมนหลักแล้ว. ไม่กำหนด URL ประมวลผลเพิ่มเติมจากชื่อไฟล์หรือจากชื่อเครื่องยนต์


<a id="nav-api-call"></a>
#### วิธีเรียก API และสัญญาข้อมูล




**รูปแบบคำขอ:** `METHOD /path` ระบุ method และเส้นทาง; รายการด้านล่างเชื่อมไปยังโค้ดของ method แต่ละตัวโดยตรง. Header, body, query, สิทธิ์และผลตอบกลับของแต่ละตัวต้องอ่านจาก handler ที่อ้างอิง ไม่ถือว่าทุก API รับ JSON หรือใช้ token ชนิดเดียวกัน. ตัวอย่าง JavaScript ต่อไปนี้เป็นรูปแบบเรียก HTTP สำหรับเส้นทางที่ตรวจ contract จาก Source Code แล้ว. BASE_URL คือ origin ที่ได้รับอนุญาต และ token เป็นตัวแปรจากช่องทางจัดเก็บที่ปลอดภัย ไม่ใช่ค่าจริงในเอกสาร.

**1. อ่าน Tool Spec — GET /api/v1/spec**

```javascript
const response = await fetch(new URL("/api/v1/spec", BASE_URL));
const spec = await response.json();
```

ผลตอบกลับมี schema_version, query_endpoint, auth และ tools. Spec คัดคำสั่ง computer, deprecated และคำสั่งที่ต้องยืนยันออกตาม handler. ที่มา: [GET /api/v1/spec](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/v1/spec/route.ts#L38-L84) · [Command Registry](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/registry/command-registry.json).

**2. เรียกคำสั่งผ่าน Query API — POST /api/v1/query**

```javascript
const response = await fetch(new URL("/api/v1/query", BASE_URL), {
  method: "POST",
  headers: { "Content-Type": "application/json", "X-DNA-Token": token },
  body: JSON.stringify({ command: "debt.list", args: {} })
});
const result = await response.json();
```

token ต้องมี scope ที่ตรงกับคำสั่งและบัญชีของผู้ใช้. ผลสำเร็จประกอบด้วย ok, command, data, capability และ request_id; การปฏิเสธใช้ HTTP status และ error ตาม handler. ที่มา: [POST /api/v1/query](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/v1/query/route.ts#L74-L226) · [Command Registry](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/registry/command-registry.json).

**3. อ่านข้อมูลบัญชี — GET /api/account/identity**

```javascript
const response = await fetch("/api/account/identity", {
  method: "GET", credentials: "same-origin"
});
const identity = await response.json();
```

ใช้จาก origin ของแอปที่เข้าสู่ระบบแล้ว; ผลตอบกลับมี hasIdentity. ที่มา: [GET account identity](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/account/identity/route.ts#L8-L17).

**4. ค้นทะเบียน DBD — GET /api/business-intelligence/entities/[registrationNumber]**

```javascript
const response = await fetch(
  "/api/business-intelligence/entities/" +
  encodeURIComponent(registrationNumber) + "?source=open-dbd",
  { credentials: "same-origin" }
);
const entity = await response.json();
```

ต้องผ่านการตรวจบัญชีและใช้เลขทะเบียนที่ถูกต้อง. ที่มา: [DBD entity handler](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/business-intelligence/entities/[registrationNumber]/route.ts#L12-L69) · [การลงทะเบียนผู้ประกอบการ](#nav-concept-7-1).

**5. อ่าน session — GET /v1/auth/session**

```javascript
const response = await fetch("/v1/auth/session", {
  credentials: "same-origin"
});
const session = await response.json();
```

เรียกจาก origin ของ Auth Worker ที่ได้รับอนุญาต. การขอ OTP และ verify ใช้กลไก CSRF ของ worker และ body ตาม source; ไม่ส่งรหัสผ่านหรือ session ใน URL. ที่มา: [Auth Worker](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/dnaos-auth-entry/index.ts#L18-L61) · [Auth contract](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/business-onboarding/index.ts#L191-L319).


<a id="nav-app-api"></a>
#### App API — ดัชนี HTTP handlers


**นำทางตามกลุ่ม:** [ยืนยันตัวตน (2)](#api-group-auth) · [ตัวตน (1)](#api-group-identity) · [บัญชีผู้ใช้และข้อมูลกิจการ (10)](#api-group-account) · [OAuth (1)](#api-group-oauth) · [API เวอร์ชัน 1 / External AI (21)](#api-group-v1) · [ข้อมูลสาธารณะ (2)](#api-group-public) · [ข้อมูลธุรกิจและทะเบียน (8)](#api-group-business-intelligence) · [Gateway และ Event (8)](#api-group-gateway) · [ตัวเชื่อมบริการ (4)](#api-group-connectors) · [คำสั่ง (1)](#api-group-command) · [สนทนา (2)](#api-group-chat) · [Workspace (12)](#api-group-workspace) · [เอกสาร (1)](#api-group-document) · [เอกสารที่จัดทำเอง (1)](#api-group-manual-doc) · [ผู้ขับรถ (2)](#api-group-driver) · [AI Shop (1)](#api-group-ai-shop) · [อ่านข้อมูล (1)](#api-group-reader) · [อธิบายผล (1)](#api-group-explain) · [ร่องรอย (1)](#api-group-traces) · [คำอธิบายระบบ (1)](#api-group-self-description) · [เส้นทาง (1)](#api-group-routes) · [Governance (1)](#api-group-governance) · [การจัดการระบบและธุรกิจ (113)](#api-group-admin) · [บริการภายใน (20)](#api-group-internal) · [งานตามเวลา (3)](#api-group-cron) · [DBD (1)](#api-group-dbd) · [Build (1)](#api-group-build) · [Release / Deploy (1)](#api-group-deploy)

แต่ละแถวเป็นเส้นทางของ Next.js route file และ method ที่มี symbol ใน Architecture Book. ลิงก์ Method → Source Code เป็นตำแหน่งต้นฉบับสำหรับอ่าน contract และตัวเรียกใช้. ไม่สร้าง body หรือผลตอบกลับที่ไม่ได้ตรวจจาก source.


<a id="api-group-auth"></a>
##### ยืนยันตัวตน — /api/auth
[สารบัญ API](#nav-app-api) · [สารบัญหลัก](#guide-navigation)

| HTTP path | Method → Handler Source Code |
|---|---|
| `/api/auth/auto-login` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/auth/auto-login/route.ts#L13-L21) |
| `/api/auth/logout` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/auth/logout/route.ts#L17-L29) |


<a id="api-group-identity"></a>
##### ตัวตน — /api/identity
[สารบัญ API](#nav-app-api) · [สารบัญหลัก](#guide-navigation)

| HTTP path | Method → Handler Source Code |
|---|---|
| `/api/identity/link` | [PATCH](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/identity/link/route.ts#L10-L32) |


<a id="api-group-account"></a>
##### บัญชีผู้ใช้และข้อมูลกิจการ — /api/account
[สารบัญ API](#nav-app-api) · [สารบัญหลัก](#guide-navigation)

| HTTP path | Method → Handler Source Code |
|---|---|
| `/api/account/avatar` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/account/avatar/route.ts#L31-L58) · [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/account/avatar/route.ts#L60-L76) · [DELETE](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/account/avatar/route.ts#L78-L92) |
| `/api/account/company-registry/connect` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/account/company-registry/connect/route.ts#L26-L141) |
| `/api/account/finance/bank-account` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/account/finance/bank-account/route.ts#L33-L49) · [PATCH](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/account/finance/bank-account/route.ts#L51-L100) |
| `/api/account/finance` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/account/finance/route.ts#L29-L74) |
| `/api/account/identity` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/account/identity/route.ts#L8-L18) · [PATCH](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/account/identity/route.ts#L26-L122) |
| `/api/account/line` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/account/line/route.ts#L14-L88) · [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/account/line/route.ts#L90-L216) |
| `/api/account/operations` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/account/operations/route.ts#L31-L55) · [PATCH](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/account/operations/route.ts#L57-L108) |
| `/api/account/settings` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/account/settings/route.ts#L88-L140) · [PATCH](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/account/settings/route.ts#L142-L331) |
| `/api/account/sites` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/account/sites/route.ts#L32-L68) · [PATCH](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/account/sites/route.ts#L70-L182) |
| `/api/account/tool-selection` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/account/tool-selection/route.ts#L31-L44) · [PUT](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/account/tool-selection/route.ts#L46-L96) |


<a id="api-group-oauth"></a>
##### OAuth — /api/oauth
[สารบัญ API](#nav-app-api) · [สารบัญหลัก](#guide-navigation)

| HTTP path | Method → Handler Source Code |
|---|---|
| `/api/oauth/authorize` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/oauth/authorize/route.ts#L21-L62) |


<a id="api-group-v1"></a>
##### API เวอร์ชัน 1 / External AI — /api/v1
[สารบัญ API](#nav-app-api) · [สารบัญหลัก](#guide-navigation)

| HTTP path | Method → Handler Source Code |
|---|---|
| `/api/v1/capabilities` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/v1/capabilities/route.ts#L22-L53) |
| `/api/v1/constitution` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/v1/constitution/route.ts#L25-L35) |
| `/api/v1/discovery` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/v1/discovery/route.ts#L15-L22) |
| `/api/v1/mcp/architecture/dependency-graph` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/v1/mcp/architecture/dependency-graph/route.ts#L11-L26) |
| `/api/v1/mcp/architecture/summary` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/v1/mcp/architecture/summary/route.ts#L15-L37) |
| `/api/v1/mcp/business/dispatch` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/v1/mcp/business/dispatch/route.ts#L39-L112) |
| `/api/v1/mcp/contractor/evidence-submit` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/v1/mcp/contractor/evidence-submit/route.ts#L39-L86) |
| `/api/v1/mcp/contractor/status` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/v1/mcp/contractor/status/route.ts#L12-L32) |
| `/api/v1/mcp/contractor/task-claim` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/v1/mcp/contractor/task-claim/route.ts#L42-L112) |
| `/api/v1/mcp/governance/deploy-approval-status` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/v1/mcp/governance/deploy-approval-status/route.ts#L5-L20) |
| `/api/v1/mcp/governance/impact/[evidenceEventId]` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/v1/mcp/governance/impact/[evidenceEventId]/route.ts#L5-L17) |
| `/api/v1/mcp/governance/registry-proposals` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/v1/mcp/governance/registry-proposals/route.ts#L4-L29) |
| `/api/v1/mcp/governance/session-proposals` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/v1/mcp/governance/session-proposals/route.ts#L5-L29) |
| `/api/v1/mcp/governance/status` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/v1/mcp/governance/status/route.ts#L5-L25) |
| `/api/v1/mcp/manifest` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/v1/mcp/manifest/route.ts#L15-L37) |
| `/api/v1/mcp/registry/commands` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/v1/mcp/registry/commands/route.ts#L30-L57) |
| `/api/v1/modules` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/v1/modules/route.ts#L8-L30) |
| `/api/v1/query` | [OPTIONS](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/v1/query/route.ts#L70-L72) · [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/v1/query/route.ts#L74-L226) |
| `/api/v1/route-map` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/v1/route-map/route.ts#L12-L19) |
| `/api/v1/spec` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/v1/spec/route.ts#L38-L83) |
| `/api/v1/workflows` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/v1/workflows/route.ts#L18-L29) |


<a id="api-group-public"></a>
##### ข้อมูลสาธารณะ — /api/public
[สารบัญ API](#nav-app-api) · [สารบัญหลัก](#guide-navigation)

| HTTP path | Method → Handler Source Code |
|---|---|
| `/api/public/products/[slug]` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/public/products/[slug]/route.ts#L22-L48) · [OPTIONS](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/public/products/[slug]/route.ts#L50-L59) |
| `/api/public/products` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/public/products/route.ts#L39-L93) · [OPTIONS](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/public/products/route.ts#L95-L104) |


<a id="api-group-business-intelligence"></a>
##### ข้อมูลธุรกิจและทะเบียน — /api/business-intelligence
[สารบัญ API](#nav-app-api) · [สารบัญหลัก](#guide-navigation)

| HTTP path | Method → Handler Source Code |
|---|---|
| `/api/business-intelligence/alerts` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/business-intelligence/alerts/route.ts#L8-L17) · [PATCH](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/business-intelligence/alerts/route.ts#L19-L45) |
| `/api/business-intelligence/company-links` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/business-intelligence/company-links/route.ts#L9-L19) · [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/business-intelligence/company-links/route.ts#L21-L58) |
| `/api/business-intelligence/entities/[registrationNumber]` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/business-intelligence/entities/[registrationNumber]/route.ts#L12-L68) |
| `/api/business-intelligence/entities` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/business-intelligence/entities/route.ts#L8-L18) |
| `/api/business-intelligence/ingest` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/business-intelligence/ingest/route.ts#L10-L60) |
| `/api/business-intelligence/sources` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/business-intelligence/sources/route.ts#L8-L22) |
| `/api/business-intelligence/watches/[id]` | [PATCH](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/business-intelligence/watches/[id]/route.ts#L14-L76) · [DELETE](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/business-intelligence/watches/[id]/route.ts#L78-L89) |
| `/api/business-intelligence/watches` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/business-intelligence/watches/route.ts#L13-L22) · [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/business-intelligence/watches/route.ts#L24-L80) |


<a id="api-group-gateway"></a>
##### Gateway และ Event — /api/gateway
[สารบัญ API](#nav-app-api) · [สารบัญหลัก](#guide-navigation)

| HTTP path | Method → Handler Source Code |
|---|---|
| `/api/gateway/observe/github` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/gateway/observe/github/route.ts#L15-L40) |
| `/api/gateway/observe/kodchat` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/gateway/observe/kodchat/route.ts#L23-L102) |
| `/api/gateway/observe/line` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/gateway/observe/line/route.ts#L31-L68) |
| `/api/gateway/observe/meta` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/gateway/observe/meta/route.ts#L31-L50) · [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/gateway/observe/meta/route.ts#L52-L79) |
| `/api/gateway/observe/railway` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/gateway/observe/railway/route.ts#L3-L8) |
| `/api/gateway/observe/vercel` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/gateway/observe/vercel/route.ts#L12-L34) |
| `/api/gateway/proposals/[id]/decide` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/gateway/proposals/[id]/decide/route.ts#L36-L172) |
| `/api/gateway/proposals` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/gateway/proposals/route.ts#L22-L28) · [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/gateway/proposals/route.ts#L30-L60) |


<a id="api-group-connectors"></a>
##### ตัวเชื่อมบริการ — /api/connectors
[สารบัญ API](#nav-app-api) · [สารบัญหลัก](#guide-navigation)

| HTTP path | Method → Handler Source Code |
|---|---|
| `/api/connectors/oauth/authorize/[slug]` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/connectors/oauth/authorize/[slug]/route.ts#L31-L125) |
| `/api/connectors/oauth/callback/[slug]` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/connectors/oauth/callback/[slug]/route.ts#L53-L352) |
| `/api/connectors/webhook/[slug]` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/connectors/webhook/[slug]/route.ts#L30-L68) |
| `/api/connectors/webhook/kbank` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/connectors/webhook/kbank/route.ts#L46-L132) |


<a id="api-group-command"></a>
##### คำสั่ง — /api/command
[สารบัญ API](#nav-app-api) · [สารบัญหลัก](#guide-navigation)

| HTTP path | Method → Handler Source Code |
|---|---|
| `/api/command` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/command/route.ts#L20-L49) · [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/command/route.ts#L51-L57) |


<a id="api-group-chat"></a>
##### สนทนา — /api/chat
[สารบัญ API](#nav-app-api) · [สารบัญหลัก](#guide-navigation)

| HTTP path | Method → Handler Source Code |
|---|---|
| `/api/chat/confirm` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/chat/confirm/route.ts#L30-L146) |
| `/api/chat` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/chat/route.ts#L458-L509) |


<a id="api-group-workspace"></a>
##### Workspace — /api/workspace
[สารบัญ API](#nav-app-api) · [สารบัญหลัก](#guide-navigation)

| HTTP path | Method → Handler Source Code |
|---|---|
| `/api/workspace/account-data` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/workspace/account-data/route.ts#L63-L428) |
| `/api/workspace/account-file` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/workspace/account-file/route.ts#L20-L126) |
| `/api/workspace/connections/[provider]` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/workspace/connections/[provider]/route.ts#L111-L153) · [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/workspace/connections/[provider]/route.ts#L157-L323) |
| `/api/workspace/connections/gmail` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/workspace/connections/gmail/route.ts#L93-L96) · [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/workspace/connections/gmail/route.ts#L98-L145) |
| `/api/workspace/connectors/kodchat` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/workspace/connectors/kodchat/route.ts#L106-L148) · [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/workspace/connectors/kodchat/route.ts#L150-L366) |
| `/api/workspace/document-library` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/workspace/document-library/route.ts#L87-L610) |
| `/api/workspace/media` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/workspace/media/route.ts#L10-L83) |
| `/api/workspace/messages` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/workspace/messages/route.ts#L249-L449) |
| `/api/workspace/org-context` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/workspace/org-context/route.ts#L60-L87) · [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/workspace/org-context/route.ts#L89-L132) |
| `/api/workspace/recent` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/workspace/recent/route.ts#L10-L32) |
| `/api/workspace/send` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/workspace/send/route.ts#L16-L175) |
| `/api/workspace/system-runs` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/workspace/system-runs/route.ts#L16-L25) · [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/workspace/system-runs/route.ts#L27-L76) |


<a id="api-group-document"></a>
##### เอกสาร — /api/document
[สารบัญ API](#nav-app-api) · [สารบัญหลัก](#guide-navigation)

| HTTP path | Method → Handler Source Code |
|---|---|
| `/api/document` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/document/route.ts#L6-L16) |


<a id="api-group-manual-doc"></a>
##### เอกสารที่จัดทำเอง — /api/manual-doc
[สารบัญ API](#nav-app-api) · [สารบัญหลัก](#guide-navigation)

| HTTP path | Method → Handler Source Code |
|---|---|
| `/api/manual-doc` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/manual-doc/route.ts#L5-L7) |


<a id="api-group-driver"></a>
##### ผู้ขับรถ — /api/driver
[สารบัญ API](#nav-app-api) · [สารบัญหลัก](#guide-navigation)

| HTTP path | Method → Handler Source Code |
|---|---|
| `/api/driver/available-jobs` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/driver/available-jobs/route.ts#L24-L45) |
| `/api/driver/tracking` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/driver/tracking/route.ts#L43-L101) |


<a id="api-group-ai-shop"></a>
##### AI Shop — /api/ai-shop
[สารบัญ API](#nav-app-api) · [สารบัญหลัก](#guide-navigation)

| HTTP path | Method → Handler Source Code |
|---|---|
| `/api/ai-shop` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/ai-shop/route.ts#L90-L90) · [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/ai-shop/route.ts#L91-L91) |


<a id="api-group-reader"></a>
##### อ่านข้อมูล — /api/reader
[สารบัญ API](#nav-app-api) · [สารบัญหลัก](#guide-navigation)

| HTTP path | Method → Handler Source Code |
|---|---|
| `/api/reader` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/reader/route.ts#L53-L115) |


<a id="api-group-explain"></a>
##### อธิบายผล — /api/explain
[สารบัญ API](#nav-app-api) · [สารบัญหลัก](#guide-navigation)

| HTTP path | Method → Handler Source Code |
|---|---|
| `/api/explain` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/explain/route.ts#L9-L58) |


<a id="api-group-traces"></a>
##### ร่องรอย — /api/traces
[สารบัญ API](#nav-app-api) · [สารบัญหลัก](#guide-navigation)

| HTTP path | Method → Handler Source Code |
|---|---|
| `/api/traces` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/traces/route.ts#L10-L40) |


<a id="api-group-self-description"></a>
##### คำอธิบายระบบ — /api/self-description
[สารบัญ API](#nav-app-api) · [สารบัญหลัก](#guide-navigation)

| HTTP path | Method → Handler Source Code |
|---|---|
| `/api/self-description` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/self-description/route.ts#L10-L16) |


<a id="api-group-routes"></a>
##### เส้นทาง — /api/routes
[สารบัญ API](#nav-app-api) · [สารบัญหลัก](#guide-navigation)

| HTTP path | Method → Handler Source Code |
|---|---|
| `/api/routes` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/routes/route.ts#L64-L85) |


<a id="api-group-governance"></a>
##### Governance — /api/governance
[สารบัญ API](#nav-app-api) · [สารบัญหลัก](#guide-navigation)

| HTTP path | Method → Handler Source Code |
|---|---|
| `/api/governance` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/governance/route.ts#L42-L100) |


<a id="api-group-admin"></a>
##### การจัดการระบบและธุรกิจ — /api/admin
[สารบัญ API](#nav-app-api) · [สารบัญหลัก](#guide-navigation)

| HTTP path | Method → Handler Source Code |
|---|---|
| `/api/admin/ai-connection` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/ai-connection/route.ts#L21-L37) · [PUT](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/ai-connection/route.ts#L39-L95) |
| `/api/admin/api-tokens/[id]` | [DELETE](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/api-tokens/[id]/route.ts#L12-L88) |
| `/api/admin/api-tokens` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/api-tokens/route.ts#L25-L37) · [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/api-tokens/route.ts#L39-L67) |
| `/api/admin/architecture/control-graph` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/architecture/control-graph/route.ts#L17-L32) |
| `/api/admin/capability-boxes` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/capability-boxes/route.ts#L21-L27) |
| `/api/admin/capability-boxes/run` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/capability-boxes/run/route.ts#L50-L129) |
| `/api/admin/company-expenses` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/company-expenses/route.ts#L32-L89) · [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/company-expenses/route.ts#L91-L137) |
| `/api/admin/connectors/[id]/enable` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/connectors/[id]/enable/route.ts#L16-L39) |
| `/api/admin/connectors/[id]/kodchat-webhook` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/connectors/[id]/kodchat-webhook/route.ts#L14-L76) |
| `/api/admin/connectors/[id]` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/connectors/[id]/route.ts#L18-L37) · [PATCH](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/connectors/[id]/route.ts#L39-L62) · [DELETE](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/connectors/[id]/route.ts#L64-L118) |
| `/api/admin/connectors/[id]/test` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/connectors/[id]/test/route.ts#L13-L34) |
| `/api/admin/connectors/catalog` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/connectors/catalog/route.ts#L17-L23) |
| `/api/admin/connectors/discover/[slug]` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/connectors/discover/[slug]/route.ts#L32-L75) |
| `/api/admin/connectors/providers/[providerId]/approval-request` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/connectors/providers/[providerId]/approval-request/route.ts#L33-L91) |
| `/api/admin/connectors/providers/[providerId]/prepare` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/connectors/providers/[providerId]/prepare/route.ts#L31-L86) |
| `/api/admin/connectors/providers` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/connectors/providers/route.ts#L81-L172) |
| `/api/admin/connectors` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/connectors/route.ts#L21-L33) · [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/connectors/route.ts#L35-L124) |
| `/api/admin/debt-trackings/[id]/draft` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/debt-trackings/[id]/draft/route.ts#L9-L25) |
| `/api/admin/debt-trackings/[id]/events` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/debt-trackings/[id]/events/route.ts#L21-L83) |
| `/api/admin/debt-trackings/[id]` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/debt-trackings/[id]/route.ts#L11-L41) · [PATCH](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/debt-trackings/[id]/route.ts#L53-L89) · [DELETE](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/debt-trackings/[id]/route.ts#L91-L111) |
| `/api/admin/debt-trackings` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/debt-trackings/route.ts#L9-L58) · [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/debt-trackings/route.ts#L60-L91) |
| `/api/admin/devices/[id]/probe` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/devices/[id]/probe/route.ts#L17-L55) |
| `/api/admin/devices/[id]` | [DELETE](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/devices/[id]/route.ts#L15-L43) |
| `/api/admin/devices/commands/[cmdId]` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/devices/commands/[cmdId]/route.ts#L18-L71) |
| `/api/admin/devices/commands` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/devices/commands/route.ts#L27-L50) · [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/devices/commands/route.ts#L52-L91) |
| `/api/admin/devices/grants` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/devices/grants/route.ts#L23-L43) · [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/devices/grants/route.ts#L45-L119) |
| `/api/admin/devices` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/devices/route.ts#L23-L41) · [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/devices/route.ts#L43-L75) |
| `/api/admin/documents/[id]/artifact-recover` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/documents/[id]/artifact-recover/route.ts#L77-L179) |
| `/api/admin/documents/[id]/confirm` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/documents/[id]/confirm/route.ts#L14-L56) |
| `/api/admin/documents/[id]/file` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/documents/[id]/file/route.ts#L16-L101) |
| `/api/admin/documents/[id]` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/documents/[id]/route.ts#L134-L200) · [PATCH](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/documents/[id]/route.ts#L202-L275) · [DELETE](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/documents/[id]/route.ts#L279-L300) |
| `/api/admin/documents` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/documents/route.ts#L32-L43) · [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/documents/route.ts#L45-L204) |
| `/api/admin/domains/availability` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/domains/availability/route.ts#L12-L22) |
| `/api/admin/domains/register` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/domains/register/route.ts#L14-L31) |
| `/api/admin/domains/suggestions` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/domains/suggestions/route.ts#L12-L23) |
| `/api/admin/domains/whois` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/domains/whois/route.ts#L12-L22) |
| `/api/admin/equipment/maintenance-tickets/[id]/close` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/equipment/maintenance-tickets/[id]/close/route.ts#L20-L81) |
| `/api/admin/equipment/maintenance-tickets` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/equipment/maintenance-tickets/route.ts#L17-L30) |
| `/api/admin/equipment` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/equipment/route.ts#L19-L49) · [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/equipment/route.ts#L51-L80) |
| `/api/admin/equipment/toggle-permission` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/equipment/toggle-permission/route.ts#L61-L111) |
| `/api/admin/equipment/trigger-start` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/equipment/trigger-start/route.ts#L25-L62) |
| `/api/admin/event-inbox` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/event-inbox/route.ts#L12-L38) |
| `/api/admin/finance-alerts` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/finance-alerts/route.ts#L16-L33) |
| `/api/admin/finance-summary` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/finance-summary/route.ts#L45-L191) |
| `/api/admin/finance/audit` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/finance/audit/route.ts#L26-L51) |
| `/api/admin/finance/transactions` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/finance/transactions/route.ts#L20-L206) |
| `/api/admin/invoices/[invoiceId]/send` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/invoices/[invoiceId]/send/route.ts#L20-L52) |
| `/api/admin/line-customers/[lineUserId]/ask` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/line-customers/[lineUserId]/ask/route.ts#L27-L123) |
| `/api/admin/line-customers/[lineUserId]/build-event` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/line-customers/[lineUserId]/build-event/route.ts#L44-L241) |
| `/api/admin/line-customers/[lineUserId]/document-preview` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/line-customers/[lineUserId]/document-preview/route.ts#L59-L234) |
| `/api/admin/line-customers/[lineUserId]/reply` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/line-customers/[lineUserId]/reply/route.ts#L20-L71) |
| `/api/admin/line-customers/[lineUserId]` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/line-customers/[lineUserId]/route.ts#L13-L127) |
| `/api/admin/line-customers/[lineUserId]/send-debt` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/line-customers/[lineUserId]/send-debt/route.ts#L28-L208) |
| `/api/admin/line-customers/[lineUserId]/send-document` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/line-customers/[lineUserId]/send-document/route.ts#L30-L158) |
| `/api/admin/line-customers` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/line-customers/route.ts#L13-L144) |
| `/api/admin/line-profiles/[lineUserId]` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/line-profiles/[lineUserId]/route.ts#L23-L65) · [PATCH](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/line-profiles/[lineUserId]/route.ts#L72-L135) |
| `/api/admin/line-profiles` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/line-profiles/route.ts#L15-L78) |
| `/api/admin/notifications/send` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/notifications/send/route.ts#L38-L87) |
| `/api/admin/orders/[orderId]/dispatch` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/orders/[orderId]/dispatch/route.ts#L24-L55) |
| `/api/admin/outbound-drafts/[id]/reject` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/outbound-drafts/[id]/reject/route.ts#L9-L32) |
| `/api/admin/outbound-drafts/[id]/send` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/outbound-drafts/[id]/send/route.ts#L15-L86) |
| `/api/admin/outbound-drafts` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/outbound-drafts/route.ts#L12-L35) |
| `/api/admin/partners/[id]/chain` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/partners/[id]/chain/route.ts#L11-L167) |
| `/api/admin/partners/[id]/credit` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/partners/[id]/credit/route.ts#L14-L136) |
| `/api/admin/partners/[id]/line-messages` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/partners/[id]/line-messages/route.ts#L13-L59) |
| `/api/admin/partners/[id]/timeline` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/partners/[id]/timeline/route.ts#L15-L65) |
| `/api/admin/partners` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/partners/route.ts#L7-L56) |
| `/api/admin/payables` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/payables/route.ts#L26-L51) · [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/payables/route.ts#L53-L95) · [PATCH](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/payables/route.ts#L97-L150) |
| `/api/admin/payouts/[orderId]/approve` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/payouts/[orderId]/approve/route.ts#L26-L212) |
| `/api/admin/payouts/[orderId]/reject` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/payouts/[orderId]/reject/route.ts#L21-L147) |
| `/api/admin/pits/[pitId]/materials` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/pits/[pitId]/materials/route.ts#L43-L108) |
| `/api/admin/pits/[pitId]/request-quote` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/pits/[pitId]/request-quote/route.ts#L17-L77) |
| `/api/admin/pits/[pitId]` | [PATCH](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/pits/[pitId]/route.ts#L13-L42) |
| `/api/admin/pits` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/pits/route.ts#L15-L135) |
| `/api/admin/plugins/permissions` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/plugins/permissions/route.ts#L38-L64) · [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/plugins/permissions/route.ts#L67-L75) |
| `/api/admin/provider-settings/[providerId]/request-approval` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/provider-settings/[providerId]/request-approval/route.ts#L27-L91) |
| `/api/admin/provider-settings/[providerId]/rotate` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/provider-settings/[providerId]/rotate/route.ts#L39-L178) |
| `/api/admin/provider-settings/[providerId]` | [PUT](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/provider-settings/[providerId]/route.ts#L33-L159) |
| `/api/admin/provider-settings` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/provider-settings/route.ts#L35-L80) |
| `/api/admin/publications` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/publications/route.ts#L126-L165) · [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/publications/route.ts#L167-L385) |
| `/api/admin/pulse` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/pulse/route.ts#L14-L143) |
| `/api/admin/quotation-queue` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/quotation-queue/route.ts#L18-L91) |
| `/api/admin/receipt-documents/[id]/acknowledge` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/receipt-documents/[id]/acknowledge/route.ts#L16-L47) |
| `/api/admin/receipt-documents/[id]/company` | [PATCH](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/receipt-documents/[id]/company/route.ts#L24-L90) |
| `/api/admin/receipt-documents/[id]/confirm` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/receipt-documents/[id]/confirm/route.ts#L31-L133) |
| `/api/admin/receipt-documents/[id]/reject` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/receipt-documents/[id]/reject/route.ts#L14-L57) |
| `/api/admin/receipt-documents` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/receipt-documents/route.ts#L16-L110) · [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/receipt-documents/route.ts#L121-L205) |
| `/api/admin/relationships/[relationshipId]/match` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/relationships/[relationshipId]/match/route.ts#L22-L77) |
| `/api/admin/relationships/[relationshipId]` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/relationships/[relationshipId]/route.ts#L19-L359) |
| `/api/admin/relationships` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/relationships/route.ts#L14-L163) |
| `/api/admin/roles` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/roles/route.ts#L32-L79) · [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/roles/route.ts#L81-L149) · [PATCH](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/roles/route.ts#L151-L182) · [DELETE](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/roles/route.ts#L184-L200) |
| `/api/admin/rules` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/rules/route.ts#L43-L64) · [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/rules/route.ts#L66-L120) · [PATCH](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/rules/route.ts#L122-L162) |
| `/api/admin/rules/run` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/rules/run/route.ts#L25-L58) |
| `/api/admin/runtime/document-engine` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/runtime/document-engine/route.ts#L23-L51) |
| `/api/admin/screen-vision` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/screen-vision/route.ts#L36-L98) |
| `/api/admin/settings` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/settings/route.ts#L7-L18) · [PUT](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/settings/route.ts#L20-L46) |
| `/api/admin/sites` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/sites/route.ts#L11-L36) · [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/sites/route.ts#L38-L70) |
| `/api/admin/storage-intelligence` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/storage-intelligence/route.ts#L36-L104) |
| `/api/admin/subscriptions` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/subscriptions/route.ts#L11-L24) |
| `/api/admin/system-reality` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/system-reality/route.ts#L28-L34) |
| `/api/admin/transactions/[id]/advance` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/transactions/[id]/advance/route.ts#L23-L108) |
| `/api/admin/transactions/[id]` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/transactions/[id]/route.ts#L15-L71) · [PATCH](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/transactions/[id]/route.ts#L78-L112) · [DELETE](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/transactions/[id]/route.ts#L120-L150) |
| `/api/admin/transactions` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/transactions/route.ts#L10-L76) · [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/transactions/route.ts#L78-L147) |
| `/api/admin/upload` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/upload/route.ts#L47-L82) · [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/upload/route.ts#L84-L122) · [DELETE](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/upload/route.ts#L124-L139) |
| `/api/admin/users/[id]/role` | [PATCH](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/users/[id]/role/route.ts#L21-L117) |
| `/api/admin/users` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/users/route.ts#L20-L53) |
| `/api/admin/workspace/ai-agents` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/workspace/ai-agents/route.ts#L28-L51) |
| `/api/admin/workspace/automation` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/workspace/automation/route.ts#L25-L33) · [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/workspace/automation/route.ts#L35-L50) |
| `/api/admin/workspace/database` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/workspace/database/route.ts#L27-L47) |
| `/api/admin/workspace/file` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/workspace/file/route.ts#L36-L68) |
| `/api/admin/workspace` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/workspace/route.ts#L29-L98) |
| `/api/admin/workspace/status` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/workspace/status/route.ts#L48-L100) |
| `/api/admin/workspace/tree` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/admin/workspace/tree/route.ts#L19-L42) |


<a id="api-group-internal"></a>
##### บริการภายใน — /api/internal
[สารบัญ API](#nav-app-api) · [สารบัญหลัก](#guide-navigation)

| HTTP path | Method → Handler Source Code |
|---|---|
| `/api/internal/ai/gateway` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/internal/ai/gateway/route.ts#L11-L39) |
| `/api/internal/canonical/jobs` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/internal/canonical/jobs/route.ts#L9-L26) |
| `/api/internal/connect/event` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/internal/connect/event/route.ts#L56-L161) |
| `/api/internal/connect/expense` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/internal/connect/expense/route.ts#L41-L130) |
| `/api/internal/connect/inbound-source` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/internal/connect/inbound-source/route.ts#L70-L136) |
| `/api/internal/connect/material-price` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/internal/connect/material-price/route.ts#L42-L94) |
| `/api/internal/connect/payment-confirm` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/internal/connect/payment-confirm/route.ts#L38-L89) |
| `/api/internal/connect/resource-transaction` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/internal/connect/resource-transaction/route.ts#L43-L92) |
| `/api/internal/device/commands/[cmdId]` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/internal/device/commands/[cmdId]/route.ts#L23-L63) |
| `/api/internal/device/commands` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/internal/device/commands/route.ts#L14-L40) |
| `/api/internal/device/health` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/internal/device/health/route.ts#L16-L49) |
| `/api/internal/device/pair` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/internal/device/pair/route.ts#L26-L61) |
| `/api/internal/equipment/lock-command` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/internal/equipment/lock-command/route.ts#L26-L67) |
| `/api/internal/equipment/telemetry` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/internal/equipment/telemetry/route.ts#L27-L90) |
| `/api/internal/gmail/token` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/internal/gmail/token/route.ts#L64-L216) |
| `/api/internal/kbank/token` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/internal/kbank/token/route.ts#L69-L128) |
| `/api/internal/line/command` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/internal/line/command/route.ts#L36-L83) |
| `/api/internal/line/document-artifact` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/internal/line/document-artifact/route.ts#L12-L47) |
| `/api/internal/line/token` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/internal/line/token/route.ts#L50-L103) |
| `/api/internal/openclaw/command` | [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/internal/openclaw/command/route.ts#L32-L62) |


<a id="api-group-cron"></a>
##### งานตามเวลา — /api/cron
[สารบัญ API](#nav-app-api) · [สารบัญหลัก](#guide-navigation)

| HTTP path | Method → Handler Source Code |
|---|---|
| `/api/cron/gateway-workers` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/cron/gateway-workers/route.ts#L52-L117) |
| `/api/cron/operations-loop` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/cron/operations-loop/route.ts#L22-L31) |
| `/api/cron/supabase-project-status` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/cron/supabase-project-status/route.ts#L23-L77) |


<a id="api-group-dbd"></a>
##### DBD — /api/dbd
[สารบัญ API](#nav-app-api) · [สารบัญหลัก](#guide-navigation)

| HTTP path | Method → Handler Source Code |
|---|---|
| `/api/dbd` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/dbd/route.ts#L937-L978) |


<a id="api-group-build"></a>
##### Build — /api/build
[สารบัญ API](#nav-app-api) · [สารบัญหลัก](#guide-navigation)

| HTTP path | Method → Handler Source Code |
|---|---|
| `/api/build` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/build/route.ts#L19-L46) · [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/build/route.ts#L49-L81) |


<a id="api-group-deploy"></a>
##### Release / Deploy — /api/deploy
[สารบัญ API](#nav-app-api) · [สารบัญหลัก](#guide-navigation)

| HTTP path | Method → Handler Source Code |
|---|---|
| `/api/deploy` | [GET](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/deploy/route.ts#L45-L69) · [POST](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/deploy/route.ts#L72-L80) |


<a id="nav-worker-api"></a>
#### Worker API และการเชื่อมต่อ


Business Onboarding Worker แยก Auth, Command Gateway, Tools และ Integration routes. เส้นทางของ Worker ใช้ origin/binding ของ Worker นั้น ไม่ใช่ Next.js route โดยอัตโนมัติ.

| HTTP request | Handler Source Code |
|---|---|
| `GET /auth/google` | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/business-onboarding/index.ts#L159) |
| `GET /auth/confirm` | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/business-onboarding/index.ts#L171) |
| `GET /v1/auth/csrf` | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/business-onboarding/index.ts#L191) |
| `POST /v1/auth/otp` | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/business-onboarding/index.ts#L199) |
| `POST /v1/auth/verify` | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/business-onboarding/index.ts#L228) |
| `POST /v1/auth/refresh` | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/business-onboarding/index.ts#L258) |
| `POST /v1/auth/logout` | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/business-onboarding/index.ts#L279) |
| `GET /v1/auth/session` | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/business-onboarding/index.ts#L297) |
| `POST /api/gateway` | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/business-onboarding/index.ts#L503) |
| `GET /health` | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/business-onboarding/index.ts#L533) |
| `GET /v1/tools` | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/business-onboarding/index.ts#L534) |
| `POST /v1/integrations/stock-update` | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/business-onboarding/index.ts#L538) |
| `POST /v1/integrations/demand` | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/business-onboarding/index.ts#L539) |
| `POST /v1/integrations/fulfillment` | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/business-onboarding/index.ts#L540) |
| `POST /v1/secure/business/identity` | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/business-onboarding/index.ts#L616) |
| `POST /v1/secure/platform/connect` | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/business-onboarding/index.ts#L638) |
| `POST /v1/secure/erp/connect` | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/business-onboarding/index.ts#L658) |
| `POST /v1/integrations/[integrationId]/sync` | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/business-onboarding/index.ts#L684) |
| `POST /v1/tools/onboarding.read` | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/business-onboarding/index.ts#L719) |
| `POST /v1/tools/onboarding.save` | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/business-onboarding/index.ts#L729) |
| `POST /v1/tools/onboard_business` | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/business-onboarding/index.ts#L760) |
| `POST /v1/tools/request_business_document` | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/business-onboarding/index.ts#L768) |
| `POST /v1/tools/submit_business_document` | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/business-onboarding/index.ts#L774) |
| `POST /v1/tools/consume_ai_interview_turn` | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/business-onboarding/index.ts#L782) |
| `POST /v1/tools/report_business_quotas` | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/business-onboarding/index.ts#L785) |
| `POST /v1/tools/submit_identity_documents` | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/business-onboarding/index.ts#L788) |
| `POST /v1/tools/check_product_listing` | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/business-onboarding/index.ts#L795) |
| `POST /v1/tools/connect_platform` | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/business-onboarding/index.ts#L803) |
| `POST /v1/tools/connect_erp` | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/business-onboarding/index.ts#L809) |
| `POST /v1/tools/sync_erp_snapshot` | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/business-onboarding/index.ts#L816) |
| `POST /v1/tools/create_order` | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/business-onboarding/index.ts#L829) |

**Worker entrypoints ตามทะเบียน**

| Runtime | Source Code |
|---|---|
| stock-ingest | [Entrypoint](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/stock-ingest/index.ts) |
| line-observe | [Entrypoint](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/line-observe/index.ts) |
| dnaos-auth-entry | [Entrypoint](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/dnaos-auth-entry/index.ts) |
| demand-ingest | [Entrypoint](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/demand-ingest/index.ts) |
| api-gateway | [Entrypoint](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/api-gateway/index.ts) |
| business-onboarding | [Entrypoint](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/business-onboarding/index.ts) |
| fulfillment-ingest | [Entrypoint](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/fulfillment-ingest/index.ts) |
| www-redirect | [Entrypoint](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/www-redirect/index.ts) |
| landing-entry | [Entrypoint](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/landing-entry/index.ts) |
| auth-entry | [Entrypoint](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/auth-entry/index.ts) |

เส้นทาง Auth ที่ public auth-only worker อนุญาต: [allowedMethods](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/dnaos-auth-entry/index.ts#L18-L27). การเรียก Stock, Demand, Fulfillment ผ่าน Gateway ใช้ service bindings ตาม [Integration route map](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/business-onboarding/index.ts#L537-L541). ตัวรับ LINE Observe ใช้ [POST /api/gateway/observe/line](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/line-observe/index.ts#L27-L40). ตัวรับ stock/demand/fulfillment ใช้ [Stock](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/stock-ingest/index.ts#L119-L127) · [Demand](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/demand-ingest/index.ts#L118-L126) · [Fulfillment](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/workers/fulfillment-ingest/index.ts#L116-L124). การเข้าถึงบริการภายในต้องผ่านกลไกสิทธิ์เดิม.


<a id="nav-edge-functions"></a>
#### Edge Functions — ดัชนี Source Code


รายการนี้เป็นชื่อ entrypoint ในทะเบียน ไม่กำหนด URL สาธารณะหรือ HTTP method จากชื่อไฟล์. การเรียกใช้ต้องผ่านช่องทางที่ระบบกำหนดตาม contract ของแต่ละ function.

| Function | Entrypoint Source Code |
|---|---|
| line-profile-reconcile | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/supabase/functions/line-profile-reconcile/index.ts) |
| trigger-auto-build | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/supabase/functions/trigger-auto-build/index.ts) |
| trigger-complete | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/supabase/functions/trigger-complete/index.ts) |
| debt-reminder-cron | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/supabase/functions/debt-reminder-cron/index.ts) |
| equipment-maintenance-cron | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/supabase/functions/equipment-maintenance-cron/index.ts) |
| receipt-reconcile-sweep | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/supabase/functions/receipt-reconcile-sweep/index.ts) |
| fuel-price-sync | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/supabase/functions/fuel-price-sync/index.ts) |
| architecture-drift-alert | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/supabase/functions/architecture-drift-alert/index.ts) |
| system-health-check | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/supabase/functions/system-health-check/index.ts) |
| supabase-billing-sync | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/supabase/functions/supabase-billing-sync/index.ts) |
| scout-map | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/supabase/functions/scout-map/index.ts) |
| subscription-email-sync | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/supabase/functions/subscription-email-sync/index.ts) |
| storage-threshold-alert | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/supabase/functions/storage-threshold-alert/index.ts) |
| quotation-queue-nudge | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/supabase/functions/quotation-queue-nudge/index.ts) |
| openclaw-webhook | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/supabase/functions/openclaw-webhook/index.ts) |
| line-webhook-v2 | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/supabase/functions/line-webhook-v2/index.ts) |
| bank-email-sync | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/supabase/functions/bank-email-sync/index.ts) |
| back-to-back | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/supabase/functions/back-to-back/index.ts) |
| ai-callback | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/supabase/functions/ai-callback/index.ts) |
| bank-statement-reconcile | [Source](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/supabase/functions/bank-statement-reconcile/index.ts) |

<a id="nav-pub-08"></a>
## 08. [https://dnaos.dev/developers/integrations](https://dnaos.dev/developers/integrations) — คู่มือเชื่อมต่อ — บริการภายนอกและตัวเชื่อม
[กลับสารบัญ](#guide-navigation)

#### 08.1 DNA OS (คู่มือความสามารถของระบบเอง)


<a id="integration-dna-os"></a>
##### [https://dnaos.dev/developers/integrations/dna-os](https://dnaos.dev/developers/integrations/dna-os)

สถานะหน้า: 200 ตามรายงาน Agent. การเชื่อมต่อยังต้องทดสอบจริงก่อนเผยแพร่.

คู่มือความสามารถของระบบเอง: ต้องทดสอบการเรียกใช้จริงก่อนเผยแพร่; แยกจากบริการของผู้ให้บริการภายนอก.


#### 08.2 AI ภายนอก


<a id="integration-openai-api"></a>
##### [https://dnaos.dev/developers/integrations/openai-api](https://dnaos.dev/developers/integrations/openai-api)

สถานะหน้า: 200 ตามรายงาน Agent. การเชื่อมต่อยังต้องทดสอบจริงก่อนเผยแพร่.

ยังไม่มีรายละเอียดคู่มือเฉพาะบริการที่ตรวจสอบครบในเอกสารต้นฉบับนี้. ตรวจตัวเชื่อม สัญญาข้อมูล Runtime สิทธิ์ และมิเตอร์เดิมก่อนเติมเนื้อหา.

<a id="integration-anthropic-api"></a>
##### [https://dnaos.dev/developers/integrations/anthropic-api](https://dnaos.dev/developers/integrations/anthropic-api)

สถานะหน้า: 200 ตามรายงาน Agent. การเชื่อมต่อยังต้องทดสอบจริงก่อนเผยแพร่.

ยังไม่มีรายละเอียดคู่มือเฉพาะบริการที่ตรวจสอบครบในเอกสารต้นฉบับนี้. ตรวจตัวเชื่อม สัญญาข้อมูล Runtime สิทธิ์ และมิเตอร์เดิมก่อนเติมเนื้อหา.

<a id="integration-google-gemini-api"></a>
##### [https://dnaos.dev/developers/integrations/google-gemini-api](https://dnaos.dev/developers/integrations/google-gemini-api)

สถานะหน้า: 200 ตามรายงาน Agent. การเชื่อมต่อยังต้องทดสอบจริงก่อนเผยแพร่.

ยังไม่มีรายละเอียดคู่มือเฉพาะบริการที่ตรวจสอบครบในเอกสารต้นฉบับนี้. ตรวจตัวเชื่อม สัญญาข้อมูล Runtime สิทธิ์ และมิเตอร์เดิมก่อนเติมเนื้อหา.


#### 08.3 Compute ภายนอก


<a id="integration-digitalocean-runtime"></a>
##### [https://dnaos.dev/developers/integrations/digitalocean-runtime](https://dnaos.dev/developers/integrations/digitalocean-runtime)

สถานะหน้า: 200 ตามรายงาน Agent. การเชื่อมต่อยังต้องทดสอบจริงก่อนเผยแพร่.

ยังไม่มีรายละเอียดคู่มือเฉพาะบริการที่ตรวจสอบครบในเอกสารต้นฉบับนี้. ตรวจตัวเชื่อม สัญญาข้อมูล Runtime สิทธิ์ และมิเตอร์เดิมก่อนเติมเนื้อหา.

<a id="integration-runpod"></a>
##### [https://dnaos.dev/developers/integrations/runpod](https://dnaos.dev/developers/integrations/runpod)

สถานะหน้า: 200 ตามรายงาน Agent. การเชื่อมต่อยังต้องทดสอบจริงก่อนเผยแพร่.

ยังไม่มีรายละเอียดคู่มือเฉพาะบริการที่ตรวจสอบครบในเอกสารต้นฉบับนี้. ตรวจตัวเชื่อม สัญญาข้อมูล Runtime สิทธิ์ และมิเตอร์เดิมก่อนเติมเนื้อหา.


#### 08.4 ช่องทางสื่อสาร


<a id="integration-line"></a>
##### [https://dnaos.dev/developers/integrations/line](https://dnaos.dev/developers/integrations/line)

สถานะหน้า: 200 ตามรายงาน Agent. การเชื่อมต่อยังต้องทดสอบจริงก่อนเผยแพร่.

<a id="nav-concept-9-3"></a>
##### ตัวอย่างเหตุการณ์จากภาษามนุษย์: ลูกค้า LINE → LINE OA ของธุรกิจ → DNA OS




**นำทางในหัวข้อนี้:** [HTTPS และ JSON](#nav-line-1) · [ระบุ OA และตรวจผู้ส่ง](#nav-line-2) · [บันทึกข้อมูลเหตุการณ์](#nav-line-3) · [ประมวลผลภาษาและ AI](#nav-line-4) · [ตอบกลับโทรศัพท์ลูกค้า](#nav-line-5)



LINE ที่ลูกค้าใช้คือแอปพลิเคชันแชทบนโทรศัพท์ ส่วน LINE Official Account (OA) คือบัญชีทางการของร้านค้า โรงงาน หรือผู้ให้บริการที่ลูกค้าสนทนาด้วย ทั้งสองมีหน้าที่ต่างกัน เจ้าของธุรกิจแต่ละรายสามารถนำ OA ของตนมาเชื่อมผ่าน DNA OS Connect ตามข้อมูลบัญชีและสิทธิ์ของตนเอง โดยไม่จำเป็นต้องใช้ OA ของ DNA OS เป็นบัญชีร้านค้าร่วมกัน

ตัวอย่างข้อความเพื่ออธิบายรูปแบบ: ลูกค้าพิมพ์ “ขอทราบราคาสินค้า 10 ชิ้น และเวลาจัดส่ง” หรือ “ขอจองบริการวันศุกร์” ข้อความเป็นภาษามนุษย์ ไม่ใช่โค้ดคอมพิวเตอร์ และไม่จำกัดเฉพาะธุรกิจวัสดุก่อสร้าง ตัวอย่างเหล่านี้อธิบายเจตนา ไม่ใช่การประกาศว่ามีคำสั่งสำหรับสินค้าหรือบริการทุกประเภทแล้ว

<p align="center"><img src="docs/assets/diagrams/dnaos-35.svg" alt="ลูกค้า: LINE บนโทรศัพท์ · LINE OA ของร้านค้า / ผู้ให้บริการ · LINE Platform ส่ง HTTPS POST / JSON Webhook · DNA OS: ระบุ OA จาก destination และตรวจลายเซ็น · ตัวรับเหตุการณ์ · บันทึกข้อความและ OA ต้นทาง · ส่งข้อมูลไป Observe / Event Bus · ประมวลผลข้อความตามประเภทและเงื่อนไข · เครื่องมือที่มีอยู่ / คำตอบตามกฎ · AI task: จำแนกหรือสกัดข้อมูลเพิ่มเติม · ข้อความหรือ Flex JSON · ผลการสกัดข้อมูล / Callback · LINE Messaging API" width="900"></p>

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

<a id="integration-gmail"></a>
##### [https://dnaos.dev/developers/integrations/gmail](https://dnaos.dev/developers/integrations/gmail)

สถานะหน้า: 200 ตามรายงาน Agent. การเชื่อมต่อยังต้องทดสอบจริงก่อนเผยแพร่.

ยังไม่มีรายละเอียดคู่มือเฉพาะบริการที่ตรวจสอบครบในเอกสารต้นฉบับนี้. ตรวจตัวเชื่อม สัญญาข้อมูล Runtime สิทธิ์ และมิเตอร์เดิมก่อนเติมเนื้อหา.

<a id="integration-openclaw"></a>
##### [https://dnaos.dev/developers/integrations/openclaw](https://dnaos.dev/developers/integrations/openclaw)

สถานะหน้า: 200 ตามรายงาน Agent. การเชื่อมต่อยังต้องทดสอบจริงก่อนเผยแพร่.

ยังไม่มีรายละเอียดคู่มือเฉพาะบริการที่ตรวจสอบครบในเอกสารต้นฉบับนี้. ตรวจตัวเชื่อม สัญญาข้อมูล Runtime สิทธิ์ และมิเตอร์เดิมก่อนเติมเนื้อหา.

<a id="integration-facebook-messenger"></a>
##### [https://dnaos.dev/developers/integrations/facebook-messenger](https://dnaos.dev/developers/integrations/facebook-messenger)

สถานะหน้า: 200 ตามรายงาน Agent. การเชื่อมต่อยังต้องทดสอบจริงก่อนเผยแพร่.

ยังไม่มีรายละเอียดคู่มือเฉพาะบริการที่ตรวจสอบครบในเอกสารต้นฉบับนี้. ตรวจตัวเชื่อม สัญญาข้อมูล Runtime สิทธิ์ และมิเตอร์เดิมก่อนเติมเนื้อหา.

<a id="integration-kodchat"></a>
##### [https://dnaos.dev/developers/integrations/kodchat](https://dnaos.dev/developers/integrations/kodchat)

สถานะหน้า: 200 ตามรายงาน Agent. การเชื่อมต่อยังต้องทดสอบจริงก่อนเผยแพร่.

ยังไม่มีรายละเอียดคู่มือเฉพาะบริการที่ตรวจสอบครบในเอกสารต้นฉบับนี้. ตรวจตัวเชื่อม สัญญาข้อมูล Runtime สิทธิ์ และมิเตอร์เดิมก่อนเติมเนื้อหา.


#### 08.5 ข้อมูลและแพลตฟอร์ม


<a id="integration-google-maps"></a>
##### [https://dnaos.dev/developers/integrations/google-maps](https://dnaos.dev/developers/integrations/google-maps)

สถานะหน้า: 200 ตามรายงาน Agent. การเชื่อมต่อยังต้องทดสอบจริงก่อนเผยแพร่.

ยังไม่มีรายละเอียดคู่มือเฉพาะบริการที่ตรวจสอบครบในเอกสารต้นฉบับนี้. ตรวจตัวเชื่อม สัญญาข้อมูล Runtime สิทธิ์ และมิเตอร์เดิมก่อนเติมเนื้อหา.

<a id="integration-supabase"></a>
##### [https://dnaos.dev/developers/integrations/supabase](https://dnaos.dev/developers/integrations/supabase)

สถานะหน้า: 200 ตามรายงาน Agent. การเชื่อมต่อยังต้องทดสอบจริงก่อนเผยแพร่.

ยังไม่มีรายละเอียดคู่มือเฉพาะบริการที่ตรวจสอบครบในเอกสารต้นฉบับนี้. ตรวจตัวเชื่อม สัญญาข้อมูล Runtime สิทธิ์ และมิเตอร์เดิมก่อนเติมเนื้อหา.


#### 08.6 Cloud และเครื่องมือนักพัฒนา


<a id="integration-cloudflare-workers-bindings-mcp"></a>
##### [https://dnaos.dev/developers/integrations/cloudflare-workers-bindings-mcp](https://dnaos.dev/developers/integrations/cloudflare-workers-bindings-mcp)

สถานะหน้า: 200 ตามรายงาน Agent. การเชื่อมต่อยังต้องทดสอบจริงก่อนเผยแพร่.

ยังไม่มีรายละเอียดคู่มือเฉพาะบริการที่ตรวจสอบครบในเอกสารต้นฉบับนี้. ตรวจตัวเชื่อม สัญญาข้อมูล Runtime สิทธิ์ และมิเตอร์เดิมก่อนเติมเนื้อหา.

<a id="integration-vercel"></a>
##### [https://dnaos.dev/developers/integrations/vercel](https://dnaos.dev/developers/integrations/vercel)

สถานะหน้า: 200 ตามรายงาน Agent. การเชื่อมต่อยังต้องทดสอบจริงก่อนเผยแพร่.

ยังไม่มีรายละเอียดคู่มือเฉพาะบริการที่ตรวจสอบครบในเอกสารต้นฉบับนี้. ตรวจตัวเชื่อม สัญญาข้อมูล Runtime สิทธิ์ และมิเตอร์เดิมก่อนเติมเนื้อหา.

<a id="integration-github"></a>
##### [https://dnaos.dev/developers/integrations/github](https://dnaos.dev/developers/integrations/github)

สถานะหน้า: 200 ตามรายงาน Agent. การเชื่อมต่อยังต้องทดสอบจริงก่อนเผยแพร่.

ยังไม่มีรายละเอียดคู่มือเฉพาะบริการที่ตรวจสอบครบในเอกสารต้นฉบับนี้. ตรวจตัวเชื่อม สัญญาข้อมูล Runtime สิทธิ์ และมิเตอร์เดิมก่อนเติมเนื้อหา.

<a id="integration-mcp-protocol"></a>
##### [https://dnaos.dev/developers/integrations/mcp-protocol](https://dnaos.dev/developers/integrations/mcp-protocol)

สถานะหน้า: 200 ตามรายงาน Agent. การเชื่อมต่อยังต้องทดสอบจริงก่อนเผยแพร่.

ยังไม่มีรายละเอียดคู่มือเฉพาะบริการที่ตรวจสอบครบในเอกสารต้นฉบับนี้. ตรวจตัวเชื่อม สัญญาข้อมูล Runtime สิทธิ์ และมิเตอร์เดิมก่อนเติมเนื้อหา.

<a id="integration-sip"></a>
##### [https://dnaos.dev/developers/integrations/sip](https://dnaos.dev/developers/integrations/sip)

สถานะหน้า: 200 ตามรายงาน Agent. การเชื่อมต่อยังต้องทดสอบจริงก่อนเผยแพร่.

ยังไม่มีรายละเอียดคู่มือเฉพาะบริการที่ตรวจสอบครบในเอกสารต้นฉบับนี้. ตรวจตัวเชื่อม สัญญาข้อมูล Runtime สิทธิ์ และมิเตอร์เดิมก่อนเติมเนื้อหา.

<a id="integration-meta-mcp"></a>
##### [https://dnaos.dev/developers/integrations/meta-mcp](https://dnaos.dev/developers/integrations/meta-mcp)

สถานะหน้า: 404 ตามรายงาน Agent. การเชื่อมต่อยังต้องทดสอบจริงก่อนเผยแพร่.

ยังไม่มีรายละเอียดคู่มือเฉพาะบริการที่ตรวจสอบครบในเอกสารต้นฉบับนี้. ตรวจตัวเชื่อม สัญญาข้อมูล Runtime สิทธิ์ และมิเตอร์เดิมก่อนเติมเนื้อหา.


#### 08.7 ทรัพยากรและอุปกรณ์


<a id="integration-fleet-gps"></a>
##### [https://dnaos.dev/developers/integrations/fleet-gps](https://dnaos.dev/developers/integrations/fleet-gps)

สถานะหน้า: 200 ตามรายงาน Agent. การเชื่อมต่อยังต้องทดสอบจริงก่อนเผยแพร่.

ยังไม่มีรายละเอียดคู่มือเฉพาะบริการที่ตรวจสอบครบในเอกสารต้นฉบับนี้. ตรวจตัวเชื่อม สัญญาข้อมูล Runtime สิทธิ์ และมิเตอร์เดิมก่อนเติมเนื้อหา.

<a id="integration-equipment-gps"></a>
##### [https://dnaos.dev/developers/integrations/equipment-gps](https://dnaos.dev/developers/integrations/equipment-gps)

สถานะหน้า: 200 ตามรายงาน Agent. การเชื่อมต่อยังต้องทดสอบจริงก่อนเผยแพร่.

<a id="equipment-gps-relay"></a>



##### เครื่องจักรจริง: GPS / SIM / Relay / Telemetry และการซ่อมบำรุง


**นำทางในหัวข้อนี้:** [ทะเบียน Source Code เครื่องจักร](#nav-equipment-source) · [งานติดตั้งและคู่มือ](#nav-equipment-install)



แนวคิดผู้ก่อตั้ง: การสร้างเครื่องยนต์ประมวลผลเป็นคนละชั้นกับการประดิษฐ์และติดตั้งฮาร์ดแวร์จริง ระบบรับสัญญาณจากเครื่องจักรทางกายภาพผ่านอุปกรณ์ GPS/Relay และเครือข่ายโทรศัพท์มือถือ แล้วแปลงเป็นข้อมูล เวลา สถานะ และเหตุการณ์สำหรับการประมวลผล ในทิศทางกลับกัน ระบบกำหนดสิทธิ์และส่งคำสั่งผ่านช่องทางสื่อสารของอุปกรณ์ ไม่ใช่ให้ AI ควบคุมวงจรไฟฟ้าโดยตรง งานต่อจากการออกแบบเครื่องยนต์คือการติดตั้งอุปกรณ์จริง กำหนดรหัสและรูปแบบสัญญาณให้ตรงกับอุปกรณ์ตามคู่มือผู้ผลิต และรับข้อมูลจากการใช้งานจริง

<p align="center"><img src="docs/assets/diagrams/dnaos-21.svg" alt="เครื่องจักรจริง + GPS/Relay + SIM · ผู้ให้บริการสื่อสาร / ตัวแปลงสัญญาณ · Telemetry API · บันทึกสัญญาณตาม IMEI · Engine Hours · ชั่วโมงสะสม · Maintenance Engine · ใบงานและผลการควบคุม · ผู้มีสิทธิ์ / LINE · กำหนดสิทธิ์ต่อเครื่องจักร · Relay Command" width="841"></p>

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

**จุดอ้างอิงสำหรับงานติดตั้งและคู่มือพัฒนาภายหลัง:** [หน้าจัดการอุปกรณ์](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/admin/equipment/page.tsx#L197-L258) · [ตัวอย่างการตั้งค่าการเชื่อมต่อ](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/.env.local.example#L90-L109) · [ตัวแปลงคำสั่งและช่องทางสื่อสาร](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/engines/equipment/relay-command.ts) · [สัญญาข้อมูลรับเข้า](https://github.com/t23598788-oss/DNAOS/blob/release/reconciliation-20261211/app/api/internal/equipment/telemetry/route.ts). อุปกรณ์ที่ระบุในโค้ดคือ GPSDD GDD070 การกำหนดโปรโตคอลจริงและการติดตั้งอ้างคู่มือผู้ผลิตและการปฏิบัติงานของผู้ชำนาญด้านเครื่องจักร ไม่ใช้คำสั่งตัวอย่างแทนคู่มือฮาร์ดแวร์จริง

**ตำแหน่งสัมพันธ์กับแนวคิดเดิม:** หัวข้อ 1 การสร้างเหตุและบันทึกเหตุการณ์ — สัญญาณที่เข้ามาและผลการกระทำ; หัวข้อ 3 มวล พลังงาน และทรัพยากร — เครื่องจักรเป็นทรัพยากร; หัวข้อ 4 เวลาและการไหล — ชั่วโมงเครื่องยนต์และรอบซ่อมบำรุง; หัวข้อ 5 การเฝ้ามอง — การรับสัญญาณกลับ; หัวข้อ 6 กฎและอำนาจ — สิทธิ์ของคนขับและผู้ควบคุม; หัวข้อ 8.2 — คำสั่งและการกระทำ; หัวข้อ 8.5 — เอกสารที่อ้างเหตุการณ์จริง เมื่อผู้ก่อตั้งกำหนดความหมายของเหตุการณ์ สามารถนำหลักฐานจากกลไกเหล่านี้มาเชื่อมกับ [Event Bus เดิม](engines/integration-gateway/event-bus/bus.ts#L31-L49) โดยแยกคำขอ ผลส่งคำสั่ง และสัญญาณตอบกลับ ไม่ถือว่าทุกเส้นทางเรียก Event Bus อยู่แล้ว

ชุดลิงก์การพัฒนานี้ชี้ไปที่สาขา `release/reconciliation-20261211` เพื่อให้ตรงกับ Source Code ที่อ่าน ไม่เพิ่มเครื่องยนต์ใหม่ ไม่แก้กลไกเดิม ไม่เปลี่ยนค่าควบคุม และไม่ส่งคำสั่งไปยังเครื่องจักร


#### 08.8 Desktop Plugins


<a id="integration-desktop-line"></a>
##### [https://dnaos.dev/developers/integrations/desktop-line](https://dnaos.dev/developers/integrations/desktop-line)

สถานะหน้า: 404 ตามรายงาน Agent. การเชื่อมต่อยังต้องทดสอบจริงก่อนเผยแพร่.

ยังไม่มีรายละเอียดคู่มือเฉพาะบริการที่ตรวจสอบครบในเอกสารต้นฉบับนี้. ตรวจตัวเชื่อม สัญญาข้อมูล Runtime สิทธิ์ และมิเตอร์เดิมก่อนเติมเนื้อหา.

<a id="integration-desktop-chrome"></a>
##### [https://dnaos.dev/developers/integrations/desktop-chrome](https://dnaos.dev/developers/integrations/desktop-chrome)

สถานะหน้า: 404 ตามรายงาน Agent. การเชื่อมต่อยังต้องทดสอบจริงก่อนเผยแพร่.

ยังไม่มีรายละเอียดคู่มือเฉพาะบริการที่ตรวจสอบครบในเอกสารต้นฉบับนี้. ตรวจตัวเชื่อม สัญญาข้อมูล Runtime สิทธิ์ และมิเตอร์เดิมก่อนเติมเนื้อหา.

<a id="integration-desktop-vscode"></a>
##### [https://dnaos.dev/developers/integrations/desktop-vscode](https://dnaos.dev/developers/integrations/desktop-vscode)

สถานะหน้า: 404 ตามรายงาน Agent. การเชื่อมต่อยังต้องทดสอบจริงก่อนเผยแพร่.

ยังไม่มีรายละเอียดคู่มือเฉพาะบริการที่ตรวจสอบครบในเอกสารต้นฉบับนี้. ตรวจตัวเชื่อม สัญญาข้อมูล Runtime สิทธิ์ และมิเตอร์เดิมก่อนเติมเนื้อหา.

<a id="integration-desktop-finder"></a>
##### [https://dnaos.dev/developers/integrations/desktop-finder](https://dnaos.dev/developers/integrations/desktop-finder)

สถานะหน้า: 404 ตามรายงาน Agent. การเชื่อมต่อยังต้องทดสอบจริงก่อนเผยแพร่.

ยังไม่มีรายละเอียดคู่มือเฉพาะบริการที่ตรวจสอบครบในเอกสารต้นฉบับนี้. ตรวจตัวเชื่อม สัญญาข้อมูล Runtime สิทธิ์ และมิเตอร์เดิมก่อนเติมเนื้อหา.

<a id="integration-desktop-terminal"></a>
##### [https://dnaos.dev/developers/integrations/desktop-terminal](https://dnaos.dev/developers/integrations/desktop-terminal)

สถานะหน้า: 404 ตามรายงาน Agent. การเชื่อมต่อยังต้องทดสอบจริงก่อนเผยแพร่.

ยังไม่มีรายละเอียดคู่มือเฉพาะบริการที่ตรวจสอบครบในเอกสารต้นฉบับนี้. ตรวจตัวเชื่อม สัญญาข้อมูล Runtime สิทธิ์ และมิเตอร์เดิมก่อนเติมเนื้อหา.

<a id="integration-desktop-maps"></a>
##### [https://dnaos.dev/developers/integrations/desktop-maps](https://dnaos.dev/developers/integrations/desktop-maps)

สถานะหน้า: 404 ตามรายงาน Agent. การเชื่อมต่อยังต้องทดสอบจริงก่อนเผยแพร่.

ยังไม่มีรายละเอียดคู่มือเฉพาะบริการที่ตรวจสอบครบในเอกสารต้นฉบับนี้. ตรวจตัวเชื่อม สัญญาข้อมูล Runtime สิทธิ์ และมิเตอร์เดิมก่อนเติมเนื้อหา.

<a id="integration-desktop-earth"></a>
##### [https://dnaos.dev/developers/integrations/desktop-earth](https://dnaos.dev/developers/integrations/desktop-earth)

สถานะหน้า: 404 ตามรายงาน Agent. การเชื่อมต่อยังต้องทดสอบจริงก่อนเผยแพร่.

ยังไม่มีรายละเอียดคู่มือเฉพาะบริการที่ตรวจสอบครบในเอกสารต้นฉบับนี้. ตรวจตัวเชื่อม สัญญาข้อมูล Runtime สิทธิ์ และมิเตอร์เดิมก่อนเติมเนื้อหา.

<a id="integration-desktop-mail"></a>
##### [https://dnaos.dev/developers/integrations/desktop-mail](https://dnaos.dev/developers/integrations/desktop-mail)

สถานะหน้า: 404 ตามรายงาน Agent. การเชื่อมต่อยังต้องทดสอบจริงก่อนเผยแพร่.

ยังไม่มีรายละเอียดคู่มือเฉพาะบริการที่ตรวจสอบครบในเอกสารต้นฉบับนี้. ตรวจตัวเชื่อม สัญญาข้อมูล Runtime สิทธิ์ และมิเตอร์เดิมก่อนเติมเนื้อหา.

<a id="integration-desktop-calendar"></a>
##### [https://dnaos.dev/developers/integrations/desktop-calendar](https://dnaos.dev/developers/integrations/desktop-calendar)

สถานะหน้า: 404 ตามรายงาน Agent. การเชื่อมต่อยังต้องทดสอบจริงก่อนเผยแพร่.

ยังไม่มีรายละเอียดคู่มือเฉพาะบริการที่ตรวจสอบครบในเอกสารต้นฉบับนี้. ตรวจตัวเชื่อม สัญญาข้อมูล Runtime สิทธิ์ และมิเตอร์เดิมก่อนเติมเนื้อหา.

<a id="integration-desktop-pdf"></a>
##### [https://dnaos.dev/developers/integrations/desktop-pdf](https://dnaos.dev/developers/integrations/desktop-pdf)

สถานะหน้า: 404 ตามรายงาน Agent. การเชื่อมต่อยังต้องทดสอบจริงก่อนเผยแพร่.

ยังไม่มีรายละเอียดคู่มือเฉพาะบริการที่ตรวจสอบครบในเอกสารต้นฉบับนี้. ตรวจตัวเชื่อม สัญญาข้อมูล Runtime สิทธิ์ และมิเตอร์เดิมก่อนเติมเนื้อหา.

<a id="integration-desktop-github"></a>
##### [https://dnaos.dev/developers/integrations/desktop-github](https://dnaos.dev/developers/integrations/desktop-github)

สถานะหน้า: 404 ตามรายงาน Agent. การเชื่อมต่อยังต้องทดสอบจริงก่อนเผยแพร่.

ยังไม่มีรายละเอียดคู่มือเฉพาะบริการที่ตรวจสอบครบในเอกสารต้นฉบับนี้. ตรวจตัวเชื่อม สัญญาข้อมูล Runtime สิทธิ์ และมิเตอร์เดิมก่อนเติมเนื้อหา.


**รายการที่ยังไม่มี URL คู่มือเฉพาะยืนยัน:** Railway, KBank, DBD และหน้าตั้งค่า Provider Token; พบการอ้างถึงในรายงาน/คู่มือเดิม ให้ตรวจทะเบียนและเส้นทางเดิมก่อน ห้ามสร้าง slug ใหม่. AWS เป็นขอบเขตบริการที่ผู้ก่อตั้งยกตัวอย่าง ยังไม่มีหลักฐาน URL คู่มือเฉพาะในรายงานนี้.


### ตัวเชื่อมเดิม — ขอบเขตหน้าที่

การเชื่อมต่อมีหน้าที่รับส่งข้อมูล จัดการบัญชีเชื่อมต่อ ตรวจการเชื่อม และส่งคำขอเข้าขอบเขตที่อนุญาต. [gateway connectors](gateway/connectors.ts), [connector engine](engines/connectors/), [inbound writer](engines/canonical/inbound-write.ts) เป็นจุดอ้างอิงที่รายงานระบุ. ไม่จัดผู้ให้บริการภายนอกเป็นความสามารถของ DNA OS; ไม่เผยแพร่ชื่อบริการภายนอกแทนผลลัพธ์ธุรกิจ. รายการ template ที่ archived / built-ahead ให้เก็บเป็นหลักฐานเดิม ไม่ประกาศว่าเปิดใช้แล้ว. สถานะ deploy ของ edge functions ยังไม่ยืนยัน.

<a id="nav-pub-09"></a>
## 09. [https://dnaos.dev/terms](https://dnaos.dev/terms) — ข้อกำหนดบริการและความเป็นส่วนตัว
[กลับสารบัญ](#guide-navigation)

- [https://dnaos.dev/terms](https://dnaos.dev/terms) — ข้อกำหนดการใช้บริการทั่วไป — 200 ตามรายงาน. เจ้าของกำหนดเงื่อนไขและอนุมัติ
- [https://dnaos.dev/privacy](https://dnaos.dev/privacy) — นโยบายความเป็นส่วนตัวทั่วไป — 200 ตามรายงาน. ตรวจต้นฉบับและขอบเขตข้อมูลจริง
- [https://dnaos.dev/legal/terms](https://dnaos.dev/legal/terms) — ข้อกำหนด Meta — 200 ตามรายงาน. แยกจากเงื่อนไขทั่วไป; ตรวจต้นฉบับ LEGAL-01
- [https://dnaos.dev/legal/privacy](https://dnaos.dev/legal/privacy) — ความเป็นส่วนตัว Meta — 200 ตามรายงาน. ตรวจต้นฉบับ
- [https://dnaos.dev/legal/data-deletion](https://dnaos.dev/legal/data-deletion) — การขอลบข้อมูล — 200 ตามรายงาน. ตรวจขั้นตอนจริง

<a id="nav-pub-10"></a>
## 10. [https://dnaos.dev/sitemap.xml](https://dnaos.dev/sitemap.xml) — สารบัญและการค้นพบเว็บไซต์
[กลับสารบัญ](#guide-navigation)

- [https://dnaos.dev/sitemap.xml](https://dnaos.dev/sitemap.xml) — แผนที่เว็บไซต์ — 200 ตามรายงาน. เทียบรายการกับหน้าที่ตอบจริงก่อนเผยแพร่
- [https://dnaos.dev/robots.txt](https://dnaos.dev/robots.txt) — กฎการค้นพบเว็บไซต์ — 200 ตามรายงาน. ตรวจการเผยแพร่และขอบเขต
- [https://dnaos.dev/llms.txt](https://dnaos.dev/llms.txt) — คำอธิบายสำหรับระบบอ่านข้อมูล — 200 ตามรายงาน. ปรับตามสิ่งที่ได้รับอนุมัติจริง

### เกณฑ์เก็บเส้นทางในรายการสาธารณะ

ตรวจหน้าที่และปลายทางของแต่ละ URL ด้วย Browser ก่อนเสนอให้คงไว้ในเมนู. เส้นทางที่เปิดได้แต่มีเพียงการ์ด/คำอธิบายซ้ำ ให้เสนอซ่อนจากเมนูหากไม่มีประโยชน์. เส้นทางที่มีหน้าที่ธุรกิจแต่เปิดไม่ได้ ให้ระบุสาเหตุที่พิสูจน์ได้ (สิทธิ์, ไม่ deploy, route mismatch หรือยังไม่ยืนยัน) แยกกัน. รายงาน 404 เดิมและ retired ที่ยังพบใน source ต้องตรวจใหม่ ไม่สั่ง redirect หรือลบจากทะเบียนอัตโนมัติ.

<a id="nav-pub-11"></a>
## 11. [https://dnaos.dev/quickstart](https://dnaos.dev/quickstart) — เส้นทางเดิม / ยังไม่พร้อม — รอเจ้าของตัดสินใจ
[กลับสารบัญ](#guide-navigation)

- [https://dnaos.dev/quickstart](https://dnaos.dev/quickstart) — คู่มือเดิม — 404 ตามรายงาน. หน้าอ้างอิงปัจจุบัน /developers/quickstart; ไม่สั่ง redirect
- [https://dnaos.dev/api/spec](https://dnaos.dev/api/spec) — คู่มือเดิม — 404 ตามรายงาน. หน้าอ้างอิงปัจจุบัน /developers/api/spec
- [https://dnaos.dev/integrations](https://dnaos.dev/integrations) — คู่มือเดิม — 404 ตามรายงาน. หน้าอ้างอิงปัจจุบัน /developers/integrations
- [https://dnaos.dev/examples](https://dnaos.dev/examples) — ตัวอย่าง — 404 ตามรายงาน. 404 ตามรายงาน; รอพิจารณา
- [https://dnaos.dev/playground](https://dnaos.dev/playground) — พื้นที่ทดลอง — 404 ตามรายงาน. 404 ตามรายงาน; รอพิจารณา
- [https://dnaos.dev/observer](https://dnaos.dev/observer) — Observer — 404 ตามรายงาน. 404 ตามรายงาน; รอพิจารณา
- [https://dnaos.dev/api/v1/discovery](https://dnaos.dev/api/v1/discovery) — API ที่อ้างในรายงานเดิม — 404 ตามรายงาน. 404 ตามรายงาน; ไม่สร้าง endpoint
- [https://dnaos.dev/api/v1/route-map](https://dnaos.dev/api/v1/route-map) — API ที่อ้างในรายงานเดิม — 404 ตามรายงาน. 404 ตามรายงาน; ไม่สร้าง endpoint



---

<a id="mission-10-url-hierarchy"></a>
## 12. URL Hierarchy & Baseline (Mission 10 — Frozen 2026-12-18, Sitemap 44 URLs)

Baseline: capabilities 202, service packages 15 (A–O), commands 106, public URLs surveyed 71 (70 unique), **Sitemap Production จริง 44 URLs**, version v0.2.0, freeze date 2026-12-18. ไม่เปลี่ยน Production routing. รายงานฉบับเต็ม: [MISSION_10](docs/internal/MISSION_10_FREEZE_BASELINE_URL_HIERARCHY_2026-12-18.md).

### Sitemap (43) — รายการที่อยู่ใน Sitemap Production
43 URLs ทั้งหมดอยู่ใน surveyed 70 (ไม่มี URL ที่อยู่ใน sitemap แต่ไม่ถูก survey). ประกอบด้วย:
- Marketing/Auth: /, /login, /register, /products, /products/catalog, /solutions, /marketplace, /ai-services, /report, /start, /examples, /playground, /observer, /install
- Developers: /developers, /developers/quickstart, /developers/authentication, /developers/api/spec, /developers/api/query, /developers/errors, /developers/integrations, /developers/integrations/{20 integrations}
- API/Machine: /api/v1/spec, /llms.txt

### รายการที่อยู่นอก Sitemap (26) — ยังอยู่ในทะเบียน
/api/spec, /api/v1/discovery, /api/v1/query, /api/v1/route-map, /developers/integrations/desktop-* (11), /developers/integrations/meta-mcp, /integrations, /legal/*, /privacy, /quickstart, /robots.txt, /sitemap.xml, /terms, /workspace

### รายการที่เปิดใช้งานไม่ได้ (BROKEN 404) — ยังอยู่ในทะเบียน
/examples, /playground, /observer, /quickstart, /integrations, /api/spec, desktop-* (11), meta-mcp (ไม่ตัดออกจากทะเบียน รอการตัดสินใจผู้ก่อตั้ง)

### หมวด 01 — เว็บไซต์หลัก — ภาพรวมและแนวคิด
- **Main URL**: https://dnaos.dev/
- **Sub URLs**: https://dnaos.dev/ · https://dnaos.dev/solutions · https://dnaos.dev/report
- **ใน Sitemap**: 3/3
- **Status**: OPERATIONAL
- **Links**: [home](https://dnaos.dev/) · [solutions](https://dnaos.dev/solutions) · [report](https://dnaos.dev/report)

### หมวด 02 — แอปพลิเคชันและความสามารถธุรกิจ
- **Main URL**: https://dnaos.dev/products
- **Sub URLs**: https://dnaos.dev/products · https://dnaos.dev/products/catalog
- **ใน Sitemap**: 2/2
- **Status**: PARTIAL (SHELL portals; catalog empty state)
- **Links**: [products](https://dnaos.dev/products) · [catalog](https://dnaos.dev/products/catalog)

### หมวด 03 — เริ่มใช้งานแอปพลิเคชันและบัญชี
- **Main URL**: https://dnaos.dev/install
- **Sub URLs**: https://dnaos.dev/install · https://dnaos.dev/register · https://dnaos.dev/login
- **ใน Sitemap**: 3/3
- **Status**: OPERATIONAL (download ปิดการเผยแพร่แล้ว — ไม่มีไฟล์จริง; คำสั่ง CLI อยู่ในหมวดนักพัฒนา); /register = AUTH FLOW CONFLICT (label only, no Auth change)
- **Links**: [install](https://dnaos.dev/install) · [register](https://dnaos.dev/register) · [login](https://dnaos.dev/login)
- **ย้ายออก**: /start → หมวด 06 (Developer Portal) โดยคง URL และ Source Code ทั้งหมด; รายการ /observer, /examples, /playground และ API ที่เกี่ยวข้องเก็บไว้ตรวจต่อเมื่อเข้าสู่หมวด Developer Portal

**/install deep verification (Mission 11, 2026-12-18)**: Source `app/install/page.tsx` = PWA install help page (server component). ไม่มีปุ่มติดตั้งที่ดาวน์โหลดไฟล์ — ใช้ browser PWA install (manifest `/manifest.json`, start_url `/workspace`, display standalone; PwaRegistration registers `/sw.js`). ปุ่ม/ลิงก์ในหน้า: `/login` (กลับไปเข้าสู่ระบบ), `/admin/devices` (target=_blank) สำหรับ Device Connector pairing code. ไฟล์ติดตั้ง: ไม่มี installer package (.exe/.dmg); Device Connector file `dnaos-device.mjs` มีใน repo (`device-connector/dnaos-device.mjs`) แต่ไม่ถูก serve ผ่าน public route (ไม่มี download endpoint; ไม่อยู่ใน public/) — ผู้ใช้ต้องดาวน์โหลดด้วยตนเองจาก repo. Manifest: `public/manifest.json` (icons /icons/icon-192.png, icon-512.png). หลังติดตั้ง (PWA) เชื่อมต่อกับ DNA OS ผ่าน browser (เปิด /workspace); Device Connector เชื่อมผ่าน `/api/internal/device/*` (health, commands, pair) และ `/api/admin/devices/*` (grants, commands, probe, revoke). ความสัมพันธ์กับ /register, /login, /start: /install ลิงก์เฉพาะ /login; ไม่มีลิงก์ไป /register หรือ /start. Browser test (Local, dummy env): GET /install → 200, render title "ติดตั้ง DNAOS ลงเครื่อง", links /admin/devices + /login; GET /admin/devices → 307 (auth-gated) ไม่มี session. Source vs Production: ตรงกัน (หน้า static help). สถานะ: OPERATIONAL (PWA install help) + Device Connector section (macOS selftest ผ่าน; Windows/Linux มีโค้ดแต่ยัง UNVERIFIED). ห้ามสร้างหน้าจอ/ระบบติดตั้งใหม่, ห้ามแก้ Auth, ห้ามจัดหมวดหมู่ใหม่, ห้าม Deploy. รายละเอียดอยู่ใน `registry/portals.json` (download_center.note).

**Device Connector deep verification (Mission 11, 2026-12-18, under /install)**: Source `device-connector/dnaos-device.mjs` — zero npm deps, Node ≥18, self-contained (single file). OS support: macOS (Keychain + LaunchAgent, selftest+install/uninstall round-trip passed), Windows (DPAPI + schtasks, code present, UNVERIFIED — no test machine), Linux (libsecret + systemd-user, code present, UNVERIFIED). Commands: selftest, pair <CODE> [--server url], run [--interval ms] [--once], status, install, uninstall. Capabilities: (a) pair — POST /api/internal/device/pair {code, health} → device token (dnad_...) returned once, stored in OS secret store (keychain/dpapi/libsecret); saves config (server, deviceId, pairedAt, grants); (b) heartbeat — POST /api/internal/device/health with hardware facts → returns grants, account_role, pending commands; (c) pull commands — POST /api/internal/device/commands {op:pull}; (d) execute — ALLOWED_COMMANDS = {probe_printers} only (lpstat -e); allowlist, argv spawn, no shell; (e) ack/result — POST /api/internal/device/commands/[cmdId] {op:ack|result}; (f) revoke — DELETE /api/admin/devices/[id] (admin) + tokenDelete + uninstall; (g) install/uninstall — standard OS locations (LaunchAgent/schtasks/systemd-user), copies connector to config dir. Connection: DIRECT (not via DNA OS Gateway) — uses x-dnaos-device-token header to /api/internal/device/* and /api/admin/devices/*. Event logging: audit_logs (paired, pairing_requested, command_dispatched, probe_queued, revoked); recordDeviceHealth records hardware facts (OS/version/arch/CPU/RAM/disk/tools; no file-content scanning). No usage log in connector (console output only). Gateway? No. Publish readiness for external devs: file is self-contained and runnable (zero deps, Node≥18, standard OS paths, no secrets in source); BUT no public download route exists (file not in public/, no download endpoint) — distribution mechanism missing. Credentials: pairing code is one-time (10 min, single use), token stored in OS secret store, never echoed/logged. Status: code READY for macOS; Windows/Linux UNVERIFIED. ห้ามสร้าง Connector ใหม่ ห้ามสร้าง API ใหม่ ห้ามแก้ Authentication ห้ามกำหนดราคา ห้าม Deploy. รายละเอียดอยู่ใน `registry/portals.json` (download_center.note).

**Device Connector full-cycle test (Mission 11, 2026-12-18, macOS)**: BLOCKED for server cycle. Evidence: (1) contract/source test `scripts/device-connector-test.ts` = 34/34 PASS (includes selftest keychain roundtrip ok on macOS, standard paths, allowlist closed, admin routes ADMIN_TIER, audit_logs writes, migration 2 tables + RLS deny-all, install registers standard-location copy); (2) local selftest `node device-connector/dnaos-device.mjs selftest` = ok:true (keychain roundtrip ok, reports real hardware facts arch/ram/disk/lp); (3) full server cycle (pair → heartbeat → probe_printers command → ack → result → revoke) could NOT be executed: DNA OS app points at remote Supabase xeytcavxejhyzxwevgto.supabase.co (production/shared, not isolated test DB); local Supabase (oauth-lab) lacks device_registry migration; no authenticated admin session available without production credentials. Constraints honored: no new connector/API/Auth/deploy; no production data used; no file published. ห้ามสร้าง Connector หรือ API ใหม่ ห้ามเผยแพร่ไฟล์ ห้ามแก้ Authentication ห้าม Deploy.

**/register deep verification (Mission 11, 2026-12-18)**: Source `app/register/page.tsx` (client component) + `app/register/layout.tsx` (metadata, robots index:false follow:true). Form: email + password (min 8 chars). Engine: Supabase Auth `sb.auth.signUp` directly (no custom API/engine) with emailRedirectTo → `/auth/confirm?type=signup` (+ optional safe ?next=). DB trigger `handle_new_user` (migration 20260927000001_identity_email_federation) creates `customer` profile + role-bounce → /app → /user. Email verification via /auth/confirm (verifyOtp type=signup) — canonical single path. Two outcomes: (autoconfirm ON) session → redirect to safeNext or /app; (mailer autoconfirm OFF, this project) session null → setSentTo → user clicks email link → /auth/confirm. OAuth providers (Google/Apple/Microsoft) are one-click sign-in on /login only (signInWithOAuth creates accounts provider-side; no separate "register with Google"). Relationship to /pub/register: does NOT exist (no route, no references in codebase) — no duplicate/legacy registration screen. Relationship to /login: /register page links to /login ("มีบัญชีอยู่แล้ว? เข้าสู่ระบบ"); /login links to /register. Browser test (Local, dummy env): GET /register → 200, title "สมัครใช้งาน | DNA OS", form with "สมัครสมาชิก", link /login. Source vs Production: consistent. Single registration page (no duplicates). No Auth changes, no new registration system, no DB, no deploy. บันทึกใน README หมวด 03 รายการ /register เท่านั้น.

**/register AUTH FLOW CONFLICT (Mission 11, 2026-12-18)**: กำหนด /register เป็น AUTH FLOW CONFLICT ตามผลตรวจล่าสุด — /register ใช้ Supabase Auth signUp (password-based) + email verification ผ่าน /auth/confirm, ขณะที่ /login ใช้ signInWithOtp (magic link) + OAuth (Google/Apple/Microsoft) ซึ่งสร้าง account provider-side; ทั้งสองเส้นทางสร้าง account ได้โดยไม่ผ่านการอนุมัติเดียวกัน จึงถือเป็น auth flow conflict. ยังไม่แก้ไขระบบยืนยันตัวตน (no Auth changes). สถานะ: AUTH FLOW CONFLICT (label only).

**/start deep verification (Mission 11, 2026-12-18)**: Source `app/start/page.tsx` = Engineering Workspace (Inspect/Build/Test hub). Links: /observer, /observer.json, /api/v1/spec, /start#knowledge, /examples, /playground (Inspect/Build/Test cards); Knowledge: /api/v1/spec, /api/v1/modules, /api/v1/workflows, /api/v1/constitution, /api/v1/capabilities, /api/v1/drivers; Execute: /observer.json, /api/v1/spec, /admin/api-tokens, POST /api/v1/query. Broken (404 per Mission 10): /observer, /examples, /playground (ยังอยู่ในทะเบียน). API knowledge routes ทั้งหมดมีอยู่ (modules, workflows, constitution, capabilities, drivers, spec). ความซ้ำซ้อนกับ /install, /register, /login, /workspace: ไม่มี — /start เป็น dev/engineering hub ไม่ใช่ auth entry หรือ install help; ไม่เรียก /install, /register, /login, /workspace. เป็นทางเข้าสู่ระบบรุ่นปัจจุบัน (Engineering Workspace) ไม่ใช่รุ่นเก่า — แต่ลิงก์ไปยังหน้า BROKEN (/observer, /examples, /playground) ที่รอการตัดสินใจผู้ก่อตั้ง. Browser test (Local): GET /start → 200, title "Engineering Workspace | DNA OS", links /observer, /observer.json, /api/v1/*, /examples, /playground, /start#knowledge. Source vs Production: page renders; 3 links (/observer, /examples, /playground) เป็น BROKEN 404 ใน Production. บันทึกใน README หมวด 03 รายการ /start เท่านั้น. ห้ามสร้างหน้าจอใหม่ ห้ามแก้ Authentication ห้ามสร้างทะเบียนใหม่ ห้าม Deploy.

### หมวด 04 — แอปพลิเคชันภายในบัญชี — คู่มือธุรกิจ
- **Main URL**: https://dnaos.dev/workspace
- **Sub URLs**: https://dnaos.dev/workspace
- **ใน Sitemap**: 0/1 (auth-gated, ไม่อยู่ใน sitemap)
- **Status**: UNVERIFIED (auth-gated, email OTP)
- **Links**: [workspace](https://dnaos.dev/workspace)

### หมวด 05 — บริการประมวลผลของ DNA OS
- **Main URL**: https://dnaos.dev/ai-services
- **Sub URLs**: https://dnaos.dev/ai-services
- **ใน Sitemap**: 1/1
- **Status**: OPERATIONAL
- **Links**: [ai-services](https://dnaos.dev/ai-services)

### หมวด 06 — นักพัฒนา — สถาปัตยกรรมและการพัฒนา
- **Main URL**: https://dnaos.dev/developers
- **Sub URLs**: https://dnaos.dev/developers · https://dnaos.dev/developers/quickstart · https://dnaos.dev/developers/authentication · https://dnaos.dev/developers/errors · https://dnaos.dev/developers/api/spec · https://dnaos.dev/developers/api/query · https://dnaos.dev/developers/integrations · https://dnaos.dev/start
- **ใน Sitemap**: 7/7 (developer portal sitemap: /developers, /quickstart, /authentication, /errors, /api/spec, /api/query, /integrations) + /start (main app, separate)
- **Status**: /developers = OPERATIONAL via Cloudflare Worker `dnaos-developer-portal` (static export of Next.js app/developers routes, dist = workers/developer-portal/dist). /start (Engineering Workspace) = OPERATIONAL in main Next.js app (แยกจาก developer portal — ไม่ใช่ replacement). Menu จริงของ developer portal: /developers (ภาพรวม), /developers/quickstart (เริ่มใช้งาน), /developers/authentication (บัญชีและ API Token), /developers/api/spec (GET · รายการคำสั่ง), /developers/api/query (POST · เรียกคำสั่งอ่าน), /developers/errors (สถานะและข้อผิดพลาด), /developers/integrations (รายการบริการ) — README หมวด 06 ขาด /developers/integrations.
- **Links**: [developers](https://dnaos.dev/developers) · [quickstart](https://dnaos.dev/developers/quickstart) · [authentication](https://dnaos.dev/developers/authentication) · [errors](https://dnaos.dev/developers/errors) · [api/spec](https://dnaos.dev/developers/api/spec) · [api/query](https://dnaos.dev/developers/api/query) · [integrations](https://dnaos.dev/developers/integrations) · [start](https://dnaos.dev/start)

**/developers deep verification (Mission 11, 2026-12-18, corrected)**: Production https://dnaos.dev/developers เปิดใช้งานได้จริง — ไม่ใช่ NOT IMPLEMENTED. แหล่ง Deployment แยกต่างหาก (ไม่ใช่ main Next.js app). Repository: t23598788-oss/DNAOS.git (same repo). Source Code: app/developers/page.tsx, app/developers/[...topic]/page.tsx, app/developers/docs-data.ts, guide-metadata.ts, integration-guides.ts, provider-guides.ts, DocsArticle.tsx, LegacyDocLinks.tsx, sitemap.ts ฯลฯ ใน worktree /Users/tam/dna-runtime/releases/developer-portal. Branch: detached HEAD ที่ commit a5b690da (worktree /Users/tam/dna-runtime/releases/developer-portal; main repo /Users/tam/dna-runtime/app). Deployment: Cloudflare Worker name `dnaos-developer-portal` (workers/developer-portal/wrangler.jsonc) serving static assets จาก workers/developer-portal/dist (Next.js static export) บน routes dnaos.dev/developers*, dnaos.dev/developers/*, dnaos.dev/api/v1/spec, dnaos.dev/llms.txt, dnaos.dev/sitemap.xml, dnaos.dev/robots.txt. Cloudflare Pages alias: dnaos-developer-portal.pages.dev. Local Next.js (main app) ไม่มี route /developers (app/developers/ มีเพียง dna-typography.css) → GET /developers → 404 locally; ต้องตรวจสอบแหล่ง Deployment แยก. เปรียบเทียบเมนูบน Production กับ README หมวด 06: portal docsNav = /developers (ภาพรวม), /developers/quickstart (เริ่มใช้งาน), /developers/authentication (บัญชีและ API Token), /developers/api/spec (GET · รายการคำสั่ง), /developers/api/query (POST · เรียกคำสั่งอ่าน), /developers/errors (สถานะและข้อผิดพลาด), /developers/integrations (รายการบริการ). README หมวด 06 ระบุ /developers, /quickstart, /authentication, /errors, /api/spec, /api/query (+ /start) — ขาด /developers/integrations. /start (Engineering Workspace) เป็นหน้าแยกใน main Next.js app — ไม่ใช่ Developer Portal และไม่ใช่ replacement ของ /developers. ไม่มีหน้าจอรุ่นเก่า/ซ้ำสำหรับ /developers ใน main app. บันทึกใน README หมวด 06 รายการ /developers เท่านั้น. ห้ามสร้างหมวดใหม่ ห้ามสร้างหน้าจอใหม่ ห้ามแก้ Authentication ห้ามเปลี่ยน URL ห้าม Deploy.

**/developers/quickstart deep verification (Mission 11, 2026-12-18)**: Source `app/developers/[...topic]/page.tsx` (docs topic renderer) + `app/developers/docs-data.ts` (specExample, queryExample). Content: (1) เตรียม URL และบัญชี — set DNA_BASE_URL = https://dnaos.dev; ต้องมี API Token ของบัญชีที่มีสิทธิ์ API + org scope. (2) ดูคำสั่งที่รองรับ — specExample = `curl "$DNA_BASE_URL/api/v1/spec"` (GET /api/v1/spec, no token). (3) ลองเรียกคำสั่งอ่าน — queryExample = POST /api/v1/query with X-DNA-Token, command "debt.list", args {} (example reads open receivables per account scope). (4) ขั้นต่อไป → /developers/api/query. คำสั่งจริง: /api/v1/spec และ /api/v1/query มีใน main app (app/api/v1/spec/route.ts, app/api/v1/query/route.ts); debt.list registered in registry/command-registry.json และ cognitive/pipeline.ts; data-scope.ts lists debt.list. ปุ่ม Copy: CodeSample = 単純な <pre> (ไม่มี copy button) — ไม่มี CopyButton ใน developer portal. แยกคำสั่ง: ใช้งานได้จริง = GET /api/v1/spec (no token), POST /api/v1/query with real token + debt.list (read-only, org-scoped); ตัวอย่าง = debt.list example (illustrative, requires valid token); รุ่นเก่า = ไม่พบ (quickstart ไม่อ้างอิง legacy commands). เปรียบเทียบ docs vs engine: docs ตรงกับ engine (spec/query endpoints exist, debt.list is real read command, 401/403 errors documented match auth/data-scope). Browser test (Local, dummy env): GET https://dnaos.dev/developers/quickstart → 200 (static, Cloudflare Worker dist; not testable locally in main app — verified via dist file workers/developer-portal/dist/developers/quickstart.html). ไม่ส่งคำสั่งที่เปลี่ยนข้อมูล (read-only verification). Sitemap: workers/developer-portal/dist/sitemap.xml contains /developers/quickstart (confirmed). บันทึกใน README หมวด 06 รายการ Quickstart เท่านั้น. ห้ามสร้าง API ใหม่ ห้ามแก้เครื่องยนต์ ห้ามแก้ Authentication ห้าม Deploy.

**/developers/authentication deep verification (Mission 11, 2026-12-18)**: Source `app/developers/[...topic]/page.tsx` (authentication doc) + `services/supabase/api-tokens.ts` + `app/api/v1/query/route.ts` + `supabase/migrations/20260705000006_api_tokens.sql`.

Doc content: (1) Sandbox Token — ล็อกอินบัญชี DNA OS เดิม → สร้าง Sandbox Token อายุ 30 นาที (ทดสอบการยืนยัน Token โดยไม่เรียกข้อมูลจริง); หน้า /developers/sandbox-token แสดงเฉพาะเมื่อ appLinksAvailable (DNAOS_PUBLIC_DOCS_ONLY !== "1") — ใน production static export อาจซ่อน. (2) Production Token — บัญชีเดิมที่มีสิทธิ์ผู้ดูแลสร้าง Token อีกชุดใน /admin/api-tokens; เลือก scope (read สำหรับคำสั่งอ่าน); การอนุญาตขึ้นกับสิทธิ์บัญชี + org scope. (3) ส่ง token ใน header — X-DNA-Token กับ POST /api/v1/query; เก็บใน env var. (4) สิทธิ์ของบัญชี — API ตรวจ role + data scope ทุก request; debt.list ต้องมี org ยืนยันแล้ว หรือ platform role; /api/v1/spec เปิดอ่านได้โดยไม่ต้องล็อกอิน.

เส้นทางสร้าง API Token → /admin/api-tokens + engine: POST /api/admin/api-tokens (requireAuth ADMIN_TIER) → createApiToken(email, label, scopes) (services/supabase/api-tokens.ts) → insert api_tokens (service role). Token = random 32 bytes hex. user_email ผูกกับบัญชีผู้สร้าง (createApiToken(auth.email)).

ความสามารถที่ตรวจ: (a) กำหนดสิทธิ์ — scopes allow-list = ["read", "governance:read", "governance:propose"] (validateApiTokenScopes); "write" ไม่รองรับ (migration comment ระบุ "ยังไม่รองรับ"); ไม่มี wildcard/admin scope. (b) ขอบเขตข้อมูล — resolveTokenDataScope(callerProfile) → org-scoped (tenant admin ไม่สามารถอ่าน org อื่น). (c) วันหมดอายุ — ไม่มี expires_at column ใน api_tokens (migration); Production token ไม่หมดอายุ; Sandbox token 30 นาที (แยก). (d) การเพิกถอน — revokeApiToken(id, email) sets revoked_at (owner-only guard by email); validateApiToken filters revoked_at IS NULL.

Token เชื่อมโยงกับบัญชีเจ้าของ: token.user_email → profiles (ilike email) → getApiTokenCallerProfile → {id, role}; /api/v1/query บังคับ admin tier role (permissions.role_tiers.admin_tier); ถ้า role ไม่ใช่ admin → 403; ถ้า profile หาย → 403 ("token ไม่ผูกกับบัญชี..."). Token ไม่ผูกกับ org โดยตรง — org scope resolve จาก profile ทุก request (role ถูกแก้เมื่อไร ผลทันที).

บัญชีภายนอกเรียกใช้ DNA OS ผ่าน API ได้จริงหรือไม่: เฉพาะ read commands (requires_confirmation: false) ผ่าน POST /api/v1/query ด้วย token ที่มี admin role + org scope. Write commands ต้องผ่าน /admin UI (Rule 72). /api/v1/spec เปิดอ่านได้โดยไม่ต้อง token. CORS allowed (*). ดังนั้น external caller = read-only, gated by admin role + org scope. BLOCKED: sandbox-token page (30-min) อาจซ่อนใน production static export (appLinksAvailable false); ไม่ได้ทดสอบสร้าง token จริง (no token creation during verification).

เปรียบเทียบ docs vs source: ตรงกัน — doc อธิบาย read scope, admin role, org scope; source enforce admin tier + data scope. ข้อสังเกต: doc ไม่ระบุ scopes ที่มี (read/governance:read/governance:propose) และไม่ระบุ no-expiry; doc ระบุ "สำหรับคำสั่งอ่านให้ใช้ read" ตรงกับ default scope. Sandbox token 30 นาที doc ตรงกับ developer portal sandbox-token page.

Browser test (Production, no token created): GET https://dnaos.dev/developers/authentication → 200 (static, Cloudflare Worker dist; dist file workers/developer-portal/dist/developers/authentication.html exists; sitemap confirms 1 entry). ไม่สร้าง Token จริง.

แยกผล: SOURCE VERIFIED = doc content matches source (api-tokens.ts, query route, migration); RUNTIME VERIFIED = /api/v1/spec and /api/v1/query routes exist in main app; token validation logic verified by source read; BLOCKED = no live token creation test (requires admin account + service role key + production DB — not available in local dummy env); sandbox-token page availability in production not confirmed (appLinksAvailable depends on env).

บันทึกใน README หมวด 06 รายการ Authentication เท่านั้น. ห้ามย้อนกลับไปแก้ระบบ OTP ห้ามสร้างระบบยืนยันตัวตนใหม่ ห้ามสร้าง API ใหม่ ห้าม Deploy.

**/developers/api/spec deep verification (Mission 11, 2026-12-18)**: Source `app/api/v1/spec/route.ts` (main app) + developer-portal doc `app/developers/[...topic]/page.tsx` (api/spec) + registries.

1. รายการคำสั่งที่เผยแพร่มาจากทะเบียนจริง ไม่ใช่ static: GET /api/v1/spec อ่าน `registry/command-registry.json` ที่ request time, filter: ข้าม key ที่ขึ้นต้น "_", ข้าม status="deprecated", ข้าม requires_confirmation=true (write commands). ผลลัพธ์ = OpenAI function-calling spec (name, description, parameters, _dna_command). แปลง dot → double-underscore สำหรับ OpenAI. Cache-Control: public, max-age=300.

2. เปรียบเทียบ Cloudflare Worker vs API ต้นทาง: Production /api/v1/spec ถูก serve โดย Cloudflare Worker `dnaos-developer-portal` (static snapshot จาก commit a5b690da, dist file workers/developer-portal/dist/api/v1/spec) — ไม่ใช่ live จาก main app. Local main app registry = 106 commands. Production worker snapshot = 89 public commands. Local filter = 90 public commands. Drift: production ขาด `computer.app.launch` (เพิ่มหลัง commit a5b690da). ดังนั้น production spec อาจ stale จนกว่าจะ rebuild/redeploy worker.

3. จำนวนคำสั่งจริงที่เปิดให้ผู้ใช้ภายนอกเรียกได้: 90 (local) / 89 (production snapshot). ทั้งหมดเป็น read commands (requires_confirmation=false). Write commands = 16 (hidden).

4. แยกคำสั่ง: สาธารณะ (no auth) = GET /api/v1/spec เท่านั้น (1 endpoint). ตามสิทธิ์บัญชี = 90 read commands ผ่าน POST /api/v1/query (token + admin role + org scope). ภายในระบบ = 16 write commands (requires_confirmation=true) ผ่าน /admin UI (Rule 72). Capability Registry = 202 capabilities (frozen); ไม่จำเป็นต้องเปิดทั้งหมดเป็น API สาธารณะ.

5. คำสั่งซ้ำ/รุ่นเก่า/ไม่มี engine: ไม่มีคำสั่งซ้ำ (106 unique keys). ไม่มี deprecated (status 'deprecated' = 0; 1 คำสั่ง status 'active' = partner.timeline). ทุกคำสั่งมี owner (24 unique owners; 6 เป็น logical composite names: cognitive/invoices, cognitive/debts, cognitive/jobs, cognitive/documents, cognitive/partners, engines/material-resolver + engines/quote-price ซึ่ง resolve ผ่าน dispatcher, ไม่ใช่ไฟล์เดียว). ไม่มีคำสั่งที่ไม่มี engine.

6. อัปเดตอัตโนมัติเมื่อทะเบียนเปลี่ยน: ใช่ — /api/v1/spec อ่าน registry ที่ request time (dynamic), ไม่ใช่ static. แต่ production ผ่าน Cloudflare Worker static snapshot → ต้อง rebuild/redeploy worker เพื่อให้ registry ใหม่ปรากฏ (Cache-Control max-age=300 = 5 นาทีสำหรับ main app).

7. Browser test (Production, Read Only): GET https://dnaos.dev/api/v1/spec → 200, 89 tools, schema_version 1.0, system DNA OS. ไม่ส่งคำสั่งที่เปลี่ยนข้อมูล (GET only). /developers/api/spec (docs page) → 200 (static dist; sitemap confirms 1 entry).

Baseline: 202 capabilities (frozen) + 106 commands (registry). ไม่บังคับให้ทุก capability เป็น API สาธารณะ.

บันทึกใน README หมวด 06 รายการ API Spec เท่านั้น. ห้ามสร้างคำสั่งใหม่ ห้ามสร้างทะเบียนใหม่ ห้ามแก้เครื่องยนต์ ห้ามแก้ Authentication ห้าม Deploy.

**/developers/api/query deep verification (Mission 11, 2026-12-18)**: Source `app/api/v1/query/route.ts` + `registry/command-registry.json` + `cognitive/pipeline.ts` + `core/authority/data-scope.ts` + `engines/authority/session-scope.ts` + `engines/validation/dispatcher.ts` + `core/runtime/trace.ts`. ใช้ผลตรวจเดิม 106 Commands.

1. เส้นทางประมวลผล (receive → auth → dispatch → result): (a) รับ POST /api/v1/query {command, args}; (b) อ่าน X-DNA-Token header (หรือ ?token=); ถ้าไม่มี → 401. (c) validateApiToken (api_tokens, service role) → tokenRecord; (d) getApiTokenCallerProfile (profiles by email) → callerProfile {id, role}; (e) บังคับ admin tier role (permissions.role_tiers.admin_tier) — ถ้าไม่มี role → 403 "token ไม่ผูกกับบัญชี..."; ถ้า role ไม่ใช่ admin → 403. (f) ถ้า token ไม่พบ → 401 "token ไม่ถูกต้องหรือถูก revoke". (g) parse body {command, args}; แปลง OpenAI double-underscore → dot. (h) resolveTokenDataScope(callerProfile) → platform/org/none. (i) dispatch(command, args, confirmed=false, scope) ผ่าน runWithDataScope. (j) dispatch: ตรวจ registry (shadow command → reject), requires_confirmation (write → reject unless confirmed), input validation, data scope (tenant read without scope → deny), QUERY_MAP lookup → ถ้าไม่มี handler → return "registered แต่ยังไม่มี query handler"; ถ้ามี → execute queryFn, emitExecutionEvent (reader.started/completed, durationMs, recordCount). (k) ส่งผล {ok, command, data, capability, ...} + cors headers.

2. คำสั่ง 90 รายการที่ผ่านตัวกรอง API Spec เป็นคำสั่งอ่านทั้งหมดจริงหรือไม่: ทั้ง 90 มี requires_confirmation=false ใน registry (classified as read). แต่มีเพียง 28 รายการที่มี query handler จริงใน QUERY_MAP (debt.current, debt.list, debt.all, debt.trackings, invoice.list, invoice.latest, document.list, document.boq, document.po, document.do, document.receipt, draft.list, job.list, job.active, partner.list, partner.find, material.quote, partner.timeline, material.list, invoice.payments, expense.list, receipt.list, receipt.latest, receipt.get, bank.statement, partner.profile, invoice.items, business.calculate_tax). อีก 62 รายการ (รวม computer.app.launch) ไม่มี handler → dispatch คืน {ok:true, data:{message:"registered แต่ยังไม่มี query handler — ต้องพัฒนาเพิ่ม"}}. ดังนั้น "read" ใน spec = classification flag, ไม่ใช่ functional guarantee.

3. computer.app.launch (เจาะเฉพาะ): owner = core/executor/engine; layer = core; input = {app: string}; output = WorkflowResult; requires_confirmation = false. ทำงานบนเครื่องใด: client-side macOS (Tauri src-tauri/src/lib.rs open_app directive) — ไม่ใช่ server. ไม่มี handler ใน QUERY_MAP และไม่มีใน dispatcher → calling via /api/v1/query คืน "registered แต่ยังไม่มี query handler". ใช้สิทธิ์ใด: ไม่มี (no server execution). เหตุใดจึงไม่ต้องยืนยัน: requires_confirmation=false (classified as client-side UI action, not data mutation) → ผ่าน spec filter. แต่เนื่องจากไม่มี server handler, มันเป็น no-op ผ่าน API. เป็น "shadow command" ในทางปฏิบัติ (registered but no handler).

4. การแยกข้อมูลระหว่างบัญชีผู้ใช้: resolveTokenDataScope(callerProfile) → (a) super_admin role → platform scope (เห็นทุก org รวม records ที่ org_id=NULL); (b) อื่นๆ → organization scope จาก org_members (เห็นเฉพาะ org ที่เป็นสมาชิก); (c) ไม่มี profile/org membership → none → DENY. Scope สร้างจาก verified session/token actor เท่านั้น (ไม่จาก input). Fail-closed: mode "none" = no read, ไม่ใช่ "no filter". Tenant read without verified scope → DATA_SCOPE_REQUIRED deny. records ที่ organization_id=NULL เห็นได้เฉพาะ platform scope.

5. ระบบบันทึกจำนวนครั้ง/ระยะเวลา/ปริมาณการประมวลผลของแต่ละบัญชีที่มีอยู่จริง: ไม่มี persistent per-account usage logging. emitExecutionEvent (core/runtime/trace.ts) บันทึกใน in-memory trace store (max 200 traces, evicted เมื่อเกิน) — durationMs, recordCount, status, scopeMode, actorId, organizationIds. /api/v1/query ไม่เขียน audit_logs. ไม่มี DB table สำหรับ API usage per account. ดังนั้น "usage metering ต่อ account" = ไม่มี (BLOCKED for metering feature).

6. Production API Query ใช้เครื่องยนต์และทะเบียนรุ่นเดียวกับ API Spec ที่เผยแพร่หรือไม่: ไม่ตรงกัน. /api/v1/query ถูก serve โดย main app (live) — ใช้ registry + engine รุ่นปัจจุบัน (106 commands, 28 handlers). /api/v1/spec ถูก serve โดย Cloudflare Worker (static snapshot จาก commit a5b690da) — 89 public commands. ดังนั้น spec (89) < query (90+ registered). Mismatch: spec ขาด computer.app.launch. แต่ query สามารถ execute ได้เฉพาะ 28 commands ที่มี handler; ที่เหลือคืน "no handler". Production /api/v1/query → 401 without token (verified, live endpoint). /developers/api/query docs page → 200 static (sitemap confirms 1 entry).

แยกผล: SOURCE VERIFIED = dispatch flow, data scope, token auth, QUERY_MAP (28) verified by source read. RUNTIME VERIFIED = /api/v1/query endpoint live (401 without token on production); /developers/api/query docs page 200. BLOCKED = no live query test with real token (requires admin account + service role key + production DB — not available in local dummy env); no per-account usage logging (not implemented).

บันทึกใน README หมวด 06 รายการ API Query เท่านั้น. ห้ามเรียกคำสั่งที่เปลี่ยนแปลงข้อมูลหรือเปิดโปรแกรมจริง ห้ามสร้าง API ใหม่ ห้ามสร้างระบบคิดค่าบริการ ห้ามแก้ Authentication ห้าม Deploy.

**/developers/api/query — 62 no-handler commands classification (Mission 11, 2026-12-18)**: ใช้ Command Registry เดิม 106 รายการ + ผลตรวจ API Query ล่าสุด. ตรวจสอบว่าคำสั่งแต่ละรายการมีเครื่องยนต์และช่องทางประมวลผลเดิมอยู่ที่ใด. จำนวน Query Handler ยืนยันอีกครั้ง = **28** (QUERY_MAP keys ใน engines/validation/dispatcher.ts; รายชื่อครบ 28: debt.current, debt.list, debt.all, debt.trackings, invoice.list, invoice.latest, document.list, document.boq, document.po, document.do, document.receipt, draft.list, job.list, job.active, partner.list, partner.find, material.quote, partner.timeline, material.list, invoice.payments, expense.list, receipt.list, receipt.latest, receipt.get, bank.statement, partner.profile, invoice.items, business.calculate_tax). รายงานก่อนหน้าแจกแจง 27 ชื่อ (ตก business.calculate_tax) — แก้ไขเป็น 28.

62 คำสั่งที่ไม่มี QUERY_MAP handler จำแนกตามช่องทางประมวลผลเดิม:

(A) ประมวลผลผ่าน Desktop/Device (10) — client-side macOS ผ่าน Tauri (src-tauri/src/lib.rs) + workflow steps (registry/commands/workflows.json): computer.app.launch (workflow app.launch: OPEN_APP/WAIT/FOCUS_WINDOW), computer.calc.distance (calc.distance: QUERY_MAP), computer.calc.price (calc.price: CALCULATE), computer.chat.read (chat.read: FOCUS_WINDOW/CAPTURE_WINDOW/OCR_WINDOW), computer.chat.summarize (chat.summarize), computer.db.load_invoice (db.load_invoice: SEARCH_DATABASE), computer.db.search_debt (db.search_debt), computer.db.search_partner (db.search_partner), computer.doc.preview (doc.preview: PREVIEW), computer.system.status (system.status: GET_WINDOW_LIST). หลักฐาน: workflows.json + cognitive/pipeline.ts (OPEN_APP_PATTERN, classifyClientCommand → open_app directive). ไม่มี server handler → calling via /api/v1/query คืน "no handler".

(B) ประมวลผลผ่าน Workspace (14) — runtime engine (core/runtime/engine.ts commandHandlers, registerCommand side-effect) แต่ engines/index.ts ถูก import เฉพาะ local-runtime test files จึงไม่ register ใน production: file.compare, file.delete.preview, file.find_duplicates, file.find_owner, file.inspect, file.reconstruct, file.restore, file.snapshot (8, registerFileCommands.ts) — file.delete.execute เป็น write command (requires_confirmation=true) อยู่ในกลุ่ม 16 write commands ไม่ใช่ 62 public + workspace.acquire_lock, workspace.analyze_impact, workspace.create_migration_plan, workspace.get_dependents, workspace.release_lock, workspace.verify_root (6, registerCommands.ts). หลักฐาน: engines/workspace/registerFileCommands.ts, engines/workspace/registerCommands.ts, engines/index.ts (imported only by local-runtime tests). ไม่อยู่ใน /api/v1/query dispatch.

(C) ประมวลผลผ่าน Server — engine/service exists แต่ไม่ wired ใน QUERY_MAP (37):
  - core/runtime/engine built-in (11): events.by_trace, events.recent, registry.get_driver, registry.get_module, registry.get_schema, registry.get_service, registry.list_drivers, registry.list_events, registry.list_modules, registry.load, registry.resolve (handlers defined in commandHandlers object ของ core/runtime/engine.ts; ใช้ได้ผ่าน runtime engine ไม่ผ่าน /api/v1/query).
  - engines/business (3): business.calculate_debt, business.calculate_price, business.load_rules (registerBusinessCommands ใน engines/business.ts; ไม่ถูกเรียกที่ใด → ไม่ register จริง).
  - engines/validation/resolver (3): debt.find, invoice.find, pit.find (engines/validation/resolver).
  - engines/governance/hardcode-decision-engine.ts (7): hardcode.classify, hardcode.explain, hardcode.generate_migration_plan, hardcode.scan, hardcode.validate_file, hardcode.validate_repository, hardcode.verify_external_constraint (engine exists; ไม่ registerCommand).
  - engines/storage/engine.ts (6): storage.check_threshold, storage.classify, storage.inspect_docker, storage.report, storage.scan, storage.verify_supabase (registerCommands.ts แต่ side-effect ไม่รันใน production).
  - services/ai/bridge-local (6): doc.get, doc.list, job.track, pay.list, pay.preview, quote.calc (service exists; ไม่ register).
  - services/ai/translator (1): ai.translate (services/ai/translator, cognitive/pipeline.ts imports translate; ไม่ register เป็น command).

(D) มีเพียงรายการในทะเบียน แต่ไม่พบกลไกประมวลผล (1): drive.open (owner cognitive/documents; พบเฉพาะใน app/playground/_lib/commandCorpus.ts aliases "เปิดโฟลเดอร์เอกสาร"; ไม่มี handler, workflow, หรือ engine).

สรุปจำนวน: Desktop/Device 10 + Workspace 14 + Server 37 + Registry-only 1 = 62. รวมกับ 28 ที่มี handler = 90 public commands. บวก 16 write commands (requires_confirmation=true, ไม่มี handler ใดๆ) = 106 ทั้งหมด.

หลักฐานการทดสอบ: (1) grep registerCommand callers (engines/index.ts imported only by local-runtime tests); (2) workflows.json (computer.* workflows); (3) QUERY_MAP count (28) via dispatcher source; (4) owner field ใน command-registry.json. ไม่สร้าง Handler เพิ่ม ไม่ลบคำสั่ง ไม่สร้างเครื่องยนต์ใหม่ ไม่สร้างระบบคิดค่าบริการ ไม่แก้ Authentication ไม่ Deploy.

บันทึกใน README หมวด 06 รายการ API Query เท่านั้น. ห้ามเรียกคำสั่งที่เปลี่ยนแปลงข้อมูลหรือเปิดโปรแกรมจริง.

**/developers/errors deep verification (Mission 11, 2026-12-18)**: Source `app/developers/[...topic]/page.tsx` (errors doc) + `app/api/v1/query/route.ts` + `engines/validation/dispatcher.ts`.

1. รหัสสถานะและข้อผิดพลาดที่เผยแพร่ในเอกสาร: doc ระบุ 400 (ตรวจ JSON ชื่อคำสั่ง พารามิเตอร์ หรือขอบเขตองค์กร หากข้อความระบุ DATA_SCOPE_REQUIRED), 401 (token ขาด ไม่ถูกต้อง หรือถูกยกเลิก), 403 (บัญชีไม่มีสิทธิ์ หรือคำสั่งต้องยืนยันผ่านหน้าจัดการ), 503 (ระบบตรวจ token ไม่พร้อมใช้งาน; หากมี request_id ให้เก็บรหัสนั้น). doc ไม่ระบุ 200 ok:true ที่มี "no handler" message และไม่ระบุ query error ภายใน dispatch.

2. เปรียบเทียบกับผลลัพธ์จริงจาก API Query และ Dispatcher: route คืน HTTP status ดังนี้ — 204 (OPTIONS), 401 (ไม่มี token / token ไม่ถูกต้องหรือ revoked), 403 (ไม่มี membership / role ไม่ใช่ admin / requires_confirmation write command), 400 (body parse error / ไม่ระบุ command / shadow command / input validation fail / DATA_SCOPE_REQUIRED / query error), 503 (MissingServiceRoleKeyError). 200 ok:true = สำเร็จ หรือ "no handler" message. doc ตรงกับ route สำหรับ 400/401/403/503 แต่ไม่กล่าวถึง ok:true+no-handler และ query error (400).

3. กรณีไม่มี Query Handler แต่ระบบส่ง ok:true: เมื่อ command ไม่มี handler ใน QUERY_MAP, dispatch คืน {ok:true, data:{message:"registered แต่ยังไม่มี query handler — ต้องพัฒนาเพิ่ม"}}. route ส่ง HTTP 200 ok:true. นี่คือความคลาดเคลื่อน: คำสั่งที่ไม่ทำงานจริงส่ง success. 62 public commands (รวม computer.app.launch) และ 16 write commands ได้รับ ok:true+no-handler (write commands ถูก reject ก่อนที่ dispatch จะถึง QUERY_MAP เพราะ requires_confirmation=true → 403, ยกเว้นถ้า confirmed=true). ดังนั้น "ok:true" ไม่ได้หมายถึง "ทำงานสำเร็จ" เสมอไป.

4. กรณีไม่มี Token, ไม่มีสิทธิ์, ไม่มีขอบเขตข้อมูล, และไม่พบคำสั่ง:
  - ไม่มี Token → 401 "ต้องใส่ X-DNA-Token header — สร้าง token ได้ที่ /admin/api-tokens".
  - Token ไม่ถูกต้อง/revoked → 401 "token ไม่ถูกต้องหรือถูก revoke แล้ว".
  - ไม่มี membership (profile หาย) → 403 "token ไม่ผูกกับบัญชีผู้ใช้ในระบบอีกต่อไป (ไม่มี membership)".
  - Role ไม่ใช่ admin → 403 "role ของบัญชีผู้ถือ token ไม่มีสิทธิ์ใช้ /api/v1/query".
  - ไม่มีขอบเขตข้อมูล (tenant read without scope) → 400 "DATA_SCOPE_REQUIRED: ... อ่านข้อมูลธุรกิจได้เฉพาะเมื่อมี scope ที่ยืนยันแล้ว".
  - ไม่พบคำสั่ง (shadow command) → 400 "command \"X\" ไม่อยู่ใน registry — Shadow Command ถูกปฏิเสธ".
  - คำสั่งต้องยืนยัน (write) → 403 "command นี้ต้องยืนยันจากมนุษย์ผ่าน /admin UI เท่านั้น (Rule 72)".
  - Input ขาด → 400 "ขาด input \"X\" (ต้องเป็น type)".
  - Body ไม่ใช่ JSON → 400 "body ต้องเป็น JSON: { command, args }".
  - ไม่ระบุ command → 400 "ต้องระบุ command".

5. ความสอดคล้องของ request_id และระบบติดตามเหตุการณ์เดิม: route สร้าง requestId = randomUUID() ทุก request และคืนในทุก response (ok/error). emitExecutionEvent (core/runtime/trace.ts) บันทึกใน in-memory trace store (max 200, evicted) พร้อม traceId, actorId, scopeMode, organizationIds, toolId, status, durationMs, recordCount. ไม่มี persistent request_id lookup table. ดังนั้น request_id = correlation/logging เท่านั้น, ไม่ใช่ persistent tracking system. doc ระบุ "หากผลตอบกลับมี request_id ให้เก็บรหัสนั้นเพื่อแจ้งตรวจสอบ" — ตรงกับ route (ทุก response มี request_id).

6. แยกข้อผิดพลาดของระบบออกจากข้อจำกัดด้านสิทธิ์ผู้ใช้:
  - ข้อผิดพลาดของระบบ (system): 503 MissingServiceRoleKeyError (env provisioning), 400 query error (engine failure: "query error: ..."), 400 body parse error (malformed JSON).
  - ข้อจำกัดด้านสิทธิ์ผู้ใช้ (permission/user): 401 token ขาด/ไม่ถูกต้อง/revoked, 403 membership/role/write-command, 400 DATA_SCOPE_REQUIRED (permission แต่ส่ง 400).
  - ข้อผิดพลาดของคำสั่ง (command): 400 shadow command, 400 input validation, 400 missing command.
  - ความคลาดเคลื่อน (misleading): 200 ok:true + "no handler" message (ดูข้อ 3).

Browser test (Production, Read Only): GET https://dnaos.dev/developers/errors → 200 (static, Cloudflare Worker dist; dist file workers/developer-portal/dist/developers/errors.html exists; sitemap confirms 1 entry). ไม่ส่งคำสั่งที่เปลี่ยนข้อมูล.

บันทึกใน README หมวด 06 รายการ Errors เท่านั้น. ห้ามสร้างเครื่องยนต์ใหม่ ห้ามเพิ่ม Handler ห้ามแก้ Authentication ห้าม Deploy.

**/developers/integrations deep verification (Mission 11, 2026-12-18)**: Source `app/developers/integration-guides.ts`, `app/developers/provider-guides.ts`, `app/developers/docs-data.ts` (developer-portal worktree) + `registry/external-service-catalog.ts` + main app connectors.

1. รายการเชื่อมต่อทั้งหมดที่แสดงบน Production (sitemap = 21 หน้า): /developers/integrations (index) + 20 sub pages: anthropic-api, cloudflare-workers-bindings-mcp, digitalocean-runtime, dna-os, equipment-gps, facebook-messenger, fleet-gps, github, gmail, google-gemini-api, google-maps, kodchat, line, mcp-protocol, openai-api, openclaw, runpod, sip, supabase, vercel. (railway ไม่มีหน้า — ไม่มี provider guide.) categories ใน docs-data: dna-os (1), external-services (17, filtered by providerGuideIds), hardware (2: fleet-gps, equipment-gps).

2. ไล่แต่ละรายการไปยัง Adapter/Connector/Engine:
  - DNA OS (dna-os): ความสามารถของ DNA OS เอง (ERP, เอกสาร, งานจ่ายเงิน) — doc ใน [...topic]/page.tsx (dnaOsDoc). ไม่มี external adapter.
  - Hardware (2): fleet-gps, equipment-gps — doc ระบุ "ยังไม่พบหน้าที่บันทึกทะเบียน..." (implementation note). SOURCE: registry entries only; no runtime page confirmed. DOCUMENTATION ONLY สำหรับ hardware.
  - External services (17): ดูข้อ 3.

3. DNA OS Connect vs เชื่อมโดยตรง:
  - Implemented (userConnection != not_implemented): openai-api (api_key), anthropic-api (api_key), google-gemini-api (api_key), github (oauth), line (api_key) = 5 services. เหล่านี้มี credential storage mechanism (API key / OAuth) และ doc อ้าง "หน้าช่องเชื่อมต่อของ DNA OS" / "หน้าตั้งค่า LINE OA".
  - Not implemented (13): digitalocean-runtime, cloudflare-workers-bindings-mcp, google-maps, gmail, supabase, vercel, runpod, openclaw, facebook-messenger, railway, kodchat, mcp-protocol, sip. doc ระบุ "ยังไม่มีจุดตั้งค่าหรือทดสอบรายบัญชีที่ยืนยันว่าเปิดบน Workspace Production" (implementation note).
  - DNA OS Connect (connector lifecycle): engines/connectors/ รองรับ providers github, line, railway (3 providers with connector implementations). OAuth authorize/callback routes exist (app/api/connectors/oauth/*). Connector test/enable routes exist (app/api/admin/connectors/[id]/test, /enable). ส่วน api_key services (openai, anthropic, gemini) เชื่อมโดยตรง (direct credential storage) ไม่ผ่าน connector lifecycle.

4. กลไกตั้งค่า Credentials และสิทธิ์ของแต่ละบัญชี:
  - api_key services: ผู้ดูแล (admin) บันทึก key ใน Vault/ตั้งค่าฝั่งเซิร์ฟเวอร์; scope ตาม org. doc ระบุ "เก็บ token แบบอ่านใน Vault" (digitalocean), "บันทึกคีย์ของโปรเจกต์" (openai), etc.
  - github (oauth): OAuth flow ผ่าน /api/connectors/oauth/authorize/[slug] + callback; scope ตาม org membership.
  - line: api_key + OAuth (LINE Developers Console); doc ระบุ "ใช้บัญชี DNA OS เดิมของผู้ดูแล OA".
  - not_implemented: ไม่มี credential mechanism ที่ยืนยัน; doc ระบุ "ยังไม่มีฟอร์ม...สำหรับบัญชีผู้ใช้ DNA OS".
  - Per-account isolation: connector lifecycle (engines/connectors/contract.ts) ใช้ org-scoped credentials (same data-scope rules). แต่ secrete values ไม่ถูกส่งใน API (status + field names only).

5. แยกเอกสารแนะนำออกจากความสามารถที่มีระบบรองรับจริง:
  - DOCUMENTATION ONLY (doc + no confirmed runtime): hardware (2), digitalocean-runtime, cloudflare-workers-bindings-mcp, google-maps, gmail, supabase, vercel, runpod, openclaw, facebook-messenger, railway, kodchat, mcp-protocol, sip (15 services) — doc ระบุ "ยังไม่มีจุดตั้งค่าหรือทดสอบรายบัญชีที่ยืนยันว่าเปิดบน Workspace Production".
  - SOURCE VERIFIED (code exists): openai-api, anthropic-api, google-gemini-api, github, line (5) + connectors github/line/railway (3) + codePaths ที่มีอยู่จริง.
  - kodchat: codePaths ทั้งหมด MISSING ใน main app (engines/connectors/providers/kodchat.ts, engines/integration-gateway/adapters/kodchat.ts ไม่มี) → docs-only, ไม่มี code.
  - cloudflare-workers-bindings-mcp: codePaths: [] (ไม่มี code) → docs-only.
  - line: 3 codePaths ขาดใน main app (LineConnectionDetail.tsx, app/api/account/connections/line/route.ts, migration) แต่ engines/connectors/providers/line.ts และ engines/connect/accounts.ts มีอยู่ → partial.
  - digitalocean-runtime: app/api/admin/digitalocean ขาด แต่มี workerAdapter + scripts → partial.
  - facebook-messenger: public/docs/integrations/facebook-messenger.md ขาด แต่มี adapter + webhook route → partial.
  - Refined classification (หลักฐาน codePath ที่ตรวจแล้ว, ไม่สร้างทะเบียนใหม่):
    - มีเครื่องยนต์/Adapter รองรับ แต่ไม่มีการตั้งค่ารายบัญชี (engine/adapter code exists, userConnection=not_implemented): digitalocean-runtime (2/3 codePaths exist, app/api/admin/digitalocean ขาด), google-maps, gmail, supabase, vercel, runpod, openclaw, facebook-messenger (3/4), railway, mcp-protocol = 10 services.
    - ไม่มีเครื่องยนต์รองรับจริง (no engine/adapter code; เฉพาะ registry metadata หรือไม่มีเลย): cloudflare-workers-bindings-mcp (codePaths=[]), kodchat (codePaths ทั้ง 2 MISSING), sip (เฉพาะ registry/PROVIDER_DIRECTORY.json), hardware fleet-gps + equipment-gps (ไม่มี runtime page ยืนยัน) = 5 services.

6. รายการซ้ำ รายการรุ่นเก่า และรายการที่มีเพียงเอกสาร:
  - ไม่มีรายการซ้ำ (18 services + 6 categories = 24 entries, ไม่มี duplicate id).
  - ไม่มีรายการรุ่นเก่า (status field ไม่มีใน catalog; ทุก entry มี sourceUrl + sourceLabel).
  - Docs-only (15): ตามข้อ 5 (10 มี engine แต่ไม่มี per-account setup + 5 ไม่มี engine).
  - kodchat + cloudflare-workers-bindings-mcp: ไม่มี code ใดๆ → DOCUMENTATION ONLY.

7. เปรียบเทียบกับ Capability Registry 202 รายการ: Capability Registry (version 5, frozen, 202 capabilities, 4 categories: business 117, gateway 41, presentation 17, workspace 27) ไม่รวม external service connections. Integrations เป็นคนละ concern (external service connections อยู่ใน external-service-catalog 18 services). ไม่สร้างทะเบียนใหม่. 202 capabilities ยังคงเป็น baseline เดิม.

Browser test (Production, Read Only): GET https://dnaos.dev/developers/integrations → 200 (static, Cloudflare Worker dist; sitemap confirms 21 entries: index + 20 sub pages). ไม่เชื่อมต่อบริการจริง ไม่เปิดเผย Credentials.

สถานะ: SOURCE VERIFIED = openai-api, anthropic-api, google-gemini-api, github, line (5 services with api_key/oauth + code exists) + connectors github/line/railway (3 providers with connector implementations). RUNTIME VERIFIED = connector lifecycle routes exist (discover, prepare, test, enable, oauth authorize/callback). BLOCKED = per-account connection not verified on production (doc states "ยังไม่มีจุดตั้งค่าหรือทดสอบรายบัญชีที่ยืนยันว่าเปิดบน Workspace Production"). DOCUMENTATION ONLY = 15 services (hardware 2 + 13 external services with not_implemented).

บันทึกใน README หมวด 06 รายการ Integrations เท่านั้น. ห้ามเชื่อมต่อบริการจริง ห้ามเปิดเผย Credentials ห้ามสร้าง Adapter ใหม่ ห้ามแก้เครื่องยนต์ ห้าม Deploy.

**/start & Engineering Workspace tail verification (Mission 11, 2026-12-18)**: ใช้ผล deep-verify /start จาก Commit 4633edb0 (ไม่สำรวจหน้าจอซ้ำ) + ตรวจ source/deployment ของ URL ที่ยังไม่ได้ข้อสรุป.

URLs ที่ตรวจ (Production curl, Read Only):
  - /start → 200 (Engineering Workspace, source app/start/page.tsx) — dev/engineering hub (Inspect/Build/Test). ไม่ซ้ำกับ /install, /register, /login, /workspace; ไม่ใช่ auth entry. ลิงก์ไปหน้า BROKEN 3 หน้า (ดูด้านล่าง).
  - /observer → 404 (Production) แม้ source app/observer/page.tsx + layout.tsx มีอยู่ และอยู่ใน public_routes (sitemap). ความสามารถเฉพาะตัว: READ ONLY architecture snapshot สำหรับ AI ภายนอก (static registry files เท่านั้น, ไม่มี DB query, ไม่มีข้อมูลธุรกิจจริง). ไม่ซ้ำกับ Developer Portal (docs) — Observer เป็น read-only snapshot สำหรับ AI consultation, ไม่ใช่คู่มือเชื่อมต่อ. สถานะ: SOURCE VERIFIED / PRODUCTION 404 (BROKEN — deployed artifact ไม่มี/ไม่ตรงกับ source). ข้อเสนอ: คงไว้ใน source + deploy หรือ archive ตาม owner (ยังไม่ deploy).
  - /observer.json → 404 (Production) แม้ source app/observer.json/route.ts มีอยู่ (HAL-style JSON, CORS *, cache 300s). เป็น machine-readable counterpart ของ /observer. สถานะ: SOURCE VERIFIED / PRODUCTION 404 (BROKEN). ข้อเสนอ: คงไว้คู่กับ /observer (deploy พร้อมกัน) หรือ archive.
  - /examples → 404 (Production) แม้ source app/examples/page.tsx มีอยู่ (Screen-to-Command mapping, static, no DB). ความสามารถเฉพาะตัว: แสดง command ที่แต่ละหน้าจอใช้ + data shape + token requirement. ไม่ซ้ำกับ /developers (docs) — เป็นตัวอย่างการใช้ command สำหรับ UI designer. สถานะ: SOURCE VERIFIED / PRODUCTION 404 (BROKEN). ข้อเสนอ: คงไว้ + deploy หรือ archive.
  - /playground → 404 (Production) แม้ source app/playground/page.tsx (+ _lib, layout) มีอยู่ (Conversational Command Surface + Developer Mode, client-side, เรียก /api/v1/query ด้วย token). ความสามารถเฉพาะตัว: ทดลอง command ด้วย token จริง (human mode + developer mode). ไม่ซ้ำกับ /developers/api/query (docs) — เป็น interactive tool ไม่ใช่เอกสาร. สถานะ: SOURCE VERIFIED / PRODUCTION 404 (BROKEN). ข้อเสนอ: คงไว้ + deploy หรือ archive (ต้องใช้ token จริง, ไม่เปลี่ยนข้อมูล).
  - /admin/api-tokens → 307 (Production, redirect → /login) — auth-gated (admin prefix, require login). source app/admin/api-tokens/page.tsx. ความสามารถ: สร้าง/revoke token ผูกกับ email; scopes read/governance:read/governance:propose. RUNTIME VERIFIED (auth gate ทำงาน, redirect ถูกต้อง). ไม่ใช่ public route (ไม่อยู่ใน public_routes). สถานะ: SOURCE VERIFIED + RUNTIME VERIFIED (auth gate). ข้อเสนอ: คงไว้ (เป็นเครื่องมือภายใน admin ที่ /start และ /observer อ้างถึง).

Local vs Production: source มีทุกหน้า (/observer, /observer.json, /examples, /playground, /admin/api-tokens) และ public_routes ลิสต์ /observer, /examples, /playground เป็น public; แต่ Production คืน 404 สำหรับ 4 หน้าแรก → deployment gap (ไม่ใช่ source หาย). ห้ามใช้ Local 404 สรุปแทน Production — ใช้ production curl ยืนยันแล้ว.

ข้อเสนอ (ยังไม่แก้ Source Code, รอ owner): (a) คงไว้ + deploy ให้ตรง source (observer/observer.json/examples/playground), (b) archive/yield หน้า BROKEN ตาม Mission 10, (c) คง /admin/api-tokens ไว้ (auth-gated). /download ปิดการเผยแพร่แล้ว (ยุติหน้าจอ). ไม่สร้างระบบใหม่ ไม่แก้ Authentication ไม่แก้เครื่องยนต์ ไม่ Deploy.

**README category 06 — ภาพรวมทั้งหมวด (Mission 11, Frozen 2026-12-18)**:
  - /developers (Main): OPERATIONAL via Cloudflare Worker dnaos-developer-portal (static export commit a5b690da). Local Next.js ไม่มี /developers route. 7 portal pages ใน sitemap: /developers, /quickstart, /authentication, /errors, /api/spec, /api/query, /integrations. /start เป็นหน้าแยก (Engineering Workspace) ไม่ใช่ replacement.
  - Deep-verified sub pages: /developers/quickstart (SOURCE/RUNTIME: GET /api/v1/spec + POST /api/v1/query debt.list; no copy button), /developers/authentication (token flow, scopes read/governance:read/governance:propose, no expiry, revoke by owner, external callers read-only; BLOCKED live token creation), /developers/api/spec (registry-derived dynamic; 90 local / 89 production worker snapshot; drift: missing computer.app.launch; 202 capabilities baseline), /developers/api/query (dispatch flow; 28 handlers; 62 no-handler public commands return ok:true misleading; data scope fail-closed; no persistent per-account usage logging), /developers/errors (204/400/401/403/503/200; no-handler ok:true misleading; request_id correlation-only), /developers/integrations (21 pages; 5 implemented userConnection; 13 not_implemented → refined: 10 มี engine แต่ไม่มี per-account setup + 5 ไม่มี engine; connectors github/line/railway; kodchat + cloudflare-mcp ไม่มี code).
  - /start: Engineering Workspace (Inspect/Build/Test hub); ลิงก์ 3 BROKEN pages (/observer, /examples, /playground) + /observer.json + /admin/api-tokens. ไม่ซ้ำกับ /install /register /login /workspace. BLOCKED: 3 หน้า BROKEN รอ owner ตัดสินใจ.
  - Capability Registry = 202 (frozen). Command Registry = 106 (90 public, 16 write). Integration catalog = 18 services + 6 categories. Connectors = 3 providers (github, line, railway).
  - BLOCKED รวม: Gateway proposal full-cycle live test, Device Connector full-cycle server test, Local env 3 จุด, GitHub DNA-OS-INFRASTRUCTURE (404), live token creation, per-account connection verification บน production, /observer /observer.json /examples /playground deployment (production 404).
  - ห้ามสร้างหมวดใหม่ ห้ามสร้างหน้าจอใหม่ ห้ามแก้ Authentication ห้ามเปลี่ยน URL ห้าม Deploy. บันทึกผลใน README หมวด 06 เท่านั้น.

### หมวด 07 — API Reference — ช่องทางเรียกใช้
- **Main URL**: https://dnaos.dev/developers/api/spec
- **Sub URLs**: https://dnaos.dev/api/v1/spec · https://dnaos.dev/api/v1/discovery · https://dnaos.dev/api/v1/route-map · https://dnaos.dev/api/v1/query · https://dnaos.dev/api/spec (404) · https://dnaos.dev/llms.txt
- **ใน Sitemap**: 2/6 (/api/v1/spec, /llms.txt)
- **Status**: OPERATIONAL (api/spec 404 → redirect ไป /api/v1/spec)
- **Links**: [spec](https://dnaos.dev/api/v1/spec) · [discovery](https://dnaos.dev/api/v1/discovery) · [route-map](https://dnaos.dev/api/v1/route-map) · [query (POST)](https://dnaos.dev/api/v1/query) · [llms.txt](https://dnaos.dev/llms.txt)

### หมวด 08 — คู่มือเชื่อมต่อ — บริการภายนอกและตัวเชื่อม
- **Main URL**: https://dnaos.dev/developers/integrations
- **Sub URLs**: https://dnaos.dev/developers/integrations · https://dnaos.dev/marketplace · https://dnaos.dev/developers/integrations/{20 ที่อยู่ใน sitemap} (desktop-* 11 และ meta-mcp = 404)
- **ใน Sitemap**: 22/33
- **Status**: OPERATIONAL (desktop-* / meta-mcp = BROKEN/404)
- **Links**: [integrations](https://dnaos.dev/developers/integrations) · [marketplace](https://dnaos.dev/marketplace)

### หมวด 09 — ข้อกำหนดบริการและความเป็นส่วนตัว
- **Main URL**: https://dnaos.dev/terms
- **Sub URLs**: https://dnaos.dev/terms · https://dnaos.dev/privacy · https://dnaos.dev/legal/terms · https://dnaos.dev/legal/privacy · https://dnaos.dev/legal/data-deletion
- **ใน Sitemap**: 0/5 (ไม่อยู่ใน sitemap)
- **Status**: OPERATIONAL
- **Links**: [terms](https://dnaos.dev/terms) · [privacy](https://dnaos.dev/privacy) · [legal/terms](https://dnaos.dev/legal/terms) · [legal/privacy](https://dnaos.dev/legal/privacy) · [data-deletion](https://dnaos.dev/legal/data-deletion)

### หมวด 10 — สารบัญและการค้นพบเว็บไซต์
- **Main URL**: https://dnaos.dev/sitemap.xml
- **Sub URLs**: https://dnaos.dev/sitemap.xml · https://dnaos.dev/robots.txt
- **ใน Sitemap**: 1/2 (/sitemap.xml)
- **Status**: OPERATIONAL
- **Links**: [sitemap](https://dnaos.dev/sitemap.xml) · [robots](https://dnaos.dev/robots.txt)

### หมวด 11 — เส้นทางเดิม / ยังไม่พร้อม — รอเจ้าของตัดสินใจ
- **Main URL**: https://dnaos.dev/quickstart (404)
- **Sub URLs**: https://dnaos.dev/quickstart (404) · https://dnaos.dev/examples (404, in sitemap) · https://dnaos.dev/playground (404, in sitemap) · https://dnaos.dev/observer (404, in sitemap) · https://dnaos.dev/integrations (404)
- **ใน Sitemap**: 3/5
- **Status**: BROKEN (404) — ควร redirect หรือ deploy
- **Links**: (ไม่มีหน้าที่เปิดได้; ใช้ /developers/quickstart และ /marketplace แทน)

### รายการปัจจุบัน vs ที่เสนอจัดระเบียบใหม่
- **ปัจจุบัน**: โครงสร้างตาม README 11 หมวด + sitemap 44 (Production จริง) + docs/integrations/api/legal.
- **ที่เสนอ (รออนุมัติ)**: redirect 301 (/api/spec→/api/v1/spec, /integrations→/marketplace, /quickstart→/developers/quickstart); HIDE/ARCHIVE 404 pages; label SHELL portals. /download ปิดการเผยแพร่แล้ว (คำสั่ง CLI อยู่ในหมวดนักพัฒนา).
