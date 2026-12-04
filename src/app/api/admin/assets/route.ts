import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { assertAdminApi, logAdminAction } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { sanitizeFilename, validateUploadFile } from "@/lib/validation/schemas";

const SINGLE_ASSET_FIELDS = new Set([
  "company_logo_path",
  "udyam_certificate_path",
  "company_profile_pdf_path",
  "founder_photo_path",
  "upi_qr_path",
  "certificate_template_path",
]);

const ARRAY_ASSET_FIELDS = new Set([
  "company_certificates_paths",
  "team_photos_paths",
]);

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
    const field = String(fd.get("field") || "");
    const file = fd.get("file");

    if (
      (!SINGLE_ASSET_FIELDS.has(field) && !ARRAY_ASSET_FIELDS.has(field)) ||
      !(file instanceof File)
    ) {
      return NextResponse.json(
        { error: "Valid asset field and file are required." },
        { status: 400 }
      );
    }

    const isPdfAllowed =
      field === "udyam_certificate_path" ||
      field === "company_certificates_paths" ||
      field === "company_profile_pdf_path" ||
      field === "certificate_template_path";

    const allowedExts = isPdfAllowed
      ? ["pdf", "png", "jpg", "jpeg", "webp"]
      : ["png", "jpg", "jpeg", "webp", "svg"];

    const check = validateUploadFile(file.name, file.size, allowedExts, 15);
    if (!check.valid) {
      return NextResponse.json({ error: check.error }, { status: 400 });
    }

    const objectPath = `company/${field}/${Date.now()}-${sanitizeFilename(file.name)}`;
    const bytes = new Uint8Array(await file.arrayBuffer());

    const { error: uploadErr } = await adminClient.storage
      .from("public-assets")
      .upload(objectPath, bytes, {
        contentType: file.type || "application/octet-stream",
        upsert: true,
      });

    if (uploadErr) {
      return NextResponse.json(
        { error: "Failed to upload asset file." },
        { status: 500 }
      );
    }

    if (SINGLE_ASSET_FIELDS.has(field)) {
      const { error: updErr } = await adminClient
        .from("company_settings")
        .update({ [field]: objectPath })
        .eq("id", "default");
      if (updErr) {
        return NextResponse.json({ error: updErr.message }, { status: 500 });
      }
    } else {
      const { data: current } = await adminClient
        .from("company_settings")
        .select(field)
        .eq("id", "default")
        .single();

      const existingArr =
        ((current as Record<string, unknown> | null)?.[field] as
          | string[]
          | undefined) ?? [];

      const { error: updErr } = await adminClient
        .from("company_settings")
        .update({ [field]: [...existingArr, objectPath] })
        .eq("id", "default");

      if (updErr) {
        return NextResponse.json({ error: updErr.message }, { status: 500 });
      }
    }

    await logAdminAction(
      auth.userId,
      "company_asset_uploaded",
      "company_settings",
      field,
      { path: objectPath }
    );

    revalidateTag("company-settings", { expire: 0 });
    return NextResponse.json({ ok: true, path: objectPath });
  } catch {
    return NextResponse.json(
      { error: "Invalid asset upload payload." },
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

  try {
    const { field, path } = await req.json();
    let pathToDelete: string | null = null;

    if (SINGLE_ASSET_FIELDS.has(field)) {
      const { data: current } = await adminClient
        .from("company_settings")
        .select(field)
        .eq("id", "default")
        .single();
      pathToDelete =
        ((current as Record<string, unknown> | null)?.[field] as
          | string
          | null) ?? null;

      await adminClient
        .from("company_settings")
        .update({ [field]: null })
        .eq("id", "default");
    } else if (ARRAY_ASSET_FIELDS.has(field) && typeof path === "string") {
      pathToDelete = path;
      const { data: current } = await adminClient
        .from("company_settings")
        .select(field)
        .eq("id", "default")
        .single();

      const existingArr =
        ((current as Record<string, unknown> | null)?.[field] as
          | string[]
          | undefined) ?? [];

      await adminClient
        .from("company_settings")
        .update({ [field]: existingArr.filter((item) => item !== path) })
        .eq("id", "default");
    } else {
      return NextResponse.json(
        { error: "Invalid asset field." },
        { status: 400 }
      );
    }

    if (pathToDelete) {
      await adminClient.storage.from("public-assets").remove([pathToDelete]);
    }

    await logAdminAction(
      auth.userId,
      "company_asset_removed",
      "company_settings",
      field,
      { path: path || null }
    );

    revalidateTag("company-settings", { expire: 0 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }
}
