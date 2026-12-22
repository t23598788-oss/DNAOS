"use client"

import { useCallback, useEffect, useState } from "react"

// BankStatementTab (DNAOS-FINANCE-001 — bank_statement_only)
// Display real bank_statement_transactions from GET /api/admin/finance/bank-statements
// Reads under RLS via the user-scoped API route.

interface Row {
  id: string
  account_number: string | null
  transaction_date: string | null
  transaction_time: string | null
  kind: string | null
  amount: number
  balance_after: number | null
  channel: string | null
  description: string | null
  matched_receipt_document_id: string | null
  created_at: string | null
}

const thb = (n: number) =>
  n.toLocaleString("th-TH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

const KIND_LABEL: Record<string, string> = {
  "รับโอนเงิน": "รับโอน",
  "โอนเงิน": "โอนออก",
  "ชำระเงิน": "ชำระ",
  "ฝากเงินสด": "ฝากสด",
  "โอนเข้า": "โอนเข้า",
  "ถอนเงิน": "ถอน",
}

const CHANNEL_LABEL: Record<string, string> = {
  "K PLUS": "K PLUS",
  "K BIZ": "K BIZ",
  "Internet/Mobile KTB": "KTB Mobile",
  "CDM RCM": "CDM",
}

const inputCls = "text-sm border border-stone-300 rounded-lg px-3 py-2 bg-white"
const labelCls = "block text-xs font-medium text-stone-600 mb-1"

export default function BankStatementTab() {
  const [rows, setRows] = useState<Row[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const [channel, setChannel] = useState("")

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    const params = new URLSearchParams()
    if (dateFrom) params.set("date_from", dateFrom)
    if (dateTo) params.set("date_to", dateTo)
    if (channel) params.set("channel", channel)
    const res = await fetch(`/api/admin/finance/bank-statements?${params}`).catch(
      () => null
    )
    if (!res || !res.ok) {
      setError("โหลดรายการธนาคารไม่สำเร็จ — ธนาคารขึ้นชื่อว่าบางครั้งผิดพลาด...")
      setRows([])
    } else {
      setRows((await res.json()).items ?? [])
    }
    setLoading(false)
  }, [dateFrom, dateTo, channel])

  useEffect(() => {
    load()
  }, [load])

  return (
    <div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        <div>
          <label className={labelCls}>ช่องทางธนาคาร</label>
          <select
            className={`${inputCls} w-full`}
            value={channel}
            onChange={(e) => setChannel(e.target.value)}
          >
            <option value="">ทั้งหมด</option>
            <option value="K PLUS">K PLUS</option>
            <option value="K BIZ">K BIZ</option>
            <option value="Internet/Mobile KTB">KTB Mobile</option>
            <option value="CDM RCM">CDM</option>
          </select>
        </div>
        <div>
          <label className={labelCls}>จากวันที่</label>
          <input
            type="date"
            className={`${inputCls} w-full`}
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
          />
        </div>
        <div>
          <label className={labelCls}>ถึงวันที่</label>
          <input
            type="date"
            className={`${inputCls} w-full`}
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
          />
        </div>
        <div>
          <label className={labelCls}>รวมยอด</label>
          <div className="text-sm font-semibold text-stone-800 bg-stone-50 border border-stone-200 rounded-lg px-3 py-2">
            {rows.reduce((s, r) => s + r.amount, 0).toLocaleString("th-TH", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })} ฿
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
          {error}
        </div>
      )}
      {loading && <div className="text-sm text-stone-400">กำลังโหลด...</div>}

      {!loading && (
        <div className="border border-stone-200 rounded-lg divide-y divide-stone-100 bg-white overflow-x-auto">
          {rows.length === 0 && (
            <div className="px-3 py-4 text-sm text-stone-400">
              ไม่มีรายการในระยะนี้
            </div>
          )}
          {rows.map((r) => (
            <div
              key={r.id}
              className="flex items-center justify-between gap-3 px-3 py-2 text-sm min-w-0"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={`text-xs px-1.5 py-0.5 rounded whitespace-nowrap ${
                    r.amount >= 0
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-rose-50 text-rose-700"
                  }`}
                >
                  {r.amount >= 0 ? "เข้า" : "ออก"}
                </span>
                <span className="text-xs text-stone-500 whitespace-nowrap">
                  {r.transaction_date ?? "-"}
                </span>
                <span className="text-stone-800 truncate">
                  {r.description ?? "(ไม่ระบุรายละเอียด)"}
                </span>
                <span className="text-xs text-stone-400 whitespace-nowrap">
                  {KIND_LABEL[r.kind ?? ""] ?? r.kind ?? "-"}
                </span>
                <span className="text-xs text-stone-400 whitespace-nowrap">
                  · {CHANNEL_LABEL[r.channel ?? ""] ?? r.channel ?? "-"}
                </span>
                {r.matched_receipt_document_id && (
                  <span className="text-xs text-emerald-600 whitespace-nowrap">
                    · จับคู่ใบเสร็จ
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {r.balance_after != null && (
                  <span className="text-xs text-stone-400">
                    ยอดคงเหลือ {thb(r.balance_after)} ฿
                  </span>
                )}
                <div
                  className={`font-semibold whitespace-nowrap ${
                    r.amount >= 0 ? "text-emerald-700" : "text-rose-700"
                  }`}
                >
                  {r.amount >= 0 ? "+" : ""}
                  {thb(Math.abs(r.amount))} ฿
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
