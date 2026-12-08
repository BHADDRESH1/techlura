export type UserRole = "admin" | "intern";

export type EnrollmentStatus =
  | "pending_verification"
  | "approved"
  | "rejected";

export type SubmissionStatus =
  | "not_submitted"
  | "submitted"
  | "under_review"
  | "revision_required"
  | "approved"
  | "rejected";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  college: string | null;
  degree: string | null;
  department: string | null;
  academic_year: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface ProgramDuration {
  id: string;
  program_id: string;
  duration_label: string;
  fee: number;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface InternshipProgram {
  id: string;
  slug: string;
  title: string;
  description: string;
  domain: string;
  skills: string[];
  thumbnail_path: string | null;
  github_required: boolean;
  linkedin_required: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
  durations?: ProgramDuration[];
}

export interface ProgramGuideline {
  id: string;
  program_id: string;
  title: string;
  content_html: string;
  pdf_path: string | null;
  version: number;
  is_published: boolean;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
  program?: InternshipProgram;
}

export interface Enrollment {
  id: string;
  intern_id: string;
  program_id: string;
  duration_id: string;
  fee_snapshot: number;
  duration_snapshot: string;
  status: EnrollmentStatus;
  admin_remarks: string | null;
  verified_at: string | null;
  verified_by: string | null;
  created_at: string;
  updated_at: string;
  program?: InternshipProgram;
  intern?: Profile;
}

export interface Task {
  id: string;
  program_id: string;
  title: string;
  description: string;
  pdf_path: string | null;
  deadline: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  program?: InternshipProgram;
}

export interface Submission {
  id: string;
  intern_id: string;
  enrollment_id: string;
  task_id: string;
  file_path: string;
  file_name: string;
  file_size: number;
  intern_notes: string | null;
  github_repo_url: string | null;
  linkedin_post_url: string | null;
  status: SubmissionStatus;
  admin_feedback: string | null;
  reviewed_at: string | null;
  reviewed_by: string | null;
  submitted_at: string;
  updated_at: string;
  intern?: Profile;
  task?: Task;
  enrollment?: Enrollment;
}

export interface Certificate {
  id: string;
  intern_id: string;
  enrollment_id: string;
  certificate_number: string;
  intern_name_snapshot: string;
  program_title_snapshot: string;
  duration_snapshot: string;
  completion_date: string;
  pdf_path: string | null;
  is_valid: boolean;
  is_demonstration_template: boolean;
  issued_by: string | null;
  issued_at: string;
  created_at: string;
}

export interface CompanySettings {
  id: string;
  google_form_url: string | null;
  upi_id: string | null;
  upi_instructions: string | null;
  upi_qr_path: string | null;
  company_logo_path: string | null;
  udyam_certificate_path: string | null;
  company_certificates_paths: string[];
  company_profile_pdf_path: string | null;
  founder_photo_path: string | null;
  team_photos_paths: string[];
  certificate_template_path: string | null;
  authorized_signatory_name: string | null;
  authorized_signatory_title: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  street_address: string | null;
  website_url: string | null;
  social_links: Record<string, string>;
  allowed_submission_extensions: string[];
  max_submission_size_mb: number;
  updated_at: string;
}

export interface WebsiteContent {
  id: string;
  section_key: string;
  title: string;
  subtitle: string | null;
  body: string | null;
  metadata: Record<string, unknown>;
  is_published: boolean;
  updated_at: string;
}

export interface ContactEnquiry {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  organization: string | null;
  enquiry_type: string;
  message: string;
  status: "new" | "reviewed" | "resolved";
  created_at: string;
}

export interface AdminAuditLog {
  id: string;
  admin_id: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  details: Record<string, unknown>;
  created_at: string;
}
