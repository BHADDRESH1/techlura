import { createServerClient, type CookieOptions } from "@supabase/ssr";
import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabasePublicEnv } from "@/lib/supabase/env";
import { getAppUrl, sanitizeNextPath } from "@/lib/url";

const VALID_OTP_TYPES = new Set<EmailOtpType>([
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
]);

function mapFriendlyAuthError(rawError: string): {
  reason: string;
  message: string;
} {
  const lower = rawError.toLowerCase();
  if (lower.includes("code verifier") || lower.includes("code_verifier")) {
    return {
      reason: "pkce_cross_device",
      message:
        "This confirmation link was opened on a different browser or mobile app from the one used to request it. Please try signing in directly, or request a fresh link from this browser.",
    };
  }
  if (lower.includes("expired") || lower.includes("otp_expired")) {
    return {
      reason: "expired",
      message:
        "This verification or password reset link has expired. Request a new link and open it promptly.",
    };
  }
  if (lower.includes("already") || lower.includes("used")) {
    return {
      reason: "already_used",
      message:
        "This link has already been used. Try signing in with your email and password.",
    };
  }
  return {
    reason: "invalid",
    message:
      rawError ||
      "This verification or recovery link is invalid or has expired.",
  };
}

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const origin = getAppUrl(request);

  const code = requestUrl.searchParams.get("code");
  const tokenHash = requestUrl.searchParams.get("token_hash");
  const typeParam = requestUrl.searchParams.get("type");
  const errorParam = requestUrl.searchParams.get("error");
  const errorCode = requestUrl.searchParams.get("error_code");
  const errorDescription = requestUrl.searchParams.get("error_description");

  const isRecovery = typeParam === "recovery";
  const nextPath = sanitizeNextPath(
    requestUrl.searchParams.get("next"),
    isRecovery ? "/reset-password" : "/auth/verified?status=success"
  );

  if (errorParam || errorDescription) {
    const mapped = mapFriendlyAuthError(
      errorDescription || errorCode || errorParam || ""
    );
    const errTarget = new URL("/auth/verified", origin);
    errTarget.searchParams.set("status", "error");
    errTarget.searchParams.set("reason", mapped.reason);
    if (typeParam) errTarget.searchParams.set("type", typeParam);
    errTarget.searchParams.set("message", mapped.message);
    return NextResponse.redirect(errTarget);
  }

  const { url, anonKey, isConfigured } = getSupabasePublicEnv();
  if (!isConfigured) {
    const errTarget = new URL("/auth/verified", origin);
    errTarget.searchParams.set("status", "error");
    errTarget.searchParams.set(
      "message",
      "Authentication service is not configured."
    );
    return NextResponse.redirect(errTarget);
  }

  const pendingCookies: {
    name: string;
    value: string;
    options: CookieOptions;
  }[] = [];

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const cookie of cookiesToSet) {
          pendingCookies.push(cookie);
        }
      },
    },
  });

  const redirectWithCookies = (targetUrl: URL) => {
    const res = NextResponse.redirect(targetUrl);
    for (const { name, value, options } of pendingCookies) {
      res.cookies.set(name, value, options);
    }
    return res;
  };

  if (tokenHash && typeParam && VALID_OTP_TYPES.has(typeParam as EmailOtpType)) {
    const { error } = await supabase.auth.verifyOtp({
      type: typeParam as EmailOtpType,
      token_hash: tokenHash,
    });

    if (error) {
      const mapped = mapFriendlyAuthError(error.message);
      const errTarget = new URL("/auth/verified", origin);
      errTarget.searchParams.set("status", "error");
      errTarget.searchParams.set("reason", mapped.reason);
      errTarget.searchParams.set("type", typeParam);
      errTarget.searchParams.set("message", mapped.message);
      return redirectWithCookies(errTarget);
    }

    const successTarget = new URL(
      isRecovery ? "/reset-password" : nextPath,
      origin
    );
    if (!isRecovery && successTarget.pathname === "/auth/verified") {
      successTarget.searchParams.set("status", "success");
      successTarget.searchParams.set("type", typeParam);
    }
    return redirectWithCookies(successTarget);
  }

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      const mapped = mapFriendlyAuthError(error.message);
      const errTarget = new URL("/auth/verified", origin);
      errTarget.searchParams.set("status", "error");
      errTarget.searchParams.set("reason", mapped.reason);
      if (typeParam) errTarget.searchParams.set("type", typeParam);
      errTarget.searchParams.set("message", mapped.message);
      return redirectWithCookies(errTarget);
    }

    const successTarget = new URL(nextPath, origin);
    if (successTarget.pathname === "/auth/verified") {
      successTarget.searchParams.set("status", "success");
      if (typeParam) successTarget.searchParams.set("type", typeParam);
    }
    return redirectWithCookies(successTarget);
  }

  // Fallback for hash-fragment redirects (#access_token=... or #error=...)
  const fallbackTarget = new URL("/auth/verified", origin);
  fallbackTarget.searchParams.set("status", "checking");
  if (typeParam) fallbackTarget.searchParams.set("type", typeParam);
  return NextResponse.redirect(fallbackTarget);
}
