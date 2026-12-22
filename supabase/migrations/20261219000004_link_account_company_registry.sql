BEGIN;

CREATE OR REPLACE FUNCTION public.update_account_company(
    p_owner uuid,
    p_identity uuid,
    p_company uuid,
    p_name text,
    p_entity text,
    p_number text,
    p_tax text,
    p_address text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = pg_catalog, pg_temp
AS $$
DECLARE
    v_profile uuid;
    v_count bigint;
    v_entity uuid;
    v_organization uuid;

BEGIN
    IF p_name IS NULL
       OR length(btrim(p_name)) NOT BETWEEN 1 AND 255
       OR p_entity IS NULL
       OR p_entity NOT IN ('INDIVIDUAL', 'JURISTIC')
       OR p_number IS NULL
       OR length(btrim(p_number)) NOT BETWEEN 1 AND 64
       OR (p_entity = 'JURISTIC'
           AND p_number !~ '^[0-9]{13}$')
       OR (p_tax IS NOT NULL
           AND p_tax !~ '^[0-9]{13}$')
       OR length(p_address) > 500
    THEN
        RAISE EXCEPTION 'INVALID_REGISTRATION_REQUEST'
        USING ERRCODE = '22023';
    END IF;

    PERFORM 1
    FROM public.identities
    WHERE identity_id = p_identity
      AND auth_user_id = p_owner
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'IDENTITY_NOT_IN_SCOPE'
        USING ERRCODE = '42501';
    END IF;

    PERFORM pg_advisory_xact_lock(
        hashtextextended(
            'account-registration:' || p_number, 0
        )
    );

    PERFORM 1
    FROM public.companies
    WHERE id = p_company
      AND owner_user_id = p_owner
      AND type IN ('CORE', 'REGISTERED')
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'COMPANY_NOT_IN_SCOPE'
        USING ERRCODE = '42501';
    END IF;

    PERFORM 1
    FROM public.business_profiles
    WHERE company_id = p_company
    FOR UPDATE;

    SELECT count(*) INTO v_count
    FROM public.business_profiles
    WHERE company_id = p_company;

    IF v_count <> 1 THEN
        RAISE EXCEPTION 'PROFILE_SELECTION_REQUIRED'
        USING ERRCODE = '22023';
    END IF;

    SELECT id INTO STRICT v_profile
    FROM public.business_profiles
    WHERE company_id = p_company;

    IF EXISTS (
        SELECT 1
        FROM public.business_profiles
        WHERE id = v_profile
          AND (
              legal_status IS DISTINCT FROM 'PENDING'
              OR verified_status IS DISTINCT FROM false
              OR legal_verified_at IS NOT NULL
              OR legal_verified_by IS NOT NULL
              OR registry_verified_at IS NOT NULL
              OR registry_source_reference IS NOT NULL
              OR registry_snapshot IS NOT NULL
          )
    ) THEN
        RAISE EXCEPTION 'LEGAL_IDENTITY_READ_ONLY'
        USING ERRCODE = '42501';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM public.business_profiles
        WHERE commercial_registration_no = p_number
          AND id <> v_profile
    ) THEN
        RAISE EXCEPTION 'DUPLICATE_REGISTRATION_NUMBER'
        USING ERRCODE = '23505';
    END IF;

    UPDATE public.companies
    SET name = btrim(p_name),
        tax_id = p_tax,
        address = p_address,
        is_individual = (p_entity = 'INDIVIDUAL'),
        updated_at = now()
    WHERE id = p_company
      AND owner_user_id = p_owner;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'COMPANY_WRITE_FAILED';
    END IF;

    UPDATE public.business_profiles
    SET company_name = btrim(p_name),
        entity_type = p_entity,
        commercial_registration_no = p_number
    WHERE id = v_profile
      AND company_id = p_company;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'PROFILE_WRITE_FAILED';
    END IF;


    IF p_entity = 'JURISTIC' THEN

        SELECT id INTO STRICT v_entity
        FROM public.business_intelligence_entities
        WHERE registration_number = p_number
          AND entity_type = 'JURISTIC'
          AND registration_status_code = 'ACTIVE'
          AND name_th = btrim(p_name)
          AND registered_address IS NOT DISTINCT FROM p_address
        FOR UPDATE;

        SELECT organization_id INTO v_organization
        FROM public.companies
        WHERE id = p_company
          AND owner_user_id = p_owner;

        IF EXISTS (
            SELECT 1
            FROM public.business_data_company_links
            WHERE company_id = p_company
              AND (
                  entity_id <> v_entity
                  OR owner_user_id <> p_owner
              )
        ) THEN
            RAISE EXCEPTION 'COMPANY_REGISTRY_LINK_CONFLICT'
            USING ERRCODE = '23505';
        END IF;

        INSERT INTO public.business_data_company_links (
            entity_id,
            company_id,
            owner_user_id,
            organization_id
        )
        VALUES (
            v_entity,
            p_company,
            p_owner,
            v_organization
        )
        ON CONFLICT (company_id, entity_id)
        DO NOTHING;

    END IF;

    RETURN p_company;
END;
$$;

REVOKE ALL ON FUNCTION
public.update_account_company(
    uuid,uuid,uuid,text,text,text,text,text
)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION
public.update_account_company(
    uuid,uuid,uuid,text,text,text,text,text
)
TO service_role;

COMMIT;
