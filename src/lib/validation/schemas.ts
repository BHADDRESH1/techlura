import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter your registered email address."),
});

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .regex(/[A-Za-z]/, "Password must contain at least one letter.")
      .regex(/[0-9]/, "Password must contain at least one number."),
    confirm_password: z.string(),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "Passwords do not match.",
    path: ["confirm_password"],
  });

export const internRegistrationSchema = z
  .object({
    full_name: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters.")
      .max(120, "Full name is too long."),
    email: z.string().trim().email("Enter a valid email address."),
    phone: z
      .string()
      .trim()
      .regex(/^[0-9+\-\s()]{8,20}$/, "Enter a valid phone number."),
    college: z
      .string()
      .trim()
      .min(2, "College / institution name is required.")
      .max(200),
    degree: z.string().trim().min(2, "Degree / course is required.").max(120),
    department: z.string().trim().min(2, "Department is required.").max(120),
    academic_year: z
      .string()
      .trim()
      .min(1, "Current academic year is required.")
      .max(40),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .regex(/[A-Za-z]/, "Password must contain at least one letter.")
      .regex(/[0-9]/, "Password must contain at least one number."),
    confirm_password: z.string(),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "Passwords do not match.",
    path: ["confirm_password"],
  });

export const internProfileUpdateSchema = z.object({
  full_name: z.string().trim().min(2, "Full name is required.").max(120),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{8,20}$/, "Enter a valid phone number."),
  college: z.string().trim().min(2, "College name is required.").max(200),
  degree: z.string().trim().min(2, "Degree is required.").max(120),
  department: z.string().trim().min(2, "Department is required.").max(120),
  academic_year: z.string().trim().min(1, "Academic year is required.").max(40),
});

export const contactEnquirySchema = z.object({
  full_name: z.string().trim().min(2, "Name is required.").max(120),
  email: z.string().trim().email("Enter a valid email address."),
  phone: z
    .string()
    .trim()
    .max(20)
    .optional()
    .or(z.literal("")),
  organization: z.string().trim().max(160).optional().or(z.literal("")),
  enquiry_type: z.enum([
    "technology_services",
    "internship_learning",
    "events_workshop",
    "digital_marketing",
    "general",
  ]),
  message: z
    .string()
    .trim()
    .min(10, "Please provide at least 10 characters in your message.")
    .max(2000),
});

export const createEnrollmentSchema = z.object({
  program_id: z.string().uuid("Invalid program selection."),
  duration_id: z.string().uuid("Invalid duration selection."),
});

export const verifyEnrollmentSchema = z.object({
  enrollment_id: z.string().uuid(),
  status: z.enum(["pending_verification", "approved", "rejected"]),
  admin_remarks: z.string().trim().max(500).optional().nullable(),
});

export const reviewSubmissionSchema = z.object({
  submission_id: z.string().uuid(),
  status: z.enum([
    "submitted",
    "under_review",
    "revision_required",
    "approved",
    "rejected",
  ]),
  admin_feedback: z.string().trim().max(1000).optional().nullable(),
});

export const programInputSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(2).max(150),
  slug: z.string().trim().min(2).max(160).optional(),
  domain: z.string().trim().min(2).max(120),
  description: z.string().trim().min(10).max(2000),
  skills: z.array(z.string().trim().min(1)).min(1, "Add at least one skill."),
  github_required: z.boolean().default(false),
  linkedin_required: z.boolean().default(false),
  is_published: z.boolean(),
  durations: z
    .array(
      z.object({
        id: z.string().uuid().optional(),
        duration_label: z.string().trim().min(1).max(60),
        fee: z.number().int().min(0).max(1000000),
        sort_order: z.number().int().min(1).max(50),
        is_active: z.boolean(),
      })
    )
    .min(1, "At least one duration option is required."),
});

export const taskInputSchema = z.object({
  id: z.string().uuid().optional(),
  program_id: z.string().uuid(),
  title: z.string().trim().min(3).max(200),
  description: z.string().trim().min(10).max(3000),
  deadline: z.string().trim().optional().nullable(),
  is_active: z.boolean(),
});

export const issueCertificateSchema = z.object({
  enrollment_id: z.string().uuid(),
  start_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid start date format.")
    .optional(),
  completion_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format."),
  is_demonstration_template: z.boolean().default(true),
});

export const companySettingsUpdateSchema = z.object({
  google_form_url: z
    .string()
    .trim()
    .url("Must be a valid URL starting with https:// or http://")
    .optional()
    .or(z.literal(""))
    .nullable(),
  upi_id: z.string().trim().max(120).optional().nullable(),
  upi_instructions: z.string().trim().max(1000).optional().nullable(),
  authorized_signatory_name: z.string().trim().max(120).optional().nullable(),
  authorized_signatory_title: z.string().trim().max(120).optional().nullable(),
  contact_email: z
    .string()
    .trim()
    .email("Must be a valid email")
    .optional()
    .or(z.literal(""))
    .nullable(),
  contact_phone: z.string().trim().max(50).optional().nullable(),
  street_address: z.string().trim().max(300).optional().nullable(),
  website_url: z
    .string()
    .trim()
    .url("Must be a valid URL")
    .optional()
    .or(z.literal(""))
    .nullable(),
  social_links: z
    .record(
      z.string().trim().min(1).max(40),
      z
        .string()
        .trim()
        .url("Social link must be a valid https:// or http:// URL")
        .refine(
          (val) => val.startsWith("https://") || val.startsWith("http://"),
          "Social link must start with https:// or http://"
        )
    )
    .optional(),
  allowed_submission_extensions: z
    .array(z.string().trim().toLowerCase().min(1).max(12))
    .min(1),
  max_submission_size_mb: z.number().int().min(1).max(100),
});

export const guidelineInputSchema = z.object({
  program_id: z.string().uuid("Select a valid internship program."),
  title: z
    .string()
    .trim()
    .min(3, "Guideline title must be at least 3 characters.")
    .max(200),
  content_html: z.string().max(50000).default(""),
  is_published: z.boolean().default(false),
});

export function isValidGithubRepoUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    if (host !== "github.com" && host !== "www.github.com") return false;
    const parts = parsed.pathname.split("/").filter(Boolean);
    if (parts.length < 2) return false;
    const [owner, repo] = parts;
    return /^[A-Za-z0-9-]+$/.test(owner) && /^[A-Za-z0-9._-]+$/.test(repo);
  } catch {
    return false;
  }
}

export function isValidLinkedinPostUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    const path = parsed.pathname.toLowerCase();
    if (host === "lnkd.in") {
      return path.split("/").filter(Boolean).length >= 1;
    }
    if (host !== "linkedin.com" && host !== "www.linkedin.com") {
      return false;
    }
    return (
      path.startsWith("/posts/") ||
      path.startsWith("/feed/update/") ||
      path.startsWith("/pulse/") ||
      path.startsWith("/embed/feed/update/")
    );
  } catch {
    return false;
  }
}

export function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
}

export function validateUploadFile(
  fileName: string,
  fileSize: number,
  allowedExtensions: string[],
  maxSizeMb: number
): { valid: boolean; error?: string } {
  if (!fileName || fileSize <= 0) {
    return { valid: false, error: "File cannot be empty." };
  }
  const maxBytes = maxSizeMb * 1024 * 1024;
  if (fileSize > maxBytes) {
    return {
      valid: false,
      error: `File exceeds maximum allowed size of ${maxSizeMb} MB.`,
    };
  }
  const ext = fileName.split(".").pop()?.toLowerCase() || "";
  const normalizedAllowed = allowedExtensions.map((e) =>
    e.replace(/^\./, "").toLowerCase()
  );
  if (!ext || !normalizedAllowed.includes(ext)) {
    return {
      valid: false,
      error: `Invalid file type (.${ext || "unknown"}). Allowed types: ${normalizedAllowed
        .map((e) => `.${e}`)
        .join(", ")}.`,
    };
  }
  return { valid: true };
}
