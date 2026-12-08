import React from "react";
import { requireAdmin } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCompanySettings, getPublicAssetUrl } from "@/lib/data/public";
import { getSupabasePublicEnv } from "@/lib/supabase/env";
import type {
  AdminAuditLog,
  Certificate,
  ContactEnquiry,
  Enrollment,
  InternshipProgram,
  Profile,
  ProgramGuideline,
  Submission,
  Task,
  WebsiteContent,
} from "@/lib/types/database";
import { AdminShell } from "@/components/admin/admin-shell";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Dashboard",
};

export default async function AdminDashboardPage() {
  const { profile } = await requireAdmin();
  const adminClient = createAdminClient();
  const settings = await getCompanySettings();
  const { url: supabaseUrl } = getSupabasePublicEnv();

  let interns: Profile[] = [];
  let programs: InternshipProgram[] = [];
  let enrollments: Enrollment[] = [];
  let tasks: Task[] = [];
  let guidelines: ProgramGuideline[] = [];
  let submissions: Submission[] = [];
  let certificates: Certificate[] = [];
  let contentList: WebsiteContent[] = [];
  let enquiries: ContactEnquiry[] = [];
  let auditLogs: AdminAuditLog[] = [];

  if (adminClient) {
    const [
      internsRes,
      programsRes,
      enrollmentsRes,
      tasksRes,
      guidelinesRes,
      submissionsRes,
      certsRes,
      contentRes,
      enquiriesRes,
      logsRes,
    ] = await Promise.all([
      adminClient
        .from("profiles")
        .select("*")
        .eq("role", "intern")
        .order("created_at", { ascending: false }),
      adminClient
        .from("internship_programs")
        .select("*, durations:program_durations(*)")
        .order("created_at", { ascending: true }),
      adminClient
        .from("enrollments")
        .select(
          "*, intern:profiles!enrollments_intern_id_fkey(*), program:internship_programs(*)"
        )
        .order("created_at", { ascending: false }),
      adminClient
        .from("tasks")
        .select("*")
        .order("created_at", { ascending: true }),
      adminClient
        .from("program_guidelines")
        .select("*")
        .order("updated_at", { ascending: false }),
      adminClient
        .from("submissions")
        .select(
          "*, intern:profiles!submissions_intern_id_fkey(*), task:tasks(*, program:internship_programs(id, title)), enrollment:enrollments(id, duration_snapshot, status, program_id)"
        )
        .order("submitted_at", { ascending: false }),
      adminClient
        .from("certificates")
        .select("*")
        .order("issued_at", { ascending: false }),
      adminClient.from("website_content").select("*"),
      adminClient
        .from("contact_enquiries")
        .select("*")
        .order("created_at", { ascending: false }),
      adminClient
        .from("admin_audit_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(200),
    ]);

    if (enrollmentsRes.error) {
      console.error(
        "[admin/dashboard] enrollments query failed:",
        enrollmentsRes.error.message
      );
    }
    if (submissionsRes.error) {
      console.error(
        "[admin/dashboard] submissions query failed:",
        submissionsRes.error.message
      );
    }

    interns = (internsRes.data as Profile[]) ?? [];
    programs = ((programsRes.data as InternshipProgram[]) ?? []).map((p) => ({
      ...p,
      durations: (p.durations || []).sort(
        (a, b) => a.sort_order - b.sort_order
      ),
    }));
    enrollments = (enrollmentsRes.data as Enrollment[]) ?? [];
    tasks = (tasksRes.data as Task[]) ?? [];
    guidelines = (guidelinesRes.data as ProgramGuideline[]) ?? [];
    submissions = (submissionsRes.data as Submission[]) ?? [];
    certificates = (certsRes.data as Certificate[]) ?? [];
    contentList = (contentRes.data as WebsiteContent[]) ?? [];
    enquiries = (enquiriesRes.data as ContactEnquiry[]) ?? [];
    auditLogs = (logsRes.data as AdminAuditLog[]) ?? [];
  }

  return (
    <AdminShell
      adminProfile={profile}
      interns={interns}
      programs={programs}
      enrollments={enrollments}
      tasks={tasks}
      guidelines={guidelines}
      submissions={submissions}
      certificates={certificates}
      settings={settings}
      contentList={contentList}
      enquiries={enquiries}
      auditLogs={auditLogs}
      logoUrl={getPublicAssetUrl(settings.company_logo_path)}
      publicBaseUrl={supabaseUrl}
    />
  );
}
