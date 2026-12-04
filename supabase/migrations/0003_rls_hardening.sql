-- TECHLURA Additive Security & RLS Hardening Migration
-- Safe to run on existing databases after 0001_initial_schema.sql and 0002_seed_initial_data.sql.
-- Preserves all existing tables, triggers, user records, enrollments, storage objects,
-- and the single-admin constraint (profiles_single_admin_idx).

BEGIN;

-- ============================================================================
-- 1. ENROLLMENTS: Validate actual program fee, duration, active & published state
-- ============================================================================

DROP POLICY IF EXISTS "Interns can submit pending enrollment only" ON public.enrollments;
CREATE POLICY "Interns can submit pending enrollment only"
  ON public.enrollments FOR INSERT
  WITH CHECK (
    intern_id = auth.uid()
    AND status = 'pending_verification'
    AND verified_at IS NULL
    AND verified_by IS NULL
    AND admin_remarks IS NULL
    AND EXISTS (
      SELECT 1
      FROM public.profiles prof
      WHERE prof.id = auth.uid()
        AND prof.role = 'intern'
    )
    AND EXISTS (
      SELECT 1
      FROM public.program_durations pd
      JOIN public.internship_programs p ON p.id = pd.program_id
      WHERE pd.id = enrollments.duration_id
        AND pd.program_id = enrollments.program_id
        AND pd.is_active = true
        AND p.is_published = true
        AND enrollments.fee_snapshot = pd.fee
        AND enrollments.duration_snapshot = pd.duration_label
    )
  );

-- ============================================================================
-- 2. PROFILES: NULL-safe role/email protection & Auth email sync trigger
-- ============================================================================

CREATE OR REPLACE FUNCTION public.prevent_role_escalation()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF OLD.role IS DISTINCT FROM NEW.role THEN
    IF COALESCE(current_setting('role', true), '') <> 'service_role'
       AND current_user NOT IN ('postgres', 'supabase_admin', 'service_role') THEN
      RAISE EXCEPTION 'Role changes are not permitted';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.protect_profile_immutable_fields()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF COALESCE(current_setting('role', true), '') <> 'service_role'
     AND current_user NOT IN ('postgres', 'supabase_admin', 'supabase_auth_admin', 'service_role')
     AND NOT COALESCE(public.is_admin(), false) THEN
    IF NEW.email IS DISTINCT FROM OLD.email THEN
      RAISE EXCEPTION 'Direct profile email changes are not permitted';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_protect_immutable_fields ON public.profiles;
CREATE TRIGGER trg_profiles_protect_immutable_fields
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_profile_immutable_fields();

CREATE OR REPLACE FUNCTION public.handle_auth_user_email_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text;
BEGIN
  IF NEW.email IS DISTINCT FROM OLD.email
     AND NULLIF(trim(NEW.email), '') IS NOT NULL THEN
    v_email := lower(trim(NEW.email));

    IF EXISTS (
      SELECT 1
      FROM public.profiles p
      WHERE lower(p.email) = v_email
        AND p.id <> NEW.id
    ) THEN
      RAISE EXCEPTION 'Cannot sync auth email %: email is already associated with another profile', v_email
        USING ERRCODE = 'unique_violation';
    END IF;

    UPDATE public.profiles
    SET email = v_email
    WHERE id = NEW.id;
  END IF;
  RETURN NEW;
EXCEPTION
  WHEN unique_violation THEN
    RAISE EXCEPTION 'Cannot sync auth email %: email conflict on profiles', COALESCE(v_email, lower(trim(NEW.email)))
      USING ERRCODE = 'unique_violation';
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_email_updated ON auth.users;
CREATE TRIGGER on_auth_user_email_updated
  AFTER UPDATE OF email ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_auth_user_email_update();

-- ============================================================================
-- 3. SUBMISSIONS: Lock immutable columns & re-verify enrollment/task on update
-- ============================================================================

CREATE OR REPLACE FUNCTION public.protect_submission_immutable_fields()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF COALESCE(current_setting('role', true), '') <> 'service_role'
     AND current_user NOT IN ('postgres', 'supabase_admin', 'service_role')
     AND NOT COALESCE(public.is_admin(), false) THEN
    IF NEW.intern_id IS DISTINCT FROM OLD.intern_id THEN
      RAISE EXCEPTION 'Cannot change submission intern_id';
    END IF;
    IF NEW.enrollment_id IS DISTINCT FROM OLD.enrollment_id THEN
      RAISE EXCEPTION 'Cannot change submission enrollment_id';
    END IF;
    IF NEW.task_id IS DISTINCT FROM OLD.task_id THEN
      RAISE EXCEPTION 'Cannot change submission task_id';
    END IF;
    IF NEW.admin_feedback IS DISTINCT FROM OLD.admin_feedback THEN
      RAISE EXCEPTION 'Interns cannot modify admin_feedback';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_submissions_protect_immutable_fields ON public.submissions;
CREATE TRIGGER trg_submissions_protect_immutable_fields
  BEFORE UPDATE ON public.submissions
  FOR EACH ROW EXECUTE FUNCTION public.protect_submission_immutable_fields();

DROP POLICY IF EXISTS "Approved interns can resubmit when revision required" ON public.submissions;
CREATE POLICY "Approved interns can resubmit when revision required"
  ON public.submissions FOR UPDATE
  USING (
    intern_id = auth.uid()
    AND status IN ('submitted', 'revision_required')
  )
  WITH CHECK (
    intern_id = auth.uid()
    AND status = 'submitted'
    AND reviewed_at IS NULL
    AND reviewed_by IS NULL
    AND EXISTS (
      SELECT 1
      FROM public.enrollments e
      JOIN public.tasks t ON t.program_id = e.program_id
      WHERE e.id = submissions.enrollment_id
        AND e.intern_id = auth.uid()
        AND e.status = 'approved'
        AND t.id = submissions.task_id
        AND t.is_active = true
    )
  );

-- ============================================================================
-- 4. CERTIFICATES: Enforce DB-level prerequisite (approved enrollment & task submission)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.enforce_certificate_prerequisite()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM public.enrollments e
    JOIN public.submissions s ON s.enrollment_id = e.id
    JOIN public.tasks t ON t.id = s.task_id
    WHERE e.id = NEW.enrollment_id
      AND e.intern_id = NEW.intern_id
      AND e.status = 'approved'
      AND s.intern_id = NEW.intern_id
      AND s.status = 'approved'
      AND t.program_id = e.program_id
  ) THEN
    RAISE EXCEPTION 'Certificate can only be issued for an approved enrollment with an approved task submission for that program';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_certificates_enforce_prerequisite ON public.certificates;
CREATE TRIGGER trg_certificates_enforce_prerequisite
  BEFORE INSERT ON public.certificates
  FOR EACH ROW EXECUTE FUNCTION public.enforce_certificate_prerequisite();

-- ============================================================================
-- 5. CONTACT ENQUIRIES: Force status='new' on public insert & allow admin delete
-- ============================================================================

DROP POLICY IF EXISTS "Anyone can submit contact enquiries" ON public.contact_enquiries;
CREATE POLICY "Anyone can submit contact enquiries"
  ON public.contact_enquiries FOR INSERT
  WITH CHECK (status = 'new');

DROP POLICY IF EXISTS "Admin can delete contact enquiries" ON public.contact_enquiries;
CREATE POLICY "Admin can delete contact enquiries"
  ON public.contact_enquiries FOR DELETE
  USING (public.is_admin());

-- ============================================================================
-- 6. ADMIN AUDIT LOGS: Make append-only (SELECT + INSERT only)
-- ============================================================================

DROP POLICY IF EXISTS "Admin can read and write audit logs" ON public.admin_audit_logs;
DROP POLICY IF EXISTS "Admin can read audit logs" ON public.admin_audit_logs;
DROP POLICY IF EXISTS "Admin can append audit logs" ON public.admin_audit_logs;

CREATE POLICY "Admin can read audit logs"
  ON public.admin_audit_logs FOR SELECT
  USING (public.is_admin());

CREATE POLICY "Admin can append audit logs"
  ON public.admin_audit_logs FOR INSERT
  WITH CHECK (public.is_admin() AND admin_id = auth.uid());

-- ============================================================================
-- 7. STORAGE BUCKETS & POLICIES: Harden file limits, MIME types & direct access
-- ============================================================================

UPDATE storage.buckets
SET
  file_size_limit = 15728640, -- 15 MB
  allowed_mime_types = ARRAY[
    'application/pdf',
    'image/png',
    'image/jpeg',
    'image/webp',
    'image/svg+xml'
  ]
WHERE id = 'public-assets';

UPDATE storage.buckets
SET
  file_size_limit = 26214400, -- 25 MB
  allowed_mime_types = ARRAY['application/pdf']
WHERE id IN ('task-pdfs', 'certificates');

UPDATE storage.buckets
SET
  file_size_limit = 104857600, -- 100 MB ceiling (app enforces company_settings.max_submission_size_mb)
  allowed_mime_types = ARRAY[
    'application/pdf',
    'application/zip',
    'application/x-zip-compressed',
    'application/x-compressed',
    'multipart/x-zip',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/msword',
    'application/vnd.ms-powerpoint',
    'text/plain',
    'text/csv',
    'image/png',
    'image/jpeg',
    'image/webp'
  ]
WHERE id = 'intern-submissions';

-- Remove direct client upload/update on intern-submissions; uploads route via server-validated API
DROP POLICY IF EXISTS "Intern upload own submissions objects" ON storage.objects;
DROP POLICY IF EXISTS "Intern update own submissions objects" ON storage.objects;

-- Restrict direct certificate reads to valid (non-revoked) certificates only
DROP POLICY IF EXISTS "Intern read own certificate objects" ON storage.objects;
DROP POLICY IF EXISTS "Intern read own valid certificate objects" ON storage.objects;
CREATE POLICY "Intern read own valid certificate objects"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'certificates'
    AND (
      public.is_admin()
      OR (
        (storage.foldername(name))[1] = auth.uid()::text
        AND EXISTS (
          SELECT 1
          FROM public.certificates c
          WHERE c.intern_id = auth.uid()
            AND c.pdf_path = storage.objects.name
            AND c.is_valid = true
        )
      )
    )
  );

COMMIT;
