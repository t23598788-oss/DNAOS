ALTER TABLE public.connect_external_accounts
ADD COLUMN IF NOT EXISTS owner_user_id uuid
REFERENCES auth.users(id)
ON DELETE RESTRICT;
