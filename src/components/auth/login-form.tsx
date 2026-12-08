"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, LogIn } from "lucide-react";
import { z } from "zod";
import { loginSchema } from "@/lib/validation/schemas";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

type LoginValues = z.infer<typeof loginSchema>;

export function LoginForm({
  mode,
  nextPath = "/dashboard",
}: {
  mode: "intern" | "admin";
  nextPath?: string;
}) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginValues) => {
    setServerError(null);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });

      if (error || !data.user) {
        const msg = error?.message || "Invalid email or password.";
        if (msg.toLowerCase().includes("fetch")) {
          setServerError(
            "Unable to reach the authentication service from this network. Check your connection or firewall/proxy settings and retry."
          );
          return;
        }
        setServerError(msg);
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle();

      if (profileError || !profile) {
        await supabase.auth.signOut();
        setServerError(
          "Account profile could not be verified. Contact TECHLURA support."
        );
        return;
      }

      if (mode === "admin" && profile.role !== "admin") {
        await supabase.auth.signOut();
        setServerError(
          "Access denied. This portal is restricted to the TECHLURA administrator."
        );
        return;
      }

      if (mode === "intern" && profile.role === "admin") {
        await supabase.auth.signOut();
        setServerError(
          "Administrator accounts must sign in through the dedicated Admin Login page."
        );
        return;
      }

      router.push(mode === "admin" ? "/admin/dashboard" : nextPath);
      router.refresh();
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Authentication failed. Check configuration.";
      setServerError(
        msg.toLowerCase().includes("fetch")
          ? "Unable to reach the authentication service from this network. Check your connection or firewall/proxy settings and retry."
          : msg
      );
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {serverError && (
        <Alert variant="destructive">
          <AlertTitle>Sign In Failed</AlertTitle>
          <AlertDescription>{serverError}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="email">Email Address</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder={mode === "admin" ? "Administrator email" : "you@college.edu"}
          {...register("email")}
        />
        {errors.email && (
          <p className="text-xs text-red-600">{errors.email.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="password">Password</Label>
          {mode === "intern" && (
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-sky-700 hover:underline"
            >
              Forgot password?
            </Link>
          )}
        </div>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          {...register("password")}
        />
        {errors.password && (
          <p className="text-xs text-red-600">{errors.password.message}</p>
        )}
      </div>

      <Button
        type="submit"
        variant={mode === "admin" ? "default" : "primary"}
        size="lg"
        className="w-full"
        disabled={isSubmitting}
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Signing In...
          </>
        ) : (
          <>
            <LogIn className="h-4 w-4" />
            {mode === "admin" ? "Sign In to Admin Portal" : "Sign In"}
          </>
        )}
      </Button>

      {mode === "intern" && (
        <p className="text-center text-sm text-slate-600 pt-2">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="font-semibold text-sky-700 hover:underline"
          >
            Register as Intern
          </Link>
        </p>
      )}
    </form>
  );
}
