"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { z } from "zod";
import { contactEnquirySchema } from "@/lib/validation/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

type ContactFormValues = z.infer<typeof contactEnquirySchema>;

export function ContactForm({
  defaultEnquiryType = "general",
}: {
  defaultEnquiryType?: ContactFormValues["enquiry_type"];
}) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactEnquirySchema),
    defaultValues: {
      enquiry_type: defaultEnquiryType,
    },
  });

  const onSubmit = async (values: ContactFormValues) => {
    setServerError(null);
    setSubmitted(false);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error || "Unable to submit enquiry.");
        return;
      }
      setSubmitted(true);
      reset({ enquiry_type: defaultEnquiryType });
    } catch {
      setServerError("Network error while sending enquiry. Please try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {submitted && (
        <Alert variant="success">
          <CheckCircle2 className="h-4 w-4 inline mr-2" />
          <AlertTitle>Enquiry Submitted</AlertTitle>
          <AlertDescription>
            Thank you for reaching out to TECHLURA. Your enquiry has been
            recorded for review.
          </AlertDescription>
        </Alert>
      )}

      {serverError && (
        <Alert variant="destructive">
          <AlertTitle>Submission Failed</AlertTitle>
          <AlertDescription>{serverError}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="full_name">Full Name *</Label>
          <Input
            id="full_name"
            placeholder="Your full name"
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
            placeholder="you@example.com"
            {...register("email")}
          />
          {errors.email && (
            <p className="text-xs text-red-600">{errors.email.message}</p>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="phone">Phone Number</Label>
          <Input
            id="phone"
            placeholder="Optional contact number"
            {...register("phone")}
          />
          {errors.phone && (
            <p className="text-xs text-red-600">{errors.phone.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="organization">Company / College / Organization</Label>
          <Input
            id="organization"
            placeholder="Optional organization name"
            {...register("organization")}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="enquiry_type">Enquiry Topic *</Label>
        <Select id="enquiry_type" {...register("enquiry_type")}>
          <option value="general">General Enquiry</option>
          <option value="technology_services">
            Techlura Technology Services (Software / Web / AI)
          </option>
          <option value="internship_learning">
            Learning &amp; Internship Programs
          </option>
          <option value="events_workshop">
            College Events, Hackathons &amp; Workshops
          </option>
          <option value="digital_marketing">
            Digital Marketing &amp; Brand Promotion
          </option>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="message">Message *</Label>
        <Textarea
          id="message"
          rows={5}
          placeholder="Tell us about your project requirements, workshop request, or question..."
          {...register("message")}
        />
        {errors.message && (
          <p className="text-xs text-red-600">{errors.message.message}</p>
        )}
      </div>

      <Button type="submit" variant="primary" size="lg" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Submitting...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            Submit Enquiry
          </>
        )}
      </Button>
    </form>
  );
}
