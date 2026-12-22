# Account Settings & Business Identity — Backend Audit

> จัดทำโดยการตรวจของจริง (Production read-only + Local code/migrations) ไม่ได้แก้ไข Production
> วันที่: 2026-12-03

## 1. เส้นทางจริงขององค์ประกอบ (Relationships)

### 1.1 Auth / Identity
- `auth.users` (Supabase Auth) — PK `id` (uuid), มี `email`, `user_metadata` (full_name, avatar_url), `email_confirmed_at`
- `public.profiles` — PK `id` (uuid) FK → `auth.users.id` ON DELETE CASCADE; columns: `email`, `role` (enum app_role), `created_at`, `updated_at`
  - Trigger `on_auth_user_created` → `handle_new_user()` สร้าง profile อัตโนมัติเมื่อ signup (first user = super_admin, หลังจากนั้น customer)
  - RLS: `profiles_select_own` (auth.uid()=id), `profiles_select_admin_tier`; ไม่มี insert/update/delete policy สำหรับ client (เขียนได้เฉพาะ service-role)
- `public.entity_registry` — PK `id`; columns: `line_user_id`, `event_id`, `entity_type`, `entity_value` (jsonb), `confidence`, `created_at`. ไม่มี FK ไปยัง auth.users (ผูกกับ LINE event)

### 1.2 Business / Tenant
- `public.organizations` — PK `id`; `name`, `created_at`, `created_by` (uuid, ไม่มี FK constraint ที่ expose)
- `public.org_members` — PK (`organization_id`, `user_id`); FK `organization_id → organizations.id`; `user_id` (uuid, ไม่มี FK constraint ที่ expose แต่ logically = auth.users.id); `role` (text: owner/admin/member); `created_at`
- `public.companies` — PK `id`; FK `organization_id → organizations.id`; columns: `name`, `tax_id`, `address`, `phone`, `email`, `bank_name`, `bank_account_no`, `type` (enum CompanyType: CORE/CUSTOMER/SUPPLIER), `status` (enum CompanyStatus), `is_individual`, `line_user_id`, `created_at`, `updated_at`
- `public.business_profiles` — PK `id`; FK `company_id → companies.id`; columns: `company_name` (varchar), `business_type` (varchar, ตัวอย่าง: CONSTRUCTION_MATERIALS), `verified_status` (bool), `channel_origin` (varchar), `created_at`

  **ความสัมพันธ์ tenant:** `org_members.user_id → organizations.id → companies.organization_id → business_profiles.company_id`

### 1.3 Partner / Role / Location
- `public.partner_business_profiles` — PK `id`; FK `pit_profile_id → pit_profiles.id`, `facility_type_id → facility_types.id`, `role_code → role_definitions.code`, `company_id → companies.id`; columns: `business_category`, `capabilities` (jsonb), `sells_material_type_ids` (uuid[]), `readiness_status`, `contact_channel`, `contact_value`, `notes`, timestamps
- `public.role_definitions` — PK `code` (text); columns: `label_th`, `label_en`, `description_th`, `notify_channel`, `sort_order`, `active`, timestamps. ตัวอย่าง code: ROLE_CUSTOMER, ROLE_SUPPLIER_SAND, ROLE_TRANSPORTER, ROLE_ENGINEER
- `public.customer_sites` — PK `id`; FK `customer_company_id → companies.id`; columns: `site_name`, `address`, `province`, `district`, `subdistrict`, `postal_code`, `gps_lat`, `gps_lng` (numeric), contact/delivery fields, `is_active`, timestamps
- `public.facility_nodes` — PK `id`; columns: `facility_type`, `name`, `company_name`, contact, `latitude`, `longitude` (numeric), bank info, `status`, address (`subdistrict`,`district`,`province`,`postal_code`), hours, notes, timestamps. (ไม่มี FK ไปยัง companies)
- `public.suppliers_and_plants` — PK `id`; columns: `plant_type`, `name`, `company_name`, contact, `latitude`, `longitude`, address (`subdistrict`,`district`,`province`), hours, `status`, timestamps. (ไม่มี FK ไปยัง companies)
- `public.pit_profiles` — PK `id`; columns: `user_id` (uuid, ไม่มี FK constraint ที่ expose), `owner_type`, `pit_name`, contact, `address`, `latitude`, `longitude`, `is_open`, `large_vehicle_accessible`, `sub_district_id`, `district_id`, `province_id` (uuid, ไม่มี FK ที่ expose), `zip_code`, `entity_type`, `registered_name`, `taxpayer_id`, bank info, `place_name`, `formatted_address`, `geom` (geometry), `line_user_id`, `facility_type_id` (FK → facility_types), `source`, timestamps, `deleted_at`

## 2. Workers / RPC

### 2.1 `workers/business-onboarding` (Cloudflare Worker)
- Endpoint `POST /v1/secure/business/identity` รับ: `org_id`, `company_id`, `entity_type`, `operation_type`, `registration_no` (nullable), `tax_id`, `registered_capital` (nullable number ≥0)
- Validation: `requiredUuid`, `requiredString` (max length), `registered_capital` ต้องเป็น finite number ≥0; reject unknown keys
- เรียก RPC `register_business_identity_for_company` (schema public ตาม default) ด้วย token ของ user
- ไม่มีการ validate enum ของ `entity_type`/`operation_type` ใน worker (ปล่อยให้ RPC/DB ตัดสิน)

### 2.2 RPC `register_business_identity_for_company`
- **ไม่มี definition ใน repo** (grep ทั้ง repo ไม่พบ CREATE FUNCTION)
- **ไม่มีใน Production** (PostgREST คืน PGRST202 ทั้ง no-arg และ full-arg)
- พบเฉพาะใน Local test (`workers/business-onboarding/test-local.mjs`) ซึ่งเรียกผ่าน local supabase
- คาดว่าเขียนลง `business_profiles` (entity_type, operation_type, commercial_registration_no ← registration_no, registered_capital, legal_status='PENDING') แต่ production business_profiles ไม่มีคอลัมน์เหล่านี้

## 3. ความแตกต่าง Local vs Production

| รายการ | Production | Local (ตาม test-local) |
|---|---|---|
| `business_profiles` columns | `id, company_name, business_type, verified_status, channel_origin, created_at, company_id` | เพิ่ม `entity_type, operation_type, commercial_registration_no, registered_capital, legal_status` |
| RPC `register_business_identity_for_company` | ไม่มี (PGRST202) | มี (ใช้ใน test) |
| `org_members` FK ไป auth.users | ไม่มี constraint ที่ expose | (ตาม migration ไม่พบ) |
| `pit_profiles.province_id/district_id/sub_district_id` | uuid ไม่มี FK ที่ expose | (ไม่มี master table province/district/subdistrict ที่ expose) |
| `customer_sites`, `facility_nodes`, `suppliers_and_plants` | province/district/subdistrict เป็น text (ไม่มี FK) | เหมือนกัน |

**สรุป:** ฟีเจอร์ "ลงทะเบียนตัวตนทางธุรกิจ" (entity_type/operation_type/registration_no/tax_id/registered_capital) รองรับเฉพาะ Local เท่านั้น ไม่รองรับ Production → จึงเป็น BLOCKED ใน Production จริง

## 4. สิทธิ์เจ้าของข้อมูล (Production)

- `profiles`: client อ่านของตัวเองได้ (RLS), เขียนได้เฉพาะ service-role (ป้องกัน self-escalation)
- `org_members`: anon ถูกปฏิเสธ (permission denied); authenticated คาดว่าอ่านของตัวเองได้ (RLS ไม่ expose ใน openapi แต่ worker ใช้ user token)
- `business_profiles`, `companies`: anon ได้ [] (RLS filter); authenticated คาดว่าอ่านเฉพาะขององค์กรที่เป็นสมาชิก
- `attachments` storage: private bucket; เข้าผ่าน API route เท่านั้น
- Avatar API ใหม่: `requireAuth(ANY_AUTHENTICATED)` + path prefix `avatars/{auth.id}/` → cross-account 403 (ทดสอบแล้ว)

## 5. ความสัมพันธ์ PK/FK สำคัญ

| ตาราง | PK | FK ที่ expose |
|---|---|---|
| profiles | id | id → auth.users.id |
| organizations | id | — |
| org_members | (organization_id, user_id) | organization_id → organizations.id |
| companies | id | organization_id → organizations.id |
| business_profiles | id | company_id → companies.id |
| partner_business_profiles | id | pit_profile_id → pit_profiles.id; facility_type_id → facility_types.id; role_code → role_definitions.code; company_id → companies.id |
| customer_sites | id | customer_company_id → companies.id |
| pit_profiles | id | facility_type_id → facility_types.id |
| facility_nodes | id | — (ไม่มี FK) |
| suppliers_and_plants | id | — (ไม่มี FK) |

## 6. หลักฐานบัญชีทดสอบ

- สร้าง `accset-test@example.com` และ `accset-test2@example.com` แล้วลบผ่าน Admin API สำเร็จ
- ไม่มี `org_members` สำหรับ id ของทั้งสอง
- ไม่มี avatar object ค้างใน `attachments/avatars/` (list ว่าง)
- บัญชีจริง `t23598788@gmail.com` (id `33a80907-...`) ยังอยู่ครบ; metadata ไม่ถูกเปลี่ยน (คืนค่าว่างแล้ว)
- ไม่ได้สร้างหรือลบบัญชีเพิ่มหลังจากนี้

## 7. Field Mapping — หน้าตั้งค่า (ทุกช่อง)

### 7.1 โปรไฟล์ (Account) — รองรับ Production
| ช่อง | Source Code | API | Table | Column | Type | ค่าที่อนุญาต | เงื่อนไขบันทึก |
|---|---|---|---|---|---|---|---|
| อีเมล | AccountSettingsForm | sb.auth.getUser | auth.users | email | text | — | read-only |
| ชื่อ-สกุล | AccountSettingsForm | sb.auth.updateUser | auth.users | user_metadata.full_name | text | trim | updateUser data.full_name |
| รูปโปรไฟล์ | AccountSettingsForm + /api/account/avatar | POST/GET/DELETE /api/account/avatar | storage attachments | avatars/{uid}/... | image | png/jpeg/webp/heic ≤5MB | owner path only; 403 cross-account |
| บทบาทระบบ | page.tsx | session | profiles | role (enum) | app_role | super_admin..ai_service | read-only, ไม่แก้ |
| ยืนยันอีเมล | page.tsx | session | auth.users | email_confirmed_at | timestamptz | — | read-only |

### 7.2 ข้อมูลธุรกิจ (Business) — read-only Production
| ช่อง | Source | Table | Column | Type |
|---|---|---|---|---|
| สมาชิกองค์กร | page.tsx | org_members, organizations | organization_id, role, name | uuid, text, text |
| บริษัท | page.tsx | companies | id, name, tax_id, email, address, phone, type, status | uuid, text, text, text, text, text, enum, enum |
| โปรไฟล์ธุรกิจ | page.tsx | business_profiles | id, company_name, business_type, verified_status, channel_origin, company_id | uuid, varchar, varchar, bool, varchar, uuid |

### 7.3 รายละเอียดตัวตน/พื้นที่ — BLOCKED ใน Production
| ช่อง | แหล่งที่พบ | สถานะ |
|---|---|---|
| entity_type | business_profiles (Local only), pit_profiles.entity_type, worker | BLOCKED (production ไม่มีคอลัมน์/RPC) |
| operation_type | business_profiles (Local only), worker | BLOCKED |
| commercial_registration_no | business_profiles (Local only, worker: registration_no) | BLOCKED |
| registered_capital | business_profiles (Local only), worker | BLOCKED |
| จังหวัด/อำเภอ/ตำบล/ที่อยู่ | customer_sites, facility_nodes, suppliers_and_plants, pit_profiles (province_id/district_id/sub_district_id) | BLOCKED (ไม่มี master table exposed, ไม่ผูกกับ company) |
| พิกัด | customer_sites.gps_lat/gps_lng, facility_nodes, suppliers_and_plants, pit_profiles.latitude/longitude | BLOCKED |
| พื้นที่บริการ | ไม่พบตาราง service_area ที่ expose | BLOCKED |
| บทบาททางธุรกิจ (role_code) | partner_business_profiles.role_code → role_definitions.code | BLOCKED (ผูกกับ pit_profile/company, ไม่ผูก Auth Role) |

## 8. จุดที่ต้องแก้ก่อนดำเนินการเปลี่ยน Backend

1. **RPC หายใน Production:** `register_business_identity_for_company` ไม่มีใน Production และไม่มี definition ใน repo → ต้องสร้าง migration + deploy อย่างเป็นทางการ (ห้ามแก้ Production โดยตรงโดยไม่ผ่าน migration)
2. **Schema drift:** `business_profiles` ใน Production ขาดคอลัมน์ entity_type/operation_type/commercial_registration_no/registered_capital/legal_status ที่ Local มี → ต้อง migration เพิ่มคอลัมน์ (พร้อม RLS)
3. **Master data ที่อยู่:** ไม่มีตาราง province/district/subdistrict ที่ expose → ต้องตัดสินใจว่าจะใช้ text (ตาม customer_sites/facility_nodes) หรือสร้าง FK ใหม่ (ห้ามสร้างซ้ำโดยไม่ตรวจ)
4. **facility_nodes / suppliers_and_plants** ไม่มี FK ไปยัง companies → การผูกกับบัญชีผู้ใช้ต้องผ่าน org_members/company ไม่ใช่ facility โดยตรง
5. **pit_profiles.user_id** ไม่มี FK constraint ที่ expose → ต้อง verify RLS/ownership
6. **Validation ฝั่ง Backend:** worker validate เฉพาะ max length + capital number; enum ของ entity_type/operation_type ไม่ถูก validate → ต้องเพิ่ม allow-list ใน RPC/DB constraint
7. **Pre-Commit Guard:** ยัง exit 1 ด้วย 20 UNUSED modules (pre-existing) — ต้องจัดการก่อน commit งานใหม่ (mark entry_point หรือ declared_callers) โดยไม่ลบ DesktopWorkspaceShell
8. **ห้ามนำคำว่า BLOCKED หรือรายละเอียดทางวิศวกรรมไปวางบน UI** — ต้องเปลี่ยนเป็นความสามารถจริงหรือซ่อนฟิลด์ที่ยังไม่รองรับ ไม่แสดง "BLOCKED" ให้ผู้ใช้เห็น

## 9. ข้อเสนอแนะลำดับการทำงาน (ก่อนเปลี่ยน Backend)
1. สร้าง migration สำหรับ `business_profiles` columns ที่ขาด + RPC `register_business_identity_for_company` (พร้อม RLS และ constraints)
2. Deploy migration ไปยัง environment ทดสอบ (ไม่ใช่ Production โดยตรง) แล้วรัน test-local.mjs ให้ผ่าน
3. เพิ่ม allow-list enum สำหรับ entity_type/operation_type ใน RPC
4. ตรวจสอบ RLS ของ org_members/companies/business_profiles สำหรับ authenticated user
5. จัดการ UNUSED modules ใน guard (mark entry_point/declared_callers)
6. หลัง Backend พร้อม จึงกลับมาปรับ UI (ไม่ใช้คำว่า BLOCKED บนหน้าจอ)
