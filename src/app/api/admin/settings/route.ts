import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { assertAdminApi, logAdminAction } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { companySettingsUpdateSchema } from "@/lib/validation/schemas";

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
    const body = await req.json();
    const parsed = companySettingsUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid settings." },
        { status: 400 }
      );
    }

    const socialLinks = parsed.data.social_links;

    const updatePayload: Record<string, unknown> = {
      google_form_url: parsed.data.google_form_url || null,
      upi_id: parsed.data.upi_id || null,
      upi_instructions: parsed.data.upi_instructions || null,
      authorized_signatory_name: parsed.data.authorized_signatory_name || null,
      authorized_signatory_title:
        parsed.data.authorized_signatory_title || null,
      contact_email: parsed.data.contact_email || null,
      contact_phone: parsed.data.contact_phone || null,
      street_address: parsed.data.street_address || null,
      website_url: parsed.data.website_url || null,
      allowed_submission_extensions: parsed.data.allowed_submission_extensions,
      max_submission_size_mb: parsed.data.max_submission_size_mb,
    };

    if (socialLinks) {
      updatePayload.social_links = socialLinks;
    }

    const { data, error } = await adminClient
      .from("company_settings")
      .update(updatePayload)
      .eq("id", "default")
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await logAdminAction(
      auth.userId,
      "company_settings_updated",
      "company_settings",
      "default"
    );

    revalidateTag("company-settings", { expire: 0 });
    return NextResponse.json({ settings: data });
  } catch {
    return NextResponse.json(
      { error: "Invalid settings payload." },
      { status: 400 }
    );
  }
}
