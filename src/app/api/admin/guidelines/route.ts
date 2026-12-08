import { NextResponse } from "next/server";
import { assertAdminApi, logAdminAction } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCompanySettings } from "@/lib/data/public";
import { loadCompanyLogoBytes } from "@/lib/certificates/load-logo";
import { generateGuidelinePdf } from "@/lib/guidelines/generate-guideline-pdf";
import { sanitizeGuidelineHtml } from "@/lib/guidelines/sanitize";
import {
  guidelineInputSchema,
  sanitizeFilename,
  validateUploadFile,
} from "@/lib/validation/schemas";

export async function POST(req: Request) {
  const auth = await assertAdminApi();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const adminClient = createAdminClient();
  if (!adminClient) {
    return NextResponse.json(
      { error: "Database not configured." },
      { status: 503 }
    );
  }

  try {
    const contentType = req.headers.get("content-type") || "";
    let rawPayload: Record<string, unknown> = {};
    let uploadedPdf: File | null = null;
    let actionMode = "save";

    if (contentType.includes("multipart/form-data")) {
      const fd = await req.formData();
      rawPayload = JSON.parse(String(fd.get("payload") || "{}"));
      actionMode = String(fd.get("mode") || "save");
      const fileEntry = fd.get("pdf");
      if (fileEntry instanceof File && fileEntry.size > 0) {
        uploadedPdf = fileEntry;
      }
    } else {
      const body = await req.json();
      rawPayload = body;
      actionMode = String(body.mode || "save");
    }

    const parsed = guidelineInputSchema.safeParse(rawPayload);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message || "Invalid guideline payload.",
        },
        { status: 400 }
      );
    }

    const { data: program } = await adminClient
      .from("internship_programs")
      .select("id, title")
      .eq("id", parsed.data.program_id)
      .maybeSingle();

    if (!program) {
      return NextResponse.json(
        { error: "Selected internship program not found." },
        { status: 404 }
      );
    }

    const { data: existing } = await adminClient
      .from("program_guidelines")
      .select("*")
      .eq("program_id", program.id)
      .maybeSingle();

    const safeHtml = sanitizeGuidelineHtml(parsed.data.content_html);
    const nextVersion = existing ? existing.version + 1 : 1;
    let pdfPath: string | null = existing?.pdf_path ?? null;

    if (uploadedPdf) {
      const check = validateUploadFile(
        uploadedPdf.name,
        uploadedPdf.size,
        ["pdf"],
        25
      );
      if (!check.valid) {
        return NextResponse.json({ error: check.error }, { status: 400 });
      }
      const objectPath = `guidelines/${program.id}/v${nextVersion}-${Date.now()}-${sanitizeFilename(uploadedPdf.name)}`;
      const bytes = new Uint8Array(await uploadedPdf.arrayBuffer());

      const { error: upErr } = await adminClient.storage
        .from("task-pdfs")
        .upload(objectPath, bytes, {
          contentType: "application/pdf",
          upsert: true,
        });

      if (upErr) {
        return NextResponse.json(
          { error: "Failed to upload guidelines PDF." },
          { status: 500 }
        );
      }
      pdfPath = objectPath;
    } else if (actionMode === "generate_pdf") {
      if (!safeHtml.replace(/<[^>]+>/g, "").trim()) {
        return NextResponse.json(
          {
            error:
              "Enter guideline content in the editor before generating a PDF.",
          },
          { status: 400 }
        );
      }

      const settings = await getCompanySettings();
      const logoBytes = await loadCompanyLogoBytes(settings.company_logo_path);
      const pdfBytes = await generateGuidelinePdf({
        programTitle: program.title,
        title: parsed.data.title,
        contentHtml: safeHtml,
        version: nextVersion,
        updatedDate: new Date().toISOString().slice(0, 10),
        companyLogoBytes: logoBytes,
      });

      const objectPath = `guidelines/${program.id}/v${nextVersion}-${Date.now()}-guidelines.pdf`;
      const { error: upErr } = await adminClient.storage
        .from("task-pdfs")
        .upload(objectPath, pdfBytes, {
          contentType: "application/pdf",
          upsert: true,
        });

      if (upErr) {
        return NextResponse.json(
          { error: "Failed to store generated guidelines PDF." },
          { status: 500 }
        );
      }
      pdfPath = objectPath;
    }

    const { data: saved, error: saveErr } = await adminClient
      .from("program_guidelines")
      .upsert(
        {
          program_id: program.id,
          title: parsed.data.title,
          content_html: safeHtml,
          pdf_path: pdfPath,
          version: nextVersion,
          is_published: parsed.data.is_published,
          updated_by: auth.userId,
        },
        { onConflict: "program_id" }
      )
      .select("*")
      .single();

    if (saveErr || !saved) {
      return NextResponse.json(
        { error: saveErr?.message || "Failed to save guidelines." },
        { status: 500 }
      );
    }

    await logAdminAction(
      auth.userId,
      existing ? "guideline_updated" : "guideline_created",
      "program_guideline",
      saved.id,
      {
        program_id: program.id,
        version: saved.version,
        is_published: saved.is_published,
        source: uploadedPdf ? "uploaded_pdf" : actionMode,
      }
    );

    return NextResponse.json({ guideline: saved });
  } catch {
    return NextResponse.json(
      { error: "Invalid guidelines request payload." },
      { status: 400 }
    );
  }
}

export async function PATCH(req: Request) {
  const auth = await assertAdminApi();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const adminClient = createAdminClient();
  if (!adminClient) {
    return NextResponse.json(
      { error: "Database not configured." },
      { status: 503 }
    );
  }

  try {
    const { program_id, is_published } = await req.json();
    if (!program_id || typeof is_published !== "boolean") {
      return NextResponse.json(
        { error: "Program ID and publish state are required." },
        { status: 400 }
      );
    }

    const { data: existing } = await adminClient
      .from("program_guidelines")
      .select("id, pdf_path, version")
      .eq("program_id", program_id)
      .maybeSingle();

    if (!existing) {
      return NextResponse.json(
        { error: "Create or upload guidelines before publishing." },
        { status: 404 }
      );
    }

    if (is_published && !existing.pdf_path) {
      return NextResponse.json(
        {
          error:
            "Generate or upload a Guidelines PDF before publishing to interns.",
        },
        { status: 400 }
      );
    }

    const { data: updated, error } = await adminClient
      .from("program_guidelines")
      .update({
        is_published,
        updated_by: auth.userId,
      })
      .eq("program_id", program_id)
      .select("*")
      .single();

    if (error || !updated) {
      return NextResponse.json(
        { error: error?.message || "Failed to update publish state." },
        { status: 400 }
      );
    }

    await logAdminAction(
      auth.userId,
      is_published ? "guideline_published" : "guideline_unpublished",
      "program_guideline",
      updated.id,
      { program_id, version: updated.version }
    );

    return NextResponse.json({ guideline: updated });
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }
}
