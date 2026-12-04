import { NextResponse } from "next/server";
import { assertAdminApi, logAdminAction } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  sanitizeFilename,
  taskInputSchema,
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
    const fd = await req.formData();
    const rawPayload = JSON.parse(String(fd.get("payload") || "{}"));
    const parsed = taskInputSchema.safeParse(rawPayload);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid task data." },
        { status: 400 }
      );
    }

    let pdfPath: string | undefined;
    const pdfFile = fd.get("pdf");
    if (pdfFile instanceof File && pdfFile.size > 0) {
      const check = validateUploadFile(pdfFile.name, pdfFile.size, ["pdf"], 20);
      if (!check.valid) {
        return NextResponse.json({ error: check.error }, { status: 400 });
      }
      const objectPath = `${parsed.data.program_id}/${Date.now()}-${sanitizeFilename(pdfFile.name)}`;
      const bytes = new Uint8Array(await pdfFile.arrayBuffer());
      const { error: upErr } = await adminClient.storage
        .from("task-pdfs")
        .upload(objectPath, bytes, {
          contentType: "application/pdf",
          upsert: true,
        });
      if (upErr) {
        return NextResponse.json(
          { error: "Failed to upload task PDF." },
          { status: 500 }
        );
      }
      pdfPath = objectPath;
    }

    const deadlineValue = parsed.data.deadline
      ? new Date(parsed.data.deadline).toISOString()
      : null;

    let savedId = parsed.data.id;
    if (savedId) {
      const updateObj: Record<string, unknown> = {
        program_id: parsed.data.program_id,
        title: parsed.data.title,
        description: parsed.data.description,
        deadline: deadlineValue,
        is_active: parsed.data.is_active,
      };
      if (pdfPath) updateObj.pdf_path = pdfPath;

      const { error: updErr } = await adminClient
        .from("tasks")
        .update(updateObj)
        .eq("id", savedId);

      if (updErr) {
        return NextResponse.json({ error: updErr.message }, { status: 400 });
      }
    } else {
      const { data: inserted, error: insErr } = await adminClient
        .from("tasks")
        .insert({
          program_id: parsed.data.program_id,
          title: parsed.data.title,
          description: parsed.data.description,
          deadline: deadlineValue,
          is_active: parsed.data.is_active,
          pdf_path: pdfPath ?? null,
        })
        .select("id")
        .single();

      if (insErr || !inserted) {
        return NextResponse.json(
          { error: insErr?.message || "Failed to save task." },
          { status: 400 }
        );
      }
      savedId = inserted.id;
    }

    await logAdminAction(
      auth.userId,
      parsed.data.id ? "task_updated" : "task_created",
      "task",
      savedId || null,
      {
        program_id: parsed.data.program_id,
        title: parsed.data.title,
        is_active: parsed.data.is_active,
        pdf_replaced: Boolean(pdfPath),
      }
    );

    return NextResponse.json({ ok: true, taskId: savedId });
  } catch {
    return NextResponse.json(
      { error: "Invalid task payload." },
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
      { error: "Task ID is required." },
      { status: 400 }
    );
  }

  const { data: subs } = await adminClient
    .from("submissions")
    .select("id")
    .eq("task_id", id)
    .limit(1);

  if (subs && subs.length > 0) {
    return NextResponse.json(
      {
        error:
          "Cannot delete a task that already has intern submissions. Disable task access instead.",
      },
      { status: 409 }
    );
  }

  const { error } = await adminClient.from("tasks").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await logAdminAction(auth.userId, "task_deleted", "task", id);

  return NextResponse.json({ ok: true });
}
