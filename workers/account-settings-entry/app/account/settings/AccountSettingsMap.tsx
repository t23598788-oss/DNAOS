'use client'

import { useEffect, useId, useState } from 'react'
import { ArrowUpRight, MapPin, Navigation } from 'lucide-react'
import { findAccountMapPoint, isMapPoint, type MapPoint } from '@/app/api/account/_lib/accountMap'

type Site = { id: string; label: string; address: string; postalCode: string; lat?: number | null; lng?: number | null }
const field = 'w-full min-w-0 rounded border border-[#CCCCCC] bg-white px-3 py-2 text-sm'

type SelectionKind = 'estimated' | 'existing' | 'reviewed'
type SourceKind = 'geocoded' | 'search' | 'gps' | 'manual' | 'existing'

const SOURCE_LABEL: Record<SourceKind, string> = {
  geocoded: 'ค้นหาจากที่อยู่จดทะเบียน (OpenStreetMap)',
  search: 'ค้นหาโดยผู้ใช้ (OpenStreetMap)',
  gps: 'GPS ปัจจุบัน',
  manual: 'ปักหมุดด้วยตนเอง',
  existing: 'สถานประกอบการที่บันทึกไว้',
}

export default function AccountSettingsMap({ companyId, address, suggestion, automatic = false, lookupComplete = false }: {
  companyId?: string
  address: string
  suggestion: MapPoint | null
  automatic?: boolean
  lookupComplete?: boolean
}) {
  const searchId = useId()
  const [sites, setSites] = useState<Site[]>([])
  const [sitesError, setSitesError] = useState(false)
  const [selection, setSelection] = useState<{ point: MapPoint; kind: SelectionKind } | null>(null)
  const [source, setSource] = useState<SourceKind | null>(null)
  const [verifiedAt, setVerifiedAt] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [latitude, setLatitude] = useState('')
  const [longitude, setLongitude] = useState('')
  const [busy, setBusy] = useState(false)
  const [gpsBusy, setGpsBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!companyId) return
    const controller = new AbortController()
    fetch(`/api/account/sites?company_id=${encodeURIComponent(companyId)}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('SITE_READ_FAILED')
        const result = await response.json()
        setSites(result.locations ?? [])
      })
      .catch(() => { if (!controller.signal.aborted) setSitesError(true) })
    return () => controller.abort()
  }, [companyId])

  // Auto-geocode result from DBD lookup → show pin immediately, status "waiting for confirmation".
  useEffect(() => {
    if (suggestion && isMapPoint(suggestion.lat, suggestion.lng) && !selection) {
      setSelection({ point: suggestion, kind: 'estimated' })
      setSource('geocoded')
      setLatitude(String(suggestion.lat))
      setLongitude(String(suggestion.lng))
      setError('')
    }
  }, [suggestion, selection])

  const point = selection?.point ?? suggestion
  const status = selection?.kind === 'reviewed'
    ? 'ผู้ใช้ตรวจตำแหน่งแล้ว'
    : selection?.kind === 'existing'
      ? 'พิกัดจากสถานประกอบการที่บันทึกไว้'
      : 'รอผู้ใช้ยืนยัน'

  function selectPoint(next: MapPoint, kind: SelectionKind, src?: SourceKind) {
    setSelection({ point: next, kind })
    setLatitude(String(next.lat))
    setLongitude(String(next.lng))
    setError('')
    if (src) setSource(src)
    if (kind === 'reviewed') setVerifiedAt(new Date().toISOString())
    else setVerifiedAt(null)
  }

  async function searchMap() {
    const query = search.trim() || address
    if (!query || busy) return
    setBusy(true)
    setError('')
    try {
      const result = await findAccountMapPoint(query, AbortSignal.timeout(8000))
      if (result) selectPoint(result, 'estimated', 'search')
      else setError('ไม่พบตำแหน่ง ลองระบุชื่ออาคารหรือพื้นที่ให้ชัดขึ้น')
    } catch {
      setError('ระบบแผนที่ยังค้นหาตำแหน่งไม่ได้')
    } finally {
      setBusy(false)
    }
  }

  function confirmLocation() {
    const latText = latitude.trim() || (point ? String(point.lat) : '')
    const lngText = longitude.trim() || (point ? String(point.lng) : '')
    const lat = Number(latText)
    const lng = Number(lngText)
    if (!latText || !lngText || !isMapPoint(lat, lng)) {
      setError('กรุณากรอกละติจูดและลองจิจูดที่ถูกต้อง')
      return
    }
    const edited = !!point && (Number(latText) !== point.lat || Number(lngText) !== point.lng)
    selectPoint({ lat, lng, label: address || point?.label || '' }, 'reviewed', edited ? 'manual' : (source ?? 'manual'))
  }

  function useCurrentLocation() {
    if (!navigator.geolocation) {
      setError('เบราว์เซอร์ไม่รองรับ GPS')
      return
    }
    setGpsBusy(true)
    setError('')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const pt: MapPoint = { lat: pos.coords.latitude, lng: pos.coords.longitude, label: 'ตำแหน่งปัจจุบัน (GPS)' }
        selectPoint(pt, 'estimated', 'gps')
        setGpsBusy(false)
      },
      (err) => {
        setError(`ไม่สามารถเข้าถึง GPS: ${err.message || 'ผู้ใช้ไม่อนุญาต'}`)
        setGpsBusy(false)
      },
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  const [placeName, ...placeDetails] = point?.label.split(',').map(part => part.trim()).filter(Boolean) ?? []
  const mapUrl = point && `https://www.openstreetmap.org/export/embed.html?bbox=${point.lng - 0.005}%2C${point.lat - 0.003}%2C${point.lng + 0.005}%2C${point.lat + 0.003}&layer=mapnik&marker=${point.lat}%2C${point.lng}`
  const fullMapUrl = point && `https://www.openstreetmap.org/?mlat=${point.lat}&mlon=${point.lng}#map=16/${point.lat}/${point.lng}`

  function selectSite(site: Site) {
    setSearch(site.address)
    if (site.lat != null && site.lng != null && isMapPoint(Number(site.lat), Number(site.lng))) {
      selectPoint({ lat: Number(site.lat), lng: Number(site.lng), label: site.address }, 'existing', 'existing')
    }
  }

  const showNoPointHint = automatic && lookupComplete && !point

  return (
    <section className='mt-6 space-y-3 border-t border-[#CCCCCC] pt-4' aria-label='สถานประกอบการและแผนที่'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <h3 className='font-semibold'>3. สถานประกอบการและช่องทางติดต่อ</h3>
        {companyId && <a href='/account/sites' className='text-sm underline'>จัดการสถานประกอบการ</a>}
      </div>
      {sitesError && <p className='text-sm text-[#757575]'>โหลดรายการสถานประกอบการไม่ได้</p>}
      {sites.length > 0 && (
        <ul className='space-y-2'>
          {sites.map((site) => (
            <li key={site.id} className='flex items-start justify-between gap-3 rounded border border-[#CCCCCC] p-3 text-sm'>
              <div><strong>{site.label}</strong><p>{[site.address, site.postalCode].filter(Boolean).join(' ')}</p></div>
              <button type='button' className='rounded border border-[#CCCCCC] p-2' aria-label={`ปักหมุด ${site.label}`} onClick={() => selectSite(site)}><MapPin size={16} aria-hidden /></button>
            </li>
          ))}
        </ul>
      )}

      {/* Registered address (from DBD) — separate from business location pin */}
      {address && (
        <div className='rounded border border-[#DDDDDD] bg-[#F9F9F9] px-3 py-2 text-sm'>
          <p className='text-xs font-semibold text-[#575757]'>ที่อยู่ตามทะเบียน (DBD)</p>
          <p className='whitespace-pre-wrap leading-relaxed'>{address}</p>
        </div>
      )}

      <label className='block text-xs font-semibold' htmlFor={searchId}>แผนที่ (ค้นหาและปักหมุด)</label>
      <div className='flex items-center gap-2'>
        <input id={searchId} className={field} placeholder='ค้นหาสถานที่...' value={search} onChange={event => setSearch(event.target.value)} onKeyDown={event => {
          if (event.key === 'Enter') { event.preventDefault(); void searchMap() }
        }} />
        <button type='button' className='shrink-0 rounded border border-[#CCCCCC] px-3 py-2 text-sm' onClick={searchMap} disabled={busy}>{busy ? 'กำลังค้นหา…' : 'ค้นหา'}</button>
      </div>
      <div className='flex flex-wrap items-center gap-2'>
        <button type='button' onClick={useCurrentLocation} disabled={gpsBusy}
          className='inline-flex items-center gap-1.5 rounded border border-[#CCCCCC] px-3 py-2 text-sm disabled:opacity-50'>
          <Navigation size={14} aria-hidden /> {gpsBusy ? 'กำลังอ่าน GPS…' : 'ใช้ตำแหน่งปัจจุบัน (GPS)'}
        </button>
        <span className='text-[10px] text-[#757575]'>ต้องอนุญาตการเข้าถึงตำแหน่งในเบราว์เซอร์</span>
      </div>
      {error && <p role='alert' className='text-sm text-red-700'>{error}</p>}
      {showNoPointHint && <p className='text-sm text-[#575757]'>ไม่พบพิกัดจากที่อยู่จดทะเบียน — ปักหมุดเองหรือใช้ GPS</p>}

      {mapUrl && fullMapUrl && (
        <div className='overflow-hidden rounded-xl border border-[#CCCCCC]'>
          <div className='flex gap-3 px-4 py-3.5'>
            <MapPin size={20} aria-hidden className='mt-0.5 shrink-0 text-[#444444]' />
            <div className='min-w-0 space-y-1 break-words'>
              <p className='text-base font-semibold'>{placeName || 'ตำแหน่งสถานประกอบการ'}</p>
              {placeDetails.length > 0 && <p className='text-sm leading-relaxed text-[#575757]'>{placeDetails.join(', ')}</p>}
              <p role='status' className='text-xs text-[#575757]'>{status}</p>
              {source && <p className='text-xs text-[#757575]'>แหล่งที่มา: {SOURCE_LABEL[source]}</p>}
              {point && <p className='text-xs text-[#757575]'>พิกัด: {point.lat.toFixed(6)}, {point.lng.toFixed(6)}</p>}
              {verifiedAt && <p className='text-xs text-[#757575]'>ยืนยันเมื่อ: {new Date(verifiedAt).toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' })} (เวลาไทย)</p>}
            </div>
          </div>
          <iframe title='แผนที่สถานประกอบการ' src={mapUrl}
            className='block h-64 w-full border-y border-[#CCCCCC] bg-[#F5F5F5] sm:h-80' />
          <div className='flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3'>
            <a href={fullMapUrl} target='_blank' rel='noreferrer'
              className='inline-flex items-center gap-1.5 text-sm font-semibold underline underline-offset-4'>
              เปิดแผนที่เต็ม <ArrowUpRight size={14} aria-hidden />
            </a>
            <a href='https://www.openstreetmap.org/copyright' className='text-xs text-[#575757] underline underline-offset-2'>
              © ผู้ร่วมให้ข้อมูล OpenStreetMap
            </a>
          </div>
        </div>
      )}

      <div className='grid grid-cols-2 gap-2'>
        <label className='text-xs'>ละติจูด<input className={field} inputMode='decimal' value={latitude} placeholder={point ? String(point.lat) : ''} onChange={event => { setLatitude(event.target.value); if (selection?.kind === 'reviewed') setSelection({ point: selection.point, kind: 'estimated' }); setVerifiedAt(null) }} /></label>
        <label className='text-xs'>ลองจิจูด<input className={field} inputMode='decimal' value={longitude} placeholder={point ? String(point.lng) : ''} onChange={event => { setLongitude(event.target.value); if (selection?.kind === 'reviewed') setSelection({ point: selection.point, kind: 'estimated' }); setVerifiedAt(null) }} /></label>
      </div>
      <button type='button' onClick={confirmLocation} className='rounded border border-[#CCCCCC] px-3 py-2 text-sm'>ยืนยันตำแหน่งที่ตรวจแล้ว</button>
    </section>
  )
}
