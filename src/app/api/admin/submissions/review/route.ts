import { NextResponse } from "next/server";
import { assertAdminApi, logAdminAction } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { reviewSubmissionSchema } from "@/lib/validation/schemas";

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
    const body = await req.json();
    const parsed = reviewSubmissionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid review payload." },
        { status: 400 }
      );
    }

    const { data, error } = await adminClient
      .from("submissions")
      .update({
        status: parsed.data.status,
        admin_feedback: parsed.data.admin_feedback || null,
        reviewed_at: new Date().toISOString(),
        reviewed_by: auth.userId,
      })
      .eq("id", parsed.data.submission_id)
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message || "Submission not found." },
        { status: 404 }
      );
    }

    await logAdminAction(
      auth.userId,
      `submission_${parsed.data.status}`,
      "submission",
      data.id,
      {
        status: parsed.data.status,
        admin_feedback: parsed.data.admin_feedback || null,
      }
    );

    return NextResponse.json({ submission: data });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
