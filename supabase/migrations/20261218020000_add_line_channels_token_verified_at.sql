-- Add token_verified_at column to line_channels for LINE token verification tracking.
-- Source code references this column in:
--   app/api/chat/_lib/resultContract.ts (line ~846): .not("token_verified_at", "is", null)
--   app/account/line-oa/page.tsx: selects token_verified_at for display
-- Column was missing from baseline migration (20260725000003_line_channels.sql).
ALTER TABLE public.line_channels ADD COLUMN IF NOT EXISTS token_verified_at timestamptz;