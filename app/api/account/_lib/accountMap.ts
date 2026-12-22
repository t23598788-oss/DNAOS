// จัดเตรียมคำค้นจากที่อยู่จดทะเบียน ค้นหาพิกัดแผนที่ และตรวจสอบความถูกต้องของพิกัดสำหรับข้อมูลบัญชีและนิติบุคคล
export type MapPoint = { lat: number; lng: number; label: string }

export function isMapPoint(lat: number, lng: number) {
  return Number.isFinite(lat) && Math.abs(lat) <= 90 && Number.isFinite(lng) && Math.abs(lng) <= 180
}

export function registeredAddressQuery(address: string) {
  // OSM can index a named building without its postal floor or house number.
  const building = address.match(/^(?:เลขที่\s*)?[\d/]+\s+(.+?)\s*อาคาร\s*([A-Za-z])\b/i)
  if (!building) return address
  const buildingLetters: Record<string, string> = { A: 'เอ', B: 'บี', C: 'ซี', D: 'ดี' }
  const place = building[1].replace(/^ศูนย์(?=\S)/, '').replace(/\s*คอมเพล็กซ์/, ' คอมเพล็กซ์')
  const area = address.match(/(?:เขต|อำเภอ).*$/)?.[0] ?? ''
  return [place, 'อาคาร', buildingLetters[building[2].toUpperCase()] ?? building[2], area].join(' ').trim()
}

export async function findAccountMapPoint(query: string, signal: AbortSignal): Promise<MapPoint | null> {
  const url = new URL(process.env.NEXT_PUBLIC_ACCOUNT_GEOCODING_URL || 'https://nominatim.openstreetmap.org/search')
  url.search = new URLSearchParams({ q: query, format: 'jsonv2', limit: '1', countrycodes: 'th' }).toString()
  const response = await fetch(url, {
    headers: { 'Accept-Language': 'th', ...(typeof window === 'undefined' ? { 'User-Agent': 'DNA-OS/1.0 (https://dnaos.dev)' } : {}) },
    signal,
  })
  if (!response.ok) throw new Error('GEOCODING_FAILED')
  const results: unknown = await response.json()
  if (!Array.isArray(results) || !results.length) return null
  const match = results[0]
  const lat = Number(match?.lat)
  const lng = Number(match?.lon)
  return isMapPoint(lat, lng) && typeof match?.display_name === 'string'
    ? { lat, lng, label: match.display_name } : null
}
