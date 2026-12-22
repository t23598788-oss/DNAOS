CREATE FUNCTION public.line_workspace_messages_for_owner(
  p_owner_user_id uuid,
  p_limit integer DEFAULT 50
)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
  SELECT coalesce(
    jsonb_agg(
      to_jsonb(t)
      ORDER BY t.occurred_at DESC, t.message_id DESC
    ),
    '[]'::jsonb
  )
  FROM (
    SELECT
      m.id AS message_id,
      m.conversation_id,
      c.external_account_id,
      m.direction,
      m.message_type,
      m.body_text,
      m.occurred_at,
      m.status
    FROM public.messages m
    JOIN public.conversations c
      ON c.id = m.conversation_id
    JOIN public.connect_external_accounts a
      ON a.provider = 'line'
      AND a.external_account_id = c.external_account_id
      AND a.owner_user_id = c.owner_user_id
    WHERE c.owner_user_id = p_owner_user_id
      AND c.channel_type = 'LINE'
      AND m.provider = 'line'
    ORDER BY m.occurred_at DESC, m.id DESC
    LIMIT least(greatest(coalesce(p_limit, 50), 1), 100)
  ) t;
$$;

REVOKE ALL ON FUNCTION
public.line_workspace_messages_for_owner(uuid, integer)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION
public.line_workspace_messages_for_owner(uuid, integer)
TO service_role;
