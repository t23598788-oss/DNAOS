# Identity & Partner Backend — Assembly Plan (ก่อนลงมือแก้ Backend)

> จัดทำโดยการตรวจของจริง (Production read-only + Git commit cf32a37c) ไม่ได้แก้ไข Production, ไม่มี UI, ไม่สร้างทะเบียนซ้ำ
> วันที่: 2026-12-03

## 1. หลักฐานที่ยืนยันแล้ว (Verified)

### 1.1 ข้อมูลจริงใน Production (read-only)
| ตาราง | จำนวน | หมายเหตุ |
|---|---|---|
| identities | 24 | ทุกแถวเชื่อม auth.users ผ่าน identity_memberships (3/3) |
| identity_memberships | 3 | identities ↔ auth.users ครบ |
| core_identities | 11 | ทุกแถว master_type='person', **auth_user_id = NULL** |
| identity_provider_accounts | (provider='PHONE') | ผูก core_identities |
| identity_business_capabilities | 11 | ทุกแถวเชื่อม partner_business_profiles ถูกต้อง |
| partner_business_profiles | 11 | **ยังไม่มี company_id** (ต้องประกอบก่อนเปิดใช้กิจกรรม) |
| partner_collaborations | 0 | ตาราง + FK พร้อม |

### 1.2 Constraints ที่ยืนยันแล้ว (จาก migration cf32a37c)
- `core_identities.master_type`: `person`, `business`, `system`
- `core_identities.status`: `active`, `inactive`, `merged`, `deleted`
- `identity_provider_accounts.provider`: `LINE`, `FACEBOOK`, `TIKTOK`, `WHATSAPP`, `GOOGLE`, `EMAIL`, `PHONE`
- `identity_business_capabilities.capability_type`: `partner_profile`, `quarry`, `concrete_plant`, `ecommerce_store`, `logistics_fleet`, `pit_profile`
- `partner_collaborations.relation_type`: `OWNS`, `SHARES`, `RELIES_ON`, `SERVES_ZONE`, `SUBCONTRACTS`
- `partner_business_profiles.readiness_status`: `READY`, `PENDING`, `INACTIVE`, `SUSPENDED` (จาก openapi)
- `partner_collaborations`: CHECK `source_partner_profile_id <> target_partner_profile_id`

### 1.3 สิทธิ์เดิม (RLS)
- `identities`: อ่านเฉพาะ `auth.uid() = auth_user_id`
- `core_identities`, `identity_provider_accounts`, `identity_business_capabilities`: **service_role เท่านั้น** (ไม่มี policy สำหรับ authenticated/anon)
- `partner_collaborations`, `partner_business_profiles`: RLS เปิดแต่ **ไม่มี Policy ที่ตรวจพบ** → ไม่มีใครอ่านได้ผ่าน client (ต้องผ่าน service_role)
- `core_identities.auth_user_id`: UNIQUE partial index (WHERE NOT NULL) → 1 auth user = 1 core identity

### 1.4 Source Code ต้นฉบับ (commit cf32a37c)
- `supabase/migrations/20261110150000_partner_assets_and_channel_bindings.sql` — partner_assets, partner_collaborations, partner_channel_bindings, resolve_or_create_channel_binding
- `supabase/migrations/20261110190000_unified_identity_layer1_layer2.sql` — core_identities, identity_provider_accounts, identity_business_capabilities, RLS, backfill
- `supabase/migrations/20261110191000_resolve_core_identity_rpc.sql` — resolve_or_create_core_identity RPC
- `engines/canonical/partner-binding-write.ts` — canonical write authority (createCustomerPartnerProfile, bindLineChannelToPartner)

### 1.5 Gateway & กลไกเดิม
- `workers/api-gateway` = proxy เท่านั้น (ไม่มี auth/DB/logic) → runtime เก็บ X-DNA-Token → profiles.role → dispatcher
- `handle_new_user` (trigger) = สร้าง `profiles` (role default customer; first user super_admin)
- `handle_new_user_identity` (trigger) = ทำงาน AFTER INSERT auth.users, สร้าง `identities` เท่านั้น (ไม่สร้าง core_identities)
- `resolve_or_create_core_identity` = สร้าง core_identity จาก Provider (ไม่ผูก auth_user_id, และ **เขียนทับ master_display_name/master_avatar_url** ด้วย COALESCE)

## 2. โครงสร้างเดิมที่ต้องใช้ (Reuse, ห้ามสร้างซ้ำ)

### 2.1 Auth / Account Anchor
- `auth.users` — PK `id` (uuid)
- `public.profiles` — PK `id` FK → auth.users.id; `email`, `role` (enum app_role)
- `public.identities` — PK `identity_id`; `auth_user_id` (uuid, ไม่มี FK), `email`, `display_name`, timestamps

### 2.2 Core Identity (Provider-agnostic)
- `public.core_identities` — PK `id`; `auth_user_id` (uuid, FK → auth.users.id ON DELETE SET NULL, UNIQUE partial), `master_type` (CHECK), `master_display_name`, `master_avatar_url`, `primary_email`, `status` (CHECK), `metadata` (jsonb), timestamps
- `public.identity_provider_accounts` — PK `id`; FK `core_identity_id → core_identities.id` CASCADE; `provider` (CHECK), `provider_user_id`, `provider_display_name`, `provider_avatar_url`, `access_token`, `refresh_token`, `token_expires_at`, `scopes` (text[]), `raw_profile` (jsonb), `is_primary`, timestamps; UNIQUE (provider, provider_user_id)

### 2.3 Business Capability / Partner
- `public.identity_business_capabilities` — PK `id`; FK `core_identity_id → core_identities.id` CASCADE; `capability_type` (CHECK), `capability_ref_id` (uuid, ไม่มี FK), `capability_ref_table` (text), `metadata` (jsonb), timestamps; UNIQUE (core_identity_id, capability_type, capability_ref_id)
- `public.partner_business_profiles` — PK `id`; FK `pit_profile_id → pit_profiles.id`, `facility_type_id → facility_types.id`, `role_code → role_definitions.code`, `company_id → companies.id` ( nullable, ปัจจุบัน 11 แถวไม่มี company_id); `business_category`, `capabilities` (jsonb), `sells_material_type_ids` (uuid[]), `readiness_status` (READY/PENDING/INACTIVE/SUSPENDED), `contact_channel`, `contact_value`, `notes`, timestamps
- `public.role_definitions` — PK `code` (text); `label_th`, `label_en`, `description_th`, `notify_channel`, `sort_order`, `active`, timestamps (ทะเบียนบทบาทธุรกิจเดิม)
- `public.partner_collaborations` — PK `id`; FK `source_partner_profile_id → partner_business_profiles.id` CASCADE, `target_partner_profile_id → partner_business_profiles.id` CASCADE; `relation_type` (CHECK: OWNS/SHARES/RELIES_ON/SERVES_ZONE/SUBCONTRACTS), `capability`, `zone`, `active`, `notes`, timestamps; CHECK source ≠ target

### 2.4 Tenant / Company
- `public.organizations`, `public.org_members`, `public.companies`, `public.business_profiles` (จาก audit ก่อนหน้า)

### 2.5 Canonical Write Engine (ใช้เดิม, ห้ามสร้างซ้ำ)
- `engines/canonical/partner-binding-write.ts` — `createCustomerPartnerProfile()`, `bindLineChannelToPartner()` — single authority สำหรับ turning LINE contact → partner/customer profile + binding + capability overlay
- `recordCanonicalAudit()` — audit ทุก write

### 2.6 RPC / Functions (เดิม)
- `resolve_or_create_core_identity(p_provider, p_provider_user_id, p_display_name?, p_avatar_url?)` — สร้าง/คืน core_identity จาก Provider
- `resolve_or_create_channel_binding(p_channel_type, p_channel_user_id, p_display_name?)` — auto-learn channel binding
- `ensure_external_party_identity(p_provider, p_external_subject_id)` — silent onboarding, 1 person per unmapped subject
- `manage_org_member(p_org_id, p_target_user_id, p_action, p_role?)` — fail-closed org membership

## 3. ปัญหาที่ต้องประกอบ (Defects to fix via migration, ไม่แก้ Production โดยตรง)

1. **resolve_or_create_core_identity เขียนทับ master_***: ใช้ `COALESCE(p_display_name, master_display_name)` → ถ้า Provider ส่ง display_name จะ overwrite ค่าที่ผู้ใช้กำหนด → ต้องแก้เป็น `COALESCE(master_display_name, p_display_name)` (เขียนเฉพาะเมื่อยังว่าง) ผ่าน migration (CREATE OR REPLACE) ภายหลัง
2. **core_identities.auth_user_id = NULL ทั้ง 11 แถว**: ต้องเชื่อมด้วยตนเอง (ผู้ใช้เลือก) ผ่าน Backend เดิม — **ห้าม auto-link** 11 รายการ
3. **partner_business_profiles.company_id = NULL ทั้ง 11 แถว**: ต้องประกอบ tenant linkage (org_members → companies) ก่อนเปิดใช้กิจกรรมทางธุรกิจ
4. **partner_collaborations & partner_business_profiles ไม่มี RLS Policy**: ต้องเพิ่ม policy (authenticated read own / admin workspace read) ผ่าน migration ภายหลัง
5. **handle_new_user_identity สร้าง identities เท่านั้น**: ไม่สร้าง core_identities → ต้อง trigger/flow แยกสำหรับ Provider onboarding (ใช้ resolve_or_create_core_identity)

## 4. เงื่อนไขที่ต้องประกอบก่อนอนุญาตให้เปิดใช้ความสามารถทางธุรกิจ

1. **ยืนยันเจ้าของตัวตน (Core Identity Verification):** ผู้ใช้เลือกประเภทตัวตน (person/business/system) เอง; ก่อนเชื่อม `core_identities.auth_user_id` ต้องผ่านกลไกยืนยัน (OTP/Provider) — ห้าม auto-link 11 รายการ
2. **ไม่ให้ Provider เขียนทับโปรไฟล์หลัก:** แก้ RPC ให้ COALESCE(master_*, p_*) (เขียนเฉพาะเมื่อ master ว่าง) ผ่าน migration ภายหลัง
3. **Capability linkage:** `identity_business_capabilities` เชื่อม core_identity กับ `partner_business_profiles` (capability_type ตาม CHECK, capability_ref_table='partner_business_profiles'); ต้อง verify capability_ref_id มีจริง
4. **Role registration:** ใช้ `role_definitions` เป็นทะเบียนเดิม (code active=true) — ห้ามสร้างทะเบียนซ้ำ; `partner_business_profiles.role_code` ต้องอ้างอิง code ที่ active
5. **Partner collaboration:** ใช้ `partner_collaborations` ตาม relation_type ที่ CHECK รองรับ (OWNS/SHARES/RELIES_ON/SERVES_ZONE/SUBCONTRACTS); source ≠ target
6. **Tenant boundary:** การเข้าถึง company/partner_profile ต้องผ่าน org_members → companies → partner_business_profiles.company_id; ใช้ auth.uid() เป็นหลักฐานสิทธิ์; org membership เพียงอย่างเดียวไม่ใช่หลักฐานแก้ไขบริษัท
7. **Readiness gate:** partner_business_profiles.readiness_status ต้องเป็น READY ก่อนเปิดกิจกรรม; ถ้า PENDING/INACTIVE/SUSPENDED → ห้ามเปิด
8. **Company linkage gate:** partner_business_profiles.company_id ต้องไม่เป็น NULL ก่อนเปิดกิจกรรม (ปัจจุบัน 11 แถวยังไม่มี)
9. **RLS & service_role:** รักษา RLS; เขียนได้เฉพาะผ่าน service-role ใน API route ที่ requireAuth แล้ว; ห้ามเปิด client write โดยตรง
10. **Validation:** รักษา requiredString/requiredUuid/max length/enum allow-list ตาม worker pattern; ห้ามลด Validation

## 5. แผนประกอบ Backend (ไฟล์/ฟังก์ชัน/ตาราง/เงื่อนไข)

### 5.1 ไฟล์ที่ต้องสร้าง/แก้ (ใน app/, ผ่าน Gateway เดิม)
- `app/api/identity/core/route.ts` (ใหม่) — `requireAuth(ANY_AUTHENTICATED)`:
  - GET: คืน core_identity + provider_accounts ของ auth.uid() (service-role read scoped by auth_user_id)
  - PATCH: อัปเดต master_display_name/master_avatar_url (เฉพาะผู้ใช้กำหนด; ห้าม Provider override)
- `app/api/identity/resolve/route.ts` (ใหม่) — เรียก RPC `resolve_or_create_core_identity` ด้วย token ของ user; อัปเดต provider fields เท่านั้น
- `app/api/identity/link/route.ts` (ใหม่) — เชื่อม core_identities.auth_user_id = auth.uid() (ผู้ใช้เลือก, มี verification gate; ห้าม auto-link 11 รายการ)
- `app/api/identity/capabilities/route.ts` (ใหม่) — เชื่อม core_identity กับ partner_business_profiles (insert identity_business_capabilities หลัง verify capability_ref_id)
- `app/api/partner/collaborations/route.ts` (ใหม่) — CRUD partner_collaborations โดย verify relation_type ผ่าน CHECK constraint
- `app/api/partner/profiles/route.ts` (ใหม่) — ประกอบ tenant linkage (company_id) ผ่าน org_members → companies
- `core/auth/requireAuth.ts` (ใช้เดิม, ไม่แก้)
- `services/supabase/queries.ts` (ใช้เดิม, ไม่แก้)
- `engines/canonical/partner-binding-write.ts` (ใช้เดิมเป็น canonical authority, ไม่สร้างซ้ำ)

### 5.2 ฟังก์ชัน/trigger ที่ต้องประกอบ
- `handle_new_user` (trigger เดิม) — สร้าง profiles (ไม่แก้)
- `handle_new_user_identity` (trigger เดิม) — สร้าง identities เท่านั้น (ไม่แก้)
- `resolve_or_create_core_identity` (RPC) — แก้ผ่าน migration ภายหลัง (COALESCE master_* priority)
- `resolve_or_create_channel_binding` (RPC เดิม) — auto-learn channel binding
- `ensure_external_party_identity` (RPC เดิม) — silent onboarding
- `manage_org_member` (RPC เดิม) — org membership management

### 5.3 ตารางที่ต้องประกอบ (ไม่สร้างซ้ำ)
- `core_identities`, `identity_provider_accounts`, `identity_business_capabilities`, `partner_business_profiles`, `role_definitions`, `partner_collaborations`, `partner_channel_bindings`, `partner_assets`
- `identities`, `identity_memberships`, `organizations`, `org_members`, `companies`, `business_profiles`, `pit_profiles`

### 5.4 เงื่อนไขการอนุญาต (Pre-conditions)
1. ยืนยันเจ้าของตัวตนผ่านกลไกเดิม (OTP/Provider) ก่อนเชื่อม core_identities.auth_user_id
2. ตรวจสอบ auth_user_id ownership — core_identities.auth_user_id ต้องตรงกับ session user; ห้าม cross-account
3. ตรวจสอบ capability_ref_id — ต้องมีจริงใน partner_business_profiles และ company ต้องเป็นของ org ที่ user เป็นสมาชิก
4. ตรวจสอบ role_code — ต้องมีใน role_definitions และ active=true
5. ตรวจสอบ relation_type — ต้องผ่าน CHECK constraint (OWNS/SHARES/RELIES_ON/SERVES_ZONE/SUBCONTRACTS)
6. ตรวจสอบ readiness_status — ต้องเป็น READY ก่อนเปิดกิจกรรม
7. ตรวจสอบ company_id — ต้องไม่เป็น NULL ก่อนเปิดกิจกรรม
8. ตรวจสอบ RLS — anon ต้องไม่อ่านข้อมูล; authenticated อ่านเฉพาะของตัวเอง (หรือ service_role)
9. ตรวจสอบ Provider override — RPC ต้องไม่เขียนทับ master_* ที่ผู้ใช้กำหนด

## 6. Validation ที่ต้องรักษา (ห้ามลด)

- UUID validation (requiredUuid pattern) สำหรับ core_identity_id, capability_ref_id, partner_profile_id, company_id, org_id
- requiredString max length สำหรับ display_name, capability_type, relation_type, zone, notes, business_category
- enum allow-list: master_type (person/business/system), status (active/inactive/merged/deleted), provider (LINE/FACEBOOK/TIKTOK/WHATSAPP/GOOGLE/EMAIL/PHONE), capability_type (partner_profile/quarry/concrete_plant/ecommerce_store/logistics_fleet/pit_profile), relation_type (OWNS/SHARES/RELIES_ON/SERVES_ZONE/SUBCONTRACTS), readiness_status (READY/PENDING/INACTIVE/SUSPENDED)
- reject unknown keys ใน request body
- source ≠ target ใน partner_collaborations

## 7. ขอบเขต RLS & service_role

- อ่าน/เขียน core_identities, identity_provider_accounts, identity_business_capabilities ทำผ่าน service-role ใน API route เท่านั้น (requireAuth แล้ว)
- partner_collaborations & partner_business_profiles: RLS เปิดแต่ไม่มี policy → ต้องเพิ่ม policy ผ่าน migration ภายหลัง (authenticated read own / admin workspace read)
- identities: อ่านเฉพาะ auth.uid() = auth_user_id (policy เดิม)
- ห้ามเปิด client write โดยตรง; ห้ามเปลี่ยนสิทธิ์ผู้ใช้โดยพลการ

## 8. Out of Scope (ยังไม่ทำ)

- ไม่เพิ่ม UI (ตามคำขอ)
- ไม่แก้ Production (เฉพาะ read-only inspection + แผน migration ภายหลัง)
- ไม่สร้างทะเบียนซ้ำ / ไม่สร้าง auth/ตาราง/schema ใหม่
- ไม่ลด Validation
- ไม่เปลี่ยนสิทธิ์ผู้ใช้โดยพลการ
- ไม่ commit (Pre-Commit Guard ยัง exit 1 pre-existing)

## 9. ลำดับการทำงานที่เสนอ (ก่อนลงมือแก้ Backend)

1. แก้ RPC `resolve_or_create_core_identity` ผ่าน migration (COALESCE master_* priority) — ไม่แก้ Production โดยตรง
2. เพิ่ม RLS policy สำหรับ partner_collaborations & partner_business_profiles ผ่าน migration
3. ออกแบบ API routes ใน app/api/ (ข้อ 5.1) โดย reuse RPC/tables/engines เดิม
4. รักษา Validation + RLS + service_role boundary (ข้อ 6, 7)
5. ประกอบ tenant linkage (company_id) สำหรับ 11 partner_business_profiles ผ่าน Backend เดิม
6. เชื่อม core_identities.auth_user_id ด้วยตนเอง (ผู้ใช้เลือก + verification gate) — ห้าม auto-link
7. ทดสอบบน Local/Staging (ไม่ใช่ Production) — บันทึก/อ่านกลับ/cross-account
8. รัน Pre-Commit Guard ให้ผ่าน (จัดการ UNUSED modules ก่อน)
9. เท่านั้นจึงพิจารณาเพิ่ม UI
