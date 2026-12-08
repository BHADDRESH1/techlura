"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FileText,
  FileUp,
  GitBranch,
  GraduationCap,
  Loader2,
  Lock,
  LogOut,
  Menu,
  Share2,
  Sparkles,
  Upload,
  User,
  X,
} from "lucide-react";
import type {
  Certificate,
  Enrollment,
  Profile,
  ProgramGuideline,
  Submission,
  Task,
} from "@/lib/types/database";
import {
  isValidGithubRepoUrl,
  isValidLinkedinPostUrl,
} from "@/lib/validation/schemas";
import { cn, formatDate, formatINR } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { MetricCard } from "@/components/ui/metric-card";
import { UpiPaymentPanel } from "@/components/internships/upi-payment-panel";
import { TechluraLogo } from "@/components/brand/techlura-logo";

interface InternDashboardClientProps {
  profile: Profile;
  enrollments: Enrollment[];
  tasks: Task[];
  guidelines: ProgramGuideline[];
  submissions: Submission[];
  certificates: Certificate[];
  logoUrl: string | null;
  upiQrUrl: string | null;
  upiId: string | null;
  upiInstructions: string | null;
  googleFormUrl: string | null;
  companyLinkedinUrl?: string | null;
  allowedExtensions: string[];
  maxSubmissionMb: number;
}

type InternSection =
  | "programs"
  | "tasks"
  | "submissions"
  | "certificates"
  | "profile";

function enrollmentBadge(status: Enrollment["status"]) {
  if (status === "approved")
    return <Badge variant="success">Approved</Badge>;
  if (status === "rejected")
    return <Badge variant="destructive">Rejected</Badge>;
  return <Badge variant="warning">Pending Verification</Badge>;
}

function submissionBadge(status: Submission["status"] | "not_submitted") {
  switch (status) {
    case "approved":
      return <Badge variant="success">Approved</Badge>;
    case "rejected":
      return <Badge variant="destructive">Rejected</Badge>;
    case "revision_required":
      return <Badge variant="warning">Revision Required</Badge>;
    case "under_review":
      return <Badge variant="cyan">Under Review</Badge>;
    case "submitted":
      return <Badge variant="default">Submitted</Badge>;
    default:
      return <Badge variant="outline">Not Submitted</Badge>;
  }
}

export function InternDashboardClient({
  profile: initialProfile,
  enrollments,
  tasks,
  guidelines,
  submissions,
  certificates,
  logoUrl,
  upiQrUrl,
  upiId,
  upiInstructions,
  googleFormUrl,
  companyLinkedinUrl,
  allowedExtensions,
  maxSubmissionMb,
}: InternDashboardClientProps) {
  const router = useRouter();
  const [activeSection, setActiveSection] = useState<InternSection>("programs");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [savedProfile, setSavedProfile] = useState<Profile | null>(null);
  const profile = savedProfile ?? initialProfile;
  const [profileForm, setProfileForm] = useState({
    full_name: initialProfile.full_name,
    phone: initialProfile.phone || "",
    college: initialProfile.college || "",
    degree: initialProfile.degree || "",
    department: initialProfile.department || "",
    academic_year: initialProfile.academic_year || "",
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [uploadNotes, setUploadNotes] = useState<Record<string, string>>({});
  const [githubUrls, setGithubUrls] = useState<Record<string, string>>({});
  const [linkedinUrls, setLinkedinUrls] = useState<Record<string, string>>({});
  const [uploadFiles, setUploadFiles] = useState<Record<string, File | null>>(
    {}
  );
  const [fileInputKeys, setFileInputKeys] = useState<Record<string, number>>(
    {}
  );
  const [uploadFeedback, setUploadFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  const approvedEnrollments = enrollments.filter(
    (e) => e.status === "approved"
  );

  const unlockedTasksCount = approvedEnrollments.reduce((count, enr) => {
    const active = tasks.filter(
      (t) => t.program_id === enr.program_id && t.is_active
    );
    return count + active.length;
  }, 0);

  const initials = (profile.full_name || "IN")
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const navItems: {
    id: InternSection;
    label: string;
    subtitle: string;
    icon: typeof BookOpen;
    badge?: number;
  }[] = [
    {
      id: "programs",
      label: "My Programs",
      subtitle: "Track enrollments & UPI payment verification",
      icon: BookOpen,
      badge: enrollments.length,
    },
    {
      id: "tasks",
      label: "Tasks & Guidelines",
      subtitle: "Access project Task PDFs and official Guidelines",
      icon: FileText,
      badge: unlockedTasksCount,
    },
    {
      id: "submissions",
      label: "Submit Work & Links",
      subtitle: "Upload deliverables, GitHub repo & LinkedIn post",
      icon: Upload,
      badge: submissions.length,
    },
    {
      id: "certificates",
      label: "My Certificates",
      subtitle: "Download issued certificates & verify online",
      icon: Award,
      badge: certificates.length,
    },
    {
      id: "profile",
      label: "My Profile",
      subtitle: "Maintain accurate student & certificate details",
      icon: User,
    },
  ];

  const activeNav =
    navItems.find((item) => item.id === activeSection) ?? navItems[0];

  const handleSignOut = async () => {
    setSigningOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMessage(null);
    try {
      const res = await fetch("/api/intern/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profileForm),
      });
      const data = await res.json();
      if (!res.ok) {
        setProfileMessage({
          type: "error",
          text: data.error || "Unable to update profile.",
        });
      } else {
        setSavedProfile(data.profile);
        setProfileForm({
          full_name: data.profile.full_name,
          phone: data.profile.phone || "",
          college: data.profile.college || "",
          degree: data.profile.degree || "",
          department: data.profile.department || "",
          academic_year: data.profile.academic_year || "",
        });
        setProfileMessage({
          type: "success",
          text: "Profile updated successfully.",
        });
        router.refresh();
      }
    } catch {
      setProfileMessage({
        type: "error",
        text: "Network error while saving profile.",
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUploadSubmission = async (
    enrollmentId: string,
    taskId: string
  ) => {
    const key = `${enrollmentId}:${taskId}`;
    const file = uploadFiles[key];
    if (!file) {
      setUploadFeedback({
        type: "error",
        text: "Please choose a file to upload.",
      });
      return;
    }

    const enrollment = approvedEnrollments.find((e) => e.id === enrollmentId);
    const existingSub = submissions.find(
      (s) => s.enrollment_id === enrollmentId && s.task_id === taskId
    );
    const githubUrl = (
      githubUrls[key] ??
      existingSub?.github_repo_url ??
      ""
    ).trim();
    const linkedinUrl = (
      linkedinUrls[key] ??
      existingSub?.linkedin_post_url ??
      ""
    ).trim();

    if (enrollment?.program?.github_required && !githubUrl) {
      setUploadFeedback({
        type: "error",
        text: "GitHub Repository URL is required for this internship program.",
      });
      return;
    }

    if (githubUrl && !isValidGithubRepoUrl(githubUrl)) {
      setUploadFeedback({
        type: "error",
        text: "Enter a valid GitHub repository URL starting with https://github.com/<owner>/<repository>.",
      });
      return;
    }

    if (enrollment?.program?.linkedin_required && !linkedinUrl) {
      setUploadFeedback({
        type: "error",
        text: "LinkedIn Post URL is required for this internship program.",
      });
      return;
    }

    if (linkedinUrl && !isValidLinkedinPostUrl(linkedinUrl)) {
      setUploadFeedback({
        type: "error",
        text: "Enter a valid LinkedIn post URL (e.g., https://www.linkedin.com/posts/... or https://www.linkedin.com/feed/update/...).",
      });
      return;
    }

    setUploadingKey(key);
    setUploadFeedback(null);

    try {
      const formData = new FormData();
      formData.append("enrollment_id", enrollmentId);
      formData.append("task_id", taskId);
      formData.append("intern_notes", uploadNotes[key] || "");
      formData.append("github_repo_url", githubUrl);
      formData.append("linkedin_post_url", linkedinUrl);
      formData.append("file", file);

      const res = await fetch("/api/intern/submissions", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setUploadFeedback({
          type: "error",
          text: data.error || "Upload failed.",
        });
      } else {
        setUploadFeedback({
          type: "success",
          text: "Work uploaded successfully and marked as Submitted for admin review.",
        });
        setUploadFiles((prev) => ({ ...prev, [key]: null }));
        setFileInputKeys((prev) => ({ ...prev, [key]: (prev[key] || 0) + 1 }));
        router.refresh();
      }
    } catch {
      setUploadFeedback({
        type: "error",
        text: "Network error while uploading submission.",
      });
    } finally {
      setUploadingKey(null);
    }
  };

  const renderSidebarNav = (closeOnSelect = false) => (
    <div className="flex h-full flex-col justify-between gap-6">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-1">
          <TechluraLogo logoUrl={logoUrl} variant="light" />
          <span className="rounded-full border border-cyan-400/30 bg-cyan-400/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-200">
            Intern
          </span>
        </div>

        <nav className="space-y-1.5">
          <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-sky-300/60 mb-2">
            Workspace
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveSection(item.id);
                  if (closeOnSelect) setMobileMenuOpen(false);
                }}
                className={cn(
                  "w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 cursor-pointer",
                  active
                    ? "bg-gradient-to-r from-[#1D4ED8] to-[#0284C7] text-white shadow-sm shadow-sky-950/30"
                    : "text-sky-100/80 hover:bg-white/10 hover:text-white"
                )}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0",
                      active ? "text-cyan-200" : "text-sky-300/80"
                    )}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.badge === "number" && item.badge > 0 && (
                  <span
                    className={cn(
                      "ml-2 rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums",
                      active
                        ? "bg-white/20 text-white"
                        : "bg-white/10 text-sky-200"
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-white/10 pt-4">
        <div className="flex items-center gap-3 rounded-xl bg-white/5 border border-white/10 p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cyan-400/20 border border-cyan-300/25 text-xs font-extrabold text-cyan-200">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-white truncate">
              {profile.full_name}
            </p>
            <p className="text-[11px] text-sky-200/70 truncate">
              {[profile.department, profile.academic_year]
                .filter(Boolean)
                .join(" • ") ||
                profile.college ||
                profile.email}
            </p>
          </div>
        </div>

        <Button
          asChild
          size="sm"
          className="w-full bg-white/10 hover:bg-white/15 text-white border border-white/15"
        >
          <Link href="/internships">
            <GraduationCap className="h-4 w-4 text-cyan-300" />
            Browse Programs
          </Link>
        </Button>

        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className="w-full flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-sky-200/80 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          {signingOut ? "Signing Out..." : "Sign Out"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F8FC] flex">
      {/* Desktop Deep Navy SaaS Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-gradient-to-b from-[#06152E] via-[#0B2545] to-[#0F2D54] p-5 text-white border-r border-[#13315C] sticky top-0 h-screen overflow-y-auto">
        {renderSidebarNav(false)}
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
              aria-label="Close navigation drawer"
              className="absolute right-3 top-4 rounded-lg p-1.5 text-sky-200 hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
            {renderSidebarNav(true)}
          </div>
        </div>
      )}

      {/* Workspace Body */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-lg">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#0B2545] hover:bg-sky-50 cursor-pointer"
                aria-label="Open intern navigation"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="text-base sm:text-lg font-extrabold text-[#0B2545] truncate">
                    {activeNav.label}
                  </h2>
                  <Badge variant="cyan" className="hidden sm:inline-flex">
                    Intern Workspace
                  </Badge>
                </div>
                <p className="hidden sm:block text-xs text-slate-500 truncate">
                  {activeNav.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <Button asChild variant="outline" size="sm">
                <Link href="/internships">
                  <GraduationCap className="h-4 w-4 text-[#1D4ED8]" />
                  <span className="hidden sm:inline">Enroll Program</span>
                  <span className="sm:hidden">Programs</span>
                </Link>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSignOut}
                disabled={signingOut}
                className="lg:hidden"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Mobile Quick Pill Switcher */}
          <div className="lg:hidden border-t border-slate-100 bg-slate-50/70 px-3 py-2 flex items-center gap-1.5 overflow-x-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                    active
                      ? "bg-[#0B2545] text-white shadow-2xs"
                      : "bg-white text-slate-600 border border-slate-200/80"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-6">
          {/* Welcome Banner */}
          <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#06152E] via-[#0B2545] to-[#13315C] p-6 sm:p-7 text-white shadow-md shadow-sky-950/10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-cyan-400/20 blur-2xl"
            />
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-cyan-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  TECHLURA Learning &amp; Development
                </span>
                <h1 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-tight">
                  Welcome back, {profile.full_name}
                </h1>
                <p className="mt-1 text-sm text-sky-100/80">
                  {[
                    profile.college,
                    profile.department,
                    profile.academic_year,
                  ]
                    .filter(Boolean)
                    .join(" • ") || profile.email}
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {approvedEnrollments.length > 0 && (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setActiveSection("tasks")}
                    className="bg-white/10 hover:bg-white/20 text-white border border-white/20"
                  >
                    <FileText className="h-4 w-4 text-cyan-300" />
                    Tasks &amp; Guidelines
                  </Button>
                )}
                <Button asChild variant="primary" size="sm">
                  <Link href="/internships">
                    <GraduationCap className="h-4 w-4" />
                    Enroll in a Program
                  </Link>
                </Button>
              </div>
            </div>
          </section>

          {/* Summary KPI Cards */}
          <section className="grid gap-4 grid-cols-2 lg:grid-cols-4">
            <MetricCard
              label="Enrolled Programs"
              value={enrollments.length}
              icon={BookOpen}
              tone="navy"
              onClick={() => setActiveSection("programs")}
            />
            <MetricCard
              label="Approved Programs"
              value={approvedEnrollments.length}
              icon={CheckCircle2}
              tone="emerald"
              onClick={() => setActiveSection("tasks")}
            />
            <MetricCard
              label="Work Submissions"
              value={submissions.length}
              icon={Upload}
              tone="blue"
              onClick={() => setActiveSection("submissions")}
            />
            <MetricCard
              label="Certificates Issued"
              value={certificates.length}
              icon={Award}
              tone="cyan"
              onClick={() => setActiveSection("certificates")}
            />
          </section>

          {/* 1. MY PROGRAMS */}
          {activeSection === "programs" && (
            <section className="space-y-6 animate-fade-up">
              {enrollments.length === 0 ? (
                <Card className="p-10 text-center">
                  <GraduationCap className="h-10 w-10 text-[#1D4ED8] mx-auto mb-3" />
                  <h2 className="text-lg font-bold text-[#0B2545]">
                    No Internship Enrollments Yet
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 max-w-md mx-auto">
                    Explore TECHLURA&apos;s practical internship programs, pick
                    a duration, and submit an enrollment request to get started.
                  </p>
                  <div className="mt-5">
                    <Button asChild variant="primary">
                      <Link href="/internships">
                        Explore Internship Programs
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                </Card>
              ) : (
                enrollments.map((enr) => {
                  const hasSub = submissions.some(
                    (s) => s.enrollment_id === enr.id
                  );
                  const hasApprovedSub = submissions.some(
                    (s) =>
                      s.enrollment_id === enr.id && s.status === "approved"
                  );
                  const hasCert = certificates.some(
                    (c) => c.enrollment_id === enr.id && c.is_valid
                  );

                  const journeySteps = [
                    { label: "Enrolled", done: true },
                    {
                      label:
                        enr.status === "rejected"
                          ? "Verification Issue"
                          : "Payment Verified",
                      done: enr.status === "approved",
                      active: enr.status === "pending_verification",
                    },
                    {
                      label: "Tasks & Guidelines",
                      done: enr.status === "approved",
                    },
                    {
                      label: "Work & Links",
                      done: hasApprovedSub,
                      active: enr.status === "approved" && hasSub && !hasApprovedSub,
                    },
                    { label: "Certificate", done: hasCert },
                  ];

                  return (
                    <Card key={enr.id} className="overflow-hidden">
                      <CardHeader className="border-b border-slate-100 bg-white">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <CardTitle className="text-xl">
                              {enr.program?.title || "Internship Program"}
                            </CardTitle>
                            <CardDescription>
                              Duration: {enr.duration_snapshot} &bull; Fee:{" "}
                              <span className="font-semibold text-[#0B2545]">
                                {formatINR(enr.fee_snapshot)}
                              </span>{" "}
                              &bull; Requested on {formatDate(enr.created_at)}
                            </CardDescription>
                          </div>
                          {enrollmentBadge(enr.status)}
                        </div>

                        {/* 5-Step Journey Progress */}
                        <div className="mt-4 grid grid-cols-2 sm:grid-cols-5 gap-2 pt-2">
                          {journeySteps.map((step, idx) => (
                            <div
                              key={step.label}
                              className={cn(
                                "flex items-center gap-2 rounded-xl border px-2.5 py-2 text-xs font-semibold",
                                step.done
                                  ? "border-emerald-200 bg-emerald-50/70 text-emerald-900"
                                  : step.active
                                    ? "border-sky-300 bg-sky-50 text-[#0B2545]"
                                    : "border-slate-200/80 bg-slate-50/70 text-slate-500"
                              )}
                            >
                              <span
                                className={cn(
                                  "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
                                  step.done
                                    ? "bg-emerald-600 text-white"
                                    : step.active
                                      ? "bg-[#1D4ED8] text-white"
                                      : "bg-slate-200 text-slate-600"
                                )}
                              >
                                {idx + 1}
                              </span>
                              <span className="truncate">{step.label}</span>
                            </div>
                          ))}
                        </div>
                      </CardHeader>
                      <CardContent className="p-5 sm:p-6 space-y-5">
                        {enr.admin_remarks && (
                          <Alert
                            variant={
                              enr.status === "rejected"
                                ? "destructive"
                                : "default"
                            }
                          >
                            <AlertTitle>Administrator Remarks</AlertTitle>
                            <AlertDescription>
                              {enr.admin_remarks}
                            </AlertDescription>
                          </Alert>
                        )}

                        {enr.status === "pending_verification" && (
                          <UpiPaymentPanel
                            programTitle={enr.program?.title || "Internship"}
                            durationLabel={enr.duration_snapshot}
                            feeAmount={enr.fee_snapshot}
                            upiQrUrl={upiQrUrl}
                            upiId={upiId}
                            upiInstructions={upiInstructions}
                            googleFormUrl={googleFormUrl}
                            enrollmentStatus={enr.status}
                          />
                        )}

                        {enr.status === "approved" && (
                          <div className="rounded-xl border border-emerald-200/90 bg-emerald-50/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="space-y-1">
                              <p className="text-sm font-bold text-emerald-950 flex items-center gap-2">
                                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                                Enrollment Approved
                              </p>
                              <p className="text-xs text-emerald-900/90">
                                Payment verified
                                {enr.verified_at
                                  ? ` on ${formatDate(enr.verified_at)}`
                                  : ""}
                                . Your Project Task PDF &amp; Guidelines PDF are
                                ready.
                              </p>
                            </div>
                            <div className="flex flex-wrap gap-2 shrink-0">
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => setActiveSection("tasks")}
                              >
                                <FileText className="h-3.5 w-3.5" />
                                Tasks &amp; Guidelines
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="primary"
                                onClick={() => setActiveSection("submissions")}
                              >
                                <Upload className="h-3.5 w-3.5" />
                                Submit Work
                              </Button>
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </section>
          )}

          {/* 2. MY TASKS & GUIDELINES */}
          {activeSection === "tasks" && (
            <section className="space-y-5 animate-fade-up">
              {approvedEnrollments.length === 0 ? (
                <Card className="p-10 text-center">
                  <Lock className="h-10 w-10 text-amber-600 mx-auto mb-3" />
                  <h2 className="text-lg font-bold text-[#0B2545]">
                    Tasks Locked Until Payment Verification
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 max-w-lg mx-auto">
                    Only approved enrollments can access internship Task PDFs
                    and Guidelines PDFs. If you have submitted your UPI payment
                    screenshot in the Google Form, please wait for admin
                    approval.
                  </p>
                </Card>
              ) : (
                approvedEnrollments.map((enr) => {
                  const programTasks = tasks.filter(
                    (t) => t.program_id === enr.program_id && t.is_active
                  );
                  const guideline = guidelines.find(
                    (g) => g.program_id === enr.program_id && g.is_published
                  );

                  return (
                    <Card key={enr.id} className="overflow-hidden">
                      <CardHeader className="border-b border-slate-100 bg-white">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <CardTitle>{enr.program?.title}</CardTitle>
                            <CardDescription>
                              Duration: {enr.duration_snapshot}
                            </CardDescription>
                          </div>
                          <Badge variant="success">Unlocked</Badge>
                        </div>
                      </CardHeader>

                      <CardContent className="p-5 sm:p-6 grid gap-5 lg:grid-cols-2">
                        {/* Column 1: Project Task PDF */}
                        <div className="space-y-3">
                          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                            <FileText className="h-3.5 w-3.5" />
                            Project Task PDF
                          </div>
                          {programTasks.length === 0 ? (
                            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                              No active task has been published for this program
                              yet.
                            </div>
                          ) : (
                            <div className="space-y-3">
                              {programTasks.map((task) => (
                                <div
                                  key={task.id}
                                  className="rounded-2xl border border-sky-200/80 bg-[#F8FBFF] p-5 flex flex-col justify-between gap-4 h-full"
                                >
                                  <div className="space-y-2">
                                    <h3 className="font-bold text-[#0B2545]">
                                      {task.title}
                                    </h3>
                                    <p className="text-sm text-slate-600 leading-relaxed">
                                      {task.description}
                                    </p>
                                    {task.deadline && (
                                      <p className="inline-flex items-center gap-1.5 rounded-full bg-white border border-sky-200 px-2.5 py-0.5 text-xs font-semibold text-sky-900">
                                        <Clock className="h-3.5 w-3.5 text-[#1D4ED8]" />
                                        Deadline: {formatDate(task.deadline)}
                                      </p>
                                    )}
                                  </div>

                                  <div>
                                    {task.pdf_path ? (
                                      <Button
                                        asChild
                                        variant="primary"
                                        className="w-full sm:w-auto"
                                      >
                                        <a
                                          href={`/api/intern/tasks/${task.id}/download`}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                        >
                                          <Download className="h-4 w-4" />
                                          Download Task PDF
                                        </a>
                                      </Button>
                                    ) : (
                                      <Badge variant="warning">
                                        Task PDF Pending Upload
                                      </Badge>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Column 2: Internship Guidelines PDF */}
                        <div className="space-y-3">
                          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0B2545]">
                            <BookOpen className="h-3.5 w-3.5 text-[#1D4ED8]" />
                            Internship Guidelines PDF
                          </div>
                          {guideline && guideline.pdf_path ? (
                            <div className="rounded-2xl border border-cyan-200/80 bg-white p-5 flex flex-col justify-between gap-4 shadow-2xs">
                              <div className="space-y-2">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h3 className="font-bold text-[#0B2545]">
                                    {guideline.title}
                                  </h3>
                                  <Badge variant="cyan">
                                    v{guideline.version}
                                  </Badge>
                                </div>
                                <p className="text-sm text-slate-600 leading-relaxed">
                                  Review official project engineering workflow,
                                  GitHub structure standards, evaluation
                                  criteria, and LinkedIn sharing guidelines.
                                </p>
                              </div>
                              <div>
                                <Button
                                  asChild
                                  variant="outline"
                                  className="w-full sm:w-auto"
                                >
                                  <a
                                    href={`/api/intern/guidelines/${enr.program_id}/download`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    <Download className="h-4 w-4 text-[#1D4ED8]" />
                                    Download Guidelines PDF
                                  </a>
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">
                              Internship guidelines have not been published for
                              this program yet. Check back soon or follow the
                              Task PDF instructions.
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </section>
          )}

          {/* 3. SUBMIT WORK & TRACKING */}
          {activeSection === "submissions" && (
            <section className="space-y-5 animate-fade-up">
              {uploadFeedback && (
                <Alert
                  variant={
                    uploadFeedback.type === "error" ? "destructive" : "success"
                  }
                >
                  <AlertDescription>{uploadFeedback.text}</AlertDescription>
                </Alert>
              )}

              {approvedEnrollments.length === 0 ? (
                <Card className="p-10 text-center">
                  <Lock className="h-10 w-10 text-amber-600 mx-auto mb-3" />
                  <h2 className="text-lg font-bold text-[#0B2545]">
                    Work Submission Locked
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Your enrollment must be approved before submitting project
                    work.
                  </p>
                </Card>
              ) : (
                approvedEnrollments.map((enr) => {
                  const programTasks = tasks.filter(
                    (t) => t.program_id === enr.program_id && t.is_active
                  );

                  return programTasks.map((task) => {
                    const sub = submissions.find(
                      (s) =>
                        s.enrollment_id === enr.id && s.task_id === task.id
                    );
                    const key = `${enr.id}:${task.id}`;
                    const status = sub?.status ?? "not_submitted";
                    const canUpload =
                      status === "not_submitted" ||
                      status === "submitted" ||
                      status === "revision_required";
                    const selectedFile = uploadFiles[key];

                    return (
                      <Card key={key} className="overflow-hidden">
                        <CardHeader className="border-b border-slate-100 bg-white">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <CardTitle>{task.title}</CardTitle>
                              <CardDescription>
                                Program: {enr.program?.title} (
                                {enr.duration_snapshot})
                              </CardDescription>
                            </div>
                            {submissionBadge(status)}
                          </div>
                        </CardHeader>

                        <CardContent className="p-5 sm:p-6 space-y-5">
                          {sub && (
                            <div className="rounded-2xl border border-slate-200/80 bg-[#F8FBFF] p-4 sm:p-5 space-y-3 text-sm">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="font-semibold text-[#0B2545]">
                                  Uploaded Deliverable:{" "}
                                  <span className="font-bold">
                                    {sub.file_name}
                                  </span>{" "}
                                  <span className="text-xs font-normal text-slate-500">
                                    ({(sub.file_size / (1024 * 1024)).toFixed(2)}{" "}
                                    MB)
                                  </span>
                                </p>
                                <span className="text-xs text-slate-500">
                                  Submitted {formatDate(sub.submitted_at)}
                                </span>
                              </div>

                              {(sub.github_repo_url ||
                                sub.linkedin_post_url) && (
                                <div className="flex flex-wrap gap-2">
                                  {sub.github_repo_url && (
                                    <a
                                      href={sub.github_repo_url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B2545] hover:border-blue-300 hover:text-[#1D4ED8] transition-colors shadow-2xs"
                                    >
                                      <GitBranch className="h-3.5 w-3.5" />
                                      View GitHub Repository
                                      <ExternalLink className="h-3 w-3" />
                                    </a>
                                  )}
                                  {sub.linkedin_post_url && (
                                    <a
                                      href={sub.linkedin_post_url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0A66C2] hover:border-blue-300 transition-colors shadow-2xs"
                                    >
                                      <Share2 className="h-3.5 w-3.5" />
                                      View LinkedIn Post
                                      <ExternalLink className="h-3 w-3" />
                                    </a>
                                  )}
                                </div>
                              )}

                              {sub.admin_feedback && (
                                <Alert
                                  variant={
                                    status === "revision_required"
                                      ? "warning"
                                      : status === "rejected"
                                        ? "destructive"
                                        : "default"
                                  }
                                >
                                  <AlertTitle>Admin Review Feedback</AlertTitle>
                                  <AlertDescription>
                                    {sub.admin_feedback}
                                  </AlertDescription>
                                </Alert>
                              )}
                            </div>
                          )}

                          {canUpload ? (
                            <div className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-5">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <h4 className="text-sm font-bold text-[#0B2545]">
                                  {sub
                                    ? "Upload Updated / Revised Work"
                                    : "Upload Completed Work"}
                                </h4>
                                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                                  Allowed:{" "}
                                  {allowedExtensions
                                    .map((e) => `.${e}`)
                                    .join(", ")}{" "}
                                  &bull; Max {maxSubmissionMb} MB
                                </span>
                              </div>

                              {/* Stylized File Dropzone */}
                              <div className="space-y-2">
                                <Label htmlFor={`file-${key}`}>
                                  Project File *
                                </Label>
                                <label
                                  htmlFor={`file-${key}`}
                                  className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-sky-300/90 bg-sky-50/40 px-4 py-6 text-center hover:bg-sky-50/80 hover:border-[#1D4ED8] transition-all cursor-pointer"
                                >
                                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white border border-sky-200 text-[#1D4ED8] shadow-2xs mb-2.5">
                                    <FileUp className="h-5 w-5" />
                                  </div>
                                  <p className="text-sm font-semibold text-[#0B2545]">
                                    {selectedFile
                                      ? selectedFile.name
                                      : "Click to select your project archive or document"}
                                  </p>
                                  <p className="mt-1 text-xs text-slate-500">
                                    {selectedFile
                                      ? `${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB ready to upload`
                                      : `Supports ${allowedExtensions.map((e) => `.${e}`).join(", ")} up to ${maxSubmissionMb} MB`}
                                  </p>
                                  <Input
                                    key={fileInputKeys[key] || 0}
                                    id={`file-${key}`}
                                    type="file"
                                    accept={allowedExtensions
                                      .map((e) => `.${e}`)
                                      .join(",")}
                                    className="sr-only"
                                    onChange={(e) =>
                                      setUploadFiles((prev) => ({
                                        ...prev,
                                        [key]: e.target.files?.[0] ?? null,
                                      }))
                                    }
                                  />
                                </label>
                              </div>

                              <div className="grid gap-5 lg:grid-cols-2">
                                {/* GitHub Repository URL */}
                                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 space-y-2">
                                  <div className="flex items-center justify-between gap-2">
                                    <Label
                                      htmlFor={`github-${key}`}
                                      className="flex items-center gap-1.5"
                                    >
                                      <GitBranch className="h-4 w-4 text-[#1D4ED8]" />
                                      GitHub Repository URL
                                    </Label>
                                    <Badge
                                      variant={
                                        enr.program?.github_required
                                          ? "navy"
                                          : "outline"
                                      }
                                    >
                                      {enr.program?.github_required
                                        ? "Required"
                                        : "Optional"}
                                    </Badge>
                                  </div>
                                  <Input
                                    id={`github-${key}`}
                                    type="url"
                                    placeholder="https://github.com/username/project-repository"
                                    value={
                                      githubUrls[key] ??
                                      sub?.github_repo_url ??
                                      ""
                                    }
                                    onChange={(e) =>
                                      setGithubUrls((prev) => ({
                                        ...prev,
                                        [key]: e.target.value,
                                      }))
                                    }
                                  />
                                  <p className="text-xs text-slate-500">
                                    Provide your public GitHub repository URL
                                    containing clean source code and README.
                                  </p>
                                </div>

                                {/* LinkedIn Project Sharing Box */}
                                <div className="rounded-2xl border border-sky-200 bg-sky-50/50 p-4 space-y-2.5">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-1.5 text-sm font-semibold text-[#0B2545]">
                                      <Share2 className="h-4 w-4 text-[#0A66C2]" />
                                      Share Your Project on LinkedIn
                                    </div>
                                    <Badge
                                      variant={
                                        enr.program?.linkedin_required
                                          ? "navy"
                                          : "outline"
                                      }
                                    >
                                      {enr.program?.linkedin_required
                                        ? "Required"
                                        : "Optional"}
                                    </Badge>
                                  </div>
                                  <p className="text-xs text-slate-600 leading-relaxed">
                                    Publish a short LinkedIn post highlighting
                                    your{" "}
                                    <span className="font-semibold text-[#0B2545]">
                                      {enr.program?.title}
                                    </span>{" "}
                                    project and learnings, and tag{" "}
                                    <span className="font-semibold text-[#0B2545]">
                                      @TECHLURA
                                    </span>
                                    .
                                    {companyLinkedinUrl && (
                                      <>
                                        {" "}
                                        <a
                                          href={companyLinkedinUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-1 font-semibold text-[#1D4ED8] hover:underline"
                                        >
                                          Official LinkedIn
                                          <ExternalLink className="h-3 w-3" />
                                        </a>
                                      </>
                                    )}
                                  </p>
                                  <Input
                                    id={`linkedin-${key}`}
                                    type="url"
                                    placeholder="https://www.linkedin.com/posts/..."
                                    value={
                                      linkedinUrls[key] ??
                                      sub?.linkedin_post_url ??
                                      ""
                                    }
                                    onChange={(e) =>
                                      setLinkedinUrls((prev) => ({
                                        ...prev,
                                        [key]: e.target.value,
                                      }))
                                    }
                                  />
                                </div>
                              </div>

                              <div className="space-y-1.5">
                                <Label htmlFor={`notes-${key}`}>
                                  Submission Notes (Optional)
                                </Label>
                                <Textarea
                                  id={`notes-${key}`}
                                  rows={2}
                                  placeholder="Summarize your implementation, demo highlights, or relevant notes..."
                                  value={uploadNotes[key] ?? ""}
                                  onChange={(e) =>
                                    setUploadNotes((prev) => ({
                                      ...prev,
                                      [key]: e.target.value,
                                    }))
                                  }
                                />
                              </div>

                              <Button
                                type="button"
                                variant="primary"
                                size="lg"
                                disabled={uploadingKey === key}
                                onClick={() =>
                                  handleUploadSubmission(enr.id, task.id)
                                }
                              >
                                {uploadingKey === key ? (
                                  <>
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    Uploading Deliverable...
                                  </>
                                ) : (
                                  <>
                                    <Upload className="h-4 w-4" />
                                    {sub ? "Resubmit Work" : "Submit Work"}
                                  </>
                                )}
                              </Button>
                            </div>
                          ) : (
                            <Alert
                              variant={
                                status === "approved" ? "success" : "default"
                              }
                            >
                              <AlertDescription>
                                {status === "approved"
                                  ? "Your work has been approved! Your certificate can now be issued by the administrator."
                                  : "This submission is currently locked during review."}
                              </AlertDescription>
                            </Alert>
                          )}
                        </CardContent>
                      </Card>
                    );
                  });
                })
              )}
            </section>
          )}

          {/* 4. MY CERTIFICATES */}
          {activeSection === "certificates" && (
            <section className="space-y-5 animate-fade-up">
              {certificates.length === 0 ? (
                <Card className="p-10 text-center">
                  <Award className="h-10 w-10 text-[#1D4ED8] mx-auto mb-3" />
                  <h2 className="text-lg font-bold text-[#0B2545]">
                    No Certificates Issued Yet
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 max-w-md mx-auto">
                    Certificates are explicitly issued by the TECHLURA
                    administrator after your internship task submission is
                    approved.
                  </p>
                </Card>
              ) : (
                <div className="grid gap-5 md:grid-cols-2">
                  {certificates.map((cert) => (
                    <Card key={cert.id} className="overflow-hidden">
                      <div className="bg-gradient-to-r from-[#06152E] via-[#0B2545] to-[#13315C] px-5 py-4 text-white">
                        <div className="flex items-center justify-between gap-2">
                          <Badge
                            variant={cert.is_valid ? "success" : "destructive"}
                          >
                            {cert.is_valid ? "Issued & Valid" : "Revoked"}
                          </Badge>
                          <span className="rounded-lg bg-white/10 border border-white/15 px-2.5 py-0.5 font-mono text-xs font-bold text-cyan-200">
                            {cert.certificate_number}
                          </span>
                        </div>
                        <h3 className="mt-3 text-lg font-bold leading-snug">
                          {cert.program_title_snapshot}
                        </h3>
                        <p className="text-xs text-sky-200/80 mt-0.5">
                          Duration: {cert.duration_snapshot} &bull; Completed:{" "}
                          {formatDate(cert.completion_date)}
                        </p>
                      </div>

                      <CardContent className="p-5 space-y-4">
                        {cert.is_demonstration_template && (
                          <Alert variant="warning">
                            <AlertTriangle className="h-4 w-4 inline mr-2" />
                            <AlertDescription className="text-xs">
                              Generated with the demonstration certificate
                              template until official signatory/logo assets are
                              uploaded.
                            </AlertDescription>
                          </Alert>
                        )}
                        <div className="flex flex-wrap gap-2.5">
                          {cert.is_valid ? (
                            <Button asChild variant="primary" size="sm">
                              <a
                                href={`/api/intern/certificates/${cert.id}/download`}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <Download className="h-4 w-4" />
                                Download PDF
                              </a>
                            </Button>
                          ) : (
                            <Button variant="outline" size="sm" disabled>
                              Certificate Revoked
                            </Button>
                          )}
                          <Button asChild variant="outline" size="sm">
                            <Link
                              href={`/verify/${encodeURIComponent(cert.certificate_number)}`}
                            >
                              <ExternalLink className="h-4 w-4" />
                              Verify Online
                            </Link>
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* 5. PROFILE */}
          {activeSection === "profile" && (
            <section className="animate-fade-up">
              <Card className="max-w-2xl">
                <CardHeader>
                  <CardTitle>Intern Profile Details</CardTitle>
                  <CardDescription>
                    Keep your academic and contact details accurate for
                    internship records and certificate generation.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSaveProfile} className="space-y-4">
                    {profileMessage && (
                      <Alert
                        variant={
                          profileMessage.type === "error"
                            ? "destructive"
                            : "success"
                        }
                      >
                        <AlertDescription>
                          {profileMessage.text}
                        </AlertDescription>
                      </Alert>
                    )}

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label>Full Name</Label>
                        <Input
                          value={profileForm.full_name}
                          onChange={(e) =>
                            setProfileForm((p) => ({
                              ...p,
                              full_name: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Registered Email (Read-only)</Label>
                        <Input value={profile.email} disabled />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label>Phone Number</Label>
                        <Input
                          value={profileForm.phone}
                          onChange={(e) =>
                            setProfileForm((p) => ({
                              ...p,
                              phone: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label>College / Institution</Label>
                        <Input
                          value={profileForm.college}
                          onChange={(e) =>
                            setProfileForm((p) => ({
                              ...p,
                              college: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                      <div className="space-y-1.5">
                        <Label>Degree / Course</Label>
                        <Input
                          value={profileForm.degree}
                          onChange={(e) =>
                            setProfileForm((p) => ({
                              ...p,
                              degree: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Department</Label>
                        <Input
                          value={profileForm.department}
                          onChange={(e) =>
                            setProfileForm((p) => ({
                              ...p,
                              department: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Academic Year</Label>
                        <Select
                          value={profileForm.academic_year}
                          onChange={(e) =>
                            setProfileForm((p) => ({
                              ...p,
                              academic_year: e.target.value,
                            }))
                          }
                        >
                          <option value="" disabled>
                            Select Academic Year
                          </option>
                          <option value="1st Year">1st Year</option>
                          <option value="2nd Year">2nd Year</option>
                          <option value="3rd Year">3rd Year</option>
                          <option value="4th Year">4th Year</option>
                          <option value="Final Year">Final Year</option>
                          <option value="Graduate">Recent Graduate</option>
                        </Select>
                      </div>
                    </div>

                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      disabled={savingProfile}
                    >
                      {savingProfile ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Saving Changes...
                        </>
                      ) : (
                        "Save Profile Changes"
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
