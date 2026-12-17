export interface FinanceStatementInputs {
  revenueDocumented: number
  paymentsReceivedVerified: number
  fuelBills: number
  outstandingDebt: number
  unverifiedTransferSlips: number
  companyExpenses: number
  /**
   * Strict/evidence mode (Workspace account finance, owner 2026-12-09):
   * caller passes derived-known flags from rows actually read under scope.
   * - receivablesKnown: ยอดลูกหนี้/ค้างรับจาก ledger จริง (debt) หรือ null
   *   เมื่อไม่พบแถวต้นทาง — ห้าม derive จาก revenue-payments
   * - cashInKnown / cashOutKnown: มีแถวต้นทางจริงหรือไม่ — ไม่พบ = null
   *   (แสดง “ไม่พบข้อมูล”) ห้ามแสดงเป็น 0
   * เมื่อไม่ส่ง flags เหล่านี้ engine ใช้พฤติกรรมเดิมทุกประการ (admin route เดิม)
   */
  receivablesKnown?: number | null
  cashInKnown?: boolean
  cashOutKnown?: boolean
  /** จำนวนแถวต้นทางที่อ่านได้จริงต่อแหล่ง — ใช้ตัดสิน completeness */
  sourceCounts?: Partial<
    Record<"revenue" | "payments" | "expenses" | "debt" | "slips", number>
  >
  liabilityKnown?: number | null
  equityKnown?: number | null
}

export interface FinancialStatements {
  profit_and_loss: {
    revenue_documented: number
    expenses_recorded: number | null
    gross_cash_margin: number | null
    net_document_margin: number | null
  }
  statement_of_financial_position: {
    cash_verified: number | null
    receivables_known: number | null
    pending_verification_assets: number | null
    liabilities_known: number | null
    equity_known: number | null
    data_gap_note: string
    /** true เฉพาะเมื่อองค์ประกอบครบจริงจากแถวต้นทาง — ห้ามเรียกสมบูรณ์เมื่อขาด */
    complete: boolean
    missing_components: string[]
  }
  cash_basis: {
    cash_in_verified: number | null
    cash_out_recorded: number | null
    net_cash_movement: number | null
  }
  duplicates_excluded: number
}

function money(value: number): number {
  return Math.round(Number(value || 0) * 100) / 100
}

export function buildFinancialStatements(input: FinanceStatementInputs): FinancialStatements {
  const strict = input.receivablesKnown !== undefined || input.cashInKnown !== undefined || input.cashOutKnown !== undefined || input.sourceCounts !== undefined
  const revenueDocumented = money(input.revenueDocumented)
  const paymentsReceivedVerified = money(input.paymentsReceivedVerified)
  const fuelBills = money(input.fuelBills)
  const outstandingDebt = money(input.outstandingDebt)
  const unverifiedTransferSlips = money(input.unverifiedTransferSlips)
  const companyExpenses = money(input.companyExpenses)

  if (strict) {
    const counts = input.sourceCounts ?? {}
    const has = (k: keyof NonNullable<FinanceStatementInputs["sourceCounts"]>) => typeof counts[k] === "number" && (counts[k] as number) > 0
    const cashInKnown = input.cashInKnown ?? has("payments")
    const cashOutKnown = input.cashOutKnown ?? has("expenses")
    const expensesRecorded: number | null = cashOutKnown ? companyExpenses : null
    const cashIn: number | null = cashInKnown ? paymentsReceivedVerified : null
    const cashOut: number | null = cashOutKnown ? companyExpenses : null
    const netMovement: number | null = cashIn === null || cashOut === null ? null : money(cashIn - cashOut)
    const receivablesKnown: number | null = input.receivablesKnown !== undefined ? input.receivablesKnown : (has("debt") ? outstandingDebt : null)
    const liabilitiesKnown: number | null = input.liabilityKnown ?? null
    const equityKnown: number | null = input.equityKnown ?? null
    const missing: string[] = []
    if (!has("revenue")) missing.push("รายได้จากเอกสาร")
    if (cashIn === null) missing.push("เงินรับที่จัดสรรแล้ว")
    if (cashOut === null) missing.push("ค่าใช้จ่ายที่บันทึกจากสลิปในขอบเขต")
    if (receivablesKnown === null) missing.push("ลูกหนี้/ยอดค้างรับจาก ledger")
    if (liabilitiesKnown === null) missing.push("หนี้สิน")
    if (equityKnown === null) missing.push("ทุน/ส่วนของผู้ถือหุ้น")
    if (!has("slips")) missing.push("สลิป/หลักฐานการชำระ")
    const complete = missing.length === 0
    return {
      profit_and_loss: {
        revenue_documented: revenueDocumented,
        expenses_recorded: expensesRecorded,
        gross_cash_margin: cashIn === null || expensesRecorded === null ? null : money(cashIn - expensesRecorded),
        net_document_margin: expensesRecorded === null ? null : money(revenueDocumented - expensesRecorded),
      },
      statement_of_financial_position: {
        cash_verified: cashIn,
        receivables_known: receivablesKnown,
        pending_verification_assets: has("slips") ? unverifiedTransferSlips : null,
        liabilities_known: liabilitiesKnown,
        equity_known: equityKnown,
        data_gap_note: complete
          ? "องค์ประกอบครบจากข้อมูลต้นทางในขอบเขตของบัญชีนี้"
          : `ยังไม่ครบ: ขาด ${missing.join(", ")} — ไม่ถือว่างบการเงินสมบูรณ์`,
        complete,
        missing_components: missing,
      },
      cash_basis: {
        cash_in_verified: cashIn,
        cash_out_recorded: cashOut,
        net_cash_movement: netMovement,
      },
      duplicates_excluded: 0,
    }
  }

  const expensesRecorded = companyExpenses > 0 ? companyExpenses : fuelBills
  const receivablesKnown = outstandingDebt > 0
    ? outstandingDebt
    : Math.max(0, revenueDocumented - paymentsReceivedVerified)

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
      complete: false,
      missing_components: ["หนี้สิน", "ทุน/ส่วนของผู้ถือหุ้น"],
    },
    cash_basis: {
      cash_in_verified: paymentsReceivedVerified,
      cash_out_recorded: money(expensesRecorded),
      net_cash_movement: money(paymentsReceivedVerified - expensesRecorded),
    },
    duplicates_excluded: 0,
  }
}
