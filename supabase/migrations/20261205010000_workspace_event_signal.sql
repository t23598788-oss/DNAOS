-- WORKSPACE-02 event stream + read acknowledgement (owner-backed local structure)
-- Boundary note:
--   This migration is reviewed for scope before applying to any shared environment.
--   Do not apply changes here to production until the owner explicitly approves the
--   environment boundary decision; the approved target in this work item is local-only.

BEGIN;

-- 1. Conversation read-state store
-- Keeps one read timestamp per (owner, conversation) so unread counts can be derived
-- from new inbound messages rather than from a full message-history reload.
CREATE TABLE IF NOT EXISTS public.conversation_read_states (
  owner_user_id uuid NOT NULL,
  conversation_id uuid NOT NULL,
  last_read_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (owner_user_id, conversation_id)
);

ALTER TABLE public.conversation_read_states ENABLE ROW LEVEL SECURITY;

CREATE POLICY workspace_private_event_receive
  ON public.conversation_read_states
  FOR ALL
  USING (
    auth.uid() = owner_user_id
    OR
    EXISTS (
      SELECT 1
      FROM public.connect_external_accounts a
      WHERE a.provider = 'line'
        AND a.owner_user_id = owner_user_id
        AND a.owner_user_id = auth.uid()
    )
  );

-- 2. Read acknowledgement procedure
-- Caller provides (owner, conversation); row is created/updated; procedure returns the
-- current state it stored. Safe to call on every read action without separate logic.
CREATE OR REPLACE FUNCTION public.acknowledge_conversation_read(
  p_owner_user_id uuid,
  p_conversation_id uuid
)
RETURNS TABLE (
  owner_user_id uuid,
  conversation_id uuid,
  last_read_at timestamptz,
  updated_at timestamptz
)
LANGUAGE sql
SECURITY INVOKER
SET search_path = ''
AS $$
  INSERT INTO public.conversation_read_states (owner_user_id, conversation_id, last_read_at, updated_at)
  VALUES (p_owner_user_id, p_conversation_id, now(), now())
  ON CONFLICT (owner_user_id, conversation_id)
  DO UPDATE SET
    last_read_at = now(),
    updated_at = now()
  RETURNING owner_user_id, conversation_id, last_read_at, updated_at;
$$;

REVOKE ALL ON FUNCTION public.acknowledge_conversation_read(uuid, uuid)
  FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.acknowledge_conversation_read(uuid, uuid)
  TO service_role;

-- 3. Workspace message signal helper
-- Intended use: emit a minimal signal payload for new inbound workspace LINE messages so
-- the client can update the unread state without reloading the full message history.
CREATE OR REPLACE FUNCTION public.emit_workspace_message_signal(
  p_owner_user_id uuid,
  p_conversation_id uuid,
  p_message_id text,
  p_occurred_at timestamptz,
  p_body_text text,
  p_direction text DEFAULT 'in'
)
RETURNS jsonb
LANGUAGE sql
SECURITY INVOKER
SET search_path = ''
AS $$
  SELECT jsonb_build_object(
    'ok', true,
    'signal', 'workspace_message',
    'owner_user_id', p_owner_user_id,
    'conversation_id', p_conversation_id,
    'message_id', p_message_id,
    'occurred_at', to_char(p_occurred_at, 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'),
    'body_text', nullif(p_body_text, ''),
    'direction', nullif(p_direction, '')
  );
$$;

REVOKE ALL ON FUNCTION public.emit_workspace_message_signal(
  uuid, uuid, text, timestamptz, text, text
)
  FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.emit_workspace_message_signal(
  uuid, uuid, text, timestamptz, text, text
)
  TO service_role;

-- 4. Workspace message signal trigger
-- For each new inbound LINE message on a conversation owned by a real owner, emit the
-- workspace signal. Outbound messages do not trigger the unread signal.
CREATE OR REPLACE FUNCTION public.workspace_message_signal()
RETURNS trigger
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    CASE
      WHEN NEW.provider = 'line'
           AND NEW.direction = 'in'
           AND NEW.conversation_id IS NOT NULL
           AND EXISTS (
             SELECT 1
             FROM public.conversations c
             JOIN public.connect_external_accounts a
               ON a.provider = 'line'
              AND a.external_account_id = c.external_account_id
              AND a.owner_user_id = c.owner_user_id
             WHERE c.id = NEW.conversation_id
               AND c.owner_user_id IS NOT NULL
           )
      THEN public.emit_workspace_message_signal(
             (SELECT c.owner_user_id
              FROM public.conversations c
              WHERE c.id = NEW.conversation_id
              LIMIT 1),
             NEW.conversation_id,
             NEW.id::text,
             NEW.occurred_at,
             NEW.body_text,
             NEW.direction
           )
      ELSE NULL::jsonb
    END;
$$;

DROP TRIGGER IF EXISTS workspace_message_signal ON public.messages;

CREATE TRIGGER workspace_message_signal
  AFTER INSERT ON public.messages
  FOR EACH ROW
  EXECUTE FUNCTION public.workspace_message_signal();

COMMIT;
