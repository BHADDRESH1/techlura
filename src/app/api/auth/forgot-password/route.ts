import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { classifySupabaseError } from "@/lib/supabase/errors";
import { getAppUrl } from "@/lib/url";
import { forgotPasswordSchema } from "@/lib/validation/schemas";

const GENERIC_SUCCESS_MESSAGE =
  "If an intern account exists for that email address, a password reset link has been sent. Please check your inbox and spam folder.";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Please enter a valid email address.",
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

    // Protect single-admin account from public intern password recovery requests
    const { data: profile, error: profileError } = await adminClient
      .from("profiles")
      .select("role")
      .eq("email", normalizedEmail)
      .maybeSingle();

    if (profileError) {
      const classified = classifySupabaseError(
        profileError,
        "auth/forgot-password:profile-check",
        "Unable to verify account details."
      );
      return NextResponse.json(
        { error: classified.message },
        { status: classified.status }
      );
    }

    if (!profile || profile.role === "admin") {
      return NextResponse.json({
        ok: true,
        message: GENERIC_SUCCESS_MESSAGE,
      });
    }

    const appUrl = getAppUrl(req);
    const { error } = await supabase.auth.resetPasswordForEmail(
      normalizedEmail,
      {
        redirectTo: `${appUrl}/auth/callback?next=/reset-password&type=recovery`,
      }
    );

    if (error) {
      const msg = error.message || "";
      if (
        error.status === 429 ||
        msg.toLowerCase().includes("rate limit") ||
        msg.toLowerCase().includes("too many")
      ) {
        return NextResponse.json(
          {
            error:
              "Too many password reset requests. Please wait a minute before requesting another email.",
          },
          { status: 429 }
        );
      }

      const classified = classifySupabaseError(
        error,
        "auth/forgot-password:resetPasswordForEmail",
        "Unable to send password reset email right now."
      );
      if (classified.isNetworkError) {
        return NextResponse.json(
          { error: classified.message },
          { status: 503 }
        );
      }
      return NextResponse.json(
        { error: classified.message },
        { status: classified.status }
      );
    }

    return NextResponse.json({
      ok: true,
      message: GENERIC_SUCCESS_MESSAGE,
    });
  } catch (err) {
    const classified = classifySupabaseError(
      err,
      "auth/forgot-password:unexpected",
      "Invalid password recovery request."
    );
    return NextResponse.json(
      { error: classified.message },
      { status: classified.isNetworkError ? 503 : 400 }
    );
  }
}
