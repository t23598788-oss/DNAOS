/** Account Operations — operational business type (moved from Account Settings). */

'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

const LABELS: Record<string, string> = {
  MANUFACTURER: 'ผู้ผลิต',
  WAREHOUSE_OWNER: 'เจ้าของคลังสินค้า',
  RESELLER: 'ผู้ค้าส่ง/ผู้ค้าปลีก',
  SERVICE_PROVIDER: 'ผู้ให้บริการ',
  LOGISTICS_PROVIDER: 'ผู้ให้บริการขนส่ง',
  OTHER: 'อื่น ๆ',
}

export default function AccountOperationsPage() {
  const [companyId, setCompanyId] = useState<string | null>(null)
  const [operationType, setOperationType] = useState('')
  const [options, setOptions] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    fetch('/api/account/operations', { cache: 'no-store' })
      .then(async (res) => {
        const json = await res.json().catch(() => ({}))
        if (cancelled) return
        if (!res.ok || !json.ok) {
          setError('อ่านข้อมูล Operations ของบัญชีนี้ไม่ได้')
          return
        }
        setCompanyId(json.company_id ?? null)
        setOperationType(json.operation_type ?? '')
        setOptions(Array.isArray(json.options) ? json.options : [])
      })
      .catch(() => { if (!cancelled) setError('เชื่อมต่อข้อมูล Operations ไม่ได้') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    if (!companyId || !operationType) { setError('กรุณาเลือกประเภทกิจการ'); return }
    setSaving(true)
    try {
      const res = await fetch('/api/account/operations', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ company_id: companyId, operation_type: operationType }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok || !json.ok) {
        setError('บันทึกประเภทกิจการไม่สำเร็จ')
        return
      }
      setOperationType(json.operation_type ?? operationType)
      setSuccess('บันทึกประเภทกิจการเรียบร้อยแล้ว')
    } catch {
      setError('บันทึกประเภทกิจการไม่สำเร็จ')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className='min-h-screen bg-[#FFFFFF] py-6 px-4'>
      <div className='max-w-[794px] mx-auto'>
        <Link href='/account/settings' className='text-sm text-[#111111] underline underline-offset-4'>ย้อนกลับ Account Settings</Link>
        <div className='mt-4 bg-[#FFFFFF] border border-[#CCCCCC] px-8 py-8'>
          <h1 className='text-xl font-bold text-[#111111] border-b-2 border-[#CCCCCC] pb-2'>Operations</h1>
          <p className='text-xs text-[#757575] mt-2'>ประเภทกิจการเชิงปฏิบัติการของบริษัท — แยกจาก Company Legal Identity</p>

          {loading ? (
            <p className='text-sm text-[#757575] mt-6'>กำลังโหลด...</p>
          ) : (
            <form onSubmit={save} className='space-y-4 mt-6'>
              <div>
                <label className='block text-xs font-semibold text-[#111111] mb-1.5'>ประเภทกิจการ</label>
                <select
                  value={operationType}
                  onChange={(e) => setOperationType(e.target.value)}
                  disabled={saving || !companyId}
                  className='w-full text-[14px] border border-[#CCCCCC] rounded px-3 py-2 bg-[#FFFFFF] text-[#111111] disabled:opacity-50'
                >
                  <option value=''>เลือกประเภทกิจการ</option>
                  {options.map((value) => (
                    <option key={value} value={value}>{LABELS[value] ?? value}</option>
                  ))}
                </select>
              </div>
              {error && <div className='text-xs text-red-700 bg-red-50 border border-red-100 rounded-lg px-3 py-2'>{error}</div>}
              {success && <div className='text-xs text-emerald-800 bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2'>{success}</div>}
              <button
                type='submit'
                disabled={saving || !companyId}
                className='w-full py-3 rounded-lg bg-black text-white text-sm font-semibold disabled:opacity-40'
              >
                {saving ? 'กำลังบันทึก...' : 'บันทึกประเภทกิจการ'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
