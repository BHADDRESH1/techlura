-- TECHLURA Company Website & Internship Management Portal
-- Initial PostgreSQL Schema, Constraints, Functions, Triggers, RLS & Storage Policies

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. TABLES
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL CHECK (char_length(trim(full_name)) >= 2),
  email text NOT NULL UNIQUE,
  phone text,
  college text,
  degree text,
  department text,
  academic_year text,
  role text NOT NULL DEFAULT 'intern' CHECK (role IN ('admin', 'intern')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enforce strictly at most ONE admin account in the entire database
CREATE UNIQUE INDEX IF NOT EXISTS profiles_single_admin_idx
  ON public.profiles ((role))
  WHERE role = 'admin';

CREATE INDEX IF NOT EXISTS profiles_role_idx ON public.profiles(role);
CREATE INDEX IF NOT EXISTS profiles_email_idx ON public.profiles(lower(email));

CREATE TABLE IF NOT EXISTS public.internship_programs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL CHECK (char_length(trim(title)) >= 2),
  description text NOT NULL,
  domain text NOT NULL,
  skills text[] NOT NULL DEFAULT '{}',
  thumbnail_path text,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS internship_programs_published_idx
  ON public.internship_programs(is_published);

CREATE TABLE IF NOT EXISTS public.program_durations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id uuid NOT NULL REFERENCES public.internship_programs(id) ON DELETE CASCADE,
  duration_label text NOT NULL,
  fee integer NOT NULL CHECK (fee >= 0),
  sort_order integer NOT NULL DEFAULT 1,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(program_id, duration_label)
);

CREATE INDEX IF NOT EXISTS program_durations_program_idx
  ON public.program_durations(program_id, sort_order);

CREATE TABLE IF NOT EXISTS public.enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  intern_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  program_id uuid NOT NULL REFERENCES public.internship_programs(id) ON DELETE RESTRICT,
  duration_id uuid NOT NULL REFERENCES public.program_durations(id) ON DELETE RESTRICT,
  fee_snapshot integer NOT NULL CHECK (fee_snapshot >= 0),
  duration_snapshot text NOT NULL,
  status text NOT NULL DEFAULT 'pending_verification'
    CHECK (status IN ('pending_verification', 'approved', 'rejected')),
  admin_remarks text,
  verified_at timestamptz,
  verified_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Prevent duplicate active/pending enrollments for the same intern & program
CREATE UNIQUE INDEX IF NOT EXISTS enrollments_active_unique_idx
  ON public.enrollments(intern_id, program_id)
  WHERE status IN ('pending_verification', 'approved');

CREATE INDEX IF NOT EXISTS enrollments_intern_idx ON public.enrollments(intern_id);
CREATE INDEX IF NOT EXISTS enrollments_status_idx ON public.enrollments(status);
CREATE INDEX IF NOT EXISTS enrollments_program_idx ON public.enrollments(program_id);

CREATE TABLE IF NOT EXISTS public.tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id uuid NOT NULL REFERENCES public.internship_programs(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL,
  pdf_path text,
  deadline timestamptz,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS tasks_program_idx ON public.tasks(program_id);

CREATE TABLE IF NOT EXISTS public.submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  intern_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  enrollment_id uuid NOT NULL REFERENCES public.enrollments(id) ON DELETE CASCADE,
  task_id uuid NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  file_path text NOT NULL,
  file_name text NOT NULL,
  file_size bigint NOT NULL CHECK (file_size > 0),
  intern_notes text,
  status text NOT NULL DEFAULT 'submitted'
    CHECK (status IN ('not_submitted', 'submitted', 'under_review', 'revision_required', 'approved', 'rejected')),
  admin_feedback text,
  reviewed_at timestamptz,
  reviewed_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  submitted_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(enrollment_id, task_id)
);

CREATE INDEX IF NOT EXISTS submissions_intern_idx ON public.submissions(intern_id);
CREATE INDEX IF NOT EXISTS submissions_status_idx ON public.submissions(status);

CREATE TABLE IF NOT EXISTS public.certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  intern_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  enrollment_id uuid NOT NULL UNIQUE REFERENCES public.enrollments(id) ON DELETE CASCADE,
  certificate_number text NOT NULL UNIQUE,
  intern_name_snapshot text NOT NULL,
  program_title_snapshot text NOT NULL,
  duration_snapshot text NOT NULL,
  completion_date date NOT NULL DEFAULT CURRENT_DATE,
  pdf_path text,
  is_valid boolean NOT NULL DEFAULT true,
  is_demonstration_template boolean NOT NULL DEFAULT true,
  issued_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  issued_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS certificates_number_idx ON public.certificates(certificate_number);
CREATE INDEX IF NOT EXISTS certificates_intern_idx ON public.certificates(intern_id);

CREATE TABLE IF NOT EXISTS public.company_settings (
  id text PRIMARY KEY DEFAULT 'default' CHECK (id = 'default'),
  google_form_url text,
  upi_id text,
  upi_instructions text DEFAULT 'Scan the official Techlura UPI QR code using any UPI app, pay the exact program fee shown above, and submit your payment screenshot with transaction ID using the Google Form button below.',
  upi_qr_path text,
  company_logo_path text,
  udyam_certificate_path text,
  company_certificates_paths text[] NOT NULL DEFAULT '{}',
  company_profile_pdf_path text,
  founder_photo_path text,
  team_photos_paths text[] NOT NULL DEFAULT '{}',
  certificate_template_path text,
  authorized_signatory_name text,
  authorized_signatory_title text,
  contact_email text,
  contact_phone text,
  street_address text,
  website_url text,
  social_links jsonb NOT NULL DEFAULT '{}'::jsonb,
  allowed_submission_extensions text[] NOT NULL DEFAULT ARRAY['pdf', 'zip', 'docx', 'pptx'],
  max_submission_size_mb integer NOT NULL DEFAULT 25 CHECK (max_submission_size_mb BETWEEN 1 AND 100),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.website_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section_key text NOT NULL UNIQUE,
  title text NOT NULL,
  subtitle text,
  body text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_published boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.contact_enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text NOT NULL,
  phone text,
  organization text,
  enquiry_type text NOT NULL DEFAULT 'general',
  message text NOT NULL,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewed', 'resolved')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS admin_audit_logs_created_idx
  ON public.admin_audit_logs(created_at DESC);

-- ============================================================================
-- 2. HELPER FUNCTIONS & TRIGGERS
-- ============================================================================

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- Prevent non-service-role users from elevating or mutating their own role
CREATE OR REPLACE FUNCTION public.prevent_role_escalation()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF OLD.role IS DISTINCT FROM NEW.role THEN
    IF current_setting('role', true) <> 'service_role' THEN
      RAISE EXCEPTION 'Role changes are not permitted';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_profiles_prevent_role_escalation ON public.profiles;
CREATE TRIGGER trg_profiles_prevent_role_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_role_escalation();

DROP TRIGGER IF EXISTS trg_programs_updated_at ON public.internship_programs;
CREATE TRIGGER trg_programs_updated_at
  BEFORE UPDATE ON public.internship_programs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_enrollments_updated_at ON public.enrollments;
CREATE TRIGGER trg_enrollments_updated_at
  BEFORE UPDATE ON public.enrollments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_tasks_updated_at ON public.tasks;
CREATE TRIGGER trg_tasks_updated_at
  BEFORE UPDATE ON public.tasks
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_submissions_updated_at ON public.submissions;
CREATE TRIGGER trg_submissions_updated_at
  BEFORE UPDATE ON public.submissions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_company_settings_updated_at ON public.company_settings;
CREATE TRIGGER trg_company_settings_updated_at
  BEFORE UPDATE ON public.company_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_website_content_updated_at ON public.website_content;
CREATE TRIGGER trg_website_content_updated_at
  BEFORE UPDATE ON public.website_content
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Automatically create an intern profile when a user registers via public Supabase Auth
-- Note: Admin is seeded via service role with explicit role = 'admin'. Public signup ALWAYS gets 'intern'.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (
    id,
    full_name,
    email,
    phone,
    college,
    degree,
    department,
    academic_year,
    role
  )
  VALUES (
    NEW.id,
    COALESCE(NULLIF(trim(NEW.raw_user_meta_data->>'full_name'), ''), split_part(NEW.email, '@', 1)),
    lower(NEW.email),
    NEW.raw_user_meta_data->>'phone',
    NEW.raw_user_meta_data->>'college',
    NEW.raw_user_meta_data->>'degree',
    NEW.raw_user_meta_data->>'department',
    NEW.raw_user_meta_data->>'academic_year',
    'intern'
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Public certificate verification RPC (exposes only non-sensitive verification fields)
CREATE OR REPLACE FUNCTION public.verify_certificate(cert_num text)
RETURNS TABLE (
  certificate_number text,
  intern_name_snapshot text,
  program_title_snapshot text,
  duration_snapshot text,
  completion_date date,
  issued_at timestamptz,
  is_valid boolean,
  is_demonstration_template boolean
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    c.certificate_number,
    c.intern_name_snapshot,
    c.program_title_snapshot,
    c.duration_snapshot,
    c.completion_date,
    c.issued_at,
    c.is_valid,
    c.is_demonstration_template
  FROM public.certificates c
  WHERE upper(trim(c.certificate_number)) = upper(trim(cert_num))
  LIMIT 1;
$$;

-- ============================================================================
-- 3. ROW LEVEL SECURITY (RLS)
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.internship_programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.program_durations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

-- PROFILES
CREATE POLICY "Users can view own profile or admin views all"
  ON public.profiles FOR SELECT
  USING (id = auth.uid() OR public.is_admin());

CREATE POLICY "Interns can update own profile"
  ON public.profiles FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid() AND role = 'intern');

CREATE POLICY "Admin can manage all profiles"
  ON public.profiles FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- INTERNSHIP PROGRAMS
CREATE POLICY "Public can view published programs"
  ON public.internship_programs FOR SELECT
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admin can manage programs"
  ON public.internship_programs FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- PROGRAM DURATIONS
CREATE POLICY "Public can view active durations of published programs"
  ON public.program_durations FOR SELECT
  USING (
    public.is_admin()
    OR (
      is_active = true
      AND EXISTS (
        SELECT 1 FROM public.internship_programs p
        WHERE p.id = program_id AND p.is_published = true
      )
    )
  );

CREATE POLICY "Admin can manage durations"
  ON public.program_durations FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ENROLLMENTS
CREATE POLICY "Interns view own enrollments or admin views all"
  ON public.enrollments FOR SELECT
  USING (intern_id = auth.uid() OR public.is_admin());

CREATE POLICY "Interns can submit pending enrollment only"
  ON public.enrollments FOR INSERT
  WITH CHECK (
    intern_id = auth.uid()
    AND status = 'pending_verification'
    AND verified_at IS NULL
    AND verified_by IS NULL
    AND admin_remarks IS NULL
  );

CREATE POLICY "Admin can update or delete enrollments"
  ON public.enrollments FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin can delete enrollments"
  ON public.enrollments FOR DELETE
  USING (public.is_admin());

-- TASKS
CREATE POLICY "Approved interns view active tasks or admin views all"
  ON public.tasks FOR SELECT
  USING (
    public.is_admin()
    OR (
      is_active = true
      AND EXISTS (
        SELECT 1 FROM public.enrollments e
        WHERE e.program_id = tasks.program_id
          AND e.intern_id = auth.uid()
          AND e.status = 'approved'
      )
    )
  );

CREATE POLICY "Admin can manage tasks"
  ON public.tasks FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- SUBMISSIONS
CREATE POLICY "Interns view own submissions or admin views all"
  ON public.submissions FOR SELECT
  USING (intern_id = auth.uid() OR public.is_admin());

CREATE POLICY "Approved interns can submit work"
  ON public.submissions FOR INSERT
  WITH CHECK (
    intern_id = auth.uid()
    AND status = 'submitted'
    AND reviewed_at IS NULL
    AND reviewed_by IS NULL
    AND admin_feedback IS NULL
    AND EXISTS (
      SELECT 1 FROM public.enrollments e
      JOIN public.tasks t ON t.program_id = e.program_id
      WHERE e.id = enrollment_id
        AND e.intern_id = auth.uid()
        AND e.status = 'approved'
        AND t.id = task_id
        AND t.is_active = true
    )
  );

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
  );

CREATE POLICY "Admin can manage all submissions"
  ON public.submissions FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- CERTIFICATES
CREATE POLICY "Interns view own certificates or admin views all"
  ON public.certificates FOR SELECT
  USING (intern_id = auth.uid() OR public.is_admin());

CREATE POLICY "Admin only can issue or manage certificates"
  ON public.certificates FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- COMPANY SETTINGS
CREATE POLICY "Public can view company settings"
  ON public.company_settings FOR SELECT
  USING (true);

CREATE POLICY "Admin can manage company settings"
  ON public.company_settings FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- WEBSITE CONTENT
CREATE POLICY "Public can view published website content"
  ON public.website_content FOR SELECT
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admin can manage website content"
  ON public.website_content FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- CONTACT ENQUIRIES
CREATE POLICY "Anyone can submit contact enquiries"
  ON public.contact_enquiries FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admin can view and update contact enquiries"
  ON public.contact_enquiries FOR SELECT
  USING (public.is_admin());

CREATE POLICY "Admin can update contact enquiries"
  ON public.contact_enquiries FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ADMIN AUDIT LOGS
CREATE POLICY "Admin can read and write audit logs"
  ON public.admin_audit_logs FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================================================
-- 4. STORAGE BUCKETS & POLICIES
-- ============================================================================

INSERT INTO storage.buckets (id, name, public)
VALUES
  ('public-assets', 'public-assets', true),
  ('task-pdfs', 'task-pdfs', false),
  ('intern-submissions', 'intern-submissions', false),
  ('certificates', 'certificates', false)
ON CONFLICT (id) DO NOTHING;

-- public-assets: public read, admin write
CREATE POLICY "Public read public-assets"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'public-assets');

CREATE POLICY "Admin manage public-assets"
  ON storage.objects FOR ALL
  USING (bucket_id = 'public-assets' AND public.is_admin())
  WITH CHECK (bucket_id = 'public-assets' AND public.is_admin());

-- task-pdfs: admin full access (intern download served via server-verified signed URLs)
CREATE POLICY "Admin manage task-pdfs"
  ON storage.objects FOR ALL
  USING (bucket_id = 'task-pdfs' AND public.is_admin())
  WITH CHECK (bucket_id = 'task-pdfs' AND public.is_admin());

-- intern-submissions: intern can manage files inside their own folder (auth.uid()/...), admin full access
CREATE POLICY "Intern read own submissions objects"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'intern-submissions'
    AND (
      public.is_admin()
      OR (storage.foldername(name))[1] = auth.uid()::text
    )
  );

CREATE POLICY "Intern upload own submissions objects"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'intern-submissions'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Intern update own submissions objects"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'intern-submissions'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Admin manage intern-submissions"
  ON storage.objects FOR ALL
  USING (bucket_id = 'intern-submissions' AND public.is_admin())
  WITH CHECK (bucket_id = 'intern-submissions' AND public.is_admin());

-- certificates: admin write, intern read own folder or via signed URL
CREATE POLICY "Intern read own certificate objects"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'certificates'
    AND (
      public.is_admin()
      OR (storage.foldername(name))[1] = auth.uid()::text
    )
  );

CREATE POLICY "Admin manage certificate objects"
  ON storage.objects FOR ALL
  USING (bucket_id = 'certificates' AND public.is_admin())
  WITH CHECK (bucket_id = 'certificates' AND public.is_admin());
