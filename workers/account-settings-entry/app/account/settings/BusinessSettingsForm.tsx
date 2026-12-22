/** Company Legal Identity — official VERIFIED snapshots are read-only; unverified claims are editable and saved as PENDING. */

'use client'

import { useState, useEffect } from 'react'
import AccountSettingsMap from './AccountSettingsMap'
import { isMapPoint, type MapPoint } from '@/app/api/account/_lib/accountMap'
import type {
  CompanyLegalIdentity,
} from '@/app/api/account/_lib/companyLegalIdentity'

const ENTITY_LABEL: Record<string, string> = {
  INDIVIDUAL: 'บุคคลธรรมดา / บุคคลธรรมดาจดทะเบียนพาณิชย์',
  JURISTIC: 'นิติบุคคล',
}

const STATUS_LABEL: Record<string, string> = {
  VERIFIED: 'ยืนยันจากแหล่งทางการแล้ว',
  PENDING: 'รอผลจากแหล่งทางการ',
  DOCUMENTS_SUBMITTED: 'ส่งเอกสารแล้ว รอตรวจสอบ',
  REJECTED: 'แหล่งทางการปฏิเสธ',
  SUSPENDED: 'ระงับการตรวจสอบ',
  ACTIVE: 'ใช้งานอยู่',
  UNVERIFIED: 'ยังไม่ยืนยันสิทธิ์',
}

const STATUS_STYLE: Record<string, string> = {
  VERIFIED: 'border-emerald-200 text-emerald-800 bg-emerald-50',
  PENDING: 'border-amber-200 text-amber-800 bg-amber-50',
  DOCUMENTS_SUBMITTED: 'border-amber-200 text-amber-800 bg-amber-50',
  REJECTED: 'border-red-200 text-red-700 bg-red-50',
  SUSPENDED: 'border-red-200 text-red-700 bg-red-50',
  ACTIVE: 'border-sky-200 text-sky-800 bg-sky-50',
  UNVERIFIED: 'border-[#CCCCCC] text-[#4B5563] bg-[#FFFFFF]',
}

const inputCls =
  'w-full text-sm border border-[#CCCCCC] rounded px-3 py-2 bg-[#FFFFFF] text-[#111111] placeholder-[#757575] focus:outline-none focus:border-[#757575] disabled:opacity-50'
const labelCls = 'block text-xs font-semibold text-[#111111] mb-1'

interface Props {
  initialProfiles: CompanyLegalIdentity[]
  preview?: boolean
  previewSavedRegistrySource?: LookupSource | null
}

interface PendingLegalIdentityEditorProps {
  profile: CompanyLegalIdentity | null
  onSaved: () => Promise<void>
  preview?: boolean
  previewSavedRegistrySource?: LookupSource | null
}

const DBD_ADDRESS_FIELDS = {
  address_no: 'เลขที่และชื่อสถานที่',
  building: 'อาคาร',
  floor: 'ชั้น',
  room_no: 'ห้อง',
  village: 'หมู่บ้าน',
  moo: 'หมู่ที่',
  road: 'ถนน',
  soi: 'ซอย',
  yaek: 'แยก',
  trok: 'ตรอก',
  subdistrict: 'แขวง / ตำบล',
  district: 'เขต / อำเภอ',
  province: 'จังหวัด',
}

export type LookupSource = {
  registrationNumber: string
  addressDetails: Array<{ label: string; value: string }>
  name: string | null
  nameEn: string | null
  sourceReference: string | null
  registrationStatus: string | null
  registrationStatusCode: string | null
  verification_status: string | null
  fetchedAt: string | null
  juristicType: string | null
  objectives: Array<{ code: string | null; text_th: string | null; text_en: string | null }>
  registeredCapital: number | null
  paidUpCapital: number | null
  registrationDate: string | null
  branchName: string | null
  location: MapPoint | null
}

type OperatorType = 'individual' | 'registered_individual' | 'legal_entity'
const OPERATOR_TYPES = {
  individual: 'บุคคลธรรมดา',
  registered_individual: 'บุคคลธรรมดาจดทะเบียนพาณิชย์',
  legal_entity: 'นิติบุคคล',
} satisfies Record<OperatorType, string>

function PendingLegalIdentityEditor({ profile, onSaved, preview = false, previewSavedRegistrySource = null }: PendingLegalIdentityEditorProps) {
  const fieldId = profile?.company_id ?? 'lookup'
  const [registeredName, setRegisteredName] = useState(profile?.company_name ?? '')
  const [registrationNumber, setRegistrationNumber] = useState(profile?.registration_number ?? '')
  const [taxId, setTaxId] = useState(profile?.tax_id ?? '')
  const [registeredAddress, setRegisteredAddress] = useState(profile?.registered_address ?? '')
  const [operator, setOperator] = useState<OperatorType>(
    profile?.entity_type === 'JURISTIC' || !profile ? 'legal_entity'
      : profile.registration_number ? 'registered_individual' : 'individual',
  )
  const isJuristic = operator === 'legal_entity'
  const businessType = isJuristic ? 'JURISTIC' : 'INDIVIDUAL'
  const [lookupBusy, setLookupBusy] = useState(false)
  const [saving, setSaving] = useState(false)
  const [lookupError, setLookupError] = useState<string | null>(null)
  const [reviewChecked, setReviewChecked] = useState(false)
  const [reviewConfirmed, setReviewConfirmed] = useState(false)
  const [lookupSource, setLookupSource] = useState<LookupSource | null>(null)

  const [savedRegistrySource, setSavedRegistrySource] =
    useState<LookupSource | null>(previewSavedRegistrySource)

  useEffect(() => {
    if (preview) return
    let cancelled = false

    setSavedRegistrySource(null)

    if (!profile?.company_id ||
        profile.entity_type !== 'JURISTIC' ||
        !profile.registration_number) return

    const companyId = profile.company_id
    const number = profile.registration_number

    async function loadSavedRegistry() {
      try {
        const res = await fetch(
          `/api/business-intelligence/company-links?company_id=${encodeURIComponent(companyId)}`,
          { cache: 'no-store' }
        )

        const body = await res.json()

        if (!res.ok || body.ok !== true || cancelled) return

        const links = Array.isArray(body.links) ? body.links : []

        const matches = links.filter((link: any) =>
          link.company_id === companyId &&
          link.entity?.registration_number === number &&
          link.entity?.entity_type === 'JURISTIC'
        )

        if (matches.length !== 1) return

        const entity = matches[0].entity
        const snapshot = entity.latest_snapshot ?? {}

        const text = (value: unknown) =>
          typeof value === 'string' && value.trim()
            ? value.trim() : null

        setSavedRegistrySource({
          registrationNumber: number,
          addressDetails: [],
          name: text(entity.name_th),
          nameEn: text(entity.name_en),
          sourceReference: text(entity.source_reference),
          registrationStatus: text(entity.registration_status_text),
          registrationStatusCode: text(entity.registration_status_code),
          verification_status: text(entity.verification_status),
          fetchedAt: text(entity.latest_fetched_at),
          juristicType: text(snapshot.entity_type_text),
          objectives: Array.isArray(snapshot.objectives)
            ? snapshot.objectives : [],
          registeredCapital: typeof entity.registered_capital === 'number'
            ? entity.registered_capital : null,
          paidUpCapital: typeof entity.paid_up_capital === 'number'
            ? entity.paid_up_capital : null,
          registrationDate: text(entity.registration_date),
          branchName: text(entity.branch_name),
          location: null,
        })
      } catch {
        // Preserve the existing manual lookup flow.
      }
    }

    void loadSavedRegistry()

    return () => { cancelled = true }
  }, [
    profile?.company_id,
    profile?.registration_number,
    profile?.entity_type,
  ])

  const [editingRegistry, setEditingRegistry] = useState(false)

  const registryLinked = Boolean(
    profile?.company_id &&
    profile.entity_type === 'JURISTIC' &&
    savedRegistrySource &&
    savedRegistrySource.registrationNumber === profile.registration_number
  )

  const showRegistryEditor = !registryLinked || editingRegistry

  const displayedRegistrySource = lookupSource ?? (
    isJuristic &&
    savedRegistrySource?.registrationNumber === registrationNumber
      ? savedRegistrySource : null
  )

  const [saveMsg, setSaveMsg] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)
  const searchReady = /^\d{13}$/.test(registrationNumber)
    && !lookupBusy && !saving && !lookupSource


  async function lookupCompanyByRegistrationNumber() {
    if (preview) return
    setReviewChecked(false)
    setReviewConfirmed(false)
    const digits = registrationNumber.trim().replace(/[\s-]/g, '')
    if (!/^\d{13}$/.test(digits)) {
      setLookupSource(null)
      setLookupError('เลขทะเบียนนิติบุคคลต้องเป็นตัวเลข 13 หลัก')
      return
    }
    setLookupBusy(true)
    setLookupError(null)
    setLookupSource(null)
    setSaveMsg(null)
    try {
      const res = await fetch(`/api/business-intelligence/entities/${encodeURIComponent(digits)}?source=open-dbd&include=location`, {
        cache: 'no-store',
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok || body.ok !== true) {
        const errCode = body && typeof body.error === 'string' ? body.error : null
        setLookupError(
            errCode === 'BUSINESS_ENTITY_NOT_FOUND'
              ? 'ไม่พบข้อมูลบริษัทที่มีเลขทะเบียนนี้ในทะเบียนสาธารณะ'
              : errCode === 'IDENTITY_NOT_VERIFIED'
                ? 'ดึงข้อมูลไม่ได้ เพราะบัญชียังไม่ยืนยันอีเมล (ต้องยืนยันตัวตนก่อน)'
                : errCode === 'INVALID_REGISTRATION_NUMBER'
                  ? 'เลขทะเบียนไม่ถูกต้อง (ต้องเป็นตัวเลข 13 หลัก)'
                  : 'ไม่สามารถดึงข้อมูลจาก DBD ได้',
        )
        return
      }
      const entity = body.entity as Record<string, unknown> | undefined
      if (!entity || typeof entity !== 'object') {
        setLookupError('ไม่พบข้อมูลจากต้นทาง')
        return
      }

      const readText = (value: unknown) => typeof value === 'string' && value.trim() ? value.trim() : null
      const name = readText(entity.name_th)
      const address = readText(entity.registered_address)
      if (entity.registration_number !== digits || entity.entity_type !== 'JURISTIC') {
        setLookupError('ผลค้นหาไม่ตรงกับเลขทะเบียนนิติบุคคลที่กรอก')
        return
      }
      setOperator('legal_entity')
      setRegistrationNumber(digits)
      setRegisteredName(name ?? '')
      setRegisteredAddress(address ?? '')
      const location = body.location as MapPoint | null | undefined
      const addressDetails = entity.address_details as Record<string, unknown> | undefined
      setLookupSource({
        registrationNumber: digits,
        addressDetails: Object.entries(DBD_ADDRESS_FIELDS).flatMap(([key, label]) => {
          const value = readText(addressDetails?.[key])
          return value ? [{ label, value }] : []
        }),
        name,
        nameEn: readText(entity.name_en),
        sourceReference: readText(entity.source_reference),
        registrationStatus: readText(entity.registration_status_text),
        registrationStatusCode: readText(entity.registration_status_code),
        verification_status: readText(entity.verification_status),
        fetchedAt: readText(entity.latest_fetched_at),
        juristicType: readText(entity.entity_type_text),
        objectives: Array.isArray(entity.objectives) ? entity.objectives : [],
        registeredCapital: typeof entity.registered_capital === 'number' ? entity.registered_capital : null,
        paidUpCapital: typeof entity.paid_up_capital === 'number' ? entity.paid_up_capital : null,
        registrationDate: readText(entity.registration_date),
        branchName: readText(entity.branch_name),
        location: location && isMapPoint(location.lat, location.lng) ? location : null,
      })
    } catch {
      setLookupError('เชื่อมต่อ API ดึงข้อมูลไม่สำเร็จ')
    } finally {
      setLookupBusy(false)
    }
  }

  async function savePendingIdentity(e: React.FormEvent, confirmed = false) {
    if (preview) return
    e.preventDefault()
    if (isJuristic && !reviewConfirmed && !confirmed) {
      if (!lookupBusy) await lookupCompanyByRegistrationNumber()
      return
    }
    setSaving(true)
    setSaveMsg(null)
    try {
      const res = await fetch('/api/account/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(profile?.company_id ? { company_id: profile.company_id } : {}),
          ...(profile ? {} : { registerNew: true }),
          registeredName,
          registrationNumber: operator === 'individual' ? '' : registrationNumber.trim(),
          taxId: isJuristic
            ? lookupSource?.registrationNumber
            : (taxId.trim() ? taxId : undefined),
          registeredAddress,
          businessType,
        }),
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok || body.ok !== true) {
        const code = typeof body.error === 'string' ? body.error : ''
        setSaveMsg({
          kind: 'error',
          text:
            code === 'LEGAL_IDENTITY_READ_ONLY'
              ? 'ข้อมูลนิติบุคคลนี้ยืนยันจากแหล่งทางการแล้ว แก้ไขไม่ได้'
              : code === 'TAX_ID_FORMAT_INVALID'
                ? 'เลขประจำตัวผู้เสียภาษีต้องเป็นตัวเลข 13 หลัก'
                : code === 'REGISTRATION_NUMBER_REQUIRED'
                  ? 'นิติบุคคลต้องมีเลขทะเบียน'
                  : code === 'COMPANY_NOT_IN_SCOPE'
                    ? 'ไม่มีสิทธิ์แก้ไขข้อมูลบริษัทนี้'
                    : 'บันทึกข้อมูลนิติบุคคลไม่สำเร็จ กรุณาลองใหม่อีกครั้ง',
        })
        return
      }
      await onSaved()
      setSaveMsg({
        kind: 'ok',
        text: 'บันทึกข้อมูลไว้ในสถานะรอตรวจสอบ (PENDING) แล้ว — ต้องยืนยันกับทะเบียนทางการจึงจะเป็น VERIFIED',
      })
    } catch {
      setSaveMsg({ kind: 'error', text: 'เกิดข้อผิดพลาด กรุณาลองใหม่' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={event => savePendingIdentity(event)} className='space-y-3'>
      {registryLinked && !editingRegistry && (
        <div className='flex items-center justify-between gap-3'>
          <span className='text-sm font-medium text-green-700'>
            เชื่อมข้อมูลทะเบียน DBD แล้ว
          </span>
          <button type='button'
            onClick={() => setEditingRegistry(true)}
            className='text-xs underline text-[#374151]'>
            แก้ไขข้อมูล
          </button>
        </div>
      )}

      {showRegistryEditor && (
      <>


      {isJuristic && (
        <div className='space-y-2'>
          <label className={labelCls} htmlFor={`registration-number-${fieldId}-0`}>เลขทะเบียนนิติบุคคล</label>
          <div className='flex items-center gap-2'>
            <div className='w-full max-w-[350px]'>
              <div className='grid grid-cols-[repeat(13,minmax(0,1fr))] gap-[3px]'>
                {Array.from({ length: 13 }, (_, i) => {
                  const digit = registrationNumber[i]?.trim() ?? ''

                  const updateDigits = (value: string) => {
                    setRegistrationNumber(value)
                    setReviewChecked(false)
                    setReviewConfirmed(false)
                    setLookupSource(null)
                    setLookupError(null)
                    setSaveMsg(null)
                    setRegisteredAddress('')
                  }

                  const focusDigit = (index: number) => {
                    document.getElementById(
                      `registration-number-${fieldId}-${index}`
                    )?.focus()
                  }

                  const updateDigit = (value: string) => {
                    const digits = registrationNumber.padEnd(13, ' ').slice(0, 13).split('')
                    digits[i] = value || ' '
                    updateDigits(digits.join(''))
                  }

                  return (
                    <input
                      key={i}
                      id={`registration-number-${fieldId}-${i}`}
                      aria-label={`เลขทะเบียนหลักที่ ${i + 1}`}
                      type='text'
                      inputMode='numeric'
                      autoComplete='off'
                      value={digit}
                      autoFocus={!profile && i === 0}
                      disabled={saving || lookupBusy}
                      onMouseEnter={e => {
                        e.currentTarget.focus()
                        e.currentTarget.select()
                      }}
                      onFocus={e => e.currentTarget.select()}
                      onChange={e => {
                        const value = e.target.value.replace(/[^0-9]/g, '').slice(-1)
                        updateDigit(value)
                        if (value && i < 12) focusDigit(i + 1)
                      }}
                      onKeyDown={e => {
                        if (e.key === 'Backspace' || e.key === 'Delete') {
                          e.preventDefault()
                          updateDigit('')
                        }
                        if (e.key === 'ArrowLeft' && i > 0) {
                          e.preventDefault()
                          focusDigit(i - 1)
                        }
                        if (e.key === 'ArrowRight' && i < 12) {
                          e.preventDefault()
                          focusDigit(i + 1)
                        }
                      }}
                      onPaste={e => {
                        e.preventDefault()
                        const pasted = e.clipboardData.getData('text').replace(/[^0-9]/g, '')
                        if (!pasted) return
                        const digits = registrationNumber.padEnd(13, ' ').slice(0, 13).split('')
                        const offset = pasted.length >= 13 ? 0 : i
                        pasted.slice(0, 13 - offset).split('').forEach((d, j) => {
                          digits[offset + j] = d
                        })
                        updateDigits(digits.join(''))
                        focusDigit(Math.min(12, offset + pasted.length))
                      }}
                      className='h-9 w-full min-w-0 rounded border border-[#CCCCCC] bg-white text-center text-sm placeholder:text-[#AAAAAA] hover:border-blue-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500'
                    />
                  )
                })}
              </div>
              <div className='mt-1 text-[10px] text-[#4B5563]'>
                {registrationNumber.replace(/[^0-9]/g, '').length}/13 หลัก
                {searchReady ? ' — พร้อมค้นหา' : ''}
              </div>
            </div>
            <button type='submit' disabled={saving || lookupBusy || !/^\d{13}$/.test(registrationNumber)}
              className='self-start h-9 shrink-0 rounded border px-3 text-sm transition-all duration-300'
                style={searchReady ? {
                  backgroundColor: '#2563eb',
                  color: '#ffffff',
                  borderColor: '#2563eb',
                  boxShadow: '0 0 14px rgba(37,99,235,0.75)',
                  fontWeight: 600
                } : {
                  borderColor: '#CCCCCC'
                }}>
              {lookupBusy ? 'กำลังค้นหา…' : reviewConfirmed ? 'บันทึกข้อมูล' : 'ค้นข้อมูลจาก DBD'}
            </button>
          </div>
        </div>
      )}

      <fieldset disabled={saving || lookupBusy || Boolean(lookupSource)} className='space-y-2'>
        <legend className={labelCls}>ประเภทผู้ประกอบการ</legend>
        {Object.entries(OPERATOR_TYPES).map(([value, label]) => (
          <label key={value} className='flex items-center gap-2 text-sm'>
            <input type='radio' name={`operator-${fieldId}`} checked={operator === value} onChange={() => {
              setOperator(value as OperatorType)
              setRegistrationNumber('')
              setReviewChecked(false)
              setReviewConfirmed(false)
              setLookupSource(null)
              setLookupError(null)
              setRegisteredAddress(profile?.registered_address ?? '')
            }} />
            {label}
          </label>
        ))}
      </fieldset>

      <div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
        {!isJuristic && (
          <label>
            <span className={labelCls}>ชื่อผู้ประกอบการตามทะเบียน</span>
            <input type='text' value={registeredName} onChange={e => setRegisteredName(e.target.value)}
              disabled={saving} maxLength={150} className={inputCls} placeholder='ชื่อตามทะเบียน' />
          </label>
        )}
        {operator === 'registered_individual' && (
        <div>
          <label className={labelCls} htmlFor={`registration-number-${fieldId}`}>เลขทะเบียนพาณิชย์</label>
          <div className='flex items-center gap-2'>
            <input id={`registration-number-${fieldId}`} type='text' inputMode='numeric' value={registrationNumber}
              onChange={e => setRegistrationNumber(e.target.value)}
              disabled={saving || lookupBusy} readOnly={Boolean(lookupSource)} maxLength={64}
              className={inputCls} placeholder='เลขทะเบียนพาณิชย์' />
          </div>
        </div>
        )}
        {!isJuristic && (
          <label>
            <span className={labelCls}>{operator === 'individual' ? 'เลขประจำตัวผู้เสียภาษี (เลขบัตรประชาชน)' : 'เลขประจำตัวผู้เสียภาษี'}</span>
            <input type='text' inputMode='numeric' value={taxId} onChange={e => setTaxId(e.target.value)}
              disabled={saving} className={inputCls} placeholder={operator === 'individual' ? 'เลขบัตรประชาชน 13 หลัก' : 'เลขประจำตัวผู้เสียภาษี'} />
          </label>
        )}
        {!isJuristic && (
          <label className='sm:col-span-2'>
            <span className={labelCls}>ที่อยู่จดทะเบียน</span>
            <textarea value={registeredAddress} onChange={e => setRegisteredAddress(e.target.value)} disabled={saving}
              rows={2} maxLength={500} className={inputCls} placeholder='ที่อยู่ตามทะเบียน' />
          </label>
        )}
      </div>

      {lookupError && (
        <p role='alert' className='rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-xs text-red-700'>
          {lookupError}
        </p>
      )}

      </>
      )}

      {isJuristic && displayedRegistrySource && (
        <section className='space-y-4 rounded-lg border border-[#E0E0E0] bg-[#FFFFFF] p-4 text-sm' aria-label='ข้อมูลทะเบียนจาก DBD'>
          <div className='flex flex-wrap items-center justify-between gap-3'>
            <a href='https://opendata.dbd.go.th/' target='_blank' rel='noreferrer' className='inline-flex items-center rounded-md bg-[#263238] px-3 py-2'>
              <img src='/brand/open-dbd.png' alt='Open-DBD กรมพัฒนาธุรกิจการค้า' width={108} height={50} className='object-contain' />
            </a>
            {displayedRegistrySource.sourceReference && <a href={displayedRegistrySource.sourceReference} target='_blank' rel='noreferrer' className='underline text-xs'>ข้อมูลอ้างอิง DBD</a>}
          </div>

          {/* Important identity fields — emphasized */}
          <div className='rounded-lg border border-[#E0E0E0] bg-[#FFFFFF] p-3 space-y-2'>
            <p className='text-base font-bold text-[#111111] leading-tight'>{displayedRegistrySource.name ?? '—'}</p>
            {displayedRegistrySource.nameEn && <p className='text-sm text-[#374151]'>{displayedRegistrySource.nameEn}</p>}
            <div className='flex flex-wrap items-center gap-2 pt-1'>
              <span className='text-xs font-semibold text-[#111111]'>เลขทะเบียนนิติบุคคล</span>
              <span className='font-mono font-bold text-[#111111]'>{displayedRegistrySource.registrationNumber}</span>
            </div>
            <div className='flex flex-wrap items-center gap-2'>
              {displayedRegistrySource.registrationStatus && (
                <span className={`inline-flex items-center gap-1 text-sm ${displayedRegistrySource.registrationStatusCode === 'ACTIVE' ? 'font-semibold text-[#15803D]' : (displayedRegistrySource.registrationStatusCode ? 'text-red-600' : 'text-[#4B5563]')}`}>
                  {displayedRegistrySource.registrationStatusCode === 'ACTIVE' && (
                    <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='#15803D' strokeWidth='3' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
                      <polyline points='20 6 9 17 4 12' />
                    </svg>
                  )}
                  สถานะจดทะเบียน: {displayedRegistrySource.registrationStatus}
                </span>
              )}

              {displayedRegistrySource.juristicType && (
                <span className='text-[10px] px-2 py-0.5 rounded-full border border-[#CCCCCC] text-[#374151] bg-white'>
                  {displayedRegistrySource.juristicType}
                </span>
              )}
            </div>
          </div>

          {/* Secondary details */}
          <dl className='grid gap-3 sm:grid-cols-2'>
            {([
              ['วันที่จดทะเบียน', displayedRegistrySource.registrationDate],
              ['ทุนจดทะเบียน', displayedRegistrySource.registeredCapital === null ? null : `${displayedRegistrySource.registeredCapital.toLocaleString('th-TH')} บาท`],
              ['ทุนชำระแล้ว', displayedRegistrySource.paidUpCapital === null ? null : `${displayedRegistrySource.paidUpCapital.toLocaleString('th-TH')} บาท`],
            ] as const).map(([label, value]) => value && (
              <div key={label} className='min-w-0'>
                <dt className={labelCls}>{label}</dt>
                <dd className='whitespace-pre-wrap wrap-anywhere leading-relaxed'>{value}</dd>
              </div>
            ))}
          </dl>
          {(registeredAddress || displayedRegistrySource.branchName) && (
            <div className='space-y-2 border-t border-[#E0E0E0] pt-4'>
              <h3 className='font-semibold'>ที่อยู่จดทะเบียน</h3>
              {displayedRegistrySource.branchName && (
                <p className='text-sm text-[#374151]'>สาขา/สำนักงานใหญ่: {displayedRegistrySource.branchName}</p>
              )}
              {registeredAddress && (
                <p className='whitespace-pre-wrap wrap-anywhere leading-relaxed'>{registeredAddress}</p>
              )}
            </div>
          )}
          {displayedRegistrySource.objectives.some(({ code, text_th, text_en }) => code || text_th || text_en) && (
            <div className='space-y-2 border-t border-[#E0E0E0] pt-4'>
              <h3 className='font-semibold'>ประเภทกิจการตามทะเบียน</h3>
              <ul className='divide-y divide-[#E0E0E0]'>
                {displayedRegistrySource.objectives.map(({ code, text_th, text_en }, index) =>
                  (code || text_th || text_en) && (
                    <li key={index} className='space-y-1 py-2 whitespace-pre-wrap wrap-anywhere leading-relaxed'>
                      {code && <p className='text-xs text-[#374151]'>รหัสกิจการ {code}</p>}
                      {text_th && <p>{text_th}</p>}
                      {text_en && <p lang='en' className='text-[#374151]'>{text_en}</p>}
                    </li>
                  ),
                )}
              </ul>
            </div>
          )}
          {displayedRegistrySource.fetchedAt && <p className='text-xs text-[#374151]'>เรียกข้อมูลเมื่อ <time dateTime={displayedRegistrySource.fetchedAt}>{new Date(displayedRegistrySource.fetchedAt).toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' })}</time> (เวลาไทย)</p>}
        </section>
      )}

      {showRegistryEditor && isJuristic && lookupSource && (
        <fieldset className='space-y-3 rounded-lg border border-[#CCCCCC] px-4 pb-4 pt-2 text-sm'>
          <legend className='px-1 font-semibold'>ยืนยันข้อมูลนิติบุคคล</legend>
          {lookupSource.registrationStatusCode !== 'ACTIVE' && (
            <p role='alert' className='rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-xs text-red-700'>
              ไม่สามารถบันทึกเป็นกิจการพร้อมดำเนินธุรกรรมได้ — สถานะกิจการจาก DBD: {lookupSource.registrationStatus ?? lookupSource.registrationStatusCode ?? 'ไม่ทราบสถานะ'} (อนุญาตเฉพาะสถานะ “ยังดำเนินกิจการอยู่”)
            </p>
          )}
          <label className='flex items-start gap-2'>
            <input type='checkbox' className='mt-0.5' checked={reviewChecked} onChange={event => {
              setReviewChecked(event.target.checked)
              setReviewConfirmed(false)
            }} disabled={lookupSource.registrationStatusCode !== 'ACTIVE'} />
            {lookupSource.location
              ? 'ฉันตรวจสอบข้อมูลจาก DBD และตำแหน่งที่แสดงบนแผนที่แล้ว'
              : 'ฉันตรวจสอบข้อมูลจาก DBD แล้ว'}
          </label>
          <button type='button' disabled={saving || lookupBusy || !reviewChecked || reviewConfirmed || lookupSource.registrationStatusCode !== 'ACTIVE'} onClick={async event => {
            if (saving || lookupBusy || !reviewChecked || lookupSource.registrationStatusCode !== 'ACTIVE') return
            await savePendingIdentity(event, true)
          }}
            className='rounded-lg bg-black px-4 py-2 font-semibold text-white disabled:opacity-50'>
            {saving ? 'กำลังบันทึกข้อมูล...' : 'ยืนยันและบันทึกข้อมูล'}
          </button>

        </fieldset>
      )}

      {saveMsg && (
        <div
          className={`text-xs px-3 py-2 rounded-lg border ${
            saveMsg.kind === 'ok'
              ? 'text-emerald-800 bg-emerald-50 border-emerald-100'
              : 'text-red-700 bg-red-50 border-red-100'
          }`}
        >
          {saveMsg.text}
        </div>
      )}

      {showRegistryEditor && !isJuristic && profile && (
      <div className='flex flex-wrap items-center gap-2'>
        <button
          type='submit'
          disabled={saving || lookupBusy}
          className='px-3 py-2 rounded-lg bg-black text-white text-xs font-semibold hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed'
        >
          {saving ? 'กำลังบันทึก...' : 'บันทึกข้อมูลรอตรวจสอบ'}
        </button>
        <span className='text-[10px] text-[#4B5563]'>
          บันทึกเป็นข้อมูลที่ยังไม่ยืนยัน ไม่ถือว่า VERIFIED
        </span>
      </div>
      )}
    </form>
  )
}

export default function BusinessSettingsForm({ initialProfiles, preview = false, previewSavedRegistrySource = null }: Props) {
  const [profiles, setProfiles] = useState<CompanyLegalIdentity[]>(initialProfiles)
  async function refresh() {
    const res = await fetch('/api/account/settings', { cache: 'no-store' })
    const result = await res.json().catch(() => ({}))
    if (res.ok && result.ok) setProfiles(result.company_legal_identity ?? [])
  }

  if (profiles.length === 0) {
    return <PendingLegalIdentityEditor profile={null} onSaved={refresh} preview={preview} previewSavedRegistrySource={previewSavedRegistrySource} />
  }

  return (
    <div className='space-y-4'>
      {profiles.map((profile) => {
        const status = profile.verification_status
        const verifiedOfficial = status === 'VERIFIED'
        return (
          <section key={profile.company_id} className='border border-[#CCCCCC] rounded-lg p-4 space-y-4 bg-[#FFFFFF]'>
            <div className='flex items-start justify-between gap-3'>
              <div className='min-w-0'>
                <h3 className='text-base font-bold text-[#111111] break-words'>
                  {profile.company_name || 'ยังไม่มีชื่อบริษัท'}
                </h3>

              </div>

            </div>

            {verifiedOfficial ? (
              <dl className='grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm'>
                <div>
                  <dt className='text-xs font-semibold text-[#111111] mb-1'>ประเภทนิติบุคคล/ผู้ประกอบการ</dt>
                  <dd className='text-[#111111]'>{profile.entity_type ? (ENTITY_LABEL[profile.entity_type] ?? profile.entity_type) : '—'}</dd>
                </div>
                <div>
                  <dt className='text-xs font-semibold text-[#111111] mb-1'>เลขทะเบียน</dt>
                  <dd className='text-[#111111] break-all'>{profile.registration_number ?? '—'}</dd>
                </div>
                <div>
                  <dt className='text-xs font-semibold text-[#111111] mb-1'>เลขประจำตัวผู้เสียภาษี</dt>
                  <dd className='text-[#111111] break-all'>{profile.tax_id ?? '—'}</dd>
                </div>
                <div className='sm:col-span-2'>
                  <dt className='text-xs font-semibold text-[#111111] mb-1'>ที่อยู่จดทะเบียน</dt>
                  <dd className='text-[#111111] whitespace-pre-wrap'>{profile.registered_address ?? '—'}</dd>
                </div>
                <div>
                  <dt className='text-xs font-semibold text-[#111111] mb-1'>แหล่งที่มา (source reference)</dt>
                  <dd className='text-[#111111] break-all'>{profile.source_reference ?? '—'}</dd>
                </div>
                <div>
                  <dt className='text-xs font-semibold text-[#111111] mb-1'>ตรวจสอบล่าสุด (verified_at)</dt>
                  <dd className='text-[#111111]'>{profile.verified_at ? new Date(profile.verified_at).toLocaleString('th-TH') : '—'}</dd>
                </div>
                <div>
                  <dt className='text-xs font-semibold text-[#111111] mb-1'>ยืนยันตัวตนบุคคล</dt>
                  <dd className='text-[#111111]'>{profile.person_identity_verified ? 'มีหลักฐานยืนยัน' : 'ยังไม่มีหลักฐาน'}</dd>
                </div>
                <div>
                  <dt className='text-xs font-semibold text-[#111111] mb-1'>อำนาจเชื่อมโยงนิติบุคคล</dt>
                  <dd className='text-[#111111]'>{profile.linking_authority_verified ? 'มีหลักฐานยืนยัน' : 'ยังไม่มีหลักฐาน'}</dd>
                </div>
              </dl>
            ) : (
              <PendingLegalIdentityEditor profile={profile} onSaved={refresh} preview={preview} previewSavedRegistrySource={previewSavedRegistrySource} />
            )}

            {verifiedOfficial && <AccountSettingsMap companyId={profile.company_id}
              address={profile.registered_address ?? ''} suggestion={null} />}



            {profile.snapshot && (
              <details className='text-xs'>
                <summary className='cursor-pointer text-[#111111]'>ดู snapshot จากแหล่งทางการ</summary>
                <pre className='mt-2 p-2 bg-[#FFFFFF] border border-[#CCCCCC] rounded overflow-auto text-[11px] text-[#111111]'>
                  {JSON.stringify(profile.snapshot, null, 2)}
                </pre>
              </details>
            )}

          </section>
        )
      })}




    </div>
  )
}
