/** Account settings page (Next.js page with auth gate). */

import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { requireAuthPage } from '@/core/auth/requireAuthPage'
import { supabaseAdmin } from '@/services/supabase/queries'
import {
  deriveCompanyLegalIdentity,
  type BusinessProfileRow,
  type CompanyRow,
} from '@/app/api/account/_lib/companyLegalIdentity'
import AccountSettingsForm from './AccountSettingsForm'
import BusinessSettingsForm from './BusinessSettingsForm'

export const dynamic = 'force-dynamic'

export default async function AccountSettingsPage() {
  const user = await requireAuthPage('/account/settings')
  const verified = user.resolvedBy === 'id' && user.canonicalProfileId === user.id && user.emailConfirmed === true
  if (!verified) {
    return <main className='mx-auto max-w-[794px] px-4 py-6'>ยืนยันอีเมลก่อนเปิดการตั้งค่าบัญชี</main>
  }

  const db = supabaseAdmin()
  const identity = await db.from('identities')
    .select('identity_id, display_name, email')
    .eq('auth_user_id', user.id)
    .maybeSingle()

  const { data: ownedCompanies, error: companiesError } = await db.from('companies')
    .select('id, name, tax_id, address, phone, email, organization_id')
    .eq('owner_user_id', user.id)
    .order('id')

  const ownedRows = (ownedCompanies ?? []) as CompanyRow[]
  const ownedIds = ownedRows.map((company) => company.id)
  const { data: profiles, error: profilesError } = ownedIds.length
    ? await db.from('business_profiles')
        .select('id, company_name, business_type, verified_status, channel_origin, company_id, entity_type, commercial_registration_no, legal_status, legal_verified_at, legal_verified_by, registry_source_reference, registry_snapshot, registry_verified_at')
        .in('company_id', ownedIds)
    : { data: [], error: null }

  const settingsUnavailable = Boolean(companiesError || profilesError)

  const profileRows = (profiles ?? []) as BusinessProfileRow[]
  const unconfirmedCompanyIds = new Set(
    profileRows
      .filter((profile) => {
        const hasEvidence =
          profile.channel_origin === "HUMAN_CONFIRMED" ||
          (typeof profile.commercial_registration_no === "string" && profile.commercial_registration_no.trim().length > 0) ||
          (typeof profile.registry_source_reference === "string" && profile.registry_source_reference.trim().length > 0) ||
          profile.registry_snapshot != null
        return !hasEvidence
      })
      .map((profile) => profile.company_id)
      .filter((id): id is string => typeof id === "string"),
  )
  const visibleOwnedRows = ownedRows.filter((company) => !unconfirmedCompanyIds.has(company.id))
  const legalProfiles = visibleOwnedRows.map((company) =>
    deriveCompanyLegalIdentity(
      company,
      profileRows.find((profile) => profile.company_id === company.id) ?? null,
    ),
  )
  const identityRow = identity.data as { identity_id?: string; display_name?: string | null; email?: string | null } | null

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
              hasIdentity={Boolean(identityRow)}
              initialDisplayName={identityRow?.display_name ?? null}
              initialEmail={user.email ?? identityRow?.email ?? null}
              initialContactEmail={null}
              initialContactPhone={null}
              initialCompanyId={null}
              emailVerified={verified}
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
              initialProfiles={settingsUnavailable ? [] : legalProfiles}
            />
          </section>
        </div>
      </div>
    </div>
  )
}
