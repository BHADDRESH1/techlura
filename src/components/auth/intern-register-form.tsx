"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, UserPlus } from "lucide-react";
import { z } from "zod";
import { internRegistrationSchema } from "@/lib/validation/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

type RegisterValues = z.infer<typeof internRegistrationSchema>;

export function InternRegisterForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{
    needsEmailConfirmation: boolean;
  } | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(internRegistrationSchema),
    defaultValues: {
      academic_year: "3rd Year",
    },
  });

  const onSubmit = async (values: RegisterValues) => {
    setServerError(null);
    setSuccessInfo(null);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error || "Unable to complete registration.");
        return;
      }

      if (data.needsEmailConfirmation) {
        setSuccessInfo({ needsEmailConfirmation: true });
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setServerError("Network error while creating account.");
    }
  };

  if (successInfo) {
    return (
      <Alert variant="success">
        <CheckCircle2 className="h-4 w-4 inline mr-2" />
        <AlertTitle>Registration Successful</AlertTitle>
        <AlertDescription className="space-y-3 mt-1">
          <p>
            Your intern account has been created. Please check your email inbox
            to confirm your email address, then log in to access your Intern
            Dashboard and enroll in internship programs.
          </p>
          <Button asChild size="sm" variant="primary">
            <Link href="/login">Proceed to Intern Login</Link>
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {serverError && (
        <Alert variant="destructive">
          <AlertTitle>Registration Error</AlertTitle>
          <AlertDescription>{serverError}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="full_name">Full Name *</Label>
          <Input
            id="full_name"
            placeholder="Student full name"
            {...register("full_name")}
          />
          {errors.full_name && (
            <p className="text-xs text-red-600">{errors.full_name.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="email">Email Address *</Label>
          <Input
            id="email"
            type="email"
            placeholder="student@college.edu"
            {...register("email")}
          />
          {errors.email && (
            <p className="text-xs text-red-600">{errors.email.message}</p>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="phone">Phone Number *</Label>
          <Input
            id="phone"
            placeholder="+91 98765 43210"
            {...register("phone")}
          />
          {errors.phone && (
            <p className="text-xs text-red-600">{errors.phone.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="college">College / Institution Name *</Label>
          <Input
            id="college"
            placeholder="Your college or university"
            {...register("college")}
          />
          {errors.college && (
            <p className="text-xs text-red-600">{errors.college.message}</p>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="degree">Degree / Course *</Label>
          <Input
            id="degree"
            placeholder="e.g. B.Tech / B.Sc / MCA"
            {...register("degree")}
          />
          {errors.degree && (
            <p className="text-xs text-red-600">{errors.degree.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="department">Department *</Label>
          <Input
            id="department"
            placeholder="e.g. Computer Science"
            {...register("department")}
          />
          {errors.department && (
            <p className="text-xs text-red-600">{errors.department.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="academic_year">Current Academic Year *</Label>
          <Select id="academic_year" {...register("academic_year")}>
            <option value="1st Year">1st Year</option>
            <option value="2nd Year">2nd Year</option>
            <option value="3rd Year">3rd Year</option>
            <option value="4th Year">4th Year</option>
            <option value="Final Year">Final Year</option>
            <option value="Graduate">Recent Graduate</option>
          </Select>
          {errors.academic_year && (
            <p className="text-xs text-red-600">
              {errors.academic_year.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="password">Password *</Label>
          <Input
            id="password"
            type="password"
            placeholder="Min 8 chars, letters & numbers"
            {...register("password")}
          />
          {errors.password && (
            <p className="text-xs text-red-600">{errors.password.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="confirm_password">Confirm Password *</Label>
          <Input
            id="confirm_password"
            type="password"
            placeholder="Re-enter password"
            {...register("confirm_password")}
          />
          {errors.confirm_password && (
            <p className="text-xs text-red-600">
              {errors.confirm_password.message}
            </p>
          )}
        </div>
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
            Creating Intern Account...
          </>
        ) : (
          <>
            <UserPlus className="h-4 w-4" />
            Create Intern Account
          </>
        )}
      </Button>

      <p className="text-center text-sm text-slate-600 pt-2">
        Already registered?{" "}
        <Link href="/login" className="font-semibold text-sky-700 hover:underline">
          Log in to Intern Portal
        </Link>
      </p>
    </form>
  );
}
