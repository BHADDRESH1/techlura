import { NextResponse } from "next/server";
import { assertAdminApi, logAdminAction } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { verifyEnrollmentSchema } from "@/lib/validation/schemas";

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
    const parsed = verifyEnrollmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input." },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const { data, error } = await adminClient
      .from("enrollments")
      .update({
        status: parsed.data.status,
        admin_remarks: parsed.data.admin_remarks || null,
        verified_at:
          parsed.data.status === "pending_verification" ? null : now,
        verified_by:
          parsed.data.status === "pending_verification" ? null : auth.userId,
      })
      .eq("id", parsed.data.enrollment_id)
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message || "Enrollment not found." },
        { status: 404 }
      );
    }

    await logAdminAction(
      auth.userId,
      `enrollment_${parsed.data.status}`,
      "enrollment",
      data.id,
      {
        status: parsed.data.status,
        admin_remarks: parsed.data.admin_remarks || null,
      }
    );

    return NextResponse.json({ enrollment: data });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
