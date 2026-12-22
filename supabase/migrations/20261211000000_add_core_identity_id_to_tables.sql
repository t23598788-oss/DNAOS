-- Add core_identity_id FK to messages table (owner-based identity linking)
-- Reference: public.core_identities(id) via resolve_or_create_core_identity RPC
alter table public.messages
add column if not exists core_identity_id uuid
references public.core_identities(id) on delete set null;

-- Add core_identity_id FK to standalone_documents table (owner-based document linking)
-- Reference: public.core_identities(id) via resolve_or_create_core_identity RPC
alter table public.standalone_documents
add column if not exists core_identity_id uuid
references public.core_identities(id) on delete set null;

-- Add core_identity_id FK to jobs table (owner-based job linking)
-- Reference: public.core_identities(id) via resolve_or_create_core_identity RPC
alter table public.jobs
add column if not exists core_identity_id uuid
references public.core_identities(id) on delete set null;