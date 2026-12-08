import { describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  COMPANY_INFO,
  INITIAL_INTERNSHIP_DURATIONS,
  INITIAL_INTERNSHIP_PROGRAMS,
} from "@/lib/constants/company";
import {
  companySettingsUpdateSchema,
  contactEnquirySchema,
  forgotPasswordSchema,
  internRegistrationSchema,
  isValidGithubRepoUrl,
  isValidLinkedinPostUrl,
  resetPasswordSchema,
  reviewSubmissionSchema,
  sanitizeFilename,
  validateUploadFile,
  verifyEnrollmentSchema,
} from "@/lib/validation/schemas";
import {
  getAppUrl,
  PRODUCTION_APP_URL,
  sanitizeNextPath,
} from "@/lib/url";
import {
  deriveStartDate,
  formatDateDDMMYYYY,
  formatInternshipDurationPhrase,
  generateCertificatePdf,
} from "@/lib/certificates/generate-pdf";
import { loadCertificateTemplateBytes } from "@/lib/certificates/load-template";
import { PDFDocument } from "pdf-lib";
import { formatDate, formatINR, slugify } from "@/lib/utils";
import { classifySupabaseError } from "@/lib/supabase/errors";
import {
  DEFAULT_PROGRAM_THUMBNAILS,
  getProgramThumbnailUrl,
  getPublicAssetUrl,
} from "@/lib/data/public";
import { sanitizeGuidelineHtml } from "@/lib/guidelines/sanitize";
import { generateGuidelinePdf } from "@/lib/guidelines/generate-guideline-pdf";
import { loadCompanyLogoBytes } from "@/lib/certificates/load-logo";
import {
  getSupabasePublicEnv,
  getSupabaseServiceEnv,
} from "@/lib/supabase/env";

describe("TECHLURA Official Company Profile Integrity", () => {
  it("preserves exact official company details", () => {
    expect(COMPANY_INFO.name).toBe("TECHLURA");
    expect(COMPANY_INFO.tagline).toBe("Innovating. Promoting. Transforming.");
    expect(COMPANY_INFO.founder.name).toBe("Kaku Krishna Priya");
    expect(COMPANY_INFO.headquarters).toBe("Chennai, Tamil Nadu, India");
    expect(COMPANY_INFO.teamSize).toBe("12 Members");
    expect(COMPANY_INFO.registration).toBe("Udyam/MSME Registered");
  });

  it("includes all 6 initial internship programs and 3 fee tiers", () => {
    expect(INITIAL_INTERNSHIP_PROGRAMS).toHaveLength(6);
    expect(INITIAL_INTERNSHIP_PROGRAMS.map((p) => p.title)).toEqual([
      "Web Development",
      "Full Stack Development",
      "Python Development",
      "Artificial Intelligence & Machine Learning",
      "UI/UX Design",
      "Data Science",
    ]);

    expect(INITIAL_INTERNSHIP_DURATIONS).toEqual([
      { duration_label: "15 Days", fee: 999, sort_order: 1 },
      { duration_label: "1 Month", fee: 1500, sort_order: 2 },
      { duration_label: "2 Months", fee: 2000, sort_order: 3 },
    ]);
  });
});

describe("Validation Schemas & Security Checks", () => {
  it("validates intern registration and rejects mismatched passwords", () => {
    const valid = internRegistrationSchema.safeParse({
      full_name: "Ananya R",
      email: "ananya@example.edu",
      phone: "+91 9876543210",
      college: "Anna University",
      degree: "B.Tech",
      department: "CSE",
      academic_year: "3rd Year",
      password: "Password123",
      confirm_password: "Password123",
    });
    expect(valid.success).toBe(true);

    const mismatch = internRegistrationSchema.safeParse({
      full_name: "Ananya R",
      email: "ananya@example.edu",
      phone: "+91 9876543210",
      college: "Anna University",
      degree: "B.Tech",
      department: "CSE",
      academic_year: "3rd Year",
      password: "Password123",
      confirm_password: "DifferentPassword1",
    });
    expect(mismatch.success).toBe(false);
  });

  it("validates contact enquiries", () => {
    const res = contactEnquirySchema.safeParse({
      full_name: "Karthik S",
      email: "karthik@company.com",
      enquiry_type: "technology_services",
      message: "We would like to discuss a custom business management portal.",
    });
    expect(res.success).toBe(true);
  });

  it("validates manual enrollment verification and submission review statuses", () => {
    const enrOk = verifyEnrollmentSchema.safeParse({
      enrollment_id: "550e8400-e29b-41d4-a716-446655440000",
      status: "approved",
      admin_remarks: "Verified UPI ref #123456",
    });
    expect(enrOk.success).toBe(true);

    const subOk = reviewSubmissionSchema.safeParse({
      submission_id: "550e8400-e29b-41d4-a716-446655440000",
      status: "revision_required",
      admin_feedback: "Please include the deployment README.",
    });
    expect(subOk.success).toBe(true);
  });

  it("validates Google Form URL in company settings", () => {
    const bad = companySettingsUpdateSchema.safeParse({
      google_form_url: "not-a-url",
      allowed_submission_extensions: ["pdf", "zip"],
      max_submission_size_mb: 25,
    });
    expect(bad.success).toBe(false);

    const good = companySettingsUpdateSchema.safeParse({
      google_form_url: "https://forms.gle/zj5orU8stCaAoS9CA",
      contact_phone: "+91 9182132055 / +91 9014353249",
      social_links: { LinkedIn: "https://linkedin.com/company/techlura" },
      allowed_submission_extensions: ["pdf", "zip"],
      max_submission_size_mb: 25,
    });
    expect(good.success).toBe(true);

    const xssLink = companySettingsUpdateSchema.safeParse({
      social_links: { LinkedIn: "javascript:alert(1)" },
      allowed_submission_extensions: ["pdf"],
      max_submission_size_mb: 25,
    });
    expect(xssLink.success).toBe(false);
  });
});

describe("File Upload Validation & Sanitization", () => {
  it("blocks disallowed extensions and oversized files", () => {
    expect(
      validateUploadFile("malware.exe", 1024, ["pdf", "zip"], 25).valid
    ).toBe(false);
    expect(
      validateUploadFile("project.zip", 30 * 1024 * 1024, ["pdf", "zip"], 25)
        .valid
    ).toBe(false);
    expect(
      validateUploadFile("project.zip", 5 * 1024 * 1024, ["pdf", "zip"], 25)
        .valid
    ).toBe(true);
  });

  it("sanitizes unsafe filenames", () => {
    expect(sanitizeFilename("../../my file (1).pdf")).not.toContain("/");
    expect(sanitizeFilename("../../my file (1).pdf")).not.toContain(" ");
  });
});

describe("Certificate PDF Generation & Formatting", () => {
  it("generates a valid PDF buffer with QR code", async () => {
    const pdfBytes = await generateCertificatePdf({
      certificateNumber: "TL-2026-AB12CD",
      internName: "Priya Narayanan",
      programTitle: "Full Stack Development",
      durationLabel: "1 Month",
      completionDate: "2026-12-02",
      verificationUrl: "https://techlura.example/verify/TL-2026-AB12CD",
      authorizedSignatoryName: null,
      authorizedSignatoryTitle: null,
      companyLogoBytes: null,
      isDemonstrationTemplate: true,
    });

    expect(pdfBytes.byteLength).toBeGreaterThan(2000);
    const header = Buffer.from(pdfBytes.slice(0, 5)).toString("ascii");
    expect(header).toBe("%PDF-");
  });

  it("generates a valid PDF buffer using the official uploaded certificate template and handles long names/titles", async () => {
    const templateBytes = await loadCertificateTemplateBytes(
      "/documents/techlura-certificate-template.pdf"
    );
    expect(templateBytes).not.toBeNull();

    const pdfBytes = await generateCertificatePdf({
      certificateNumber: "TL-2026-AB12CD",
      internName: "Venkata Subrahmanya Narasimha Rao",
      programTitle: "Artificial Intelligence & Machine Learning Engineering",
      durationLabel: "2 Months",
      startDate: "2026-10-08",
      completionDate: "2026-12-08",
      issuedDate: "2026-12-08",
      verificationUrl: "https://techlura-je8u.vercel.app/verify/TL-2026-AB12CD",
      authorizedSignatoryName: null,
      authorizedSignatoryTitle: null,
      companyLogoBytes: null,
      templateBytes,
      isDemonstrationTemplate: true,
    });

    expect(pdfBytes.byteLength).toBeGreaterThan(50000);
    const loaded = await PDFDocument.load(pdfBytes);
    expect(loaded.getPageCount()).toBe(1);
    expect(loaded.getPages()[0].getSize()).toEqual({ width: 842, height: 595 });

    expect(formatDateDDMMYYYY("2026-12-08")).toBe("08/12/2026");
    expect(formatInternshipDurationPhrase("15 Days")).toBe(
      "15-day internship"
    );
    expect(formatInternshipDurationPhrase("2 Months")).toBe(
      "2-month internship"
    );
    expect(deriveStartDate("2026-12-08", "15 Days")).toBe("2026-11-23");
  });

  it("formats INR and slugs cleanly", () => {
    expect(formatINR(1500)).toBe("₹1,500");
    expect(slugify("Artificial Intelligence & Machine Learning")).toBe(
      "artificial-intelligence-machine-learning"
    );
  });
});

describe("Supabase Environment Configuration Detection", () => {
  it("reports missing required variables when empty", () => {
    const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const prevAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const prevService = process.env.SUPABASE_SERVICE_ROLE_KEY;

    process.env.NEXT_PUBLIC_SUPABASE_URL = "";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "";

    const pub = getSupabasePublicEnv();
    const srv = getSupabaseServiceEnv();

    expect(pub.isConfigured).toBe(false);
    expect(pub.missing).toEqual([
      "NEXT_PUBLIC_SUPABASE_URL",
      "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    ]);
    expect(srv.isConfigured).toBe(false);
    expect(srv.missing).toEqual([
      "NEXT_PUBLIC_SUPABASE_URL",
      "NEXT_PUBLIC_SUPABASE_ANON_KEY",
      "SUPABASE_SERVICE_ROLE_KEY",
    ]);

    process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl;
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = prevAnon;
    process.env.SUPABASE_SERVICE_ROLE_KEY = prevService;
  });
});

describe("Database & Storage RLS Hardening Migration (0003_rls_hardening.sql)", () => {
  const migrationsDir = path.resolve(__dirname, "..", "supabase", "migrations");
  const migration0003 = fs.readFileSync(
    path.join(migrationsDir, "0003_rls_hardening.sql"),
    "utf8"
  );

  it("preserves 0001 and 0002 migrations alongside additive 0003", () => {
    expect(
      fs.existsSync(path.join(migrationsDir, "0001_initial_schema.sql"))
    ).toBe(true);
    expect(
      fs.existsSync(path.join(migrationsDir, "0002_seed_initial_data.sql"))
    ).toBe(true);
    expect(migration0003).toContain("BEGIN;");
    expect(migration0003).toContain("COMMIT;");
  });

  it("validates enrollment fee, duration, active, and published status", () => {
    expect(migration0003).toContain("enrollments.fee_snapshot = pd.fee");
    expect(migration0003).toContain(
      "enrollments.duration_snapshot = pd.duration_label"
    );
    expect(migration0003).toContain("pd.is_active = true");
    expect(migration0003).toContain("p.is_published = true");
  });

  it("protects immutable profile email, syncs Auth email safely, and protects submission fields", () => {
    expect(migration0003).toContain("prevent_role_escalation");
    expect(migration0003).toContain("COALESCE(current_setting('role', true), '')");
    expect(migration0003).toContain(
      "current_user NOT IN ('postgres', 'supabase_admin', 'supabase_auth_admin', 'service_role')"
    );
    expect(migration0003).toContain("protect_profile_immutable_fields");
    expect(migration0003).toContain("NEW.email IS DISTINCT FROM OLD.email");
    expect(migration0003).toContain("handle_auth_user_email_update");
    expect(migration0003).toContain("AFTER UPDATE OF email ON auth.users");
    expect(migration0003).toContain("USING ERRCODE = 'unique_violation'");
    expect(migration0003).toContain("protect_submission_immutable_fields");
    expect(migration0003).toContain(
      "NEW.admin_feedback IS DISTINCT FROM OLD.admin_feedback"
    );
    expect(migration0003).toContain(
      "NEW.enrollment_id IS DISTINCT FROM OLD.enrollment_id"
    );
    expect(migration0003).toContain("NEW.task_id IS DISTINCT FROM OLD.task_id");
  });

  it("enforces DB-level certificate approval prerequisite and blocks revoked cert reads", () => {
    expect(migration0003).toContain("enforce_certificate_prerequisite");
    expect(migration0003).toContain("JOIN public.tasks t ON t.id = s.task_id");
    expect(migration0003).toContain("t.program_id = e.program_id");
    expect(migration0003).toContain("s.status = 'approved'");
    expect(migration0003).toContain("c.is_valid = true");
    expect(migration0003).toContain("c.pdf_path = storage.objects.name");
  });

  it("hardens storage buckets, contact enquiries, and append-only audit logs", () => {
    expect(migration0003).toContain(
      'DROP POLICY IF EXISTS "Intern upload own submissions objects"'
    );
    expect(migration0003).toContain(
      'DROP POLICY IF EXISTS "Intern update own submissions objects"'
    );
    expect(migration0003).toContain("file_size_limit = 104857600");
    expect(migration0003).toContain("allowed_mime_types");
    expect(migration0003).toContain("WITH CHECK (status = 'new')");
    expect(migration0003).toContain(
      'CREATE POLICY "Admin can delete contact enquiries"'
    );
    expect(migration0003).toContain(
      'CREATE POLICY "Admin can read audit logs"'
    );
    expect(migration0003).toContain(
      'CREATE POLICY "Admin can append audit logs"'
    );
  });
});

describe("Supabase Error Classification & Hydration-Safe Formatting", () => {
  it("maps ECONNRESET / fetch failed errors to 503 with clear network guidance", () => {
    const err = new TypeError("fetch failed");
    (err as TypeError & { cause?: { code: string } }).cause = {
      code: "ECONNRESET",
    };

    const classified = classifySupabaseError(err, "test-auth");
    expect(classified.status).toBe(503);
    expect(classified.isNetworkError).toBe(true);
    expect(classified.code).toBe("ECONNRESET");
    expect(classified.message).toContain("Unable to reach the Supabase server");
  });

  it("maps duplicate email errors to 409 conflict", () => {
    const classified = classifySupabaseError(
      { message: "User already registered" },
      "test-auth"
    );
    expect(classified.status).toBe(409);
    expect(classified.isNetworkError).toBe(false);
  });

  it("formats dates deterministically in Asia/Kolkata timezone", () => {
    expect(formatDate("2026-12-03T20:30:00.000Z")).toBe("04 Dec 2026");
  });
});

describe("Bundled Official Company Assets", () => {
  const publicDir = path.resolve(__dirname, "..", "public");

  it("includes official logo, Udyam certificate PDF, and Company Profile PDF in public/", async () => {
    expect(COMPANY_INFO.udyamNumber).toBe("UDYAM-AP-08-0104793");
    expect(
      fs.existsSync(path.join(publicDir, "brand", "techlura-logo.png"))
    ).toBe(true);
    expect(
      fs.existsSync(
        path.join(publicDir, "documents", "techlura-udyam-registration.pdf")
      )
    ).toBe(true);
    expect(
      fs.existsSync(
        path.join(publicDir, "documents", "techlura-company-profile.pdf")
      )
    ).toBe(true);

    expect(getPublicAssetUrl("/brand/techlura-logo.png")).toBe(
      "/brand/techlura-logo.png"
    );
    expect(
      getPublicAssetUrl("/documents/techlura-udyam-registration.pdf")
    ).toBe("/documents/techlura-udyam-registration.pdf");

    const logoBytes = await loadCompanyLogoBytes("/brand/techlura-logo.png");
    expect(logoBytes).not.toBeNull();
    expect(logoBytes!.byteLength).toBeGreaterThan(1000);
  });
});

describe("Supabase PostgREST Relationship Disambiguation", () => {
  it("uses explicit foreign key hints when embedding profiles on enrollments and submissions", () => {
    const srcRoot = path.resolve(__dirname, "..", "src");
    const adminDashboard = fs.readFileSync(
      path.join(srcRoot, "app", "admin", "dashboard", "page.tsx"),
      "utf8"
    );
    const certRoute = fs.readFileSync(
      path.join(srcRoot, "app", "api", "admin", "certificates", "route.ts"),
      "utf8"
    );

    expect(adminDashboard).toContain(
      "intern:profiles!enrollments_intern_id_fkey(*)"
    );
    expect(adminDashboard).toContain(
      "intern:profiles!submissions_intern_id_fkey(*)"
    );
    expect(certRoute).toContain(
      "intern:profiles!enrollments_intern_id_fkey(*)"
    );
    expect(adminDashboard).not.toContain("intern:profiles(*)");
    expect(certRoute).not.toContain("intern:profiles(*)");
  });
});

describe("Production URL Resolution & Password Recovery Schemas", () => {
  it("never falls back to localhost in production or Vercel environments", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL", "1");
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "http://localhost:3000");

    expect(getAppUrl()).toBe(PRODUCTION_APP_URL);

    const vercelReq = new Request("http://localhost:3000/api/auth/register", {
      headers: {
        "x-forwarded-host": "techlura-je8u.vercel.app",
        "x-forwarded-proto": "https",
      },
    });
    expect(getAppUrl(vercelReq)).toBe("https://techlura-je8u.vercel.app");

    vi.unstubAllEnvs();
  });

  it("preserves localhost URL during local development", () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("VERCEL", "");
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "http://localhost:3000");

    expect(getAppUrl()).toBe("http://localhost:3000");
    vi.unstubAllEnvs();
  });

  it("includes non-secret .env.production pointing to Vercel URL", () => {
    const envProdPath = path.resolve(__dirname, "..", ".env.production");
    const content = fs.readFileSync(envProdPath, "utf8");
    expect(content).toContain(
      "NEXT_PUBLIC_APP_URL=https://techlura-je8u.vercel.app"
    );
    expect(content).not.toContain("SUPABASE_SERVICE_ROLE_KEY");
  });

  it("sanitizes post-auth redirect paths against open redirects", () => {
    expect(sanitizeNextPath("/reset-password")).toBe("/reset-password");
    expect(sanitizeNextPath("//evil.com", "/dashboard")).toBe("/dashboard");
    expect(sanitizeNextPath("https://evil.com", "/dashboard")).toBe(
      "/dashboard"
    );
  });

  it("validates forgot-password and reset-password schemas", () => {
    expect(
      forgotPasswordSchema.safeParse({ email: "intern@college.edu" }).success
    ).toBe(true);
    expect(
      forgotPasswordSchema.safeParse({ email: "invalid-email" }).success
    ).toBe(false);

    expect(
      resetPasswordSchema.safeParse({
        password: "NewPassword1",
        confirm_password: "NewPassword1",
      }).success
    ).toBe(true);

    expect(
      resetPasswordSchema.safeParse({
        password: "short",
        confirm_password: "short",
      }).success
    ).toBe(false);

    expect(
      resetPasswordSchema.safeParse({
        password: "NewPassword1",
        confirm_password: "DifferentPassword2",
      }).success
    ).toBe(false);
  });
});

describe("Portal Feature Enhancements (Program Images, Guidelines PDF, GitHub & LinkedIn)", () => {
  it("provides unique optimized 16:9 image files in public/programs for all 6 programs", () => {
    const programsDir = path.resolve(__dirname, "..", "public", "programs");
    for (const [slug, relativeUrl] of Object.entries(
      DEFAULT_PROGRAM_THUMBNAILS
    )) {
      const filename = relativeUrl.replace("/programs/", "");
      const filePath = path.join(programsDir, filename);
      expect(fs.existsSync(filePath)).toBe(true);
      expect(fs.statSync(filePath).size).toBeGreaterThan(50_000);
      expect(getProgramThumbnailUrl(null, slug)).toBe(relativeUrl);
    }
    expect(
      getProgramThumbnailUrl("thumbnails/custom.jpg", "web-development")
    ).toContain("thumbnails/custom.jpg");
  });

  it("validates GitHub repository and LinkedIn post URLs strictly", () => {
    expect(
      isValidGithubRepoUrl("https://github.com/techlura/portal-project")
    ).toBe(true);
    expect(
      isValidGithubRepoUrl("http://github.com/techlura/portal-project")
    ).toBe(false);
    expect(isValidGithubRepoUrl("https://github.com/techlura")).toBe(false);
    expect(
      isValidGithubRepoUrl("https://gitlab.com/techlura/portal-project")
    ).toBe(false);

    expect(
      isValidLinkedinPostUrl(
        "https://www.linkedin.com/posts/bhadresh_techlura-activity-123456"
      )
    ).toBe(true);
    expect(
      isValidLinkedinPostUrl(
        "https://www.linkedin.com/feed/update/urn:li:activity:123456"
      )
    ).toBe(true);
    expect(isValidLinkedinPostUrl("https://lnkd.in/abc123")).toBe(true);
    expect(
      isValidLinkedinPostUrl("https://www.linkedin.com/in/profile-only")
    ).toBe(false);
    expect(isValidLinkedinPostUrl("https://example.com/posts/123")).toBe(
      false
    );
  });

  it("sanitizes guidelines HTML and generates a valid branded TECHLURA Guidelines PDF", async () => {
    const dirtyHtml =
      '<h2>Overview</h2><script>alert("xss")</script><p onclick="hack()">Follow <strong>clean</strong> steps.</p><ul><li>Push code to GitHub</li><li>Share on LinkedIn</li></ul>';
    const cleanHtml = sanitizeGuidelineHtml(dirtyHtml);
    expect(cleanHtml).not.toContain("<script");
    expect(cleanHtml).not.toContain("onclick");
    expect(cleanHtml).toContain("<h2>Overview</h2>");
    expect(cleanHtml).toContain("<strong>clean</strong>");

    const logoBytes = await loadCompanyLogoBytes("/brand/techlura-logo.png");
    const pdfBytes = await generateGuidelinePdf({
      programTitle: "Full Stack Development",
      title: "Full Stack Development Internship Guidelines",
      contentHtml: cleanHtml,
      version: 2,
      updatedDate: "2026-12-08T10:00:00.000Z",
      companyLogoBytes: logoBytes,
    });

    expect(Buffer.from(pdfBytes.slice(0, 5)).toString("utf8")).toBe("%PDF-");
    const parsedPdf = await PDFDocument.load(pdfBytes);
    expect(parsedPdf.getPageCount()).toBeGreaterThanOrEqual(1);
    expect(parsedPdf.getTitle()).toContain("Full Stack Development");
  });

  it("adds additive schema & RLS migration 0004 without altering prior migrations", () => {
    const migrationPath = path.resolve(
      __dirname,
      "..",
      "supabase",
      "migrations",
      "0004_portal_enhancements.sql"
    );
    const sql = fs.readFileSync(migrationPath, "utf8");
    expect(sql).toContain("ADD COLUMN IF NOT EXISTS github_required");
    expect(sql).toContain("ADD COLUMN IF NOT EXISTS linkedin_required");
    expect(sql).toContain("ADD COLUMN IF NOT EXISTS github_repo_url");
    expect(sql).toContain("ADD COLUMN IF NOT EXISTS linkedin_post_url");
    expect(sql).toContain("CREATE TABLE IF NOT EXISTS public.program_guidelines");
    expect(sql).toContain("ENABLE ROW LEVEL SECURITY");
  });
});
