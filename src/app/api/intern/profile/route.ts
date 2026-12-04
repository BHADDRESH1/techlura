import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { internProfileUpdateSchema } from "@/lib/validation/schemas";

export async function PATCH(req: Request) {
  try {
    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Database is not configured." },
        { status: 503 }
      );
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = await req.json();
    const parsed = internProfileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid profile details." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("profiles")
      .update({
        full_name: parsed.data.full_name,
        phone: parsed.data.phone,
        college: parsed.data.college,
        degree: parsed.data.degree,
        department: parsed.data.department,
        academic_year: parsed.data.academic_year,
      })
      .eq("id", user.id)
      .eq("role", "intern")
      .select("*")
      .single();

    if (error) {
      return NextResponse.json(
        { error: error.message || "Failed to update profile." },
        { status: 500 }
      );
    }

    return NextResponse.json({ profile: data });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
