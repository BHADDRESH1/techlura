import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ programId: string }> }
) {
  const { programId } = await params;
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

  const { data: guideline } = await adminClient
    .from("program_guidelines")
    .select("*")
    .eq("program_id", programId)
    .maybeSingle();

  if (!guideline || !guideline.pdf_path) {
    return NextResponse.json(
      { error: "Guidelines PDF has not been published for this program yet." },
      { status: 404 }
    );
  }

  if (profile?.role !== "admin") {
    if (!guideline.is_published) {
      return NextResponse.json(
        { error: "Guidelines are not currently published for interns." },
        { status: 403 }
      );
    }

    const { data: enrollment } = await adminClient
      .from("enrollments")
      .select("id")
      .eq("intern_id", user.id)
      .eq("program_id", programId)
      .eq("status", "approved")
      .maybeSingle();

    if (!enrollment) {
      return NextResponse.json(
        {
          error:
            "Guidelines PDF is locked until your enrollment payment is verified and approved.",
        },
        { status: 403 }
      );
    }
  }

  const { data: signed, error: signError } = await adminClient.storage
    .from("task-pdfs")
    .createSignedUrl(guideline.pdf_path, 120);

  if (signError || !signed?.signedUrl) {
    return NextResponse.json(
      { error: "Failed to generate secure guidelines download link." },
      { status: 500 }
    );
  }

  return NextResponse.redirect(signed.signedUrl);
}
