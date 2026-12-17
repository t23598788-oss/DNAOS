-- Account / Company Legal Identity schema parity (2026-12-16)
--
-- Purpose: make the repository migrations match the schema used by Account
-- Settings + Company Legal Identity while preserving existing rows.
--
-- This migration is intentionally additive and guarded:
--   * NO table is created here (business_profiles/companies already exist).
--   * Existing rows are not deleted and owner_user_id is NOT backfilled.
--   * Existing legal_status values are preserved; only newly added rows get
--     the default 'PENDING' (never VERIFIED).
--   * Registry snapshot columns are added by
--     20261215020000_business_profile_registry_snapshot.sql.
--   * Business Data Intelligence tables are added by
--     20261215030000_business_data_intelligence_central.sql.
--
-- Apply to Local only until a separate Production migration plan is approved.
-- Rollback: see reports/schema-parity-20261216 (no DROP is executed here).

DO $$
BEGIN
  -- 1) Company ownership used by Account Settings / account APIs.
  --    Production already has this nullable uuid column. On Local it is added
  --    without touching any existing row (all existing rows keep NULL until
  --    ownership is explicitly assigned by an authorized workflow).
  IF to_regclass('public.companies') IS NOT NULL THEN
    ALTER TABLE public.companies
      ADD COLUMN IF NOT EXISTS owner_user_id uuid;

    COMMENT ON COLUMN public.companies.owner_user_id IS
      'Account owner (auth.users.id) used for owner-scoped company access. Added for Local/Production schema parity; never backfilled automatically.';
  END IF;

  -- 2) Company Legal Identity pending/verification fields on the EXISTING
  --    business_profiles table. Registry evidence columns live in migration
  --    20261215020000.
  IF to_regclass('public.business_profiles') IS NOT NULL THEN
    ALTER TABLE public.business_profiles
      ADD COLUMN IF NOT EXISTS entity_type text,
      ADD COLUMN IF NOT EXISTS operation_type text,
      ADD COLUMN IF NOT EXISTS commercial_registration_no text,
      ADD COLUMN IF NOT EXISTS registered_capital numeric,
      ADD COLUMN IF NOT EXISTS legal_status text NOT NULL DEFAULT 'PENDING',
      ADD COLUMN IF NOT EXISTS legal_verified_at timestamptz,
      ADD COLUMN IF NOT EXISTS legal_verified_by uuid;

    IF NOT EXISTS (
      SELECT 1
      FROM pg_constraint
      WHERE conrelid = 'public.business_profiles'::regclass
        AND conname = 'business_profiles_entity_type_check'
    ) THEN
      ALTER TABLE public.business_profiles
        ADD CONSTRAINT business_profiles_entity_type_check
        CHECK (entity_type IS NULL OR entity_type IN ('INDIVIDUAL', 'JURISTIC'));
    END IF;

    IF NOT EXISTS (
      SELECT 1
      FROM pg_constraint
      WHERE conrelid = 'public.business_profiles'::regclass
        AND conname = 'business_profiles_operation_type_check'
    ) THEN
      ALTER TABLE public.business_profiles
        ADD CONSTRAINT business_profiles_operation_type_check
        CHECK (operation_type IS NULL OR operation_type IN (
          'MANUFACTURER', 'WAREHOUSE_OWNER', 'RESELLER',
          'SERVICE_PROVIDER', 'LOGISTICS_PROVIDER', 'OTHER'
        ));
    END IF;

    IF NOT EXISTS (
      SELECT 1
      FROM pg_constraint
      WHERE conrelid = 'public.business_profiles'::regclass
        AND conname = 'business_profiles_registered_capital_check'
    ) THEN
      ALTER TABLE public.business_profiles
        ADD CONSTRAINT business_profiles_registered_capital_check
        CHECK (registered_capital IS NULL OR registered_capital >= 0);
    END IF;

    IF NOT EXISTS (
      SELECT 1
      FROM pg_constraint
      WHERE conrelid = 'public.business_profiles'::regclass
        AND conname = 'business_profiles_legal_status_check'
    ) THEN
      ALTER TABLE public.business_profiles
        ADD CONSTRAINT business_profiles_legal_status_check
        CHECK (legal_status IN (
          'PENDING', 'DOCUMENTS_SUBMITTED', 'VERIFIED',
          'ACTIVE', 'REJECTED', 'SUSPENDED'
        ));
    END IF;

    IF NOT EXISTS (
      SELECT 1
      FROM pg_constraint
      WHERE conrelid = 'public.business_profiles'::regclass
        AND conname = 'business_profiles_legal_verified_by_fkey'
    ) THEN
      ALTER TABLE public.business_profiles
        ADD CONSTRAINT business_profiles_legal_verified_by_fkey
        FOREIGN KEY (legal_verified_by) REFERENCES auth.users(id);
    END IF;

    COMMENT ON COLUMN public.business_profiles.entity_type IS
      'Claimed entity type; INDIVIDUAL or JURISTIC. Does not prove legal identity.';
    COMMENT ON COLUMN public.business_profiles.operation_type IS
      'Business operation category entered for account operations.';
    COMMENT ON COLUMN public.business_profiles.commercial_registration_no IS
      'Claimed 13-digit registration number; not official verification evidence.';
    COMMENT ON COLUMN public.business_profiles.registered_capital IS
      'Claimed registered capital; not official verification evidence.';
    COMMENT ON COLUMN public.business_profiles.legal_status IS
      'Workflow status. VERIFIED is only valid with official registry evidence columns; manual claims remain PENDING.';
    COMMENT ON COLUMN public.business_profiles.legal_verified_at IS
      'Timestamp of official legal identity verification; only set with registry evidence.';
    COMMENT ON COLUMN public.business_profiles.legal_verified_by IS
      'User who recorded the official registry verification; only set with registry evidence.';
  END IF;
END
$$;
