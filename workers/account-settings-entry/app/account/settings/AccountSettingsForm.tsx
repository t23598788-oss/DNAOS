/** Account Identity form — strictly personal account identity and contact channels. */

'use client'

import { isValidPhoneFormat } from "@/app/api/account/_lib/phoneFormat"
import {
  invalidateWorkspaceAvatar,
  markWorkspaceAvatarDirty,
  readWorkspaceAvatar,
  writeWorkspaceAvatar,
} from "./avatarCache"
import { useEffect, useRef, useState } from 'react'

interface Props {
  hasIdentity?: boolean
  initialDisplayName?: string | null
  initialAvatarPath?: string
  initialEmail?: string | null
  initialContactEmail?: string | null
  initialContactPhone?: string | null
  initialCompanyId?: string | null
  emailVerified?: boolean
  preview?: boolean
}

function isValidEmailFormat(value: string): boolean {
  const v = value.trim()
  if (!v) return true
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)
}


export default function AccountSettingsForm({
  hasIdentity = false,
  initialDisplayName = null,
  initialAvatarPath = '',
  initialEmail = null,
  initialContactEmail = null,
  initialContactPhone = null,
  initialCompanyId = null,
  emailVerified = false,
  preview = false,
}: Props) {
  const [initialLoading, setInitialLoading] = useState(true)
  const [loginEmail, setLoginEmail] = useState(initialEmail ?? '')
  const [firstName, setFirstName] = useState((initialDisplayName ?? '').trim().split(/\s+/)[0] ?? '')
  const [lastName, setLastName] = useState((initialDisplayName ?? '').trim().split(/\s+/).slice(1).join(' '))
  const [contactEmail, setContactEmail] = useState(initialContactEmail ?? '')
  const [contactPhone, setContactPhone] = useState(initialContactPhone ?? '')
  const [avatarPath, setAvatarPath] = useState('')
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  async function resolvePreview(path: string) {
    if (!path) { setAvatarPreview(null); return }
    if (initialEmail) {
      const cached = readWorkspaceAvatar(initialEmail, path)
      if (cached) { setAvatarPreview(cached.url); return }
    }
    try {
      const res = await fetch(`/api/account/avatar?path=${encodeURIComponent(path)}`)
      const json = await res.json()
      if (res.ok && json.url) {
        if (initialEmail) writeWorkspaceAvatar(initialEmail, path, json.url)
        setAvatarPreview(json.url)
      } else setAvatarPreview(null)
    } catch {
      setAvatarPreview(null)
    }
  }

  useEffect(() => {
    if (preview) {
      setInitialLoading(false)
      return
    }
    let cancelled = false
    async function load() {
      try {
        if (cancelled) return
        const path = initialAvatarPath
        setAvatarPath(path)
        if (path) await resolvePreview(path)
      } catch {
        if (!cancelled) setError('เกิดข้อผิดพลาด กรุณาลองใหม่')
      } finally {
        if (!cancelled) setInitialLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [initialAvatarPath, preview])

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (preview) return
    const file = e.target.files?.[0]
    if (!file) return
    const displayName = `${firstName} ${lastName}`.trim()
    if (!displayName) {
      setError('กรุณากรอกชื่อและนามสกุลก่อนเปลี่ยนรูปโปรไฟล์')
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }
    setError(null)
    setSuccess(null)
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/account/avatar', { method: 'POST', body: fd })
      const json = await res.json()
      if (!res.ok) { setError(json.error ?? 'อัปโหลดรูปไม่สำเร็จ'); return }
      const persist = await fetch('/api/account/identity', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ display_name: displayName, avatar_url: json.path }),
      })
      if (!persist.ok) {
        const persistJson = await persist.json().catch(() => ({}))
        setError(persistJson.error ?? 'บันทึกข้อมูลรูปโปรไฟล์ไม่สำเร็จ')
        return
      }
      if (avatarPath && avatarPath !== json.path) {
        invalidateWorkspaceAvatar(avatarPath)
        await fetch(`/api/account/avatar?path=${encodeURIComponent(avatarPath)}`, { method: 'DELETE' }).catch(() => {})
      }
      setAvatarPath(json.path)
      await resolvePreview(json.path)
      markWorkspaceAvatarDirty(initialEmail)
    } catch {
      setError('เกิดข้อผิดพลาด กรุณาลองใหม่')
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  async function handleRemoveAvatar() {
    if (preview) return
    if (!avatarPath) return
    const displayName = `${firstName} ${lastName}`.trim()
    if (!displayName) {
      setError('กรุณากรอกชื่อและนามสกุลก่อนลบรูปโปรไฟล์')
      return
    }
    setError(null)
    setSuccess(null)
    setUploading(true)
    try {
      const persist = await fetch('/api/account/identity', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ display_name: displayName, avatar_url: '' }),
      })
      if (!persist.ok) {
        const persistJson = await persist.json().catch(() => ({}))
        setError(persistJson.error ?? 'ลบข้อมูลรูปโปรไฟล์ไม่สำเร็จ')
        return
      }
      const res = await fetch(`/api/account/avatar?path=${encodeURIComponent(avatarPath)}`, { method: 'DELETE' })
      if (!res.ok) {
        const json = await res.json().catch(() => ({}))
        setError(json.error ?? 'ลบรูปไม่สำเร็จ')
        return
      }
      invalidateWorkspaceAvatar(avatarPath)
      markWorkspaceAvatarDirty(initialEmail)
      setAvatarPath('')
      setAvatarPreview(null)
    } catch {
      setError('เกิดข้อผิดพลาด กรุณาลองใหม่')
    } finally {
      setUploading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    if (preview) return
    e.preventDefault()
    setError(null)
    setSuccess(null)
    const displayName = `${firstName} ${lastName}`.trim()
    if (!displayName) { setError('กรุณากรอกชื่อ'); return }
    if (!isValidEmailFormat(contactEmail)) { setError('รูปแบบอีเมลติดต่อไม่ถูกต้อง'); return }
    if (!isValidPhoneFormat(contactPhone)) { setError('รูปแบบหมายเลขโทรศัพท์ไม่ถูกต้อง'); return }

    setLoading(true)
    try {
      const res = await fetch('/api/account/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          display_name: displayName,
          ...(initialCompanyId ? {
            company_id: initialCompanyId,
            contactEmail: contactEmail.trim(),
            contactPhone: contactPhone.trim(),
          } : {}),
        }),
      })

      const result = await res.json().catch(() => ({}))

      if (!res.ok || result.ok !== true) {
        setError('บันทึกข้อมูลบัญชีไม่สำเร็จ')
        return
      }

      setSuccess('บันทึกข้อมูลบัญชีเรียบร้อยแล้ว')
    } catch {
      setError('เกิดข้อผิดพลาด กรุณาลองใหม่')
    } finally {
      setLoading(false)
    }
  }

  if (initialLoading) {
    return <div className='text-sm text-[#111111] text-center py-6'>กำลังโหลด...</div>
  }

  const inputCls = 'w-full text-[14px] border border-[#CCCCCC] rounded px-3 py-2 bg-[#FFFFFF] text-[#111111] placeholder-[#757575] focus:outline-none focus:border-[#CCCCCC] disabled:opacity-50'
  const labelCls = 'block text-xs font-semibold text-[#111111] mb-1.5'

  return (
    <form onSubmit={handleSubmit} className='space-y-4'>
      <input
        ref={fileInputRef}
        type='file'
        accept='image/png,image/jpeg,image/webp,image/heic'
        onChange={handleFileChange}
        disabled={loading || uploading}
        className='hidden'
      />

      <div className='flex items-start gap-4'>
        <div className='flex flex-col items-center shrink-0'>
          <button
            type='button'
            onClick={() => fileInputRef.current?.click()}
            disabled={loading || uploading}
            className='relative w-20 h-20 rounded-full border border-[#CCCCCC] overflow-hidden bg-[#FFFFFF] flex items-center justify-center shrink-0 disabled:opacity-50'
            aria-label='เปลี่ยนรูปโปรไฟล์'
          >
            {avatarPreview ? (
              <img src={avatarPreview} alt='รูปโปรไฟล์' className='w-full h-full object-cover' />
            ) : (
              <svg width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#757575' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
                <line x1='12' y1='5' x2='12' y2='19' />
                <line x1='5' y1='12' x2='19' y2='12' />
              </svg>
            )}
          </button>
          <details className='relative mt-2'>
            <summary className='flex items-center gap-1 cursor-pointer list-none text-xs text-[#757575] hover:text-black'>
              <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
                <path d='M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z' />
              </svg>
              แก้ไขโปรไฟล์
            </summary>
            <div className='absolute left-0 top-full z-20 mt-2 w-44 rounded-lg border border-[#CCCCCC] bg-white p-1 shadow-lg'>
              <button
                type='button'
                disabled={loading || uploading}
                onClick={e => {
                  e.currentTarget.closest('details')?.removeAttribute('open')
                  fileInputRef.current?.click()
                }}
                className='block w-full rounded px-3 py-2 text-left text-xs hover:bg-gray-100 disabled:opacity-50'
              >
                เปลี่ยนรูปโปรไฟล์
              </button>
              {avatarPath && (
                <button
                  type='button'
                  disabled={loading || uploading}
                  onClick={e => {
                    if (!window.confirm('ต้องการลบรูปโปรไฟล์หรือไม่?')) return
                    e.currentTarget.closest('details')?.removeAttribute('open')
                    void handleRemoveAvatar()
                  }}
                  className='block w-full rounded px-3 py-2 text-left text-xs text-red-600 hover:bg-red-50 disabled:opacity-50'
                >
                  ลบรูปโปรไฟล์
                </button>
              )}
            </div>
          </details>
        </div>
        <div className='flex-1 min-w-0 space-y-3'>
          <div>
            <label className={labelCls}>อีเมลบัญชีหลัก (ห้ามเปลี่ยน)</label>
            <input type='email' value={loginEmail} disabled className={inputCls} />
          </div>

          {uploading && <p className='text-xs text-[#757575]'>กำลังอัปโหลด...</p>}
        </div>
      </div>

      <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
        <div>
          <label className={labelCls}>ชื่อ</label>
          <input type='text' value={firstName} onChange={(e) => setFirstName(e.target.value)} disabled={loading} className={inputCls} placeholder='ชื่อ' />
        </div>
        <div>
          <label className={labelCls}>นามสกุล</label>
          <input type='text' value={lastName} onChange={(e) => setLastName(e.target.value)} disabled={loading} className={inputCls} placeholder='นามสกุล' />
        </div>
      </div>

      <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
                  <div>
            <label className={labelCls}>อีเมลติดต่อ</label>
            <input type='email' value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} disabled={loading || !initialCompanyId} className={inputCls} placeholder='email@example.com' />
            <p className='mt-1 text-[10px] text-[#757575]'>
              รูปแบบอีเมล: {isValidEmailFormat(contactEmail) ? 'ถูกต้อง' : 'ไม่ถูกต้อง'}
            </p>
          </div>
          <div>
            <label className={labelCls}>หมายเลขโทรศัพท์ติดต่อ</label>
            <input type='tel' value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} disabled={loading || !initialCompanyId} className={inputCls} placeholder='0xx-xxx-xxxx' />
            <p className='mt-1 text-[10px] text-[#757575]'>
              รูปแบบหมายเลขโทรศัพท์: {isValidPhoneFormat(contactPhone) ? 'ถูกต้อง' : 'ไม่ถูกต้อง'}
            </p>
          </div>
      </div>
      {!initialCompanyId && (
        <p className='text-[10px] text-[#757575]'>ยังไม่มีบริษัทที่ผูกกับบัญชีนี้สำหรับบันทึกช่องทางติดต่อ</p>
      )}

      {error && (
        <div className='text-xs text-red-700 bg-red-50 border border-red-100 rounded-lg px-3 py-2'>{error}</div>
      )}
      {success && (
        <div className='text-xs text-emerald-800 bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2'>{success}</div>
      )}

      <div className='flex justify-end'>
        <button
          type='submit'
          disabled={loading || uploading}
          className='w-[112px] h-[36px] rounded-[6px] bg-[#E8F0FE] text-[#2563EB] text-sm font-semibold hover:bg-[#DCE6FC] transition disabled:opacity-40 disabled:cursor-not-allowed'
        >
          {loading ? 'กำลังบันทึก...' : 'บันทึก'}
        </button>
      </div>
    </form>
  )
}
