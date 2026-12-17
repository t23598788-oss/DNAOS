-- Allow only Gemini credential-rotation proposals in the existing owner-approval workflow.
-- The Gateway does not gain a new AI execution route or any data access.
alter table public.integration_gateway_events
  drop constraint integration_gateway_events_provider_check,
  add constraint integration_gateway_events_provider_check check (
    provider in ('github', 'supabase', 'vercel', 'railway', 'vscode', 'chatgpt-mcp', 'line', 'facebook',
      'instagram', 'kbank', 'telegram', 'whatsapp', 'kodchat')
    or (provider = 'gemini' and capability = 'connector.rotate.requested')
  );

alter table public.integration_gateway_proposals
  drop constraint integration_gateway_proposals_provider_check,
  add constraint integration_gateway_proposals_provider_check check (
    provider in ('github', 'supabase', 'vercel', 'railway', 'vscode', 'chatgpt-mcp', 'line', 'facebook',
      'instagram', 'kbank', 'telegram', 'whatsapp', 'kodchat')
    or (provider = 'gemini' and capability = 'connector.rotate.requested')
  );
