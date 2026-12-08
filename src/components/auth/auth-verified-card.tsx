"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  MailCheck,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface AuthVerifiedCardProps {
  initialStatus: "success" | "error" | "checking";
  initialType?: string | null;
  initialMessage?: string | null;
  initialReason?: string | null;
}

export function AuthVerifiedCard({
  initialStatus,
  initialType,
  initialMessage,
  initialReason,
}: AuthVerifiedCardProps) {
  const router = useRouter();
  const [status, setStatus] = useState<"success" | "error" | "checking">(
    initialStatus
  );
  const [message, setMessage] = useState<string | null>(initialMessage ?? null);
  const [authType, setAuthType] = useState<string | null>(initialType ?? null);

  useEffect(() => {
    const processHash = async () => {
      const rawHash = window.location.hash;
      if (!rawHash || rawHash.length <= 1) {
        if (initialStatus === "checking") {
          await Promise.resolve();
          setStatus("error");
          setMessage(
            "No verification token was found in this link. Request a fresh verification or password reset email."
          );
        }
        return;
      }

      const hashParams = new URLSearchParams(rawHash.slice(1));
      const hashError =
        hashParams.get("error_description") || hashParams.get("error");
      const accessToken = hashParams.get("access_token");
      const refreshToken = hashParams.get("refresh_token");
      const hashType = hashParams.get("type");

      if (hashError) {
        await Promise.resolve();
        setStatus("error");
        setMessage(hashError);
        return;
      }

      if (accessToken && refreshToken) {
        try {
          const supabase = createClient();
          const { error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
          if (error) {
            setStatus("error");
            setMessage(error.message);
            return;
          }
          if (hashType === "recovery") {
            router.replace("/reset-password");
            return;
          }
          setAuthType(hashType || "signup");
          setStatus("success");
        } catch {
          setStatus("error");
          setMessage("Unable to verify this link. Please try signing in.");
        }
      } else if (initialStatus === "checking") {
        await Promise.resolve();
        setStatus("error");
        setMessage("Verification link appears incomplete or expired.");
      }
    };

    void processHash();
  }, [router, initialStatus]);

  if (status === "checking") {
    return (
      <div className="py-8 text-center space-y-3">
        <Loader2 className="h-8 w-8 animate-spin text-sky-600 mx-auto" />
        <p className="text-sm font-medium text-[#0B2545]">
          Verifying your email link...
        </p>
      </div>
    );
  }

  if (status === "success") {
    return (
      <div className="space-y-5">
        <Alert variant="success">
          <CheckCircle2 className="h-4 w-4 inline mr-2" />
          <AlertTitle>Email Verified Successfully</AlertTitle>
          <AlertDescription className="mt-1">
            {authType === "recovery"
              ? "Your identity has been verified. You can now set a new password."
              : "Your email address has been confirmed and your TECHLURA intern account is active."}
          </AlertDescription>
        </Alert>

        <div className="rounded-xl border border-sky-100 bg-sky-50/50 p-4 text-xs text-slate-600 flex items-start gap-2.5">
          <MailCheck className="h-4 w-4 text-sky-700 mt-0.5 shrink-0" />
          <span>
            You can now sign in to your Intern Portal to enroll in programs,
            download task PDFs, and track project verification.
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <Button asChild variant="primary" size="lg" className="w-full sm:flex-1">
            <Link href="/login">
              Return to Intern Login
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="w-full sm:flex-1">
            <Link href="/dashboard">Open Dashboard</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4 inline mr-2" />
        <AlertTitle>Verification Link Issue</AlertTitle>
        <AlertDescription className="mt-1">
          {message ||
            "This email verification or password reset link is invalid, expired, or has already been used."}
        </AlertDescription>
      </Alert>

      {initialReason === "pkce_cross_device" && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900">
          Tip: If you registered on another browser or device, Supabase may
          already allow signing in directly, or you can request a fresh link on
          this device.
        </div>
      )}

      <div className="flex flex-col gap-2.5">
        <Button asChild variant="primary" size="lg" className="w-full">
          <Link href="/login">
            Return to Intern Login
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <Button asChild variant="outline" size="default" className="w-full">
            <Link href="/forgot-password">Reset Password</Link>
          </Button>
          <Button asChild variant="outline" size="default" className="w-full">
            <Link href="/register">Intern Registration</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
