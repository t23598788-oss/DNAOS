"use client"

import { useEffect, useState } from "react"
import Link from "next/link"

type ResultField = { id: string; label: string; value: string }
type FinanceSummary = {
  type: "finance_summary"
  title: string
  summary: ResultField[]
  notes: string[]
  table: { columns: { key: string; label: string }[]; rows: string[][] }
}
type ApiOk = { ok: true; financeSummary: FinanceSummary; scopeMode: string; generatedAt: string }
type ApiErr = { ok: false; error?: string; message?: string; code?: string }

/**
 * /account/finance — การเงินของบัญชีนี้เอง (VR-003888)
 * อ่านจาก /api/account/finance (requireAuth ANY_AUTHENTICATED + accountFinanceResult เดิม)
 * บัญชีรับเงินย้ายมาจาก Account Settings แล้ว (companies.bank_name/bank_account_no)
 */
export default function AccountFinancePage() {
  const [state, setState] = useState<
    | { kind: "loading" }
    | { kind: "ok"; data: ApiOk }
    | { kind: "error"; message: string }
  >({ kind: "loading" })

  const [bankCompanyId, setBankCompanyId] = useState<string | null>(null)
  const [bankName, setBankName] = useState("")
  const [accountNumber, setAccountNumber] = useState("")
  const [bankLoading, setBankLoading] = useState(true)
  const [bankSaving, setBankSaving] = useState(false)
  const [bankError, setBankError] = useState<string | null>(null)
  const [bankSuccess, setBankSuccess] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    fetch("/api/account/finance", { credentials: "same-origin", cache: "no-store" })
      .then(async (res) => {
        const body = (await res.json().catch(() => null)) as ApiOk | ApiErr | null
        if (cancelled) return
        if (res.ok && body && body.ok === true) {
          setState({ kind: "ok", data: body })
        } else {
          const msg =
            (body && "message" in body && body.message) ||
            (body && "error" in body && body.error) ||
            `อ่านข้อมูลการเงินของบัญชีนี้ไม่ได้ (HTTP ${res.status})`
          setState({ kind: "error", message: String(msg) })
        }
      })
      .catch(() => {
        if (!cancelled) setState({ kind: "error", message: "เชื่อมต่อข้อมูลการเงินของบัญชีนี้ไม่ได้" })
      })
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    let cancelled = false
    fetch("/api/account/finance/bank-account", { cache: "no-store" })
      .then(async (res) => {
        const body = await res.json().catch(() => ({}))
        if (cancelled) return
        if (res.ok && body.ok) {
          setBankCompanyId(body.company_id ?? null)
          setBankName(body.bank_name ?? "")
          setAccountNumber(body.bank_account_no ?? "")
        } else {
          setBankError("อ่านข้อมูลบัญชีรับเงินของบัญชีนี้ไม่ได้")
        }
      })
      .catch(() => { if (!cancelled) setBankError("เชื่อมต่อข้อมูลบัญชีรับเงินไม่ได้") })
      .finally(() => { if (!cancelled) setBankLoading(false) })
    return () => { cancelled = true }
  }, [])

  async function saveBankAccount(e: React.FormEvent) {
    e.preventDefault()
    setBankError(null)
    setBankSuccess(null)
    if (!bankCompanyId) { setBankError("ไม่พบบริษัทสำหรับบันทึกบัญชีรับเงิน"); return }
    setBankSaving(true)
    try {
      const res = await fetch("/api/account/finance/bank-account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ company_id: bankCompanyId, bankName, accountNumber }),
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok || !body.ok) {
        setBankError("บันทึกบัญชีรับเงินไม่สำเร็จ — กรุณาตรวจสอบชื่อธนาคารและเลขที่บัญชี")
        return
      }
      setBankName(body.bank_name ?? bankName)
      setAccountNumber(body.bank_account_no ?? accountNumber)
      setBankSuccess("บันทึกบัญชีรับเงินเรียบร้อยแล้ว")
    } catch {
      setBankError("บันทึกบัญชีรับเงินไม่สำเร็จ")
    } finally {
      setBankSaving(false)
    }
  }

  const bankForm = (
    <section className="border border-stone-200 rounded-xl p-4 space-y-3">
      <div>
        <h2 className="text-sm font-bold text-stone-900">บัญชีรับเงินหลัก</h2>
        <p className="text-xs text-stone-500 mt-1">ย้ายมาจาก Account Settings — เก็บใน companies.bank_name และ bank_account_no</p>
      </div>
      {bankLoading ? (
        <p className="text-xs text-stone-500">กำลังโหลด...</p>
      ) : (
        <form onSubmit={saveBankAccount} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">ชื่อธนาคาร</label>
              <input
                type="text"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                disabled={bankSaving || !bankCompanyId}
                className="w-full text-sm border border-stone-300 rounded px-3 py-2 disabled:opacity-50"
                placeholder="ชื่อธนาคาร"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">เลขที่บัญชี</label>
              <input
                type="text"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                disabled={bankSaving || !bankCompanyId}
                className="w-full text-sm border border-stone-300 rounded px-3 py-2 disabled:opacity-50"
                placeholder="0xx-x-xxxxx-x"
              />
            </div>
          </div>
          {bankError && <div className="text-xs text-red-700 bg-red-50 border border-red-100 rounded px-3 py-2">{bankError}</div>}
          {bankSuccess && <div className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-100 rounded px-3 py-2">{bankSuccess}</div>}
          <button type="submit" disabled={bankSaving || !bankCompanyId} className="px-4 py-2 rounded-lg bg-black text-white text-xs font-semibold disabled:opacity-40">
            {bankSaving ? "กำลังบันทึก..." : "บันทึกบัญชีรับเงิน"}
          </button>
        </form>
      )}
    </section>
  )

  if (state.kind === "loading") {
    return (
      <div className="p-6 max-w-5xl space-y-6">
        {bankForm}
        <div className="text-sm text-stone-500">กำลังอ่านข้อมูลการเงินของบัญชีนี้…</div>
      </div>
    )
  }
  if (state.kind === "error") {
    return (
      <div className="p-6 max-w-5xl space-y-6">
        {bankForm}
        <div>
          <h1 className="text-lg font-bold text-stone-900">การเงินของบัญชีนี้</h1>
          <p className="mt-3 text-sm text-stone-700">{state.message}</p>
          <p className="mt-2 text-xs text-stone-500">
            ข้อมูลการเงินจะแสดงเฉพาะส่วนที่ผูกกับบัญชีของท่านตามสิทธิ์ที่ได้รับ หากยังไม่มีข้อมูลของบัญชีนี้
            ระบบจะไม่แสดงยอดทั้งระบบแทน
          </p>
        </div>
      </div>
    )
  }

  const fs = state.data.financeSummary
  return (
    <div className="p-6 max-w-5xl space-y-6">
      <div>
        <Link href="/account/settings" className="text-xs text-stone-600 underline underline-offset-4">ย้อนกลับ Account Settings</Link>
        <h1 className="text-lg font-bold text-stone-900 mt-2">{fs.title}</h1>
        <p className="text-xs text-stone-500 mt-1">
          เฉพาะข้อมูลของบัญชีนี้ตามสิทธิ์ · อัปเดต {new Date(state.data.generatedAt).toLocaleString("th-TH")}
        </p>
      </div>

      {bankForm}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {fs.summary.map((f) => (
          <div key={f.id} className="border border-stone-200 rounded-xl p-3">
            <div className="text-[11px] text-stone-400 uppercase tracking-wide">{f.label}</div>
            <div className="text-base font-semibold text-stone-900 mt-1 break-words">{f.value}</div>
          </div>
        ))}
      </div>

      {fs.table.rows.length > 0 && (
        <div className="border border-stone-200 rounded-xl overflow-hidden overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr>
                {fs.table.columns.map((c) => (
                  <th key={c.key} className="text-left px-3 py-2 bg-stone-50 font-medium">{c.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {fs.table.rows.map((row, i) => (
                <tr key={i} className="border-t border-stone-100">
                  {row.map((cell, j) => (
                    <td key={j} className="px-3 py-2">{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ul className="space-y-1">
        {fs.notes.map((n, i) => (
          <li key={i} className="text-xs text-stone-500">· {n}</li>
        ))}
      </ul>
    </div>
  )
}
