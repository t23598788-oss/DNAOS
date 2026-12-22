# Pipeline Audit — documents (7 tools)


## 💰 calculateDocumentTotals  (engines/documents/document-editor.ts)

### ① รับอะไร
```ts
export function calculateDocumentTotals(draft: DocumentDraftInput): DocumentTotals {
  const subtotal = roundMoney(draft.rows.reduce((s, r) => s + r.qty * r.unitPrice, 0))
  const discountAmount = roundMoney(draft.discountAmount ?? 0)
  const baseAmount = roundMoney(subtotal - discountAmount)
  const vatAmount = draft.vatEnabled ? roundMoney(baseAmount * VAT_RATE) : 0
  const grossAmount = roundMoney(baseAmount + vatAmount)
  const withholdingAmount =
    draft.withholdingTaxPercent > 0
      ? roundMoney(baseAmount * (draft.withholdingTaxPercent / 100))
      : 0
  const netAmount = roundMone
```

### ② เรียกอะไรต่อ
_ไม่เรียกฟังก์ชันอื่น_

### ③ ส่งอะไรกลับ
```ts
return { subtotal, discountAmount, baseAmount, vatAmount, grossAmount, withholdingAmount, netAmount 
```

### ④ ใครเรียก
- `app/api/admin/documents/route.ts:80:  const totals = calculateDocumentTotals(draft)`
- `engines/canonical/document-write.ts:7: *   `calculateDocumentTotals()` in engines/documents/document-editor.ts, which`
- `engines/canonical/document-write.ts:86:  const totals = calculateDocumentTotals(draft);`
- `engines/business.ts:82: * `calculateDocumentTotals()` in engines/documents/document-editor.ts is the ONE`
- `components/documents/DocumentBuilder.tsx:447:  const totals = calculateDocumentTotals(draft)`

---


## 💰 createEmptyDocumentDraft  (engines/documents/document-editor.ts)

### ① รับอะไร
```ts
export function createEmptyDocumentDraft(type: DocumentType = "invoice"): DocumentDraftInput {
  const today = new Date().toISOString().split("T")[0]
  return {
    type,
    documentNumber: "",
    issueDate: today,
    dueDate: "",
    serviceCategoryKey: DEFAULT_DOCUMENT_SERVICE_CATEGORY,
    reference: "",
    terms: "",
    note: "",
    discountAmount: 0,
    vatEnabled: true,
    vatMode: "exclusive",
    withholdingTaxPercent: 0,
    partnerId: "",
    customer: { name: "", tax: "", addr: "", contact: "", tel: "" }
```

### ② เรียกอะไรต่อ
_ไม่เรียกฟังก์ชันอื่น_

### ③ ส่งอะไรกลับ
```ts
return {
    type,
    documentNumber: "",
    issueDate: today,
    dueDate: "",
    serviceCategoryKey: DEFAULT_DOCUMENT_SERVICE_CATEGORY,
    reference: "",
    terms: "",
    note: "",
    discountAmount: 0,
    vatEnabled: true,
    vatMode: "exclusive",
    withholdingTaxPercent: 0,
    partne
```

### ④ ใครเรียก
- `engines/documents/debt-notice-draft.ts:16:    const draft = createEmptyDocumentDraft("debt_notice")`
- `engines/documents/draft-builders.ts:83:    const draft = createEmptyDocumentDraft(type)`
- `engines/documents/draft-builders.ts:166:    const draft = createEmptyDocumentDraft(type)`
- `components/documents/DocumentBuilder.tsx:159:  const [draft, setDraft] = useState<DocumentDraftInput>(() => initialDraft ?? createEmptyDocumentDraft(type ?? "invoice"))`
- `components/documents/DocumentBuilder.tsx:419:      setDraft(createEmptyDocumentDraft(type ?? draft.type))`

---


## 💰 debtReminderFlex  (engines/documents/flex-template.ts)

### ① รับอะไร
```ts
export function debtReminderFlex({ companyName, totalOutstanding, daysOverdue, branding, principal, interest, penalty, collectionFee }
```

### ② เรียกอะไรต่อ
_ไม่เรียกฟังก์ชันอื่น_

### ③ ส่งอะไรกลับ
```ts
return {
    type: "bubble",
    size: "kilo",
    header: {
      type: "box",
      layout: "vertical",
      backgroundColor: color,
      paddingAll: "16px",
      contents: [
        { type: "text", text: "แจ้งยอดค้างชำระ", color: "#FFFFFF", weight: "bold", size: "md" 
```

### ④ ใครเรียก
- `app/api/admin/line-customers/[lineUserId]/send-debt/route.ts:100:  const flex = debtReminderFlex({`

---


## 💰 documentFlex  (engines/documents/flex-template.ts)

### ① รับอะไร
```ts
export function documentFlex({ documentType, documentNumber, partyName, items, summary, branding }
```

### ② เรียกอะไรต่อ
_ไม่เรียกฟังก์ชันอื่น_

### ③ ส่งอะไรกลับ
```ts
return {
    type: "bubble",
    size: "mega",
    header: {
      type: "box",
      layout: "vertical",
      backgroundColor: color,
      paddingAll: "16px",
      contents: [
        { type: "text", text: label.th, color: "#FFFFFF", weight: "bold", size: "md" 
```

### ④ ใครเรียก
- `app/api/chat/confirm/route.ts:100:    const flex = documentFlex({`
- `gateway/actions.ts:386:  // and documentFlex() itself after this returned only bare fields, meaning`
- `gateway/actions.ts:416:  const flexPreview = documentFlex({`
- `gateway/actions.ts:707:  const flex = documentFlex({`

---


## 💰 draftToDocData  (engines/documents/document-editor.ts)

### ① รับอะไร
```ts
export function draftToDocData(draft: DocumentDraftInput, docNumber: string, settings: CompanySettings): DocData {
  const items: DocItem[] = draft.rows
    .filter((r) => r.description.trim() !== "" || r.unitPrice !== 0)
    .map((r) => ({ description: r.description, detail: r.detail, qty: r.qty, unit: r.unit, unitPrice: r.unitPrice }
```

### ② เรียกอะไรต่อ
_ไม่เรียกฟังก์ชันอื่น_

### ④ ใครเรียก
- `app/api/admin/documents/route.ts:78:  const documentData = draftToDocData(draft, docNumber, settings)`
- `app/api/admin/documents/[id]/route.ts:217:  const documentData = draftToDocData(draft, docNumber, settings)`
- `components/documents/DocumentPreview.tsx:42:    const data = draftToDocData(draft, docNumber, settings)`
- `components/documents/DocumentBuilder.tsx:33:  const data = draftToDocData(draft, docNumber, settings)`

---


## 💰 generateDoc  (engines/documents/engine.ts)

### ① รับอะไร
```ts
export function generateDoc(data: DocData): DocResult {
  const label = DOC_LABELS[data.type];
  const docNumber = data.docNumber ?? "";

  const shipping = data.shipping ?? 0;
  const serviceFee = data.serviceFee ?? 0;
  const discount = data.discount ?? 0;
  const paid = data.paidAmount ?? 0;

  let subtotal: number, vatRate: number, vat: number, total: number;

  if (data.precomputedSummary) {
    // Render-only path — see DocData.precomputedSummary's own comment.
    // NOT a second calculation: these are the exact figures the Business
    // Capability already computed, used verbatim.
   
```

### ② เรียกอะไรต่อ
_ไม่เรียกฟังก์ชันอื่น_

### ③ ส่งอะไรกลับ
```ts
return { type: data.type, label, docNumber, html, summary 
```

### ④ ใครเรียก
- `app/admin/relationships/workspace.tsx:71:// via generateDoc()) — no side panel, no second renderer, no new`
- `app/api/chat/_lib/resultContract.ts:8: *   (version snapshot ต้นฉบับ — ห้าม generateDoc() ทดแทนไฟล์ต้นฉบับ)`
- `app/api/chat/_lib/resultContract.ts:310:  // stored. generateDoc() is deliberately NOT called here anymore.`
- `app/api/admin/documents/route.ts:79:  const rendered = generateDoc(documentData)`
- `app/api/document/route.ts:14:  const result = generateDoc(data);`
- `engines/documents/document-editor.ts:187: * ไม่คำนวณซ้ำที่นี่ — generateDoc() ใน engine.ts เป็นคนคำนวณ summary ทั้งหมด`
- `engines/documents/types.ts:99:  // has already computed the real subtotal/vat/total, pass it here — generateDoc()`
- `gateway/actions.ts:385:  // OS, not by the AI — previously cognitive/executor called generateDoc()`
- `gateway/actions.ts:397:  // passes its result as `payload.tax`, generateDoc() renders those exact`
- `gateway/actions.ts:404:  const rendered = generateDoc({`

---


## 💰 renderDocument  (engines/documents/template.ts)

### ① รับอะไร
```ts
export function renderDocument(input: RenderInput): string {
  const { data, label, summary }
```

### ② เรียกอะไรต่อ
_ไม่เรียกฟังก์ชันอื่น_

### ④ ใครเรียก
- `engines/documents/engine.ts:59:  const html = renderDocument({ data, label, summary: { ...summary, vatRate } });`

---
