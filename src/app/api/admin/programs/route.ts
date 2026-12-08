import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { assertAdminApi, logAdminAction } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  programInputSchema,
  sanitizeFilename,
  validateUploadFile,
} from "@/lib/validation/schemas";
import { slugify } from "@/lib/utils";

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
    let payload: Record<string, unknown>;
    let thumbnailFile: File | null = null;

    if (contentType.includes("multipart/form-data")) {
      const fd = await req.formData();
      const rawJson = String(fd.get("payload") || "{}");
      payload = JSON.parse(rawJson);
      const fileEntry = fd.get("thumbnail");
      if (fileEntry instanceof File && fileEntry.size > 0) {
        thumbnailFile = fileEntry;
      }
    } else {
      payload = await req.json();
    }

    const parsed = programInputSchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid program data." },
        { status: 400 }
      );
    }

    let thumbnailPath: string | undefined;
    if (thumbnailFile) {
      const check = validateUploadFile(
        thumbnailFile.name,
        thumbnailFile.size,
        ["png", "jpg", "jpeg", "webp"],
        5
      );
      if (!check.valid) {
        return NextResponse.json({ error: check.error }, { status: 400 });
      }
      const path = `thumbnails/${Date.now()}-${sanitizeFilename(thumbnailFile.name)}`;
      const bytes = new Uint8Array(await thumbnailFile.arrayBuffer());
      const { error: upErr } = await adminClient.storage
        .from("public-assets")
        .upload(path, bytes, { contentType: thumbnailFile.type, upsert: true });
      if (upErr) {
        return NextResponse.json(
          { error: "Failed to upload thumbnail." },
          { status: 500 }
        );
      }
      thumbnailPath = path;
    }

    const programSlug = parsed.data.slug
      ? slugify(parsed.data.slug)
      : slugify(parsed.data.title);

    let programId = parsed.data.id;

    const clearThumbnail = Boolean(payload.clear_thumbnail);

    if (programId) {
      const updateObj: Record<string, unknown> = {
        title: parsed.data.title,
        slug: programSlug,
        domain: parsed.data.domain,
        description: parsed.data.description,
        skills: parsed.data.skills,
        github_required: parsed.data.github_required,
        linkedin_required: parsed.data.linkedin_required,
        is_published: parsed.data.is_published,
      };
      if (thumbnailPath) {
        updateObj.thumbnail_path = thumbnailPath;
      } else if (clearThumbnail) {
        updateObj.thumbnail_path = null;
      }

      const { error: updErr } = await adminClient
        .from("internship_programs")
        .update(updateObj)
        .eq("id", programId);

      if (updErr) {
        return NextResponse.json({ error: updErr.message }, { status: 400 });
      }
    } else {
      const { data: inserted, error: insErr } = await adminClient
        .from("internship_programs")
        .insert({
          title: parsed.data.title,
          slug: programSlug,
          domain: parsed.data.domain,
          description: parsed.data.description,
          skills: parsed.data.skills,
          github_required: parsed.data.github_required,
          linkedin_required: parsed.data.linkedin_required,
          is_published: parsed.data.is_published,
          thumbnail_path: thumbnailPath ?? null,
        })
        .select("id")
        .single();

      if (insErr || !inserted) {
        return NextResponse.json(
          { error: insErr?.message || "Failed to create program." },
          { status: 400 }
        );
      }
      programId = inserted.id;

      // Create an initial task stub for newly created programs
      await adminClient.from("tasks").insert({
        program_id: programId,
        title: `${parsed.data.title} – Practical Internship Project Task`,
        description: `Complete the practical deliverables for ${parsed.data.title} and upload your final work for review.`,
        is_active: true,
      });
    }

    // Sync durations cleanly (upsert/update kept durations and delete or deactivate removed ones)
    const keptIds = new Set(
      parsed.data.durations.map((d) => d.id).filter((id): id is string => Boolean(id))
    );
    const { data: existingDurations } = await adminClient
      .from("program_durations")
      .select("id")
      .eq("program_id", programId);

    for (const existingDur of existingDurations || []) {
      if (!keptIds.has(existingDur.id)) {
        const { error: delErr } = await adminClient
          .from("program_durations")
          .delete()
          .eq("id", existingDur.id);
        if (delErr) {
          // If referenced by an enrollment, deactivate instead of failing
          await adminClient
            .from("program_durations")
            .update({ is_active: false })
            .eq("id", existingDur.id);
        }
      }
    }

    for (const dur of parsed.data.durations) {
      if (dur.id) {
        await adminClient
          .from("program_durations")
          .update({
            duration_label: dur.duration_label,
            fee: dur.fee,
            sort_order: dur.sort_order,
            is_active: dur.is_active,
          })
          .eq("id", dur.id)
          .eq("program_id", programId);
      } else {
        await adminClient.from("program_durations").upsert(
          {
            program_id: programId,
            duration_label: dur.duration_label,
            fee: dur.fee,
            sort_order: dur.sort_order,
            is_active: dur.is_active,
          },
          { onConflict: "program_id,duration_label" }
        );
      }
    }

    await logAdminAction(
      auth.userId,
      parsed.data.id ? "program_updated" : "program_created",
      "internship_program",
      programId || null,
      { title: parsed.data.title, is_published: parsed.data.is_published }
    );

    revalidateTag("programs", { expire: 0 });
    return NextResponse.json({ ok: true, programId });
  } catch {
    return NextResponse.json(
      { error: "Invalid program payload." },
      { status: 400 }
    );
  }
}

export async function DELETE(req: Request) {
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

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json(
      { error: "Program ID is required." },
      { status: 400 }
    );
  }

  const { error } = await adminClient
    .from("internship_programs")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json(
      {
        error:
          "Cannot delete a program that already has intern enrollments. Unpublish it instead.",
      },
      { status: 409 }
    );
  }

  await logAdminAction(
    auth.userId,
    "program_deleted",
    "internship_program",
    id
  );

  revalidateTag("programs", { expire: 0 });
  return NextResponse.json({ ok: true });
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
    const { id, is_published } = await req.json();
    if (!id || typeof is_published !== "boolean") {
      return NextResponse.json(
        { error: "Program ID and publish state are required." },
        { status: 400 }
      );
    }

    const { error } = await adminClient
      .from("internship_programs")
      .update({ is_published })
      .eq("id", id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    await logAdminAction(
      auth.userId,
      is_published ? "program_published" : "program_unpublished",
      "internship_program",
      id
    );

    revalidateTag("programs", { expire: 0 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }
}
