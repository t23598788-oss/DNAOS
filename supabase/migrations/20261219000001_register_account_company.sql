-- Account Settings: one service-side PostgREST transaction, no organization or grant creation.
BEGIN;
CREATE FUNCTION public.register_account_company(
  p_owner uuid, p_identity uuid, p_first_only boolean, p_name text, p_entity text,
  p_number text, p_tax text, p_address text, p_email text, p_phone text, p_display text
) RETURNS uuid
LANGUAGE plpgsql SECURITY INVOKER
SET search_path = pg_catalog, pg_temp
AS $$
DECLARE
  v_company uuid;
  v_profile uuid;
BEGIN
  IF p_first_only IS NULL OR p_name IS NULL OR length(btrim(p_name)) NOT BETWEEN 1 AND 255
     OR p_entity IS NULL OR p_entity NOT IN ('INDIVIDUAL','JURISTIC')
     OR p_number IS NULL OR length(btrim(p_number)) NOT BETWEEN 1 AND 64
     OR (p_entity = 'JURISTIC' AND p_number !~ '^[0-9]{13}$')
     OR (p_tax IS NOT NULL AND p_tax !~ '^[0-9]{13}$')
     OR length(p_address) > 500 OR length(p_display) > 120 THEN
    RAISE EXCEPTION 'INVALID_REGISTRATION_REQUEST' USING ERRCODE = '22023';
  END IF;

  -- Serialize first-company requests and verify the server-resolved identity again.
  PERFORM 1 FROM public.identities
    WHERE identity_id = p_identity AND auth_user_id = p_owner FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'IDENTITY_NOT_IN_SCOPE' USING ERRCODE = '42501';
  END IF;
  -- Serialize the same registration across owners, including databases without a unique index.
  PERFORM pg_advisory_xact_lock(hashtextextended('account-registration:' || p_number, 0));
  IF EXISTS (SELECT 1 FROM public.business_profiles WHERE commercial_registration_no = p_number) THEN
    RAISE EXCEPTION 'DUPLICATE_REGISTRATION_NUMBER' USING ERRCODE = '23505';
  END IF;
  IF p_first_only AND EXISTS (SELECT 1 FROM public.companies WHERE owner_user_id = p_owner) THEN
    RAISE EXCEPTION 'COMPANY_SELECTION_REQUIRED' USING ERRCODE = '42501';
  END IF;

  INSERT INTO public.companies (name, type, status, owner_user_id, tax_id, address, email, phone, updated_at)
    VALUES (p_name, 'REGISTERED', 'ACTIVE', p_owner, p_tax, p_address, p_email, p_phone, now())
    RETURNING id INTO STRICT v_company;
  INSERT INTO public.business_profiles (company_id, company_name, entity_type, commercial_registration_no,
                                        legal_status, verified_status, channel_origin)
    VALUES (v_company, p_name, p_entity, p_number, 'PENDING', false, 'HUMAN_CONFIRMED')
    RETURNING id INTO STRICT v_profile;
  IF p_display IS NOT NULL THEN
    UPDATE public.identities SET display_name = p_display, updated_at = now()
      WHERE identity_id = p_identity AND auth_user_id = p_owner;
    IF NOT FOUND THEN RAISE EXCEPTION 'IDENTITY_WRITE_FAILED'; END IF;
  END IF;
  RETURN v_company;
END;
$$;
REVOKE ALL ON FUNCTION public.register_account_company(uuid,uuid,boolean,text,text,text,text,text,text,text,text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.register_account_company(uuid,uuid,boolean,text,text,text,text,text,text,text,text)
  TO service_role;
COMMIT;
