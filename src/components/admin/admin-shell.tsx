"use client";

import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import {
  Award,
  BookOpen,
  Building2,
  ChevronRight,
  ClipboardCheck,
  ExternalLink,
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
import { cn } from "@/lib/utils";

function SectionSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-8 w-52 animate-pulse rounded-xl bg-slate-200/80" />
      <div className="h-64 animate-pulse rounded-2xl border border-slate-200/80 bg-white" />
    </div>
  );
}

const AdminOverview = dynamic(
  () =>
    import("@/components/admin/admin-overview").then((mod) => mod.AdminOverview),
  { loading: SectionSkeleton }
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

const navGroups = [
  {
    heading: "Operations",
    items: [
      { id: "overview", label: "Overview", icon: LayoutDashboard },
      { id: "interns", label: "Intern Management", icon: Users },
      {
        id: "enrollments",
        label: "Enrollment & Verification",
        icon: ClipboardCheck,
      },
      { id: "submissions", label: "Submission Reviews", icon: FileCheck2 },
      { id: "certificates", label: "Certificates", icon: Award },
    ],
  },
  {
    heading: "Curriculum & Catalog",
    items: [
      { id: "programs", label: "Internship Programs", icon: BookOpen },
      { id: "tasks", label: "Task PDFs", icon: FileText },
      { id: "guidelines", label: "Guidelines PDFs", icon: ScrollText },
    ],
  },
  {
    heading: "Website & System",
    items: [
      { id: "assets", label: "Company Assets", icon: Building2 },
      { id: "content", label: "Website Content", icon: Globe },
      { id: "enquiries", label: "Contact Enquiries", icon: Mail },
      { id: "audit_logs", label: "Audit Logs", icon: History },
      { id: "settings", label: "Portal Settings", icon: Settings },
    ],
  },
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

  const activeGroup = navGroups.find((g) =>
    g.items.some((i) => i.id === activeSection)
  );
  const activeItem = activeGroup?.items.find((i) => i.id === activeSection);

  const handleSignOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const renderSidebarLinks = (closeOnSelect = false) => (
    <div className="flex h-full flex-col justify-between gap-6">
      <div className="space-y-5">
        <div className="flex items-center justify-between px-1">
          <TechluraLogo logoUrl={logoUrl} variant="light" />
          <span className="rounded-full border border-cyan-400/30 bg-cyan-400/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-200">
            Admin
          </span>
        </div>

        <nav className="space-y-5">
          {navGroups.map((group) => (
            <div key={group.heading} className="space-y-1">
              <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-sky-300/60 mb-1.5">
                {group.heading}
              </p>
              {group.items.map((item) => {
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
                      "w-full flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition-all duration-150 cursor-pointer",
                      active
                        ? "bg-gradient-to-r from-[#1D4ED8] to-[#0284C7] text-white shadow-sm shadow-sky-950/30"
                        : "text-sky-100/80 hover:bg-white/10 hover:text-white"
                    )}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          active ? "text-cyan-200" : "text-sky-300/75"
                        )}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {badgeCount > 0 && (
                      <span
                        className={cn(
                          "ml-2 rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums",
                          active
                            ? "bg-white/25 text-white"
                            : "bg-amber-400/20 text-amber-200 border border-amber-300/30"
                        )}
                      >
                        {badgeCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      <div className="space-y-2.5 border-t border-white/10 pt-4">
        <div className="rounded-xl border border-white/10 bg-white/5 p-3">
          <p className="text-xs font-bold text-white truncate">
            {adminProfile.full_name}
          </p>
          <p className="text-[11px] text-sky-200/70 truncate">
            {adminProfile.email}
          </p>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          className="w-full flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-sky-200/85 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F8FC] flex">
      {/* Desktop Deep Navy SaaS Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 bg-gradient-to-b from-[#06152E] via-[#0B2545] to-[#0F2D54] p-5 text-white border-r border-[#13315C] sticky top-0 h-screen overflow-y-auto">
        {renderSidebarLinks(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 h-full w-72 max-w-[85vw] bg-gradient-to-b from-[#06152E] via-[#0B2545] to-[#0F2D54] p-5 text-white shadow-2xl overflow-y-auto">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close admin menu"
              className="absolute right-3 top-4 rounded-lg p-1.5 text-sky-200 hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
            {renderSidebarLinks(true)}
          </div>
        </div>
      )}

      {/* Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-lg">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#0B2545] hover:bg-sky-50 cursor-pointer"
                aria-label="Toggle admin menu"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div className="min-w-0">
                <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                  <span>Admin Console</span>
                  <ChevronRight className="h-3 w-3" />
                  <span>{activeGroup?.heading}</span>
                </div>
                <div className="flex items-center gap-2">
                  <h1 className="text-base sm:text-lg font-extrabold text-[#0B2545] truncate">
                    {activeItem?.label || "Overview"}
                  </h1>
                  <Badge variant="navy" className="hidden md:inline-flex">
                    <ShieldCheck className="h-3 w-3 text-cyan-300" />
                    Admin
                  </Badge>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <Button asChild variant="outline" size="sm">
                <Link href="/">
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">View Public Site</span>
                  <span className="sm:hidden">Site</span>
                </Link>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSignOut}
                className="lg:hidden"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
          <div className="mx-auto max-w-6xl animate-fade-up">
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
