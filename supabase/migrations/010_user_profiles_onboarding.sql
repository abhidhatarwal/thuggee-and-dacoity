-- ============================================================================
-- THUGGEE AND DACOITY DEPARTMENT (TDD)
-- Migration 010: Separate Super Admin from CEO, Profile Fields & Onboarding
-- ============================================================================

-- 1. Add Super Admin as its own distinct top-level role (hierarchy 110)
INSERT INTO public.roles (slug, name, description, hierarchy_level) VALUES
  (
    'super_admin',
    'Super Admin',
    'System Owner & Governance Authority: separates technical administration, onboarding, credential resets, and audit logs from CEO.',
    110
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  hierarchy_level = EXCLUDED.hierarchy_level;

-- 2. Extend public.profiles with complete onboarding & contact fields
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS phone_number TEXT,
  ADD COLUMN IF NOT EXISTS alternate_phone TEXT,
  ADD COLUMN IF NOT EXISTS department TEXT,
  ADD COLUMN IF NOT EXISTS location TEXT,
  ADD COLUMN IF NOT EXISTS timezone TEXT,
  ADD COLUMN IF NOT EXISTS organisation TEXT,
  ADD COLUMN IF NOT EXISTS qualifications TEXT,
  ADD COLUMN IF NOT EXISTS expertise_areas TEXT,
  ADD COLUMN IF NOT EXISTS linkedin_url TEXT,
  ADD COLUMN IF NOT EXISTS website_url TEXT,
  ADD COLUMN IF NOT EXISTS emergency_contact_name TEXT,
  ADD COLUMN IF NOT EXISTS emergency_contact_phone TEXT,
  ADD COLUMN IF NOT EXISTS onboarding_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (onboarding_status IN ('pending', 'invited', 'in_progress', 'completed')),
  ADD COLUMN IF NOT EXISTS onboarding_completed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS invited_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS must_change_password BOOLEAN NOT NULL DEFAULT FALSE;

-- Mark already-active initial accounts as completed so existing confirmed users are preserved cleanly
UPDATE public.profiles
SET onboarding_status = 'completed',
    onboarding_completed_at = COALESCE(onboarding_completed_at, NOW())
WHERE is_active = TRUE
  AND email_verified = TRUE
  AND onboarding_status = 'pending';

-- 3. Separate Super Admin RLS helper strictly from CEO / COO
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN AS $$
  SELECT public.current_user_role() = 'super_admin';
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp;

CREATE OR REPLACE FUNCTION public.is_executive_or_super_admin()
RETURNS BOOLEAN AS $$
  SELECT public.current_user_role() IN ('super_admin', 'ceo', 'coo');
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp;

-- Update executive-tier policies so CEO/COO retain executive domain access while Super Admin retains sovereign control
CREATE OR REPLACE FUNCTION public.is_admin_or_above()
RETURNS BOOLEAN AS $$
  SELECT public.current_user_role() IN ('super_admin', 'operations', 'admin');
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp;

CREATE OR REPLACE FUNCTION public.is_research_desk_or_above()
RETURNS BOOLEAN AS $$
  SELECT public.current_user_role() IN ('super_admin', 'ceo', 'research', 'editor');
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp;

CREATE OR REPLACE FUNCTION public.is_outreach_or_above()
RETURNS BOOLEAN AS $$
  SELECT public.current_user_role() IN ('super_admin', 'ceo', 'outreach');
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp;

CREATE OR REPLACE FUNCTION public.is_publications_or_above()
RETURNS BOOLEAN AS $$
  SELECT public.current_user_role() IN ('super_admin', 'coo', 'publications');
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp;

CREATE OR REPLACE FUNCTION public.is_editor_or_above()
RETURNS BOOLEAN AS $$
  SELECT public.current_user_role() IN ('super_admin', 'ceo', 'coo', 'research', 'publications', 'editor');
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp;

-- Allow executives (CEO/COO) and Operations to read staff profiles; only Super Admin manages all profiles
DROP POLICY IF EXISTS "Admin manage editorial member profiles" ON public.profiles;
CREATE POLICY "Admin manage editorial member profiles"
  ON public.profiles
  FOR ALL
  USING (
    public.is_super_admin()
    OR (
      public.current_user_role() IN ('operations', 'admin')
      AND role_slug IN ('research', 'outreach', 'publications', 'editor', 'author', 'reader', 'researcher', 'subscriber')
    )
  )
  WITH CHECK (
    public.is_super_admin()
    OR (
      public.current_user_role() IN ('operations', 'admin')
      AND role_slug IN ('research', 'outreach', 'publications', 'editor', 'author', 'reader', 'researcher', 'subscriber')
    )
  );

DROP POLICY IF EXISTS "Executives read directory profiles" ON public.profiles;
CREATE POLICY "Executives read directory profiles"
  ON public.profiles
  FOR SELECT
  USING (public.is_executive_or_super_admin());

-- Enforce role immutability when users update their own profile row
DROP POLICY IF EXISTS "Users update own profile" ON public.profiles;
CREATE POLICY "Users update own profile"
  ON public.profiles
  FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (
    id = auth.uid()
    AND role_slug = (SELECT p.role_slug FROM public.profiles p WHERE p.id = auth.uid())
    AND is_active = (SELECT p.is_active FROM public.profiles p WHERE p.id = auth.uid())
  );
