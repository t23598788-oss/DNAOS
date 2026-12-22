-- CHANNEL IDENTITY & LIFECYCLE CONTROL (owner, 2026-12-07)
--
-- The authority for "who is this contact, under which OA, and may we send to
-- them" is the EXISTING canonical Connect model plus the event log:
--   public.connect_external_accounts  -> owner_user_id + OA (external_account_id)
--   public.line_events                -> every follow / unfollow event, raw_json
--                                        keeps LINE's follow.isUnblocked
-- Nothing here invents an owner, an OA or a contact identity. A state row is
-- written only when BOTH sides are evidenced:
--   * the OA exists in connect_external_accounts (so its owner is known), and
--   * the line_events row itself carries that OA in
--     channel_destination (or extracted.channel_destination for older rows).
-- Historical rows with no OA evidence stay unattributed; the rebuild function
-- skips them instead of guessing (owner rule: no retroactive OA assignment).
--
-- LINE semantics used (verified against the real event log):
--   follow    + follow.isUnblocked = false -> ADDED      (เพิ่มเพื่อน)
--   unfollow                               -> BLOCKED    (บล็อก OA)
--   follow    + follow.isUnblocked = true  -> UNBLOCKED  (ปลดบล็อก)
--   no lifecycle event                     -> UNKNOWN    (ยังไม่ทราบสถานะ)
-- The raw events are never modified or deleted, so the full transition history
-- remains in line_events; this table is only the current projection.

-- ── 1. Outbound evidence: explicit source OA + honest delivery state ────────
alter table public.line_events
  add column if not exists channel_destination text;

alter table public.line_events
  add column if not exists delivery_status text;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'line_events_delivery_status_check'
      and conrelid = 'public.line_events'::regclass
  ) then
    alter table public.line_events
      add constraint line_events_delivery_status_check
      check (
        delivery_status is null
        or delivery_status in ('API_ACCEPTED', 'DELIVERED', 'FAILED', 'BLOCKED')
      );
  end if;
end $$;

-- Backfill ONLY from evidence already stored in extracted.channel_destination.
-- Rows without it stay null (no default OA is assumed).
update public.line_events
set channel_destination = extracted->>'channel_destination'
where channel_destination is null
  and extracted ? 'channel_destination'
  and length(coalesce(extracted->>'channel_destination', '')) > 0;

create index if not exists line_events_channel_destination_idx
  on public.line_events (channel_destination);

create index if not exists line_events_contact_lifecycle_idx
  on public.line_events (line_user_id, raw_type, event_timestamp);

-- ── 2. Current contact state (projection; history stays in line_events) ─────
create table if not exists public.channel_contact_states (
  provider            text not null,
  external_account_id text not null,
  contact_user_id     text not null,
  owner_user_id       uuid not null references auth.users(id) on delete restrict,
  status              text not null
    check (status in ('ADDED', 'BLOCKED', 'UNBLOCKED', 'UNKNOWN')),
  last_event_type     text
    check (last_event_type is null or last_event_type in ('follow', 'unfollow')),
  last_event_at       timestamptz not null,
  last_event_id       uuid,
  last_is_unblocked   boolean,
  added_at            timestamptz,
  blocked_at          timestamptz,
  unblocked_at        timestamptz,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  primary key (provider, external_account_id, contact_user_id)
);

create index if not exists channel_contact_states_owner_idx
  on public.channel_contact_states (owner_user_id, provider, external_account_id);

create index if not exists channel_contact_states_status_idx
  on public.channel_contact_states (status);

alter table public.channel_contact_states enable row level security;
drop policy if exists service_role_only on public.channel_contact_states;
create policy service_role_only on public.channel_contact_states
  for all using (false);

revoke all on public.channel_contact_states from anon, authenticated;
grant all on public.channel_contact_states to service_role;

comment on table public.channel_contact_states is
  'Current lifecycle state per (provider, OA, contact), projected only from evidenced follow/unfollow events. Full history remains in line_events; no identity is merged by name or picture and no OA is assigned retroactively without evidence.';
comment on column public.channel_contact_states.status is
  'ADDED = followed as a new friend; BLOCKED = LINE unfollow event (user blocked this OA); UNBLOCKED = follow event with follow.isUnblocked=true; UNKNOWN = no lifecycle evidence for this OA.';

-- ── 3. The single state writer (idempotent, stale-safe) ─────────────────────
create or replace function public.channel_contact_state_apply(
  p_provider text,
  p_external_account_id text,
  p_contact_user_id text,
  p_event_type text,
  p_is_unblocked boolean,
  p_event_at timestamptz,
  p_event_id uuid default null
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_owner  uuid;
  v_status text;
  v_row    public.channel_contact_states%rowtype;
begin
  if p_event_type is null or p_event_type not in ('follow', 'unfollow') then
    return jsonb_build_object('applied', false, 'reason', 'INVALID_EVENT_TYPE');
  end if;

  if p_contact_user_id is null or length(p_contact_user_id) = 0 then
    return jsonb_build_object('applied', false, 'reason', 'CONTACT_ID_REQUIRED');
  end if;

  -- Owner is resolved from the canonical account row, never from the caller.
  select coalesce(
           a.owner_user_id,
           nullif(a.config->>'connection_owner_user_id', '')::uuid
         )
    into v_owner
  from public.connect_external_accounts a
  where a.provider = p_provider
    and a.external_account_id = p_external_account_id;

  if not found then
    return jsonb_build_object('applied', false, 'reason', 'OA_NOT_CONNECTED');
  end if;

  if v_owner is null then
    return jsonb_build_object('applied', false, 'reason', 'OWNER_UNRESOLVED');
  end if;

  v_status := case
    when p_event_type = 'unfollow' then 'BLOCKED'
    when coalesce(p_is_unblocked, false) then 'UNBLOCKED'
    else 'ADDED'
  end;

  insert into public.channel_contact_states (
    provider, external_account_id, contact_user_id, owner_user_id,
    status, last_event_type, last_event_at, last_event_id, last_is_unblocked,
    added_at, blocked_at, unblocked_at
  )
  values (
    p_provider, p_external_account_id, p_contact_user_id, v_owner,
    v_status, p_event_type, p_event_at, p_event_id, coalesce(p_is_unblocked, false),
    case when v_status = 'ADDED' then p_event_at end,
    case when v_status = 'BLOCKED' then p_event_at end,
    case when v_status = 'UNBLOCKED' then p_event_at end
  )
  on conflict (provider, external_account_id, contact_user_id) do update
  set status            = excluded.status,
      owner_user_id     = excluded.owner_user_id,
      last_event_type   = excluded.last_event_type,
      last_event_at     = excluded.last_event_at,
      last_event_id     = excluded.last_event_id,
      last_is_unblocked = excluded.last_is_unblocked,
      added_at = case
        when excluded.status = 'ADDED' then excluded.last_event_at
        else public.channel_contact_states.added_at
      end,
      blocked_at = case
        when excluded.status = 'BLOCKED' then excluded.last_event_at
        else public.channel_contact_states.blocked_at
      end,
      unblocked_at = case
        when excluded.status = 'UNBLOCKED' then excluded.last_event_at
        else public.channel_contact_states.unblocked_at
      end,
      updated_at = now()
  -- Strictly newer only: a late/duplicate delivery of an older event can never
  -- rewind the current state. History remains untouched in line_events.
  where excluded.last_event_at > public.channel_contact_states.last_event_at
  returning * into v_row;

  if v_row.contact_user_id is null then
    select * into v_row
    from public.channel_contact_states
    where provider = p_provider
      and external_account_id = p_external_account_id
      and contact_user_id = p_contact_user_id;

    return jsonb_build_object(
      'applied', false,
      'reason', 'STALE_OR_DUPLICATE_EVENT',
      'status', v_row.status,
      'owner_user_id', v_row.owner_user_id,
      'last_event_at', v_row.last_event_at
    );
  end if;

  return jsonb_build_object(
    'applied', true,
    'status', v_row.status,
    'owner_user_id', v_row.owner_user_id,
    'external_account_id', v_row.external_account_id,
    'contact_user_id', v_row.contact_user_id,
    'last_event_at', v_row.last_event_at
  );
end;
$$;

revoke all on function public.channel_contact_state_apply(
  text, text, text, text, boolean, timestamptz, uuid
) from public, anon, authenticated;
grant execute on function public.channel_contact_state_apply(
  text, text, text, text, boolean, timestamptz, uuid
) to service_role;

-- ── 4. Rebuild from the real event log (evidence only) ─────────────────────
create or replace function public.channel_contact_state_rebuild(
  p_provider text default 'line'
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  r         record;
  v_result  jsonb;
  v_applied integer := 0;
  v_skipped integer := 0;
  v_no_oa   integer := 0;
begin
  for r in
    select
      e.id,
      e.raw_type,
      e.line_user_id,
      coalesce(e.channel_destination, e.extracted->>'channel_destination') as destination,
      coalesce((e.raw_json->'follow'->>'isUnblocked')::boolean, false) as is_unblocked,
      coalesce(e.event_timestamp, e.created_at) as event_at
    from public.line_events e
    where e.raw_type in ('follow', 'unfollow')
      and e.line_user_id is not null
    order by coalesce(e.event_timestamp, e.created_at), e.created_at, e.id
  loop
    if r.destination is null then
      v_no_oa := v_no_oa + 1;
    else
      v_result := public.channel_contact_state_apply(
        p_provider, r.destination, r.line_user_id, r.raw_type,
        r.is_unblocked, r.event_at, r.id
      );
      if coalesce((v_result->>'applied')::boolean, false) then
        v_applied := v_applied + 1;
      else
        v_skipped := v_skipped + 1;
      end if;
    end if;
  end loop;

  return jsonb_build_object(
    'applied', v_applied,
    'skipped', v_skipped,
    'unattributed_no_oa_evidence', v_no_oa
  );
end;
$$;

revoke all on function public.channel_contact_state_rebuild(text)
  from public, anon, authenticated;
grant execute on function public.channel_contact_state_rebuild(text)
  to service_role;

-- ── 5. One permission authority for every sender (Node + Deno) ──────────────
create or replace function public.channel_send_permission(
  p_provider text,
  p_external_account_id text,
  p_contact_user_id text
)
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_owner  uuid;
  v_label  text;
  v_status text := 'UNKNOWN';
  v_state  public.channel_contact_states%rowtype;
begin
  select coalesce(
           a.owner_user_id,
           nullif(a.config->>'connection_owner_user_id', '')::uuid
         ),
         a.label
    into v_owner, v_label
  from public.connect_external_accounts a
  where a.provider = p_provider
    and a.external_account_id = p_external_account_id;

  if not found then
    return jsonb_build_object(
      'allowed', false,
      'reason', 'OA_NOT_CONNECTED',
      'contact_status', 'UNKNOWN',
      'account_status', 'NOT_CONNECTED',
      'owner_user_id', null,
      'account_label', null
    );
  end if;

  if p_contact_user_id is not null and length(p_contact_user_id) > 0 then
    select * into v_state
    from public.channel_contact_states
    where provider = p_provider
      and external_account_id = p_external_account_id
      and contact_user_id = p_contact_user_id;

    if found then
      v_status := v_state.status;
    end if;
  end if;

  return jsonb_build_object(
    'allowed', v_status <> 'BLOCKED',
    'reason', case
      when v_status = 'BLOCKED' then 'CONTACT_BLOCKED'
      when v_status = 'UNKNOWN' then 'CONTACT_STATUS_UNKNOWN'
      else 'CONTACT_ACTIVE'
    end,
    'contact_status', v_status,
    'account_status', 'ACTIVE',
    'owner_user_id', v_owner,
    'account_label', v_label,
    'last_event_at', v_state.last_event_at,
    'last_event_type', v_state.last_event_type,
    'last_is_unblocked', v_state.last_is_unblocked
  );
end;
$$;

revoke all on function public.channel_send_permission(text, text, text)
  from public, anon, authenticated;
grant execute on function public.channel_send_permission(text, text, text)
  to service_role;

-- ── 6. Read-only history (raw evidence, never rewritten) ───────────────────
create or replace function public.channel_contact_lifecycle_history(
  p_provider text,
  p_contact_user_id text,
  p_external_account_id text default null
)
returns table (
  line_event_id uuid,
  event_type text,
  event_at timestamptz,
  external_account_id text,
  is_unblocked boolean,
  line_name text
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    e.id,
    e.raw_type,
    coalesce(e.event_timestamp, e.created_at),
    coalesce(e.channel_destination, e.extracted->>'channel_destination'),
    coalesce((e.raw_json->'follow'->>'isUnblocked')::boolean, false),
    e.line_name
  from public.line_events e
  where e.raw_type in ('follow', 'unfollow')
    and e.line_user_id = p_contact_user_id
    and (
      p_external_account_id is null
      or coalesce(e.channel_destination, e.extracted->>'channel_destination')
         = p_external_account_id
    )
  order by coalesce(e.event_timestamp, e.created_at), e.created_at, e.id;
$$;

revoke all on function public.channel_contact_lifecycle_history(text, text, text)
  from public, anon, authenticated;
grant execute on function public.channel_contact_lifecycle_history(text, text, text)
  to service_role;

-- ── 7. Workspace read model: contact identity + lifecycle + source OA ──────
-- Return type changes, so replace the function (it only has one caller:
-- app/api/workspace/messages/route.ts, which passes session owner_user_id).
drop function if exists public.line_workspace_messages_for_owner(uuid, integer);

create function public.line_workspace_messages_for_owner(
  p_owner_user_id uuid,
  p_limit integer default 50
)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(
    jsonb_agg(to_jsonb(t) order by t.occurred_at desc, t.message_id desc),
    '[]'::jsonb
  )
  from (
    select
      m.id as message_id,
      m.conversation_id,
      coalesce(
        c.external_account_id,
        le.channel_destination,
        le.extracted->>'channel_destination'
      ) as external_account_id,
      m.direction,
      m.message_type,
      m.body_text,
      m.occurred_at,
      m.status,
      le.line_user_id,
      le.line_name,
      le.line_picture,
      le.channel_destination,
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
    join public.connect_external_accounts a
      on a.provider = 'line'
      and a.external_account_id = coalesce(
        c.external_account_id,
        le.channel_destination,
        le.extracted->>'channel_destination'
      )
      and coalesce(
        a.owner_user_id,
        nullif(a.config->>'connection_owner_user_id', '')::uuid
      ) = p_owner_user_id
    left join public.channel_contact_states cs
      on cs.provider = 'line'
      and cs.external_account_id = c.external_account_id
      and cs.contact_user_id = le.line_user_id
    where (
      c.owner_user_id = p_owner_user_id
      or c.owner_user_id is null
    )
      and c.channel_type = 'LINE'
      and m.provider = 'line'
    order by m.occurred_at desc, m.id desc
    limit least(greatest(coalesce(p_limit, 50), 1), 1000)
  ) t;
$$;

revoke all on function public.line_workspace_messages_for_owner(uuid, integer)
  from public, anon, authenticated;
grant execute on function public.line_workspace_messages_for_owner(uuid, integer)
  to service_role;
