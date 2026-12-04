import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { assertAdminApi, logAdminAction } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";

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

    if (body.type === "enquiry_status") {
      const { id, status } = body;
      if (!id || !["new", "reviewed", "resolved"].includes(status)) {
        return NextResponse.json(
          { error: "Invalid enquiry update." },
          { status: 400 }
        );
      }
      const { error } = await adminClient
        .from("contact_enquiries")
        .update({ status })
        .eq("id", id);

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      await logAdminAction(
        auth.userId,
        "enquiry_status_updated",
        "contact_enquiry",
        id,
        { status }
      );
      return NextResponse.json({ ok: true });
    }

    const { section_key, title, subtitle, body: contentBody, entries, is_published } =
      body;

    if (!section_key || !title) {
      return NextResponse.json(
        { error: "section_key and title are required." },
        { status: 400 }
      );
    }

    const sanitizedEntries = Array.isArray(entries)
      ? entries.map((entry: Record<string, unknown>) => {
          const cleanLink =
            typeof entry.link === "string" &&
            (entry.link.trim().startsWith("https://") ||
              entry.link.trim().startsWith("http://"))
              ? entry.link.trim()
              : undefined;
          return {
            ...entry,
            ...(cleanLink !== undefined ? { link: cleanLink } : { link: undefined }),
          };
        })
      : [];

    const { data, error } = await adminClient
      .from("website_content")
      .upsert(
        {
          section_key,
          title,
          subtitle: subtitle || null,
          body: contentBody || null,
          metadata: { entries: sanitizedEntries },
          is_published: typeof is_published === "boolean" ? is_published : true,
        },
        { onConflict: "section_key" }
      )
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await logAdminAction(
      auth.userId,
      "website_content_updated",
      "website_content",
      section_key
    );

    revalidateTag("website-content", { expire: 0 });
    return NextResponse.json({ content: data });
  } catch {
    return NextResponse.json(
      { error: "Invalid content payload." },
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
  const enquiryId = searchParams.get("enquiryId");
  if (!enquiryId) {
    return NextResponse.json(
      { error: "Enquiry ID is required." },
      { status: 400 }
    );
  }

  const { error } = await adminClient
    .from("contact_enquiries")
    .delete()
    .eq("id", enquiryId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await logAdminAction(
    auth.userId,
    "enquiry_deleted",
    "contact_enquiry",
    enquiryId
  );

  return NextResponse.json({ ok: true });
}
