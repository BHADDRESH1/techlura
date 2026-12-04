import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { classifySupabaseError } from "@/lib/supabase/errors";
import { createEnrollmentSchema } from "@/lib/validation/schemas";

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Supabase is not configured." },
        { status: 503 }
      );
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Please log in as an intern to enroll." },
        { status: 401 }
      );
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("id, role")
      .eq("id", user.id)
      .maybeSingle();

    if (!profile || profile.role !== "intern") {
      return NextResponse.json(
        { error: "Only intern accounts can enroll in internship programs." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = createEnrollmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid enrollment data." },
        { status: 400 }
      );
    }

    // Verify published program & active duration from database (never trust client price)
    const { data: program } = await supabase
      .from("internship_programs")
      .select("id, title, is_published")
      .eq("id", parsed.data.program_id)
      .eq("is_published", true)
      .maybeSingle();

    if (!program) {
      return NextResponse.json(
        { error: "Selected internship program is not available." },
        { status: 404 }
      );
    }

    const { data: duration } = await supabase
      .from("program_durations")
      .select("id, program_id, duration_label, fee, is_active")
      .eq("id", parsed.data.duration_id)
      .eq("program_id", program.id)
      .eq("is_active", true)
      .maybeSingle();

    if (!duration) {
      return NextResponse.json(
        { error: "Selected duration option is not available." },
        { status: 404 }
      );
    }

    // Prevent duplicate pending or approved enrollment for same program
    const { data: existing } = await supabase
      .from("enrollments")
      .select("id, status")
      .eq("intern_id", user.id)
      .eq("program_id", program.id)
      .in("status", ["pending_verification", "approved"])
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        {
          error:
            existing.status === "approved"
              ? "You are already approved for this program. View it in your Intern Dashboard."
              : "You already have a pending enrollment request for this program. Check your Intern Dashboard for UPI payment details.",
        },
        { status: 409 }
      );
    }

    const { data: created, error: insertError } = await supabase
      .from("enrollments")
      .insert({
        intern_id: user.id,
        program_id: program.id,
        duration_id: duration.id,
        fee_snapshot: duration.fee,
        duration_snapshot: duration.duration_label,
        status: "pending_verification",
      })
      .select("*")
      .single();

    if (insertError) {
      const classified = classifySupabaseError(
        insertError,
        "intern/enroll",
        "Failed to create enrollment."
      );
      return NextResponse.json(
        { error: classified.message },
        { status: classified.status }
      );
    }

    return NextResponse.json({ enrollment: created }, { status: 201 });
  } catch (err) {
    const classified = classifySupabaseError(
      err,
      "intern/enroll:unexpected",
      "Invalid enrollment request."
    );
    return NextResponse.json(
      { error: classified.message },
      { status: classified.isNetworkError ? 503 : 400 }
    );
  }
}
