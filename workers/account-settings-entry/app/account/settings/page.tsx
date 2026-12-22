/** Account settings page (Next.js page with auth gate). */

import { requireAuthPage } from '@/core/auth/requireAuthPage'
import { supabaseAdmin } from '@/services/supabase/queries'
import {
  deriveCompanyLegalIdentity,
  groupProfilesByCompany,
  isCompanyClaimScope,
  pickCompanyProfile,
  type BusinessProfileRow,
  type CompanyRow,
} from '@/app/api/account/_lib/companyLegalIdentity'
import AccountSettingsScreen from './AccountSettingsScreen'

export const dynamic = 'force-dynamic'

export default async function AccountSettingsPage() {
  const user = await requireAuthPage('/account/settings')
  const verified = user.resolvedBy === 'id' && user.canonicalProfileId === user.id && user.emailConfirmed === true
  if (!verified) {
    return <main className='mx-auto max-w-[794px] px-4 py-6'>ยืนยันอีเมลก่อนเปิดการตั้งค่าบัญชี</main>
  }

  const db = supabaseAdmin()
  const { data: accountData, error: accountError } =
    await db.auth.admin.getUserById(user.id)
  if (accountError || accountData.user?.id !== user.id) {
    throw new Error('Account profile unavailable')
  }
  const accountMeta = accountData.user.user_metadata ?? {}
  const identity = await db.from('identities')
    .select('identity_id, display_name, email')
    .eq('auth_user_id', user.id)
    .maybeSingle()

  const { data: ownedCompanies, error: companiesError } = await db.from('companies')
    .select('id, type, name, tax_id, address, phone, email, organization_id')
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
  const profilesByCompanyId = groupProfilesByCompany(profileRows)
  const visibleOwnedRows = ownedRows.filter((company) =>
    isCompanyClaimScope(company, profilesByCompanyId.get(company.id) ?? []),
  )
  const legalProfiles = visibleOwnedRows.map((company) => {
    const companyProfiles = profilesByCompanyId.get(company.id) ?? []
    return deriveCompanyLegalIdentity(company, pickCompanyProfile(companyProfiles), companyProfiles)
  })
  const contactCompany =
    !settingsUnavailable && visibleOwnedRows.length === 1
      ? visibleOwnedRows[0]
      : null

  const identityRow = identity.data as { identity_id?: string; display_name?: string | null; email?: string | null } | null

  return (
    <AccountSettingsScreen
      hasIdentity={Boolean(identityRow)}
      initialDisplayName={identityRow?.display_name || (typeof accountMeta.full_name === 'string' ? accountMeta.full_name : null)}
      initialAvatarPath={typeof accountMeta.avatar_url === 'string' ? accountMeta.avatar_url : ''}
      initialEmail={user.email ?? identityRow?.email ?? null}
      initialContactEmail={contactCompany?.email ?? null}
      initialContactPhone={contactCompany?.phone ?? null}
      initialCompanyId={contactCompany?.id ?? null}
      emailVerified={verified}
      initialProfiles={settingsUnavailable ? [] : legalProfiles}
    />
  )
}
