-- WORKSPACE RECOVERY-01 / RECOVERY-03 (owner, 2026-12-07)
--
-- Evidence (local catalog + insertion repro):
--   * app/api/workspace/messages/route.ts called public.workspace_message_history
--     for every conversation-scoped read, but that function existed in no
--     migration, no Git revision and not in the database -> every history page
--     returned 503 HISTORY_UNAVAILABLE while the rest of the inbox worked.
--   * public.mirror_line_event_to_conversation() resolved the account with
--     "AND owner_user_id = v_owner_user_id" while every lifecycle/permission
--     function resolves the owner as
--     coalesce(owner_user_id, config->>'connection_owner_user_id').
--     An account whose owner is only recorded in config (the local OA
--     U1a53f582650575fbf4b0918d7c2a5818 is exactly this) raised
--     OWNER_ACCOUNT_MISMATCH; trg_line_events_mirror_central() swallows mirror
--     errors by design, so line_events kept growing while conversations and
--     messages stayed empty. Reproduced locally: event inserted, messages = 0.
--
-- No table, engine or parallel write path is added. The existing single writer
-- (mirror_line_event_to_conversation) is corrected to read the same owner
-- authority as channel_send_permission, and the missing read function is
-- restored on top of the existing messages/conversations/line_events model.
-- Nothing is deleted or rewritten; historical rows without evidence stay
-- unattributed.

-- ── 1. Mirror: same owner authority + evidence-based OA ────────────────────
do $$
declare
  v_definition text;
  v_old      text;
  v_new      text;
  v_count    integer;
begin
  v_definition := pg_get_functiondef(
    'public.mirror_line_event_to_conversation(uuid)'::regprocedure
  );

  for v_old, v_new in
    select * from (values
      (
        'AND owner_user_id = v_owner_user_id',
        'AND coalesce(
               owner_user_id,
               nullif(config->>''connection_owner_user_id'', '''')::uuid
             ) = v_owner_user_id'
      ),
      (
        'v_external_account_id :=
            v_event.extracted->>''channel_destination'';',
        'v_external_account_id := coalesce(
            v_event.channel_destination,
            v_event.extracted->>''channel_destination''
          );'
      ),
      (
        '(v_conversation_id, ''line'', v_event.extracted->>''channel_destination'', v_event.line_user_id, v_event.reply_token)',
        '(v_conversation_id, ''line'', coalesce(v_event.channel_destination, v_event.extracted->>''channel_destination''), v_event.line_user_id, v_event.reply_token)'
      )
    ) as patches(old_text, new_text)
  loop
    v_count := length(v_definition) - length(replace(v_definition, v_old, ''));
    if v_count <> length(v_old) then
      raise exception 'MIRROR_PATCH_TARGET_MISSING: %', v_old;
    end if;

    v_definition := replace(v_definition, v_old, v_new);
  end loop;

  execute v_definition;
end
$$;

-- ── 2. Restore the missing conversation-scoped history read ────────────────
-- Contract expected by app/workspace/inbox.ts#loadWorkspaceHistory:
--   { ok, messages[], next_before, has_more }
-- and by the route (which spreads the object and attaches evidence).
create or replace function public.workspace_message_history(
  p_owner_user_id uuid,
  p_conversation_id uuid,
  p_before timestamptz default now(),
  p_limit integer default 30
)
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_limit     integer;
  v_before    timestamptz;
  v_authorized boolean;
  v_rows      jsonb;
  v_next      timestamptz;
  v_has_more  boolean := false;
begin
  if p_owner_user_id is null or p_conversation_id is null then
    return jsonb_build_object('ok', false, 'error', 'INVALID_HISTORY_REQUEST');
  end if;

  v_before := coalesce(p_before, now());

  -- Owner is the conversation owner, which was itself written by the canonical
  -- mirror from the event's evidenced owner. No cross-account read: a
  -- conversation that belongs to someone else answers exactly like a
  -- conversation that does not exist.
  select exists (
    select 1
    from public.conversations c
    where c.id = p_conversation_id
      and c.channel_type = 'LINE'
      and c.owner_user_id = p_owner_user_id
  )
  into v_authorized;

  if not v_authorized then
    return jsonb_build_object('ok', false, 'error', 'HISTORY_NOT_AUTHORIZED');
  end if;

  v_limit := least(greatest(coalesce(p_limit, 30), 1), 100);

  select coalesce(
           jsonb_agg(to_jsonb(t) order by t.occurred_at desc, t.id desc),
           '[]'::jsonb
         )
  into v_rows
  from (
    select
      m.id,
      m.id as message_id,
      m.conversation_id,
      coalesce(c.external_account_id, le.channel_destination)
        as external_account_id,
      m.direction,
      m.message_type,
      m.body_text,
      m.occurred_at,
      m.status,
      m.delivery_status,
      le.line_user_id,
      le.line_name,
      le.line_picture,
      le.channel_destination,
      le.media_path,
      le.ai_summary,
      (le.media_path is not null) as has_media,
      a.label as external_account_label,
      cs.status as contact_status,
      cs.last_event_type as contact_status_event,
      cs.last_event_at as contact_status_at,
      cs.last_is_unblocked as contact_status_is_unblocked
    from public.messages m
    join public.conversations c
      on c.id = m.conversation_id
    left join public.line_events le
      on le.id = m.source_line_event_id
    left join public.connect_external_accounts a
      on a.provider = 'line'
      and a.external_account_id =
          coalesce(c.external_account_id, le.channel_destination)
      and coalesce(
            a.owner_user_id,
            nullif(a.config->>'connection_owner_user_id', '')::uuid
          ) = c.owner_user_id
    left join public.channel_contact_states cs
      on cs.provider = 'line'
      and cs.external_account_id =
          coalesce(c.external_account_id, le.channel_destination)
      and cs.contact_user_id = le.line_user_id
    where m.conversation_id = p_conversation_id
      and m.provider = 'line'
      and m.occurred_at < v_before
    order by m.occurred_at desc, m.id desc
    limit v_limit
  ) t;

  if jsonb_array_length(v_rows) = v_limit then
    v_next := (v_rows -> -1 ->> 'occurred_at')::timestamptz;
    select exists (
      select 1
      from public.messages m
      where m.conversation_id = p_conversation_id
        and m.provider = 'line'
        and m.occurred_at < v_next
    )
    into v_has_more;
  end if;

  return jsonb_build_object(
    'ok', true,
    'conversation_id', p_conversation_id,
    'messages', v_rows,
    'has_more', v_has_more,
    'next_before', case when v_has_more then v_next else null end
  );
end;
$$;

revoke all on function public.workspace_message_history(uuid, uuid, timestamptz, integer)
  from public, anon, authenticated;
grant execute on function public.workspace_message_history(uuid, uuid, timestamptz, integer)
  to service_role;
