-- ============================================================================
-- THUGGEE AND DACOITY DEPARTMENT (TDD)
-- Migration 008: 9-Profile Scoped RBAC (CEO, COO, Operations, Research,
-- Outreach, Publications, Editor, Author, Reader) + Least-Privilege RLS
-- ============================================================================

-- 1. Expand CHECK constraints on roles.slug and profiles.role_slug cleanly
DO $$
DECLARE
  v_con TEXT;
BEGIN
  SELECT conname INTO v_con
  FROM pg_constraint
  WHERE conrelid = 'public.roles'::regclass AND contype = 'c' AND pg_get_constraintdef(oid) LIKE '%slug%';
  IF v_con IS NOT NULL THEN
    EXECUTE format('ALTER TABLE public.roles DROP CONSTRAINT %I', v_con);
  END IF;

  SELECT conname INTO v_con
  FROM pg_constraint
  WHERE conrelid = 'public.profiles'::regclass AND contype = 'c' AND pg_get_constraintdef(oid) LIKE '%role_slug%';
  IF v_con IS NOT NULL THEN
    EXECUTE format('ALTER TABLE public.profiles DROP CONSTRAINT %I', v_con);
  END IF;
END $$;

ALTER TABLE public.roles
  ADD CONSTRAINT roles_slug_check CHECK (
    slug IN (
      'ceo', 'coo', 'operations', 'research', 'outreach', 'publications', 'editor', 'author', 'reader',
      'super_admin', 'admin', 'researcher', 'subscriber'
    )
  );

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_role_slug_check CHECK (
    role_slug IN (
      'ceo', 'coo', 'operations', 'research', 'outreach', 'publications', 'editor', 'author', 'reader',
      'super_admin', 'admin', 'researcher', 'subscriber'
    )
  );

ALTER TABLE public.profiles
  ALTER COLUMN role_slug SET DEFAULT 'reader';

-- 2. Seed all 9 active institutional roles
INSERT INTO public.roles (slug, name, description, hierarchy_level) VALUES
  ('ceo', 'CEO', 'Co-Founder (Director 1): full governance, security, audit logs, org chart, and research/outreach oversight.', 100),
  ('coo', 'COO', 'Co-Founder (Director 2): full governance, security, audit logs, org chart, and editorial/operations oversight.', 100),
  ('operations', 'Operations', 'Operations Chief: manages staff onboarding, contributors, pages, navigation, analytics, and settings.', 80),
  ('research', 'Research Chief', 'Department Chief of Research & OSINT: manages articles, intelligence desk, country profiles, and datasets.', 70),
  ('outreach', 'Outreach Chief', 'Department Chief of Outreach & Events: manages events, registrations, contact enquiries, and newsletter.', 70),
  ('publications', 'Publications Chief', 'Department Chief of Editorial & Publications: manages publication PDFs, articles, reviews, taxonomy, and SEO.', 70),
  ('editor', 'Editor', 'Reviews, approves, schedules, and publishes articles; edits taxonomy, intelligence, countries, datasets, and SEO.', 60),
  ('author', 'Author', 'Drafts and submits research articles and media uploads for editorial review.', 40),
  ('reader', 'Reader', 'Public reader account with saved bookmarks and Dispatch Registry preferences.', 10)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  hierarchy_level = EXCLUDED.hierarchy_level;

-- 3. Default new auth signups to 'reader'
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role_slug, is_active, email_verified)
  VALUES (
    NEW.id,
    LOWER(NEW.email),
    COALESCE(NULLIF(NEW.raw_user_meta_data ->> 'full_name', ''), split_part(NEW.email, '@', 1)),
    'reader',
    TRUE,
    NEW.email_confirmed_at IS NOT NULL
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

REVOKE ALL ON FUNCTION public.handle_new_auth_user() FROM PUBLIC, anon, authenticated;

-- 4. Scoped RLS helper functions (pinned search_path)
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN AS $$
  SELECT public.current_user_role() IN ('ceo', 'coo', 'super_admin');
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp;

CREATE OR REPLACE FUNCTION public.is_admin_or_above()
RETURNS BOOLEAN AS $$
  SELECT public.current_user_role() IN ('ceo', 'coo', 'operations', 'super_admin', 'admin');
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp;

CREATE OR REPLACE FUNCTION public.is_research_desk_or_above()
RETURNS BOOLEAN AS $$
  SELECT public.current_user_role() IN ('ceo', 'coo', 'research', 'editor', 'super_admin');
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp;

CREATE OR REPLACE FUNCTION public.is_outreach_or_above()
RETURNS BOOLEAN AS $$
  SELECT public.current_user_role() IN ('ceo', 'coo', 'outreach', 'super_admin');
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp;

CREATE OR REPLACE FUNCTION public.is_publications_or_above()
RETURNS BOOLEAN AS $$
  SELECT public.current_user_role() IN ('ceo', 'coo', 'publications', 'super_admin');
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp;

CREATE OR REPLACE FUNCTION public.is_editor_or_above()
RETURNS BOOLEAN AS $$
  SELECT public.current_user_role() IN ('ceo', 'coo', 'research', 'publications', 'editor', 'super_admin');
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp;

CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS BOOLEAN AS $$
  SELECT public.current_user_role() IN (
    'ceo', 'coo', 'operations', 'research', 'outreach', 'publications', 'editor', 'author',
    'super_admin', 'admin', 'researcher'
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp;

-- 5. Update scoped policies across profiles, articles, publications, intelligence, outreach, and audit logs
DROP POLICY IF EXISTS "Admin manage editorial member profiles" ON public.profiles;
CREATE POLICY "Admin manage editorial member profiles"
  ON public.profiles
  FOR ALL
  USING (
    public.is_admin_or_above()
    AND role_slug IN ('research', 'outreach', 'publications', 'editor', 'author', 'reader', 'researcher', 'subscriber')
  )
  WITH CHECK (
    public.is_admin_or_above()
    AND role_slug IN ('research', 'outreach', 'publications', 'editor', 'author', 'reader', 'researcher', 'subscriber')
  );

DROP POLICY IF EXISTS "Staff read editorial articles" ON public.articles;
CREATE POLICY "Staff read editorial articles" ON public.articles
  FOR SELECT USING (
    public.is_editor_or_above()
    OR (public.current_user_role() IN ('author', 'researcher') AND created_by = auth.uid())
  );

DROP POLICY IF EXISTS "Researchers insert own drafts" ON public.articles;
CREATE POLICY "Researchers insert own drafts" ON public.articles
  FOR INSERT WITH CHECK (
    public.is_editor_or_above()
    OR (public.current_user_role() IN ('author', 'researcher') AND created_by = auth.uid() AND status IN ('draft', 'submitted_for_review'))
  );

DROP POLICY IF EXISTS "Researchers update own non-published drafts" ON public.articles;
CREATE POLICY "Researchers update own non-published drafts" ON public.articles
  FOR UPDATE USING (
    public.is_editor_or_above()
    OR (
      public.current_user_role() IN ('author', 'researcher')
      AND created_by = auth.uid()
      AND status IN ('draft', 'revision_required')
    )
  );

DROP POLICY IF EXISTS "Admin manage publication_categories" ON public.publication_categories;
CREATE POLICY "Admin manage publication_categories" ON public.publication_categories FOR ALL USING (public.is_publications_or_above());

DROP POLICY IF EXISTS "Admin manage publications" ON public.publications;
CREATE POLICY "Admin manage publications" ON public.publications FOR ALL USING (public.is_publications_or_above());

DROP POLICY IF EXISTS "Admin read publication_downloads" ON public.publication_downloads;
CREATE POLICY "Admin read publication_downloads" ON public.publication_downloads FOR SELECT USING (public.is_publications_or_above());

DROP POLICY IF EXISTS "Editor manage countries" ON public.country_profiles;
CREATE POLICY "Editor manage countries" ON public.country_profiles FOR ALL USING (public.is_research_desk_or_above());

DROP POLICY IF EXISTS "Editor manage intelligence" ON public.intelligence_entries;
CREATE POLICY "Editor manage intelligence" ON public.intelligence_entries FOR ALL USING (public.is_research_desk_or_above());

DROP POLICY IF EXISTS "Editor manage intelligence_sources" ON public.intelligence_sources;
CREATE POLICY "Editor manage intelligence_sources" ON public.intelligence_sources FOR ALL USING (public.is_research_desk_or_above());

DROP POLICY IF EXISTS "Editor manage datasets" ON public.datasets;
CREATE POLICY "Editor manage datasets" ON public.datasets FOR ALL USING (public.is_research_desk_or_above());

DROP POLICY IF EXISTS "Editor manage dataset_sources" ON public.dataset_sources;
CREATE POLICY "Editor manage dataset_sources" ON public.dataset_sources FOR ALL USING (public.is_research_desk_or_above());

DROP POLICY IF EXISTS "Editor manage timelines" ON public.timelines;
CREATE POLICY "Editor manage timelines" ON public.timelines FOR ALL USING (public.is_research_desk_or_above());

DROP POLICY IF EXISTS "Editor manage timeline_events" ON public.timeline_events;
CREATE POLICY "Editor manage timeline_events" ON public.timeline_events FOR ALL USING (public.is_research_desk_or_above());

DROP POLICY IF EXISTS "Admin manage events" ON public.events;
CREATE POLICY "Admin manage events" ON public.events FOR ALL USING (public.is_outreach_or_above());

DROP POLICY IF EXISTS "Admin manage event_speakers" ON public.event_speakers;
CREATE POLICY "Admin manage event_speakers" ON public.event_speakers FOR ALL USING (public.is_outreach_or_above());

DROP POLICY IF EXISTS "Admin manage event_registrations" ON public.event_registrations;
CREATE POLICY "Admin manage event_registrations" ON public.event_registrations FOR ALL USING (public.is_outreach_or_above());

DROP POLICY IF EXISTS "Admin manage newsletter_subscribers" ON public.newsletter_subscribers;
CREATE POLICY "Admin manage newsletter_subscribers" ON public.newsletter_subscribers FOR ALL USING (public.is_outreach_or_above());

DROP POLICY IF EXISTS "Admin manage newsletter_campaigns" ON public.newsletter_campaigns;
CREATE POLICY "Admin manage newsletter_campaigns" ON public.newsletter_campaigns FOR ALL USING (public.is_outreach_or_above());

DROP POLICY IF EXISTS "Admin manage newsletter_deliveries" ON public.newsletter_deliveries;
CREATE POLICY "Admin manage newsletter_deliveries" ON public.newsletter_deliveries FOR ALL USING (public.is_outreach_or_above());

DROP POLICY IF EXISTS "Admin manage contact_enquiries" ON public.contact_enquiries;
CREATE POLICY "Admin manage contact_enquiries" ON public.contact_enquiries FOR ALL USING (public.is_outreach_or_above());

DROP POLICY IF EXISTS "Admin read consent_records" ON public.consent_records;
CREATE POLICY "Admin read consent_records" ON public.consent_records FOR SELECT USING (public.is_outreach_or_above());

DROP POLICY IF EXISTS "Super admin read audit_logs" ON public.audit_logs;
CREATE POLICY "Super admin read audit_logs" ON public.audit_logs FOR SELECT USING (public.is_super_admin());
