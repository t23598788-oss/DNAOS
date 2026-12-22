-- Official Source of Truth for Company Legal Identity (2026-12-15)
--
-- Company legal identity must be backed by an official registry response
-- (DBD/BDEX or an authorised provider), never by manual self-entry. This
-- migration only extends the EXISTING public.business_profiles table with
-- the source reference, immutable snapshot, and verification timestamp
-- needed to prove that claim. It does not create a new table, delete any
-- existing row, or auto-verify legacy self-entered data.
--
-- Guarded because the table is present in Production/local history while
-- its original CREATE TABLE is not part of this repository's migration
-- chain (documented schema drift). On a database without the table this is
-- a no-op; no duplicate schema is created here.

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.tables
    WHERE table_schema = 'public'
      AND table_name = 'business_profiles'
  ) THEN
    ALTER TABLE public.business_profiles
      ADD COLUMN IF NOT EXISTS registry_source_reference text,
      ADD COLUMN IF NOT EXISTS registry_snapshot jsonb,
      ADD COLUMN IF NOT EXISTS registry_verified_at timestamptz;

    ALTER TABLE public.business_profiles
      DROP CONSTRAINT IF EXISTS business_profiles_registry_snapshot_object_chk;
    ALTER TABLE public.business_profiles
      ADD CONSTRAINT business_profiles_registry_snapshot_object_chk
      CHECK (registry_snapshot IS NULL OR jsonb_typeof(registry_snapshot) = 'object');

    COMMENT ON COLUMN public.business_profiles.registry_source_reference IS
      'Official registry reference returned by DBD/BDEX or an authorised provider. NULL means no official proof exists yet.';
    COMMENT ON COLUMN public.business_profiles.registry_snapshot IS
      'Verified immutable snapshot from the official registry, including company data plus person_identity and linking_authority evidence.';
    COMMENT ON COLUMN public.business_profiles.registry_verified_at IS
      'Time the official registry response was verified. Only set with registry_source_reference + registry_snapshot.';
  END IF;
END
$$;
