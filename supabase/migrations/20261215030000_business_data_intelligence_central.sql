-- Business Data Intelligence — central external business-data store (2026-12-15)
--
-- Scope: stores external/public official business data SEPARATELY from
-- account-owned operational records (companies, business_profiles,
-- business_events). It does not alter or delete any existing table or row.
-- External data is global and read through authenticated DNA OS APIs;
-- account-owned watches and company links are scoped by owner_user_id.
--
-- Apply to Local only until production release is explicitly authorised.

-- 1) Source registry (seeded from registry/business-data-sources.json)
CREATE TABLE IF NOT EXISTS public.business_data_sources (
  source_code               text PRIMARY KEY,
  name                      text NOT NULL,
  organization              text NOT NULL,
  access_url                text NOT NULL,
  access_class              text NOT NULL CHECK (access_class IN (
                              'PUBLIC_OPEN', 'REGISTERED_API', 'CONTRACT_REQUIRED', 'LICENSED_COMMERCIAL'
                            )),
  auth_requirement          text NOT NULL,
  license_code              text NOT NULL,
  license_summary           text NOT NULL,
  redistribution_allowed    boolean NOT NULL DEFAULT false,
  commercial_use_allowed    boolean NOT NULL DEFAULT false,
  cost_summary              text NOT NULL DEFAULT '',
  status                    text NOT NULL CHECK (status IN ('VERIFIED', 'PARTIAL', 'BLOCKED')),
  capabilities              jsonb NOT NULL DEFAULT '{}'::jsonb,
  limitations               jsonb NOT NULL DEFAULT '[]'::jsonb,
  datasets                  jsonb NOT NULL DEFAULT '[]'::jsonb,
  terms_evidence            jsonb NOT NULL DEFAULT '[]'::jsonb,
  verified_at               timestamptz,
  last_checked_at           timestamptz,
  created_at                timestamptz NOT NULL DEFAULT now(),
  updated_at                timestamptz NOT NULL DEFAULT now()
);

-- 2) Canonical entity (one row per registration number / future security symbol)
CREATE TABLE IF NOT EXISTS public.business_intelligence_entities (
  id                        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_number       text NOT NULL UNIQUE CHECK (registration_number ~ '^[0-9]{13}$'),
  security_symbol           text,
  name_th                   text,
  name_en                   text,
  entity_type               text,
  registration_status_code  text,
  registration_status_text  text,
  registered_address        text,
  province_code             text,
  province_name             text,
  district_code             text,
  district_name             text,
  subdistrict_code          text,
  subdistrict_name          text,
  objective_code            text,
  objective_th              text,
  objective_en              text,
  registered_capital        numeric CHECK (registered_capital IS NULL OR registered_capital >= 0),
  paid_up_capital           numeric CHECK (paid_up_capital IS NULL OR paid_up_capital >= 0),
  registration_date         date,
  branch_name               text,
  source_code               text NOT NULL REFERENCES public.business_data_sources(source_code),
  source_reference          text NOT NULL,
  latest_snapshot           jsonb NOT NULL CHECK (jsonb_typeof(latest_snapshot) = 'object'),
  verification_status       text NOT NULL CHECK (verification_status IN ('UNVERIFIED', 'VERIFIED', 'CONFLICT')),
  latest_fetched_at         timestamptz NOT NULL,
  first_seen_at             timestamptz NOT NULL DEFAULT now(),
  last_seen_at              timestamptz NOT NULL DEFAULT now(),
  last_changed_at           timestamptz,
  created_at                timestamptz NOT NULL DEFAULT now(),
  updated_at                timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_bi_entities_province ON public.business_intelligence_entities(province_code);
CREATE INDEX IF NOT EXISTS idx_bi_entities_status ON public.business_intelligence_entities(registration_status_code);
CREATE INDEX IF NOT EXISTS idx_bi_entities_objective ON public.business_intelligence_entities(objective_code);
CREATE INDEX IF NOT EXISTS idx_bi_entities_capital ON public.business_intelligence_entities(registered_capital);
CREATE INDEX IF NOT EXISTS idx_bi_entities_reg_date ON public.business_intelligence_entities(registration_date);
CREATE INDEX IF NOT EXISTS idx_bi_entities_symbol ON public.business_intelligence_entities(security_symbol);

-- evidence_type on the entity (mirrors observations): LIVE_SOURCE for real source data, TEST_FIXTURE for local fixtures
ALTER TABLE public.business_intelligence_entities
  ADD COLUMN IF NOT EXISTS evidence_type text NOT NULL DEFAULT 'LIVE_SOURCE';
ALTER TABLE public.business_intelligence_entities
  DROP CONSTRAINT IF EXISTS business_intelligence_entities_evidence_type_check;
ALTER TABLE public.business_intelligence_entities
  ADD CONSTRAINT business_intelligence_entities_evidence_type_check
  CHECK (evidence_type IN ('LIVE_SOURCE', 'TEST_FIXTURE'));

-- 3) Immutable observations (every distinct payload is kept; duplicates are rejected by hash)
CREATE TABLE IF NOT EXISTS public.business_data_observations (
  id                        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_id                 uuid NOT NULL REFERENCES public.business_intelligence_entities(id) ON DELETE CASCADE,
  source_code               text NOT NULL REFERENCES public.business_data_sources(source_code),
  source_reference          text NOT NULL,
  resource_url              text,
  http_status               integer,
  fetched_at                timestamptz NOT NULL,
  published_at              timestamptz,
  content_type              text,
  payload_hash              text NOT NULL,
  raw_payload               jsonb NOT NULL CHECK (jsonb_typeof(raw_payload) = 'object'),
  normalized_snapshot       jsonb NOT NULL CHECK (jsonb_typeof(normalized_snapshot) = 'object'),
  verification_status       text NOT NULL CHECK (verification_status IN ('UNVERIFIED', 'VERIFIED', 'CONFLICT')),
  conflict_reasons          text[] NOT NULL DEFAULT '{}'::text[],
  person_identity_verified  boolean NOT NULL DEFAULT false,
  linking_authority_verified boolean NOT NULL DEFAULT false,
  evidence_type             text NOT NULL DEFAULT 'LIVE_SOURCE' CHECK (evidence_type IN ('LIVE_SOURCE', 'TEST_FIXTURE')),
  created_at                timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.business_data_observations
  ADD COLUMN IF NOT EXISTS evidence_type text NOT NULL DEFAULT 'LIVE_SOURCE';
ALTER TABLE public.business_data_observations
  DROP CONSTRAINT IF EXISTS business_data_observations_evidence_type_check;
ALTER TABLE public.business_data_observations
  ADD CONSTRAINT business_data_observations_evidence_type_check
  CHECK (evidence_type IN ('LIVE_SOURCE', 'TEST_FIXTURE'));

CREATE INDEX IF NOT EXISTS idx_bi_observations_entity_fetched
  ON public.business_data_observations(entity_id, fetched_at DESC);
CREATE INDEX IF NOT EXISTS idx_bi_observations_hash
  ON public.business_data_observations(entity_id, source_code, payload_hash);
CREATE INDEX IF NOT EXISTS idx_bi_observations_source
  ON public.business_data_observations(source_code, fetched_at DESC);

-- 4) Change ledger (append-only; history of what changed between observations)
CREATE TABLE IF NOT EXISTS public.business_data_changes (
  id                        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_id                 uuid NOT NULL REFERENCES public.business_intelligence_entities(id) ON DELETE CASCADE,
  from_observation_id       uuid REFERENCES public.business_data_observations(id) ON DELETE SET NULL,
  to_observation_id         uuid NOT NULL REFERENCES public.business_data_observations(id) ON DELETE CASCADE,
  field_name                text NOT NULL,
  old_value                 jsonb,
  new_value                 jsonb,
  severity                  text NOT NULL CHECK (severity IN ('LOW', 'MEDIUM', 'HIGH')),
  change_type               text NOT NULL DEFAULT 'FIELD_CHANGED',
  detected_at               timestamptz NOT NULL DEFAULT now(),
  acknowledged_at           timestamptz,
  acknowledged_by           uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  UNIQUE (to_observation_id, field_name)
);

CREATE INDEX IF NOT EXISTS idx_bi_changes_entity_detected
  ON public.business_data_changes(entity_id, detected_at DESC);
CREATE INDEX IF NOT EXISTS idx_bi_changes_unack
  ON public.business_data_changes(entity_id) WHERE acknowledged_at IS NULL;

-- 5) Financial facts (historical income statement / balance sheet metrics)
CREATE TABLE IF NOT EXISTS public.business_data_financial_facts (
  id                        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_id                 uuid NOT NULL REFERENCES public.business_intelligence_entities(id) ON DELETE CASCADE,
  observation_id            uuid NOT NULL REFERENCES public.business_data_observations(id) ON DELETE CASCADE,
  source_code               text NOT NULL REFERENCES public.business_data_sources(source_code),
  fiscal_year               integer NOT NULL CHECK (fiscal_year BETWEEN 1900 AND 2200),
  period_type               text NOT NULL DEFAULT 'ANNUAL' CHECK (period_type IN ('ANNUAL', 'QUARTERLY', 'INTERIM')),
  period_start              date,
  period_end                date,
  statement_type            text NOT NULL CHECK (statement_type IN ('INCOME_STATEMENT', 'BALANCE_SHEET', 'CASH_FLOW', 'RATIO')),
  metric_code               text NOT NULL,
  value                     numeric NOT NULL,
  unit                      text NOT NULL DEFAULT 'THB',
  published_at              timestamptz,
  created_at                timestamptz NOT NULL DEFAULT now(),
  UNIQUE (observation_id, fiscal_year, period_type, metric_code)
);

CREATE INDEX IF NOT EXISTS idx_bi_facts_entity_metric_year
  ON public.business_data_financial_facts(entity_id, metric_code, fiscal_year DESC);

-- 6) Account-scoped watches / filters (private to owner_user_id)
CREATE TABLE IF NOT EXISTS public.business_data_watches (
  id                        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id             uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  organization_id           uuid,
  company_id                uuid REFERENCES public.companies(id) ON DELETE SET NULL,
  name                      text NOT NULL,
  registration_number       text CHECK (registration_number IS NULL OR registration_number ~ '^[0-9]{13}$'),
  filters                   jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(filters) = 'object'),
  alert_on_change           boolean NOT NULL DEFAULT true,
  enabled                   boolean NOT NULL DEFAULT true,
  created_at                timestamptz NOT NULL DEFAULT now(),
  updated_at                timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_bi_watches_owner ON public.business_data_watches(owner_user_id);
CREATE INDEX IF NOT EXISTS idx_bi_watches_registration ON public.business_data_watches(registration_number);

-- 7) Account-scoped link from an owned operational company to an external entity
CREATE TABLE IF NOT EXISTS public.business_data_company_links (
  id                        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_id                 uuid NOT NULL REFERENCES public.business_intelligence_entities(id) ON DELETE CASCADE,
  company_id                uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  owner_user_id             uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  organization_id           uuid,
  created_at                timestamptz NOT NULL DEFAULT now(),
  UNIQUE (company_id, entity_id)
);

CREATE INDEX IF NOT EXISTS idx_bi_company_links_owner ON public.business_data_company_links(owner_user_id);
CREATE INDEX IF NOT EXISTS idx_bi_company_links_company ON public.business_data_company_links(company_id);

-- RLS: API routes use requireAuth + service-role scoped queries. No anon/public access.
ALTER TABLE public.business_data_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_intelligence_entities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_data_observations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_data_changes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_data_financial_facts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_data_watches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_data_company_links ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'business_data_sources',
    'business_intelligence_entities',
    'business_data_observations',
    'business_data_changes',
    'business_data_financial_facts',
    'business_data_watches',
    'business_data_company_links'
  ]
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS service_role_only ON public.%I', t);
    EXECUTE format('CREATE POLICY service_role_only ON public.%I FOR ALL USING (false) WITH CHECK (false)', t);
  END LOOP;
END
$$;

COMMENT ON TABLE public.business_data_sources IS
  'Registry of external business-data sources, access class, licence, cost and verified capabilities.';
COMMENT ON TABLE public.business_intelligence_entities IS
  'Central external business entities keyed by 13-digit registration number. Separate from account-owned companies.';
COMMENT ON TABLE public.business_data_observations IS
  'Immutable snapshots from source fetches with raw payload, hash, fetched time, status and conflict reasons.';
COMMENT ON TABLE public.business_data_changes IS
  'Append-only change history detected between successive observations; powers alerts and audit trail.';
COMMENT ON TABLE public.business_data_financial_facts IS
  'Normalized historical financial metrics linked to the observation that supplied them.';
COMMENT ON TABLE public.business_data_watches IS
  'Owner-scoped saved filters and alert subscriptions. Private to owner_user_id.';
COMMENT ON TABLE public.business_data_company_links IS
  'Owner-scoped link between an account-owned company and an external business entity; never overwrites company data.';
