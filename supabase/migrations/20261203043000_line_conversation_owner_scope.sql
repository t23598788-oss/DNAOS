ALTER TABLE public.conversations
ADD COLUMN IF NOT EXISTS owner_user_id uuid
REFERENCES auth.users(id) ON DELETE RESTRICT;

ALTER TABLE public.conversations
ADD COLUMN IF NOT EXISTS external_account_id text;

CREATE INDEX IF NOT EXISTS conversations_owner_account_idx
ON public.conversations(owner_user_id, external_account_id);

DO $patch$
DECLARE
  v_definition text;
  v_old text;
  v_new text;
BEGIN
  v_definition := pg_get_functiondef(
    'public.mirror_line_event_to_conversation(uuid)'::regprocedure
  );

  FOR v_old, v_new IN
    SELECT * FROM (VALUES
      (
        'v_conversation_key text;',
        'v_conversation_key text;
         v_owner_user_id uuid;
         v_external_account_id text;'
      ),
      (
        'v_conversation_key := coalesce(v_event.group_id, v_event.line_user_id, v_event.id::text);',
        $code$
        v_conversation_key := coalesce(
          v_event.group_id,
          v_event.line_user_id,
          v_event.id::text
        );

        IF v_event.extracted ? 'owner_user_id' THEN
          v_owner_user_id :=
            (v_event.extracted->>'owner_user_id')::uuid;

          v_external_account_id :=
            v_event.extracted->>'channel_destination';

          IF v_owner_user_id IS NULL
             OR v_external_account_id IS NULL THEN
            RAISE EXCEPTION 'OWNER_CONTEXT_REQUIRED';
          END IF;

          PERFORM 1
          FROM public.connect_external_accounts
          WHERE provider = 'line'
            AND external_account_id = v_external_account_id
            AND owner_user_id = v_owner_user_id
          FOR SHARE;

          IF NOT FOUND THEN
            RAISE EXCEPTION 'OWNER_ACCOUNT_MISMATCH';
          END IF;

          v_conversation_key := jsonb_build_array(
            v_owner_user_id,
            v_external_account_id,
            v_conversation_key
          )::text;

          PERFORM pg_advisory_xact_lock(
            hashtextextended(v_conversation_key, 0)
          );
        END IF;
        $code$
      ),
      (
        'external_conversation_key = v_conversation_key;',
        'external_conversation_key = v_conversation_key
         AND owner_user_id IS NOT DISTINCT FROM v_owner_user_id
         AND external_account_id IS NOT DISTINCT FROM v_external_account_id;'
      ),
      (
        '(channel_type, external_conversation_key, status, opened_at, last_message_at)',
        '(channel_type, external_conversation_key, status, opened_at, last_message_at, owner_user_id, external_account_id)'
      ),
      (
        'if v_message_id is null then',
        'IF EXISTS (
           SELECT 1 FROM public.messages
           WHERE source_line_event_id = v_event.id
           AND conversation_id IS DISTINCT FROM v_conversation_id
         ) THEN
           RAISE EXCEPTION ''MESSAGE_SCOPE_MISMATCH'';
         END IF;
         if v_message_id is null then'
      ),
      (
        'if v_event.line_user_id is not null and to_regclass(''public.company_line_links'') is not null then',
        'if v_owner_user_id IS NULL
         and v_event.line_user_id is not null
         and to_regclass(''public.company_line_links'') is not null then'
      )
    ) AS patches(old_text, new_text)
  LOOP
    IF length(v_definition) -
       length(replace(v_definition, v_old, ''))
       <> length(v_old) THEN
      RAISE EXCEPTION 'MIRROR_CONTRACT_CHANGED: %', v_old;
    END IF;

    v_definition := replace(
      v_definition, v_old, v_new
    );
  END LOOP;


  IF (
    SELECT count(*)
    FROM regexp_matches(
      v_definition,
      $rx$(coalesce\(v_event\.event_timestamp, v_event\.created_at, now\(\)\))\)([[:space:]]+returning id into v_conversation_id;)$rx$,
      'g'
    )
  ) <> 1 THEN
    RAISE EXCEPTION 'CONVERSATION_INSERT_CONTRACT_CHANGED';
  END IF;

  v_definition := regexp_replace(
    v_definition,
    $rx$(coalesce\(v_event\.event_timestamp, v_event\.created_at, now\(\)\))\)([[:space:]]+returning id into v_conversation_id;)$rx$,
    $rx$\1, v_owner_user_id, v_external_account_id)\2$rx$
  );

  EXECUTE v_definition;
END;
$patch$;
