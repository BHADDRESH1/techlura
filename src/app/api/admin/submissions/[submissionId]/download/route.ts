import { NextResponse } from "next/server";
import { assertAdminApi } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ submissionId: string }> }
) {
  const auth = await assertAdminApi();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const adminClient = createAdminClient();
  if (!adminClient) {
    return NextResponse.json(
      { error: "Service not configured." },
      { status: 503 }
    );
  }

  const { submissionId } = await params;
  const { data: sub } = await adminClient
    .from("submissions")
    .select("file_path")
    .eq("id", submissionId)
    .maybeSingle();

  if (!sub?.file_path) {
    return NextResponse.json(
      { error: "Submission file not found." },
      { status: 404 }
    );
  }

  const { data: signed, error } = await adminClient.storage
    .from("intern-submissions")
    .createSignedUrl(sub.file_path, 120);

  if (error || !signed?.signedUrl) {
    return NextResponse.json(
      { error: "Failed to generate download link." },
      { status: 500 }
    );
  }

  return NextResponse.redirect(signed.signedUrl);
}
