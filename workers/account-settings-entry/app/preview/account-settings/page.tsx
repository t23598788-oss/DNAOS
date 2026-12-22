/** Presentation-only local preview for Account & Business Registration. Disabled in production. */

import { notFound } from 'next/navigation'

import type { CompanyLegalIdentity } from '@/app/api/account/_lib/companyLegalIdentity'
import type { LookupSource } from '../../account/settings/BusinessSettingsForm'
import AccountSettingsScreen from '../../account/settings/AccountSettingsScreen'

const mockProfiles: CompanyLegalIdentity[] = [
  {
    company_id: 'preview-company-registered',
    company_name: 'บริษัท ตัวอย่าง จำกัด',
    entity_type: 'JURISTIC',
    registration_number: '1234567890123',
    tax_id: '1234567890123',
    registered_address: '123 ถนนตัวอย่าง กรุงเทพมหานคร',
    registration_status: 'REGISTERED',
    verification_status: 'PENDING',
    verified_at: null,
    source_reference: 'DBD/REF/PREVIEW',
    snapshot: null,
    person_identity_verified: false,
    linking_authority_verified: false,
    is_read_only: false,
    legacy_unverified: false,
  },
]

const mockSavedRegistrySource: LookupSource = {
  registrationNumber: '1234567890123',
  addressDetails: [],
  name: 'บริษัท ตัวอย่าง จำกัด',
  nameEn: 'Example Company Limited',
  sourceReference: 'DBD/REF/PREVIEW',
  registrationStatus: 'ยังดำเนินกิจการอยู่',
  registrationStatusCode: 'ACTIVE',
  verification_status: 'VERIFIED',
  fetchedAt: '2026-12-01T00:00:00.000Z',
  juristicType: 'นิติบุคคล',
  objectives: [],
  registeredCapital: 1000000,
  paidUpCapital: 1000000,
  registrationDate: '2020-01-01',
  branchName: 'สำนักงานใหญ่',
  location: null,
}

export default function PreviewAccountSettingsPage() {
  if (process.env.NODE_ENV === 'production') notFound()

  return (
    <AccountSettingsScreen
      preview
      hasIdentity
      initialDisplayName='Preview User'
      initialEmail='preview@example.com'
      initialContactEmail='contact@example.com'
      initialContactPhone='0812345678'
      initialCompanyId='preview-company-registered'
      emailVerified
      initialProfiles={mockProfiles}
      previewSavedRegistrySource={mockSavedRegistrySource}
    />
  )
}
