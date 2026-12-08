import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCompanySettings } from "@/lib/data/public";
import {
  isValidGithubRepoUrl,
  isValidLinkedinPostUrl,
  sanitizeFilename,
  validateUploadFile,
} from "@/lib/validation/schemas";

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const adminClient = createAdminClient();
    if (!supabase || !adminClient) {
      return NextResponse.json(
        { error: "Service not configured." },
        { status: 503 }
      );
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (!profile || profile.role !== "intern") {
      return NextResponse.json(
        { error: "Only intern accounts can submit work." },
        { status: 403 }
      );
    }

    const formData = await req.formData();
    const enrollmentId = String(formData.get("enrollment_id") || "");
    const taskId = String(formData.get("task_id") || "");
    const internNotes = String(formData.get("intern_notes") || "").trim();
    const githubRepoUrl = String(
      formData.get("github_repo_url") || ""
    ).trim();
    const linkedinPostUrl = String(
      formData.get("linkedin_post_url") || ""
    ).trim();
    const file = formData.get("file");

    if (!enrollmentId || !taskId || !(file instanceof File)) {
      return NextResponse.json(
        { error: "Enrollment, task, and submission file are required." },
        { status: 400 }
      );
    }

    if (githubRepoUrl && !isValidGithubRepoUrl(githubRepoUrl)) {
      return NextResponse.json(
        {
          error:
            "Enter a valid GitHub repository URL starting with https://github.com/<owner>/<repository>.",
        },
        { status: 400 }
      );
    }

    if (linkedinPostUrl && !isValidLinkedinPostUrl(linkedinPostUrl)) {
      return NextResponse.json(
        {
          error:
            "Enter a valid LinkedIn post URL (e.g., https://www.linkedin.com/posts/... or https://www.linkedin.com/feed/update/...).",
        },
        { status: 400 }
      );
    }

    // Verify approved enrollment belongs to this intern
    const { data: enrollment } = await adminClient
      .from("enrollments")
      .select("id, intern_id, program_id, status")
      .eq("id", enrollmentId)
      .eq("intern_id", user.id)
      .maybeSingle();

    if (!enrollment || enrollment.status !== "approved") {
      return NextResponse.json(
        {
          error:
            "Submissions are only allowed for approved internship enrollments.",
        },
        { status: 403 }
      );
    }

    const { data: task } = await adminClient
      .from("tasks")
      .select("id, program_id, is_active")
      .eq("id", taskId)
      .eq("program_id", enrollment.program_id)
      .maybeSingle();

    if (!task || !task.is_active) {
      return NextResponse.json(
        { error: "Task is not currently active for submissions." },
        { status: 403 }
      );
    }

    const { data: programFlags } = await adminClient
      .from("internship_programs")
      .select("github_required, linkedin_required")
      .eq("id", enrollment.program_id)
      .maybeSingle();

    if (programFlags?.github_required && !githubRepoUrl) {
      return NextResponse.json(
        {
          error:
            "A valid GitHub Repository URL is required for this internship program.",
        },
        { status: 400 }
      );
    }

    if (programFlags?.linkedin_required && !linkedinPostUrl) {
      return NextResponse.json(
        {
          error:
            "A valid LinkedIn Post URL is required for this internship program.",
        },
        { status: 400 }
      );
    }

    // Check existing submission status (block modification if already approved or rejected)
    const { data: existingSub } = await adminClient
      .from("submissions")
      .select("id, status")
      .eq("enrollment_id", enrollmentId)
      .eq("task_id", taskId)
      .maybeSingle();

    if (
      existingSub &&
      (existingSub.status === "under_review" ||
        existingSub.status === "approved" ||
        existingSub.status === "rejected")
    ) {
      return NextResponse.json(
        {
          error: `Submission is currently ${existingSub.status.replace("_", " ")} and cannot be modified.`,
        },
        { status: 409 }
      );
    }

    const settings = await getCompanySettings();
    const check = validateUploadFile(
      file.name,
      file.size,
      settings.allowed_submission_extensions,
      settings.max_submission_size_mb
    );

    if (!check.valid) {
      return NextResponse.json({ error: check.error }, { status: 400 });
    }

    const EXTENSION_MIME_MAP: Record<string, string> = {
      pdf: "application/pdf",
      zip: "application/zip",
      docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      doc: "application/msword",
      ppt: "application/vnd.ms-powerpoint",
      txt: "text/plain",
      csv: "text/csv",
      png: "image/png",
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      webp: "image/webp",
    };

    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    const resolvedContentType =
      file.type && file.type !== "application/octet-stream"
        ? file.type
        : EXTENSION_MIME_MAP[ext] || "application/octet-stream";

    const safeName = sanitizeFilename(file.name);
    const objectPath = `${user.id}/${enrollmentId}/${Date.now()}-${safeName}`;
    const bytes = new Uint8Array(await file.arrayBuffer());

    const { error: uploadError } = await adminClient.storage
      .from("intern-submissions")
      .upload(objectPath, bytes, {
        contentType: resolvedContentType,
        upsert: true,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: "Failed to upload submission file." },
        { status: 500 }
      );
    }

    const { data: saved, error: saveError } = await adminClient
      .from("submissions")
      .upsert(
        {
          intern_id: user.id,
          enrollment_id: enrollmentId,
          task_id: taskId,
          file_path: objectPath,
          file_name: file.name,
          file_size: file.size,
          intern_notes: internNotes || null,
          github_repo_url: githubRepoUrl || null,
          linkedin_post_url: linkedinPostUrl || null,
          status: "submitted",
          reviewed_at: null,
          reviewed_by: null,
          submitted_at: new Date().toISOString(),
        },
        { onConflict: "enrollment_id,task_id" }
      )
      .select("*")
      .single();

    if (saveError) {
      return NextResponse.json(
        { error: "Failed to record submission." },
        { status: 500 }
      );
    }

    return NextResponse.json({ submission: saved }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Invalid submission request." },
      { status: 400 }
    );
  }
}
