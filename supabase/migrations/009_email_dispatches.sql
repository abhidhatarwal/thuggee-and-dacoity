-- ============================================================================
-- THUGGEE AND DACOITY DEPARTMENT (TDD)
-- Migration 009: Department Official Email Dispatch Ledger
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.email_dispatches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  sender_email TEXT,
  from_address TEXT NOT NULL,
  recipient_emails JSONB NOT NULL DEFAULT '[]'::jsonb,
  recipient_count INTEGER NOT NULL DEFAULT 0,
  subject TEXT NOT NULL,
  body_markdown TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('sent', 'partial', 'queued_pending_credentials', 'failed')),
  provider_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  error_details TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_email_dispatches_sender ON public.email_dispatches(sender_user_id, created_at DESC);

ALTER TABLE public.email_dispatches ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_email_dispatcher()
RETURNS BOOLEAN AS $$
  SELECT public.current_user_role() IN (
    'ceo', 'coo', 'operations', 'research', 'outreach', 'publications', 'editor',
    'super_admin', 'admin'
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp;

DROP POLICY IF EXISTS "Email dispatchers read own or exec all" ON public.email_dispatches;
CREATE POLICY "Email dispatchers read own or exec all"
  ON public.email_dispatches
  FOR SELECT
  USING (public.is_super_admin() OR (public.is_email_dispatcher() AND sender_user_id = auth.uid()));

DROP POLICY IF EXISTS "Email dispatchers insert own dispatches" ON public.email_dispatches;
CREATE POLICY "Email dispatchers insert own dispatches"
  ON public.email_dispatches
  FOR INSERT
  WITH CHECK (public.is_email_dispatcher() AND sender_user_id = auth.uid());
