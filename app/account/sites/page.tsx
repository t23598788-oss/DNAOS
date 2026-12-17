/** Account Operational Sites — customer_sites (moved from Account Settings). */

'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

interface Location {
  id: string
  label: string
  address: string
  province: string
  district: string
  subdistrict: string
  postalCode: string
  lat: string
  lng: string
}

const EMPTY_LOCATION: Location = {
  id: 'new', label: 'สถานประกอบการ', address: '', province: '', district: '',
  subdistrict: '', postalCode: '', lat: '', lng: '',
}

export default function AccountSitesPage() {
  const [companyId, setCompanyId] = useState<string | null>(null)
  const [locations, setLocations] = useState<Location[]>([])
  const [draft, setDraft] = useState<Location>(EMPTY_LOCATION)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  async function load() {
    const res = await fetch('/api/account/sites', { cache: 'no-store' })
    const json = await res.json().catch(() => ({}))
    if (!res.ok || !json.ok) {
      setError('อ่านข้อมูลสถานประกอบการของบัญชีนี้ไม่ได้')
      return
    }
    setCompanyId(json.company_id ?? null)
    setLocations(Array.isArray(json.locations) ? json.locations.map((site: Record<string, unknown>) => ({
      id: String(site.id ?? ''),
      label: String(site.label ?? ''),
      address: String(site.address ?? ''),
      province: String(site.province ?? ''),
      district: String(site.district ?? ''),
      subdistrict: String(site.subdistrict ?? ''),
      postalCode: String(site.postalCode ?? ''),
      lat: site.lat != null ? String(site.lat) : '',
      lng: site.lng != null ? String(site.lng) : '',
    })) : [])
  }

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        if (!cancelled) await load()
      } catch {
        if (!cancelled) setError('เชื่อมต่อข้อมูลสถานประกอบการไม่ได้')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => { cancelled = true }
  }, [])

  function update(key: keyof Location, value: string) {
    setDraft((prev) => ({ ...prev, [key]: value }))
  }

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    if (!companyId) { setError('ไม่พบบริษัทสำหรับบันทึกสถานประกอบการ'); return }
    setSaving(true)
    try {
      const res = await fetch('/api/account/sites', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          company_id: companyId,
          locations: [{
            label: draft.label,
            address: draft.address,
            province: draft.province,
            district: draft.district,
            subdistrict: draft.subdistrict,
            postalCode: draft.postalCode,
            lat: draft.lat,
            lng: draft.lng,
          }],
        }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok || !json.ok) {
        setError('บันทึกสถานประกอบการไม่สำเร็จ — กรุณากรอกที่อยู่ จังหวัด อำเภอ ตำบล และรหัสไปรษณีย์ให้ครบ')
        return
      }
      setDraft(EMPTY_LOCATION)
      await load()
      setSuccess('บันทึกสถานประกอบการเรียบร้อยแล้ว')
    } catch {
      setError('บันทึกสถานประกอบการไม่สำเร็จ')
    } finally {
      setSaving(false)
    }
  }

  const inputCls = 'w-full text-[14px] border border-[#CCCCCC] rounded px-3 py-2 bg-[#FFFFFF] text-[#111111] disabled:opacity-50'
  const labelCls = 'block text-xs font-semibold text-[#111111] mb-1.5'

  return (
    <div className='min-h-screen bg-[#FFFFFF] py-6 px-4'>
      <div className='max-w-[794px] mx-auto'>
        <Link href='/account/settings' className='text-sm text-[#111111] underline underline-offset-4'>ย้อนกลับ Account Settings</Link>
        <div className='mt-4 bg-[#FFFFFF] border border-[#CCCCCC] px-8 py-8'>
          <h1 className='text-xl font-bold text-[#111111] border-b-2 border-[#CCCCCC] pb-2'>Operational Sites</h1>
          <p className='text-xs text-[#757575] mt-2'>สถานประกอบการของบริษัท — ข้อมูลจาก customer_sites เดิม</p>

          {loading ? (
            <p className='text-sm text-[#757575] mt-6'>กำลังโหลด...</p>
          ) : (
            <div className='space-y-6 mt-6'>
              {locations.length > 0 && (
                <div className='space-y-2'>
                  <h2 className='text-sm font-semibold text-[#111111]'>สถานประกอบการที่บันทึกไว้</h2>
                  <ul className='space-y-2'>
                    {locations.map((site) => (
                      <li key={site.id} className='border border-[#CCCCCC] rounded p-3 text-sm'>
                        <div className='font-semibold text-[#111111]'>{site.label || 'สถานประกอบการ'}</div>
                        <div className='text-xs text-[#757575]'>
                          {site.address} {site.subdistrict} {site.district} {site.province} {site.postalCode}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <form onSubmit={save} className='space-y-3 border-t border-[#CCCCCC] pt-4'>
                <h2 className='text-sm font-semibold text-[#111111]'>เพิ่มหรืออัปเดตสถานประกอบการ</h2>
                <div>
                  <label className={labelCls}>ชื่อสถานประกอบการ</label>
                  <input type='text' value={draft.label} onChange={(e) => update('label', e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>ที่อยู่</label>
                  <input type='text' value={draft.address} onChange={(e) => update('address', e.target.value)} className={inputCls} placeholder='ที่อยู่' />
                </div>
                <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
                  <div>
                    <label className={labelCls}>จังหวัด</label>
                    <input type='text' value={draft.province} onChange={(e) => update('province', e.target.value)} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>อำเภอ/เขต</label>
                    <input type='text' value={draft.district} onChange={(e) => update('district', e.target.value)} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>ตำบล/แขวง</label>
                    <input type='text' value={draft.subdistrict} onChange={(e) => update('subdistrict', e.target.value)} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>รหัสไปรษณีย์</label>
                    <input type='text' value={draft.postalCode} onChange={(e) => update('postalCode', e.target.value)} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>ละติจูด (ไม่บังคับ)</label>
                    <input type='text' value={draft.lat} onChange={(e) => update('lat', e.target.value)} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>ลองจิจูด (ไม่บังคับ)</label>
                    <input type='text' value={draft.lng} onChange={(e) => update('lng', e.target.value)} className={inputCls} />
                  </div>
                </div>
                {error && <div className='text-xs text-red-700 bg-red-50 border border-red-100 rounded-lg px-3 py-2'>{error}</div>}
                {success && <div className='text-xs text-emerald-800 bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2'>{success}</div>}
                <button type='submit' disabled={saving || !companyId} className='w-full py-3 rounded-lg bg-black text-white text-sm font-semibold disabled:opacity-40'>
                  {saving ? 'กำลังบันทึก...' : 'บันทึกสถานประกอบการ'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
