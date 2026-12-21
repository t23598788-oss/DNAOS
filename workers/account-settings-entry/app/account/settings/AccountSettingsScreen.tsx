/** Shared presentation for Account & Business Registration. */

import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

import AccountSettingsForm from './AccountSettingsForm'
import BusinessSettingsForm from './BusinessSettingsForm'
import type { CompanyLegalIdentity } from '@/app/api/account/_lib/companyLegalIdentity'

interface AccountSettingsScreenProps {
  hasIdentity?: boolean
  initialDisplayName?: string | null
  initialAvatarPath?: string
  initialEmail?: string | null
  initialContactEmail?: string | null
  initialContactPhone?: string | null
  initialCompanyId?: string | null
  emailVerified?: boolean
  initialProfiles: CompanyLegalIdentity[]
  preview?: boolean
  previewSavedRegistrySource?: any
}

export default function AccountSettingsScreen({
  hasIdentity = false,
  initialDisplayName = null,
  initialAvatarPath = '',
  initialEmail = null,
  initialContactEmail = null,
  initialContactPhone = null,
  initialCompanyId = null,
  emailVerified = false,
  initialProfiles,
  preview = false,
  previewSavedRegistrySource = null,
}: AccountSettingsScreenProps) {
  return (
    <div className='min-h-screen bg-[#FFFFFF] py-6 px-4'>
      <div className='max-w-[794px] mx-auto'>
        <div className='mb-4'>
          <Link data-dna-account-back="true"
            href='/workspace'
            className='inline-flex items-center gap-2 text-[14px] text-[#111111] hover:text-[#757575] transition'
          >
            <ArrowLeft className='w-4 h-4' />
            ย้อนกลับ Workspace
          </Link>
        </div>

        <div className='bg-[#FFFFFF] border border-[#CCCCCC] px-8 py-8 space-y-10'>
          <header className='text-center'>
            <h1 className='text-2xl font-bold text-[#111111] leading-tight'>
              Account &amp; Business Registration
            </h1>
          </header>

          <section className='space-y-4'>
            <div>
              <h2 className='text-xl font-bold text-[#111111] border-b-2 border-[#CCCCCC] pb-2'>
                1. ข้อมูลบัญชีและข้อมูลส่วนบุคคล
              </h2>
              <p className='text-xs text-[#757575] mt-2'>
                ตัวตนบัญชีผู้ใช้และช่องทางติดต่อของบัญชี — แยกจาก Company Legal Identity อย่างชัดเจน
              </p>
            </div>
            <AccountSettingsForm
              preview={preview}
              hasIdentity={hasIdentity}
              initialDisplayName={initialDisplayName}
              initialAvatarPath={initialAvatarPath}
              initialEmail={initialEmail}
              initialContactEmail={initialContactEmail}
              initialContactPhone={initialContactPhone}
              initialCompanyId={initialCompanyId}
              emailVerified={emailVerified}
            />
          </section>

          <section className='space-y-4'>
            <h2 className='text-xl font-bold text-[#111111] border-b-2 border-[#CCCCCC] pb-2'>
              2. ข้อมูลการประกอบธุรกิจ
            </h2>
            <p className='text-sm text-[#575757]'>
              ข้อมูลทะเบียนนิติบุคคลอ้างอิงจากกรมพัฒนาธุรกิจการค้า (DBD) กระทรวงพาณิชย์
            </p>
            <BusinessSettingsForm
              preview={preview}
              initialProfiles={initialProfiles}
              previewSavedRegistrySource={previewSavedRegistrySource}
            />
          </section>
        </div>
      </div>
    </div>
  )
}
