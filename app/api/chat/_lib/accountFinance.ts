/**
 * ACCOUNT FINANCE READER (Workspace chat, owner 2026-12-09) — อ่านข้อมูลการเงิน
 * ของ "บัญชีนี้เอง" ภายใต้กรรมสิทธิ์เดิม โดยไม่ต้องเป็น Admin และไม่ใช้ Platform Scope.
 *
 * เดิม finance_summary ใน Workspace proxy ไป /api/admin/finance-summary ซึ่งล็อก
 * ADMIN_TIER + ปฏิเสธทุกบัญชีที่ไม่ใช่ platform จึงเป็นสาเหตุที่บัญชี customer
 * (ผู้ใช้จริง) อ่านงบของตัวเองไม่ได้แม้ route จะเลือกเส้นทางถูกแล้ว.
 *
 * reader นี้ใช้กลไกเดิมทุกชิ้น ไม่สร้างทะเบียน/สูตรใหม่:
 *   - ตัวตน: Canonical Profile ID จาก session ที่ยืนยันแล้วเท่านั้น
 *     (resolveActorProfileId ใน route -> scope.profileId) ห้ามรับ id จากข้อความ
 *   - ขอบเขตบริษัท: getVisibleCompanyIds(scope) เดิม (account axis
 *     companies.owner_user_id = profileId + organization axis จาก org_members)
 *     platform เท่านั้นที่จะได้ null (= ไม่จำกัด) และเส้นทางนี้ไม่เรียกใช้
 *     platform scope แทน account scope เด็ดขาด: ถ้า scope ใด ๆ ไม่ใช่
 *     organization/mode ที่เห็นบริษัทได้จริง จะคืน denied ไม่คืนยอดทั้งระบบ
 *   - เอกสาร/รายได้: document_canonical ที่ customer_company_id อยู่ในบริษัทที่
 *     เห็นได้ AND (invoice: invoices.owner_user_id = canonical, หรือ
 *     standalone: standalone_documents.owner_user_id = canonical) — บริษัทที่
 *     เห็นผ่าน organization แต่เอกสารไม่ใช่ของบัญชีนี้จะไม่ถูกนับเข้ามา
 *     โดยพลการเว้นแต่เจ้าของเอกสารตรง canonical profile
 *   - เงินรับ: payment_allocations ที่ invoice_id/standalone_document_id เป็น
 *     ของบัญชีนี้เท่านั้น (ชุดเดียวกับเอกสารข้างบน)
 *   - หนี้คงเหลือ: company_debt_current.company_id IN บริษัทที่เห็นได้
 *   - สลิป/หลักฐาน: receipt_documents.customer_company_id IN บริษัทที่เห็นได้;
 *     fuel_bills จากสลิปประเภท fuel_bill ที่มีบริษัทผูกอยู่เท่านั้น
 *   - ค่าใช้จ่าย: company_expenses ที่ receipt_document_id -> receipt_documents
 *     .customer_company_id อยู่ในบริษัทที่เห็นได้เท่านั้น; แถวที่ไม่มี
 *     receipt หรือไม่มีบริษัทผูกอยู่ถูกตัดออก ไม่ปนกับยอดของบัญชีอื่น
 *   - การคำนวณ: buildFinancialStatements เดิม (engines/accounting) รับยอดรวม
 *     จากแถวที่อ่านใต้ขอบเขตนี้เท่านั้น ไม่คำนวณเงินใหม่จากต้นทางอื่น
 *
 * Fail-closed: ไม่มี scope/ไม่มีบริษัทที่เห็นได้/อ่านไม่ได้ = error result
 * ACCESS_DENIED หรือข้อความว่างที่ระบุว่าไม่มีข้อมูลของบัญชีนี้ — ผู้เรียกต้อง
 * หยุดเส้นทางนี้ทันที ห้ามตกไป partner.find หรือเรียก finance route เดิมซ้ำ.
 */
import { buildFinancialStatements } from "@/engines/accounting/financial-statements";
import type { DataScope } from "@/core/authority/data-scope";
import { getVisibleCompanyIds, supabaseAdmin } from "@/services/supabase/queries";
import type { ChatResult, ResultField } from "./chatResultTypes";

const round2 = (n: number) => Math.round(n * 100) / 100;
const fmt = (n: number | null | undefined) =>
  n === null || n === undefined ? "—" : Number(n).toLocaleString("th-TH", { maximumFractionDigits: 2 }) + " THB";

function monthKey(d: string | null | undefined): string {
  if (!d) return "unknown";
  return String(d).slice(0, 7);
}

function localMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export type AccountFinanceOutcome =
  | { kind: "ok"; result: Extract<ChatResult, { type: "finance_summary" }> }
  | { kind: "denied"; result: Extract<ChatResult, { type: "error" }> };

const denied = (message: string): AccountFinanceOutcome => ({
  kind: "denied",
  result: {
    type: "error",
    code: "ACCESS_DENIED",
    message,
    sourceReference: "app/api/chat/_lib/accountFinance.ts#accountFinanceResult",
  },
});

/**
 * อ่านสรุปการเงินของบัญชีผู้ใช้ปัจจุบันจาก scope ที่ยืนยันแล้ว (route ส่ง scope
 * จาก resolveSessionDataScope(auth) เดิมเท่านั้น). canonicalProfileId ต้องตรง
 * scope.profileId — ไม่ตรง = ปฏิเสธทันที ไม่เดาว่าใครเป็นเจ้าของ.
 */
export async function accountFinanceResult(
  scope: DataScope | null | undefined,
  canonicalProfileId: string,
): Promise<AccountFinanceOutcome> {
  if (!scope || !canonicalProfileId) {
    return denied("ไม่มีสิทธิ์อ่านข้อมูลการเงินของบัญชีนี้");
  }
  // scope ที่ผูกกับบัญชีอื่นต้องปฏิเสธทันที (profileId ใน scope ต้องตรง canonical
  // จาก session ที่ยืนยันแล้ว) — ยกเว้น NO_DATA_SCOPE ที่ profileId ถูกทิ้งตาม
  // นิยามเดิม แต่ route ส่ง canonical id จาก session โดยตรงมาให้ใช้ account axis
  if (scope.profileId && scope.profileId !== canonicalProfileId) {
    return denied("ไม่มีสิทธิ์อ่านข้อมูลการเงินของบัญชีนี้");
  }
  // ห้ามใช้ Platform Scope แทน Account Scope: platform คงเส้นทาง admin เดิมไว้
  // ส่วนเส้นทางบัญชีนี้รับเฉพาะ organization (รวม account axis ใน
  // getVisibleCompanyIds) หรือ none ที่ยังอาจมีบริษัทของตัวเองผ่าน owner_user_id
  if (scope.mode === "platform") {
    return denied("เส้นทางบัญชีนี้ไม่ใช้ Platform Scope — โปรดใช้เส้นทางผู้ดูแลระบบเดิม");
  }
  const effectiveScope: DataScope = { ...scope, profileId: canonicalProfileId };

  const db = supabaseAdmin();

  // ── ขอบเขตบริษัทของบัญชีนี้ (กลไกเดิม) ──────────────────────────────────
  let visibleCompanyIds: Set<string>;
  try {
    const ids = await getVisibleCompanyIds(effectiveScope);
    // getVisibleCompanyIds คืน null เฉพาะ platform — ที่นี่ปฏิเสธ null ทุกกรณี
    if (ids === null) return denied("ไม่มีสิทธิ์อ่านข้อมูลการเงินของบัญชีนี้");
    visibleCompanyIds = ids;
  } catch {
    return denied("อ่านขอบเขตข้อมูลของบัญชีนี้ไม่ได้");
  }
  if (visibleCompanyIds.size === 0) {
    // ไม่มีบริษัทของบัญชีนี้เลย: คืนผลว่างที่ซื่อตรง ไม่ใช่ยอดทั้งระบบ
    return denied("บัญชีนี้ไม่มีข้อมูลการเงินของตนเองในขอบเขตที่ได้รับสิทธิ์");
  }
  const companyList = [...visibleCompanyIds];
  const { data: compRows } = await db.from("companies").select("id, name").in("id", companyList);
  const companyName = new Map((compRows ?? []).map((c: {id:string;name?:unknown}) => [String(c.id), String(c.name ?? c.id)]));

  // ── เอกสารของบัญชีนี้: เจ้าของเอกสาร (owner_user_id) = canonical profile ──
  const [invRes, sdRes] = await Promise.all([
    db.from("invoices").select("id").eq("owner_user_id", canonicalProfileId),
    db.from("standalone_documents").select("id").eq("owner_user_id", canonicalProfileId),
  ]);
  if (invRes.error || sdRes.error) return denied("อ่านข้อมูลการเงินของบัญชีนี้ไม่ได้");
  const ownInvoiceIds = new Set((invRes.data ?? []).map((r: { id: string }) => String(r.id)));
  const ownStandaloneIds = new Set((sdRes.data ?? []).map((r: { id: string }) => String(r.id)));
  const ownDocumentIds = new Set([...ownInvoiceIds, ...ownStandaloneIds]);

  // ── รายได้/ภาษีจาก document_canonical ของเอกสารตัวเอง + บริษัทที่เห็นได้ ──
  const { data: canonRows, error: canonErr } = await db
    .from("document_canonical")
    .select(
      "document_kind, document_id, document_no, document_type, document_status, issue_date, customer_company_id, subtotal, vat_amount, gross_amount, total_amount, wht_amount, net_payable, paid_amount,data_completeness",
    )
    .in("customer_company_id", companyList);
  if (canonErr) return denied("อ่านข้อมูลการเงินของบัญชีนี้ไม่ได้");

  const ownCanonRaw = (canonRows ?? []).filter(
    (d: { document_id?: unknown }) => ownDocumentIds.has(String(d.document_id ?? "")),
  );
  // ตรวจนับซ้ำ: document_id เดียวกันนับครั้งเดียว (แถวล่าสุดตามลำดับที่อ่าน)
  const canonById = new Map<string, (typeof ownCanonRaw)[number]>();
  let duplicatesExcluded = 0;
  for (const d of ownCanonRaw) {
    const key = String(d.document_id ?? "");
    if (!key) continue;
    if (canonById.has(key)) duplicatesExcluded += 1;
    canonById.set(key, d);
  }
  const ownCanon = [...canonById.values()];
  const canonicalDocs = ownCanon.filter(
    (d: { document_status?: unknown; document_type?: unknown }) =>
      !["VOID", "void"].includes(String(d.document_status ?? "")) && d.document_type !== "quotation",
  );

  const revenueByMonth = new Map<string, number>();
  for (const d of canonicalDocs) {
    const k = monthKey(d.issue_date as string | null);
    const gross = Number(d.gross_amount ?? d.total_amount ?? 0);
    revenueByMonth.set(k, (revenueByMonth.get(k) ?? 0) + gross);
  }

  // ── เงินรับที่จัดสรรแล้ว: เฉพาะ allocation ของเอกสารบัญชีนี้ ─────────────
  const { data: allocRows, error: allocErr } = await db
    .from("payment_allocations")
    .select("id, amount, allocated_at, invoice_id, standalone_document_id");
  if (allocErr) return denied("อ่านข้อมูลการเงินของบัญชีนี้ไม่ได้");
  const allocById = new Map<string, NonNullable<typeof allocRows>[number]>();
  for (const a of allocRows ?? []) { const k=String(a.id??""); if(k&&allocById.has(k)) duplicatesExcluded+=1; else if(k) allocById.set(k,a); }
  const ownAllocs = [...allocById.values()].filter(
    (a: { invoice_id?: unknown; standalone_document_id?: unknown }) =>
      (a.invoice_id ? ownInvoiceIds.has(String(a.invoice_id)) : false) ||
      (a.standalone_document_id ? ownStandaloneIds.has(String(a.standalone_document_id)) : false),
  );
  const paymentsByMonth = new Map<string, number>();
  for (const a of ownAllocs) {
    const k = monthKey(a.allocated_at as string | null);
    paymentsByMonth.set(k, (paymentsByMonth.get(k) ?? 0) + Number(a.amount ?? 0));
  }
  const totalPaymentsAllocated = round2(ownAllocs.reduce((s: number, a: { amount?: unknown }) => s + Number(a.amount ?? 0), 0));

  // ── สลิปของบริษัทที่เห็นได้ + ค่าใช้จ่ายที่โยงผ่านสลิปเหล่านั้น ─────────────
  const { data: receiptRows, error: receiptErr } = await db
    .from("receipt_documents")
    .select("id, amount, document_date, document_type, status, customer_company_id")
    .in("customer_company_id", companyList);
  if (receiptErr) return denied("อ่านข้อมูลการเงินของบัญชีนี้ไม่ได้");
  const receiptById = new Map<string, NonNullable<typeof receiptRows>[number]>();
  for (const r of receiptRows ?? []) { const k=String(r.id??""); if(k&&receiptById.has(k)) duplicatesExcluded+=1; else if(k) receiptById.set(k,r); }
  const ownReceipts = [...receiptById.values()];
  const ownReceiptIds = new Set(ownReceipts.map((r: { id: string }) => String(r.id)));

  const fuelBillsByMonth = new Map<string, number>();
  let unconfirmedEvidenceTotal = 0;
  let unconfirmedEvidenceCount = 0;
  for (const r of ownReceipts) {
    const k = monthKey(r.document_date as string | null);
    if (r.document_type === "fuel_bill") {
      fuelBillsByMonth.set(k, (fuelBillsByMonth.get(k) ?? 0) + Number(r.amount ?? 0));
    }
    if (["transfer_slip", "payment_advice"].includes(String(r.document_type)) && r.status !== "confirmed") {
      unconfirmedEvidenceTotal += Number(r.amount ?? 0);
      unconfirmedEvidenceCount += 1;
    }
  }

  const { data: expenseRows, error: expenseErr } = await db
    .from("company_expenses")
    .select("id, document_type, vendor_name, amount, amount_pre_vat, vat_amount, expense_date, receipt_document_id");
  if (expenseErr) return denied("อ่านข้อมูลการเงินของบัญชีนี้ไม่ได้");
  // รวมเฉพาะค่าใช้จ่ายที่โยงกับสลิปของบริษัทที่เห็นได้จริงเท่านั้น
  const expenseById = new Map<string, NonNullable<typeof expenseRows>[number]>();
  for (const e of expenseRows ?? []) { const k=String((e as {id?:unknown}).id??""); if(k&&expenseById.has(k)) duplicatesExcluded+=1; else if(k) expenseById.set(k,e); }
  const ownExpenses = [...expenseById.values()].filter(
    (e: { receipt_document_id?: unknown }) => e.receipt_document_id && ownReceiptIds.has(String(e.receipt_document_id)),
  );
  const expenseByCategory = new Map<string, number>();
  let expenseVatInput = 0;
  for (const e of ownExpenses) {
    const base = e.amount_pre_vat !== null && e.amount_pre_vat !== undefined ? Number(e.amount_pre_vat) : Number(e.amount ?? 0);
    const cat = String(e.document_type ?? "อื่นๆ");
    expenseByCategory.set(cat, (expenseByCategory.get(cat) ?? 0) + base);
    expenseVatInput += Number(e.vat_amount ?? 0);
  }
  const totalCompanyExpenses = round2(ownExpenses.reduce(
    (s: number, e: { amount_pre_vat?: unknown; amount?: unknown }) =>
      s + (e.amount_pre_vat !== null && e.amount_pre_vat !== undefined ? Number(e.amount_pre_vat) : Number(e.amount ?? 0)),
    0,
  ));

  // ── หนี้คงเหลือของบริษัทที่เห็นได้ (ledger projection เดิม ไม่คำนวณใหม่) ──
  const { data: debtRows, error: debtErr } = await db
    .from("company_debt_current")
    .select("company_id, ledger_outstanding")
    .in("company_id", companyList);
  if (debtErr) return denied("อ่านข้อมูลการเงินของบัญชีนี้ไม่ได้");
  const debtByCompany = new Map<string, number>();
  let incompleteDebt = false;
  for (const d of debtRows ?? []) { const k=String(d.company_id??""); if(!k) continue; if (d.ledger_outstanding === null || d.ledger_outstanding === undefined) { incompleteDebt = true; continue; } if(debtByCompany.has(k)) duplicatesExcluded+=1; debtByCompany.set(k, Number(d.ledger_outstanding)); }
  if (incompleteDebt) return denied("ข้อมูลหนี้ไม่ครบถ้วน");
  const totalOutstandingDebt = round2([...debtByCompany.values()].reduce((s,a)=>s+a,0));
  const hasDebtRows = debtByCompany.size > 0;

  // ── ประกอบ months/totals แบบเดียวกับ finance-summary เดิม ────────────────
  const allMonths = [...new Set([...revenueByMonth.keys(), ...paymentsByMonth.keys(), ...fuelBillsByMonth.keys()])]
    .filter((m) => m !== "unknown")
    .sort();
  const months = allMonths.map((m) => {
    const payments = round2(paymentsByMonth.get(m) ?? 0);
    return {
      month: m,
      revenue_documented: round2(revenueByMonth.get(m) ?? 0),
      payments_allocated: payments,
      payments_received_verified: payments,
      fuel_bills: round2(fuelBillsByMonth.get(m) ?? 0),
    };
  });
  const totalRevenueDocumented = round2(months.reduce((s, m) => s + m.revenue_documented, 0));
  const totalFuelBills = round2(months.reduce((s, m) => s + m.fuel_bills, 0));
  const sumCanon = (pick: (d: Record<string, unknown>) => unknown) =>
    round2(canonicalDocs.reduce((s: number, d: Record<string, unknown>) => s + Number(pick(d) ?? 0), 0));

  const statements = buildFinancialStatements({
    revenueDocumented: totalRevenueDocumented,
    paymentsReceivedVerified: totalPaymentsAllocated,
    fuelBills: totalFuelBills,
    outstandingDebt: totalOutstandingDebt,
    unverifiedTransferSlips: round2(unconfirmedEvidenceTotal),
    companyExpenses: totalCompanyExpenses,
    receivablesKnown: hasDebtRows ? totalOutstandingDebt : null,
    cashInKnown: ownAllocs.length > 0,
    cashOutKnown: ownExpenses.length > 0,
    sourceCounts: { revenue: canonicalDocs.length, payments: ownAllocs.length, expenses: ownExpenses.length, debt: debtByCompany.size, slips: ownReceipts.length },
  });

  const month = localMonth();
  const m = months.find((x) => x.month === month);
  const summary: ResultField[] = [];
  const push = (id: string, label: string, v: number | null | undefined) => {
    // ไม่พบข้อมูลต้นทาง = แสดง "ไม่พบข้อมูล" ห้ามแสดงเป็น 0
    summary.push({ id, label, value: v === null || v === undefined ? "ไม่พบข้อมูล" : fmt(v) });
  };
  if (m) {
    push("m1", `รายได้เดือนนี้ (${month})`, canonicalDocs.some((d)=>String(d.issue_date??"").startsWith(month)) ? m.revenue_documented : null);
    push("m2", "รับชำระเดือนนี้ (จัดสรรแล้ว)", paymentsByMonth.has(month) ? m.payments_allocated : null);
    push("m3", "ค่าน้ำมันเดือนนี้", fuelBillsByMonth.has(month) ? m.fuel_bills : null);
  }
  push("t1", "VAT ขาย (ของบัญชีนี้)", canonicalDocs.length ? sumCanon((d) => d.vat_amount) : null);
  push("t2", "WHT ขาย (ของบัญชีนี้)", canonicalDocs.length ? sumCanon((d) => d.wht_amount) : null);
  push("t3", "VAT ซื้อ (ของบัญชีนี้)", ownExpenses.length ? round2(expenseVatInput) : null);
  push("t4", "หนี้ค้างชำระรวมของบัญชีนี้ (ledger)", hasDebtRows ? totalOutstandingDebt : null);
  push("c1", "เงินสดรับที่ยืนยันแล้ว (cash_in_verified)", statements.cash_basis.cash_in_verified);
  push("c2", "เงินสดจ่ายที่บันทึกแล้ว (cash_out_recorded)", statements.cash_basis.cash_out_recorded);
  push("c3", "เงินสดสุทธิเคลื่อนไหว (net_cash_movement)", statements.cash_basis.net_cash_movement);
  push("c4", "เงินสดที่ยืนยันในงบฐานะการเงิน (cash_verified)", statements.statement_of_financial_position.cash_verified);
  push("c5", "ลูกหนี้/ยอดค้างรับที่ทราบ (receivables_known)", statements.statement_of_financial_position.receivables_known);
  summary.push({
    id: "c6",
    label: "ข้อจำกัดงบฐานะการเงิน",
    value: statements.statement_of_financial_position.data_gap_note,
  });
  summary.push({
    id: "s1",
    label: "ขอบเขตข้อมูล",
    value: `เฉพาะข้อมูลของบัญชีนี้ (${ownDocumentIds.size} เอกสาร, ${companyList.length} บริษัทที่ได้รับสิทธิ์) — ไม่ใช่ยอดทั้งระบบ`,
  });

  const pos = statements.statement_of_financial_position;
  const notes = [
    `หลักฐานต้นทาง: document_canonical ${canonicalDocs.length} เอกสาร (นับซ้ำออก ${duplicatesExcluded} รายการ), payment_allocations ${ownAllocs.length} รายการ, company_expenses ที่โยงสลิปในขอบเขต ${ownExpenses.length} รายการ, receipt_documents ${ownReceipts.length} ฉบับ, company_debt_current ${debtByCompany.size} บริษัท`,
    "payment_allocations — แถวการจัดสรรคือความจริง; payment_verified เป็นเพียงสถานะ/หลักฐาน ไม่ถูกนับเป็นเงิน",
    "ค่าใช้จ่ายรวมเฉพาะรายการที่โยงกับสลิปของบริษัทในขอบเขตของบัญชีนี้ รายการที่ไม่มีบริษัทผูกอยู่ถูกตัดออก",
    pos.complete ? "งบการเงินฉบับนี้มีองค์ประกอบครบจากข้อมูลต้นทางในขอบเขตของบัญชีนี้" : `ยังไม่ถือว่างบการเงินสมบูรณ์ — ขาด: ${pos.missing_components.join(", ")}`,
    pos.data_gap_note,
  ];

  // ตารางเดือนนี้: แถวจากเอกสารของบัญชีนี้เท่านั้น (ไม่ proxy /api/admin/documents)
  const tableRows = [...canonicalDocs]
    .filter((d: { issue_date?: unknown }) => String(d.issue_date ?? "").startsWith(month))
    .sort((a,b)=>String(b.issue_date??"").localeCompare(String(a.issue_date??"")))
    .slice(0, 50)
    .map((d: Record<string, unknown>) => [
      String(d.issue_date ?? "—").slice(0,10),
      companyName.get(String(d.customer_company_id ?? "")) ?? String(d.customer_company_id ?? "—"),
      String(d.document_no ?? "—"),
      fmt(Number(d.subtotal ?? 0)),
      fmt(Number(d.vat_amount ?? 0)),
      fmt(Number(d.wht_amount ?? 0)),
      fmt(Number(d.net_payable ?? d.total_amount ?? 0)),
      fmt(Number(d.paid_amount ?? 0)),
      "—",
    ]);

  void expenseByCategory;
  void unconfirmedEvidenceCount;
  return {
    kind: "ok",
    result: {
      type: "finance_summary",
      title: `สรุปการเงินของบัญชีนี้ เดือน ${month}`,
      summary,
      notes,
      table: {
        columns: [
          { key: "d1", label: "วันที่" },
          { key: "d2", label: "บริษัท/รายการ" },
          { key: "d3", label: "เลขเอกสาร" },
          { key: "d4", label: "ก่อน VAT" },
          { key: "d5", label: "VAT" },
          { key: "d6", label: "WHT" },
          { key: "d7", label: "ยอดสุทธิ" },
          { key: "d8", label: "ชำระแล้ว" },
          { key: "d9", label: "คงเหลือ" },
        ],
        rows: tableRows,
      },
    },
  };
}
