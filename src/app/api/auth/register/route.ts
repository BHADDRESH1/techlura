import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { classifySupabaseError } from "@/lib/supabase/errors";
import { internRegistrationSchema } from "@/lib/validation/schemas";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = internRegistrationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Please check your registration details.",
        },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const adminClient = createAdminClient();
    if (!supabase || !adminClient) {
      return NextResponse.json(
        {
          error:
            "Authentication service is not configured yet. Configure Supabase environment variables first.",
        },
        { status: 503 }
      );
    }

    const normalizedEmail = parsed.data.email.trim().toLowerCase();

    // 1. Prevent duplicate accounts using the same email
    const { data: existingProfile, error: existingError } = await adminClient
      .from("profiles")
      .select("id")
      .eq("email", normalizedEmail)
      .maybeSingle();

    if (existingError) {
      const classified = classifySupabaseError(
        existingError,
        "auth/register:check-existing",
        "Failed to check existing account records."
      );
      return NextResponse.json(
        { error: classified.message },
        { status: classified.status }
      );
    }

    if (existingProfile) {
      return NextResponse.json(
        {
          error:
            "An account with this email address already exists. Please sign in instead.",
        },
        { status: 409 }
      );
    }

    // 2. Register user in Supabase Auth (handle_new_user trigger assigns role = 'intern')
    const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "")
      .trim()
      .replace(/\/+$/, "");

    const { data, error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password: parsed.data.password,
      options: {
        ...(appUrl ? { emailRedirectTo: `${appUrl}/login` } : {}),
        data: {
          full_name: parsed.data.full_name,
          phone: parsed.data.phone,
          college: parsed.data.college,
          degree: parsed.data.degree,
          department: parsed.data.department,
          academic_year: parsed.data.academic_year,
        },
      },
    });

    if (error) {
      const classified = classifySupabaseError(
        error,
        "auth/register:signUp",
        "Unable to register intern account."
      );
      return NextResponse.json(
        { error: classified.message },
        { status: classified.status }
      );
    }

    // Supabase returns an empty identities array when email confirmation is enabled for an existing auth user
    if (
      data.user &&
      Array.isArray(data.user.identities) &&
      data.user.identities.length === 0
    ) {
      return NextResponse.json(
        {
          error:
            "An account with this email address already exists. Please sign in instead.",
        },
        { status: 409 }
      );
    }

    // 3. Ensure profile row exists with role = 'intern' (never 'admin')
    if (data.user) {
      const { error: profileError } = await adminClient.from("profiles").upsert(
        {
          id: data.user.id,
          full_name: parsed.data.full_name,
          email: normalizedEmail,
          phone: parsed.data.phone,
          college: parsed.data.college,
          degree: parsed.data.degree,
          department: parsed.data.department,
          academic_year: parsed.data.academic_year,
          role: "intern",
        },
        { onConflict: "id" }
      );

      if (profileError) {
        const classified = classifySupabaseError(
          profileError,
          "auth/register:profile-upsert",
          "Account was authenticated, but profile creation failed."
        );
        return NextResponse.json(
          { error: classified.message },
          { status: classified.status }
        );
      }
    }

    return NextResponse.json(
      {
        ok: true,
        needsEmailConfirmation: !data.session,
      },
      { status: 201 }
    );
  } catch (err) {
    const classified = classifySupabaseError(
      err,
      "auth/register:unexpected",
      "Invalid registration request."
    );
    return NextResponse.json(
      { error: classified.message },
      { status: classified.isNetworkError ? 503 : 400 }
    );
  }
}
