"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, CheckCircle2, KeyRound, Loader2 } from "lucide-react";
import { z } from "zod";
import { resetPasswordSchema } from "@/lib/validation/schemas";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

type ResetValues = z.infer<typeof resetPasswordSchema>;

export function ResetPasswordForm({
  hasServerSession,
}: {
  hasServerSession: boolean;
}) {
  const router = useRouter();
  const [sessionState, setSessionState] = useState<
    "ready" | "checking" | "invalid"
  >(hasServerSession ? "ready" : "checking");
  const [linkError, setLinkError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetValues>({
    resolver: zodResolver(resetPasswordSchema),
  });

  useEffect(() => {
    if (hasServerSession) return;

    const initRecoverySession = async () => {
      try {
        const supabase = createClient();
        const rawHash = window.location.hash;

        if (rawHash && rawHash.length > 1) {
          const hashParams = new URLSearchParams(rawHash.slice(1));
          const hashErr =
            hashParams.get("error_description") || hashParams.get("error");
          if (hashErr) {
            setLinkError(hashErr);
            setSessionState("invalid");
            return;
          }

          const accessToken = hashParams.get("access_token");
          const refreshToken = hashParams.get("refresh_token");
          if (accessToken && refreshToken) {
            const { error } = await supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken,
            });
            if (error) {
              setLinkError(error.message);
              setSessionState("invalid");
              return;
            }
            setSessionState("ready");
            return;
          }
        }

        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user) {
          setSessionState("ready");
        } else {
          setLinkError(
            "Your password reset link is invalid or has expired. Please request a new reset email."
          );
          setSessionState("invalid");
        }
      } catch {
        setLinkError(
          "Unable to verify your password reset session. Please request a new reset link."
        );
        setSessionState("invalid");
      }
    };

    void initRecoverySession();
  }, [hasServerSession]);

  const onSubmit = async (values: ResetValues) => {
    setServerError(null);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setSessionState("invalid");
        setLinkError(
          "Your recovery session has expired. Please request a new password reset email."
        );
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

      if (profile?.role === "admin") {
        await supabase.auth.signOut();
        setServerError(
          "Administrator password changes cannot be performed through the intern reset flow."
        );
        return;
      }

      const { error } = await supabase.auth.updateUser({
        password: values.password,
      });

      if (error) {
        setServerError(error.message || "Unable to update password.");
        return;
      }

      await supabase.auth.signOut();
      setSuccess(true);
      router.replace("/login?reset=success");
      router.refresh();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to reset password.";
      setServerError(
        msg.toLowerCase().includes("fetch")
          ? "Unable to reach the authentication service. Check your connection and try again."
          : msg
      );
    }
  };

  if (sessionState === "checking") {
    return (
      <div className="py-8 text-center space-y-3">
        <Loader2 className="h-8 w-8 animate-spin text-sky-600 mx-auto" />
        <p className="text-sm font-medium text-[#0B2545]">
          Validating password reset link...
        </p>
      </div>
    );
  }

  if (sessionState === "invalid") {
    return (
      <div className="space-y-4">
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4 inline mr-2" />
          <AlertTitle>Reset Link Expired or Invalid</AlertTitle>
          <AlertDescription className="mt-1">
            {linkError ||
              "This password reset link is invalid or has expired. Please request a new link."}
          </AlertDescription>
        </Alert>

        <div className="flex flex-col sm:flex-row gap-3">
          <Button asChild variant="primary" size="lg" className="w-full sm:flex-1">
            <Link href="/forgot-password">Request New Link</Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="w-full sm:flex-1">
            <Link href="/login">Return to Intern Login</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <Alert variant="success">
        <CheckCircle2 className="h-4 w-4 inline mr-2" />
        <AlertTitle>Password Updated</AlertTitle>
        <AlertDescription className="space-y-3 mt-1">
          <p>
            Your password has been updated successfully. Redirecting you to
            Intern Login...
          </p>
          <Button asChild variant="primary" size="sm">
            <Link href="/login">Continue to Intern Login</Link>
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {serverError && (
        <Alert variant="destructive">
          <AlertTitle>Password Reset Failed</AlertTitle>
          <AlertDescription>{serverError}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="password">New Password</Label>
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          placeholder="Min 8 chars (letters + numbers)"
          {...register("password")}
        />
        {errors.password && (
          <p className="text-xs text-red-600">{errors.password.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="confirm_password">Confirm New Password</Label>
        <Input
          id="confirm_password"
          type="password"
          autoComplete="new-password"
          placeholder="Re-enter your new password"
          {...register("confirm_password")}
        />
        {errors.confirm_password && (
          <p className="text-xs text-red-600">
            {errors.confirm_password.message}
          </p>
        )}
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        className="w-full"
        disabled={isSubmitting}
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Updating Password...
          </>
        ) : (
          <>
            <KeyRound className="h-4 w-4" />
            Update Password
          </>
        )}
      </Button>
    </form>
  );
}
