-- TECHLURA Feature Enhancement Additive Migration
-- Safe to run after 0001_initial_schema.sql, 0002_seed_initial_data.sql, and 0003_rls_hardening.sql.
-- Preserves all existing records, tables, storage buckets, triggers, and RLS protections.

BEGIN;

-- ============================================================================
-- 1. INTERNSHIP PROGRAMS: Configurable submission URL requirements per program
-- ============================================================================

ALTER TABLE public.internship_programs
  ADD COLUMN IF NOT EXISTS github_required boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS linkedin_required boolean NOT NULL DEFAULT false;

-- ============================================================================
-- 2. SUBMISSIONS: Dedicated GitHub Repository URL & LinkedIn Post URL columns
-- ============================================================================

ALTER TABLE public.submissions
  ADD COLUMN IF NOT EXISTS github_repo_url text,
  ADD COLUMN IF NOT EXISTS linkedin_post_url text;

-- ============================================================================
-- 3. PROGRAM GUIDELINES: Separate per-program Internship Guidelines & PDF versioning
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.program_guidelines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id uuid NOT NULL UNIQUE REFERENCES public.internship_programs(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT 'Internship Program Guidelines' CHECK (char_length(trim(title)) >= 2),
  content_html text NOT NULL DEFAULT '',
  pdf_path text,
  version integer NOT NULL DEFAULT 1 CHECK (version >= 1),
  is_published boolean NOT NULL DEFAULT false,
  updated_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS program_guidelines_program_idx
  ON public.program_guidelines(program_id);

DROP TRIGGER IF EXISTS trg_program_guidelines_updated_at ON public.program_guidelines;
CREATE TRIGGER trg_program_guidelines_updated_at
  BEFORE UPDATE ON public.program_guidelines
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.program_guidelines ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Approved interns view published guidelines or admin views all" ON public.program_guidelines;
CREATE POLICY "Approved interns view published guidelines or admin views all"
  ON public.program_guidelines FOR SELECT
  USING (
    public.is_admin()
    OR (
      is_published = true
      AND EXISTS (
        SELECT 1
        FROM public.enrollments e
        WHERE e.program_id = program_guidelines.program_id
          AND e.intern_id = auth.uid()
          AND e.status = 'approved'
      )
    )
  );

DROP POLICY IF EXISTS "Admin can manage program guidelines" ON public.program_guidelines;
CREATE POLICY "Admin can manage program guidelines"
  ON public.program_guidelines FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

COMMIT;
