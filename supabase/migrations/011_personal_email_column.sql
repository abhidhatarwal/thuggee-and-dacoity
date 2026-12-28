-- ============================================================================
-- THUGGEE AND DACOITY DEPARTMENT (TDD)
-- Migration 011: Add personal_email for onboarding & credential delivery
-- ============================================================================

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS personal_email TEXT;
