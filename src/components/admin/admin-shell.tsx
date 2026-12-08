"use client";

import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import {
  Award,
  BookOpen,
  Building2,
  ClipboardCheck,
  FileCheck2,
  FileText,
  Globe,
  History,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  ScrollText,
  Settings,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import type {
  AdminAuditLog,
  Certificate,
  CompanySettings,
  ContactEnquiry,
  Enrollment,
  InternshipProgram,
  Profile,
  ProgramGuideline,
  Submission,
  Task,
  WebsiteContent,
} from "@/lib/types/database";
import { TechluraLogo } from "@/components/brand/techlura-logo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AdminOverview } from "@/components/admin/admin-overview";

const SectionSkeleton = () => (
  <div className="space-y-4">
    <div className="h-8 w-56 animate-pulse rounded-lg bg-sky-100" />
    <div className="h-64 animate-pulse rounded-xl border border-sky-100 bg-white" />
  </div>
);

const AdminInterns = dynamic(
  () =>
    import("@/components/admin/admin-interns").then((mod) => mod.AdminInterns),
  { loading: SectionSkeleton }
);
const AdminPrograms = dynamic(
  () =>
    import("@/components/admin/admin-programs").then((mod) => mod.AdminPrograms),
  { loading: SectionSkeleton }
);
const AdminEnrollments = dynamic(
  () =>
    import("@/components/admin/admin-enrollments").then(
      (mod) => mod.AdminEnrollments
    ),
  { loading: SectionSkeleton }
);
const AdminTasks = dynamic(
  () => import("@/components/admin/admin-tasks").then((mod) => mod.AdminTasks),
  { loading: SectionSkeleton }
);
const AdminGuidelines = dynamic(
  () =>
    import("@/components/admin/admin-guidelines").then(
      (mod) => mod.AdminGuidelines
    ),
  { loading: SectionSkeleton }
);
const AdminSubmissions = dynamic(
  () =>
    import("@/components/admin/admin-submissions").then(
      (mod) => mod.AdminSubmissions
    ),
  { loading: SectionSkeleton }
);
const AdminCertificates = dynamic(
  () =>
    import("@/components/admin/admin-certificates").then(
      (mod) => mod.AdminCertificates
    ),
  { loading: SectionSkeleton }
);
const AdminCompanyAssets = dynamic(
  () =>
    import("@/components/admin/admin-company-assets").then(
      (mod) => mod.AdminCompanyAssets
    ),
  { loading: SectionSkeleton }
);
const AdminContent = dynamic(
  () =>
    import("@/components/admin/admin-content").then((mod) => mod.AdminContent),
  { loading: SectionSkeleton }
);
const AdminEnquiries = dynamic(
  () =>
    import("@/components/admin/admin-enquiries").then(
      (mod) => mod.AdminEnquiries
    ),
  { loading: SectionSkeleton }
);
const AdminAuditLogs = dynamic(
  () =>
    import("@/components/admin/admin-audit-logs").then(
      (mod) => mod.AdminAuditLogs
    ),
  { loading: SectionSkeleton }
);
const AdminSettings = dynamic(
  () =>
    import("@/components/admin/admin-settings").then((mod) => mod.AdminSettings),
  { loading: SectionSkeleton }
);
import { cn } from "@/lib/utils";

interface AdminShellProps {
  adminProfile: Profile;
  interns: Profile[];
  programs: InternshipProgram[];
  enrollments: Enrollment[];
  tasks: Task[];
  guidelines: ProgramGuideline[];
  submissions: Submission[];
  certificates: Certificate[];
  settings: CompanySettings;
  contentList: WebsiteContent[];
  enquiries: ContactEnquiry[];
  auditLogs: AdminAuditLog[];
  logoUrl: string | null;
  publicBaseUrl: string;
}

const navItems = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "interns", label: "Intern Management", icon: Users },
  { id: "programs", label: "Internship Programs", icon: BookOpen },
  { id: "enrollments", label: "Enrollment & Payment Verification", icon: ClipboardCheck },
  { id: "tasks", label: "Task PDF Management", icon: FileText },
  { id: "guidelines", label: "Guidelines Management", icon: ScrollText },
  { id: "submissions", label: "Submission Reviews", icon: FileCheck2 },
  { id: "certificates", label: "Certificate Management", icon: Award },
  { id: "assets", label: "Company Assets", icon: Building2 },
  { id: "content", label: "Website Content Settings", icon: Globe },
  { id: "enquiries", label: "Contact Enquiries", icon: Mail },
  { id: "audit_logs", label: "Audit Logs", icon: History },
  { id: "settings", label: "Portal & Payment Settings", icon: Settings },
] as const;

export function AdminShell({
  adminProfile,
  interns,
  programs,
  enrollments,
  tasks,
  guidelines,
  submissions,
  certificates,
  settings,
  contentList,
  enquiries,
  auditLogs,
  logoUrl,
  publicBaseUrl,
}: AdminShellProps) {
  const router = useRouter();
  const [activeSection, setActiveSection] = useState<string>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const pendingEnrollments = enrollments.filter(
    (e) => e.status === "pending_verification"
  ).length;
  const pendingSubmissions = submissions.filter(
    (s) => s.status === "submitted" || s.status === "under_review"
  ).length;
  const newEnquiries = enquiries.filter((q) => q.status === "new").length;

  const handleSignOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const renderSidebarLinks = (closeOnSelect = false) => (
    <nav className="space-y-1">
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = activeSection === item.id;
        const badgeCount =
          item.id === "enrollments"
            ? pendingEnrollments
            : item.id === "submissions"
              ? pendingSubmissions
              : item.id === "enquiries"
                ? newEnquiries
                : 0;

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setActiveSection(item.id);
              if (closeOnSelect) setMobileMenuOpen(false);
            }}
            className={cn(
              "w-full flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer",
              active
                ? "bg-[#0B2545] text-white shadow-xs"
                : "text-slate-700 hover:bg-sky-50 hover:text-[#0B2545]"
            )}
          >
            <span className="flex items-center gap-2.5 truncate">
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0",
                  active ? "text-sky-300" : "text-sky-700"
                )}
              />
              <span className="truncate">{item.label}</span>
            </span>
            {badgeCount > 0 && (
              <span
                className={cn(
                  "ml-2 rounded-full px-2 py-0.5 text-[11px] font-bold",
                  active
                    ? "bg-sky-500 text-white"
                    : "bg-amber-100 text-amber-800"
                )}
              >
                {badgeCount}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-sky-50/40 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-sky-100 bg-white/95 backdrop-blur-md">
        <div className="flex h-16 items-center justify-between px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden rounded-lg border border-sky-100 p-2 text-[#0B2545]"
              aria-label="Toggle admin menu"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
            <TechluraLogo logoUrl={logoUrl} />
            <Badge variant="navy" className="hidden sm:inline-flex">
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin Portal
            </Badge>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden md:inline text-xs font-medium text-slate-600">
              {adminProfile.full_name} ({adminProfile.email})
            </span>
            <Button asChild variant="outline" size="sm">
              <Link href="/">View Public Site</Link>
            </Button>
            <Button variant="ghost" size="sm" onClick={handleSignOut}>
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-72 shrink-0 border-r border-sky-100 bg-white p-4">
          {renderSidebarLinks(false)}
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 top-16 z-40 lg:hidden bg-slate-950/40">
            <div className="h-full w-72 bg-white p-4 shadow-xl overflow-y-auto">
              {renderSidebarLinks(true)}
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
          <div className="mx-auto max-w-6xl">
            {activeSection === "overview" && (
              <AdminOverview
                interns={interns}
                enrollments={enrollments}
                submissions={submissions}
                certificates={certificates}
                enquiries={enquiries}
                auditLogs={auditLogs}
                onNavigate={setActiveSection}
              />
            )}
            {activeSection === "interns" && (
              <AdminInterns
                interns={interns}
                programs={programs}
                enrollments={enrollments}
                submissions={submissions}
                certificates={certificates}
              />
            )}
            {activeSection === "programs" && (
              <AdminPrograms
                programs={programs}
                publicBaseUrl={publicBaseUrl}
              />
            )}
            {activeSection === "enrollments" && (
              <AdminEnrollments enrollments={enrollments} />
            )}
            {activeSection === "tasks" && (
              <AdminTasks tasks={tasks} programs={programs} />
            )}
            {activeSection === "guidelines" && (
              <AdminGuidelines programs={programs} guidelines={guidelines} />
            )}
            {activeSection === "submissions" && (
              <AdminSubmissions submissions={submissions} />
            )}
            {activeSection === "certificates" && (
              <AdminCertificates
                enrollments={enrollments}
                submissions={submissions}
                certificates={certificates}
                hasOfficialLogo={Boolean(settings.company_logo_path)}
                hasAuthorizedSignatory={Boolean(
                  settings.authorized_signatory_name?.trim()
                )}
                certificateTemplatePath={settings.certificate_template_path}
                certificateTemplateUrl={
                  !settings.certificate_template_path
                    ? null
                    : settings.certificate_template_path.startsWith("/") ||
                        settings.certificate_template_path.startsWith("http")
                      ? settings.certificate_template_path
                      : publicBaseUrl
                        ? `${publicBaseUrl}/storage/v1/object/public/public-assets/${settings.certificate_template_path
                            .replace(/^public-assets\//, "")
                            .replace(/^\/+/, "")}`
                        : null
                }
              />
            )}
            {activeSection === "assets" && (
              <AdminCompanyAssets
                settings={settings}
                publicBaseUrl={publicBaseUrl}
              />
            )}
            {activeSection === "content" && (
              <AdminContent contentList={contentList} />
            )}
            {activeSection === "enquiries" && (
              <AdminEnquiries enquiries={enquiries} />
            )}
            {activeSection === "audit_logs" && (
              <AdminAuditLogs auditLogs={auditLogs} />
            )}
            {activeSection === "settings" && (
              <AdminSettings settings={settings} />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
