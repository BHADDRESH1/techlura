"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FileText,
  GitBranch,
  GraduationCap,
  Loader2,
  Lock,
  LogOut,
  Share2,
  Upload,
  User,
  AlertTriangle,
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
import { formatDate, formatINR } from "@/lib/utils";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
      return <Badge variant="sky">Under Review</Badge>;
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
  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [profileForm, setProfileForm] = useState({
    full_name: initialProfile.full_name,
    phone: initialProfile.phone || "",
    college: initialProfile.college || "",
    degree: initialProfile.degree || "",
    department: initialProfile.department || "",
    academic_year: initialProfile.academic_year || "3rd Year",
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
        setProfile(data.profile);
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

  return (
    <div className="min-h-screen bg-sky-50/40 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-sky-100 bg-white/95 backdrop-blur-md">
        <div className="techlura-container flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <TechluraLogo logoUrl={logoUrl} />
            <Badge variant="sky" className="hidden sm:inline-flex">
              Intern Portal
            </Badge>
          </div>

          <div className="flex items-center gap-2.5">
            <Button asChild variant="outline" size="sm">
              <Link href="/internships">Browse Programs</Link>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSignOut}
              disabled={signingOut}
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="techlura-container py-8 flex-1 space-y-8">
        {/* Welcome Banner */}
        <section className="rounded-2xl bg-gradient-to-r from-[#0B2545] to-[#13315C] p-6 sm:p-8 text-white shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-sky-300">
                TECHLURA Learning &amp; Development
              </p>
              <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold">
                Welcome, {profile.full_name}
              </h1>
              <p className="mt-1 text-sm text-sky-100/85">
                {profile.college || "Student Intern"}
                {profile.department ? ` • ${profile.department}` : ""}
                {profile.academic_year ? ` (${profile.academic_year})` : ""}
              </p>
            </div>
            <Button asChild variant="primary">
              <Link href="/internships">
                <GraduationCap className="h-4 w-4" />
                Enroll in a Program
              </Link>
            </Button>
          </div>
        </section>

        {/* Summary KPI Cards */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Enrolled Programs
              </p>
              <p className="mt-2 text-2xl font-extrabold text-[#0B2545]">
                {enrollments.length}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Approved Programs
              </p>
              <p className="mt-2 text-2xl font-extrabold text-emerald-700">
                {approvedEnrollments.length}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Work Submissions
              </p>
              <p className="mt-2 text-2xl font-extrabold text-sky-700">
                {submissions.length}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Certificates Issued
              </p>
              <p className="mt-2 text-2xl font-extrabold text-[#0B2545]">
                {certificates.length}
              </p>
            </CardContent>
          </Card>
        </section>

        {/* Main Dashboard Tabs */}
        <Tabs defaultValue="programs" className="space-y-6">
          <TabsList className="w-full justify-start overflow-x-auto">
            <TabsTrigger value="programs">
              <BookOpen className="h-4 w-4 mr-1.5" />
              My Programs ({enrollments.length})
            </TabsTrigger>
            <TabsTrigger value="tasks">
              <FileText className="h-4 w-4 mr-1.5" />
              My Tasks
            </TabsTrigger>
            <TabsTrigger value="submissions">
              <Upload className="h-4 w-4 mr-1.5" />
              Submit Work &amp; Tracking
            </TabsTrigger>
            <TabsTrigger value="certificates">
              <Award className="h-4 w-4 mr-1.5" />
              My Certificates ({certificates.length})
            </TabsTrigger>
            <TabsTrigger value="profile">
              <User className="h-4 w-4 mr-1.5" />
              My Profile
            </TabsTrigger>
          </TabsList>

          {/* 1. MY PROGRAMS */}
          <TabsContent value="programs" className="space-y-6">
            {enrollments.length === 0 ? (
              <Card className="p-10 text-center">
                <GraduationCap className="h-10 w-10 text-sky-600 mx-auto mb-3" />
                <h2 className="text-lg font-bold text-[#0B2545]">
                  No Internship Enrollments Yet
                </h2>
                <p className="mt-1 text-sm text-slate-600 max-w-md mx-auto">
                  Explore TECHLURA&apos;s practical internship programs, pick a
                  duration, and submit an enrollment request to get started.
                </p>
                <div className="mt-5">
                  <Button asChild variant="primary">
                    <Link href="/internships">Explore Internship Programs</Link>
                  </Button>
                </div>
              </Card>
            ) : (
              enrollments.map((enr) => (
                <Card key={enr.id} className="overflow-hidden">
                  <CardHeader className="border-b border-sky-50 bg-white">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <CardTitle className="text-xl">
                          {enr.program?.title || "Internship Program"}
                        </CardTitle>
                        <CardDescription>
                          Duration: {enr.duration_snapshot} &bull; Fee:{" "}
                          {formatINR(enr.fee_snapshot)} &bull; Requested on{" "}
                          {formatDate(enr.created_at)}
                        </CardDescription>
                      </div>
                      {enrollmentBadge(enr.status)}
                    </div>
                  </CardHeader>
                  <CardContent className="p-6 space-y-5">
                    {enr.admin_remarks && (
                      <Alert
                        variant={
                          enr.status === "rejected" ? "destructive" : "default"
                        }
                      >
                        <AlertTitle>Administrator Remarks</AlertTitle>
                        <AlertDescription>{enr.admin_remarks}</AlertDescription>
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
                      <Alert variant="success">
                        <CheckCircle2 className="h-4 w-4 inline mr-2" />
                        <AlertTitle>Enrollment Approved</AlertTitle>
                        <AlertDescription>
                          Payment verified
                          {enr.verified_at
                            ? ` on ${formatDate(enr.verified_at)}`
                            : ""}
                          . Open the <strong>My Tasks</strong> and{" "}
                          <strong>Submit Work</strong> tabs to download your
                          task brief PDF and submit deliverables.
                        </AlertDescription>
                      </Alert>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          {/* 2. MY TASKS */}
          <TabsContent value="tasks" className="space-y-4">
            {approvedEnrollments.length === 0 ? (
              <Card className="p-10 text-center">
                <Lock className="h-10 w-10 text-amber-600 mx-auto mb-3" />
                <h2 className="text-lg font-bold text-[#0B2545]">
                  Tasks Locked Until Payment Verification
                </h2>
                <p className="mt-1 text-sm text-slate-600 max-w-lg mx-auto">
                  Only approved enrollments can access internship task PDFs. If
                  you have already submitted your UPI payment screenshot in the
                  Google Form, please wait for the admin to verify and approve
                  your enrollment.
                </p>
              </Card>
            ) : (
              approvedEnrollments.map((enr) => {
                const programTasks = tasks.filter(
                  (t) => t.program_id === enr.program_id && t.is_active
                );

                return (
                  <Card key={enr.id}>
                    <CardHeader className="border-b border-sky-50">
                      <div className="flex items-center justify-between gap-2">
                        <CardTitle>{enr.program?.title}</CardTitle>
                        <Badge variant="success">Unlocked</Badge>
                      </div>
                      <CardDescription>
                        Duration: {enr.duration_snapshot}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="p-6 space-y-5">
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#1D4ED8]">
                          <FileText className="h-3.5 w-3.5" />
                          Project Task PDF
                        </div>
                        {programTasks.length === 0 ? (
                          <p className="text-sm text-slate-600">
                            No active task has been published for this program yet.
                          </p>
                        ) : (
                          programTasks.map((task) => (
                            <div
                              key={task.id}
                              className="rounded-xl border border-sky-100 bg-sky-50/40 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                            >
                              <div className="space-y-1.5">
                                <h3 className="font-bold text-[#0B2545]">
                                  {task.title}
                                </h3>
                                <p className="text-sm text-slate-600">
                                  {task.description}
                                </p>
                                {task.deadline && (
                                  <p className="text-xs font-medium text-sky-800 flex items-center gap-1">
                                    <Clock className="h-3.5 w-3.5" />
                                    Submission Deadline:{" "}
                                    {formatDate(task.deadline)}
                                  </p>
                                )}
                              </div>

                              <div className="shrink-0">
                                {task.pdf_path ? (
                                  <Button asChild variant="primary">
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
                          ))
                        )}
                      </div>

                      {(() => {
                        const guideline = guidelines.find(
                          (g) =>
                            g.program_id === enr.program_id && g.is_published
                        );
                        return (
                          <div className="space-y-3 border-t border-sky-100 pt-5">
                            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#0B2545]">
                              <BookOpen className="h-3.5 w-3.5 text-[#1D4ED8]" />
                              Internship Guidelines PDF
                            </div>
                            {guideline && guideline.pdf_path ? (
                              <div className="rounded-xl border border-blue-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
                                <div className="space-y-1">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <h3 className="font-bold text-[#0B2545]">
                                      {guideline.title}
                                    </h3>
                                    <Badge variant="sky">
                                      v{guideline.version}
                                    </Badge>
                                  </div>
                                  <p className="text-sm text-slate-600">
                                    Read the official internship workflow,
                                    evaluation criteria, GitHub repository
                                    standards, and submission rules.
                                  </p>
                                </div>
                                <div className="shrink-0">
                                  <Button asChild variant="outline">
                                    <a
                                      href={`/api/intern/guidelines/${enr.program_id}/download`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                    >
                                      <Download className="h-4 w-4" />
                                      Download Guidelines PDF
                                    </a>
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                                Internship guidelines have not been published
                                for this program yet. Check back soon or follow
                                the Task PDF instructions above.
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </CardContent>
                  </Card>
                );
              })
            )}
          </TabsContent>

          {/* 3. SUBMIT WORK & TRACKING */}
          <TabsContent value="submissions" className="space-y-5">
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
                    (s) => s.enrollment_id === enr.id && s.task_id === task.id
                  );
                  const key = `${enr.id}:${task.id}`;
                  const status = sub?.status ?? "not_submitted";
                  const canUpload =
                    status === "not_submitted" ||
                    status === "submitted" ||
                    status === "revision_required";

                  return (
                    <Card key={key}>
                      <CardHeader className="border-b border-sky-50">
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

                      <CardContent className="p-6 space-y-5">
                        {sub && (
                          <div className="rounded-xl border border-sky-100 bg-sky-50/40 p-4 space-y-2 text-sm">
                            <p>
                              <span className="font-semibold text-[#0B2545]">
                                Uploaded File:
                              </span>{" "}
                              {sub.file_name} (
                              {(sub.file_size / (1024 * 1024)).toFixed(2)} MB)
                            </p>
                            <p className="text-xs text-slate-500">
                              Submitted on {formatDate(sub.submitted_at)}
                            </p>
                            {(sub.github_repo_url || sub.linkedin_post_url) && (
                              <div className="flex flex-wrap gap-2 pt-1">
                                {sub.github_repo_url && (
                                  <a
                                    href={sub.github_repo_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#0B2545] hover:border-blue-300 hover:text-[#1D4ED8]"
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
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#0A66C2] hover:border-blue-300"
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
                          <div className="space-y-4 rounded-xl border border-sky-200 bg-white p-5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h4 className="text-sm font-bold text-[#0B2545]">
                                {sub
                                  ? "Upload Updated / Revised Work"
                                  : "Upload Completed Work"}
                              </h4>
                              <span className="text-xs text-slate-500">
                                Allowed:{" "}
                                {allowedExtensions
                                  .map((e) => `.${e}`)
                                  .join(", ")}{" "}
                                (Max {maxSubmissionMb} MB)
                              </span>
                            </div>

                            <div className="space-y-1.5">
                              <Label htmlFor={`file-${key}`}>
                                Project File *
                              </Label>
                              <Input
                                key={fileInputKeys[key] || 0}
                                id={`file-${key}`}
                                type="file"
                                accept={allowedExtensions
                                  .map((e) => `.${e}`)
                                  .join(",")}
                                onChange={(e) =>
                                  setUploadFiles((prev) => ({
                                    ...prev,
                                    [key]: e.target.files?.[0] ?? null,
                                  }))
                                }
                              />
                            </div>

                            <div className="space-y-1.5">
                              <Label htmlFor={`github-${key}`}>
                                GitHub Repository URL{" "}
                                {enr.program?.github_required
                                  ? "*"
                                  : "(Optional)"}
                              </Label>
                              <Input
                                id={`github-${key}`}
                                type="url"
                                placeholder="https://github.com/username/project-repository"
                                value={
                                  githubUrls[key] ?? sub?.github_repo_url ?? ""
                                }
                                onChange={(e) =>
                                  setGithubUrls((prev) => ({
                                    ...prev,
                                    [key]: e.target.value,
                                  }))
                                }
                              />
                              <p className="text-xs text-slate-500">
                                Provide the public GitHub repository URL for
                                your completed project source code.
                              </p>
                            </div>

                            <div className="rounded-xl border border-sky-200 bg-sky-50/50 p-4 space-y-2">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2 text-xs font-bold text-[#0B2545]">
                                  <Share2 className="h-4 w-4 text-[#0A66C2]" />
                                  Share Your Project on LinkedIn
                                </div>
                                {companyLinkedinUrl && (
                                  <a
                                    href={companyLinkedinUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline"
                                  >
                                    TECHLURA LinkedIn Page
                                    <ExternalLink className="h-3 w-3" />
                                  </a>
                                )}
                              </div>
                              <p className="text-xs text-slate-600 leading-relaxed">
                                Publish a short LinkedIn post highlighting your{" "}
                                <span className="font-semibold text-[#0B2545]">
                                  {enr.program?.title}
                                </span>{" "}
                                project, key learnings, and repository demo, and
                                tag{" "}
                                <span className="font-semibold text-[#0B2545]">
                                  @TECHLURA
                                </span>
                                . Paste the published post link below.
                              </p>
                              <div className="space-y-1.5 pt-1">
                                <Label htmlFor={`linkedin-${key}`}>
                                  LinkedIn Post URL{" "}
                                  {enr.program?.linkedin_required
                                    ? "*"
                                    : "(Optional)"}
                                </Label>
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
                                placeholder="Summarize your implementation or include relevant notes..."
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
                              disabled={uploadingKey === key}
                              onClick={() =>
                                handleUploadSubmission(enr.id, task.id)
                              }
                            >
                              {uploadingKey === key ? (
                                <>
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                  Uploading...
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
                          <p className="text-sm text-slate-600">
                            {status === "approved"
                              ? "Your work has been approved! Your certificate can be issued by the administrator."
                              : "This submission is currently locked from editing."}
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  );
                });
              })
            )}
          </TabsContent>

          {/* 4. MY CERTIFICATES */}
          <TabsContent value="certificates" className="space-y-4">
            {certificates.length === 0 ? (
              <Card className="p-10 text-center">
                <Award className="h-10 w-10 text-sky-600 mx-auto mb-3" />
                <h2 className="text-lg font-bold text-[#0B2545]">
                  No Certificates Issued Yet
                </h2>
                <p className="mt-1 text-sm text-slate-600 max-w-md mx-auto">
                  Certificates are explicitly issued by the TECHLURA
                  administrator only after your internship task submission is
                  approved.
                </p>
              </Card>
            ) : (
              <div className="grid gap-5 md:grid-cols-2">
                {certificates.map((cert) => (
                  <Card key={cert.id} className="border-sky-200">
                    <CardHeader>
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant={cert.is_valid ? "success" : "destructive"}>
                          {cert.is_valid ? "Issued & Valid" : "Revoked"}
                        </Badge>
                        <span className="font-mono text-xs font-bold text-[#0B2545]">
                          {cert.certificate_number}
                        </span>
                      </div>
                      <CardTitle className="pt-2">
                        {cert.program_title_snapshot}
                      </CardTitle>
                      <CardDescription>
                        Duration: {cert.duration_snapshot} &bull; Completed:{" "}
                        {formatDate(cert.completion_date)}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {cert.is_demonstration_template && (
                        <Alert variant="warning">
                          <AlertTriangle className="h-4 w-4 inline mr-2" />
                          <AlertDescription className="text-xs">
                            Generated with the demonstration certificate template
                            until official signatory/logo assets are uploaded.
                          </AlertDescription>
                        </Alert>
                      )}
                      <div className="flex flex-wrap gap-3">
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
          </TabsContent>

          {/* 5. PROFILE */}
          <TabsContent value="profile">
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
                      <AlertDescription>{profileMessage.text}</AlertDescription>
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
                    disabled={savingProfile}
                  >
                    {savingProfile ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      "Save Profile Changes"
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
