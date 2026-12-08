import React from "react";
import { requireIntern } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { getCompanySettings, getPublicAssetUrl } from "@/lib/data/public";
import type {
  Certificate,
  Enrollment,
  ProgramGuideline,
  Submission,
  Task,
} from "@/lib/types/database";
import { InternDashboardClient } from "@/components/dashboard/intern-dashboard-client";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Intern Dashboard",
};

export default async function InternDashboardPage() {
  const { userId, profile } = await requireIntern();
  const [supabase, settings] = await Promise.all([
    createClient(),
    getCompanySettings(),
  ]);

  let enrollments: Enrollment[] = [];
  let tasks: Task[] = [];
  let guidelines: ProgramGuideline[] = [];
  let submissions: Submission[] = [];
  let certificates: Certificate[] = [];

  if (supabase) {
    const [enrRes, taskRes, guideRes, subRes, certRes] = await Promise.all([
      supabase
        .from("enrollments")
        .select("*, program:internship_programs(*)")
        .eq("intern_id", userId)
        .order("created_at", { ascending: false }),
      supabase.from("tasks").select("*").order("created_at", { ascending: true }),
      supabase
        .from("program_guidelines")
        .select("*")
        .eq("is_published", true),
      supabase
        .from("submissions")
        .select("*")
        .eq("intern_id", userId)
        .order("submitted_at", { ascending: false }),
      supabase
        .from("certificates")
        .select("*")
        .eq("intern_id", userId)
        .order("issued_at", { ascending: false }),
    ]);

    enrollments = (enrRes.data as Enrollment[]) ?? [];
    tasks = (taskRes.data as Task[]) ?? [];
    guidelines = (guideRes.data as ProgramGuideline[]) ?? [];
    submissions = (subRes.data as Submission[]) ?? [];
    certificates = (certRes.data as Certificate[]) ?? [];
  }

  return (
    <InternDashboardClient
      profile={profile}
      enrollments={enrollments}
      tasks={tasks}
      guidelines={guidelines}
      submissions={submissions}
      certificates={certificates}
      logoUrl={getPublicAssetUrl(settings.company_logo_path)}
      upiQrUrl={getPublicAssetUrl(settings.upi_qr_path)}
      upiId={settings.upi_id}
      upiInstructions={settings.upi_instructions}
      googleFormUrl={settings.google_form_url}
      companyLinkedinUrl={settings.social_links?.LinkedIn || null}
      allowedExtensions={settings.allowed_submission_extensions}
      maxSubmissionMb={settings.max_submission_size_mb}
    />
  );
}
