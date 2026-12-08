import React from "react";
import Image from "next/image";
import {
  AlertTriangle,
  ExternalLink,
  IndianRupee,
  QrCode,
  ShieldAlert,
  Clock,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { formatINR } from "@/lib/utils";

interface UpiPaymentPanelProps {
  programTitle: string;
  durationLabel: string;
  feeAmount: number;
  upiQrUrl: string | null;
  upiId: string | null;
  upiInstructions: string | null;
  googleFormUrl: string | null;
  enrollmentStatus?: "pending_verification" | "approved" | "rejected";
}

export function UpiPaymentPanel({
  programTitle,
  durationLabel,
  feeAmount,
  upiQrUrl,
  upiId,
  upiInstructions,
  googleFormUrl,
  enrollmentStatus = "pending_verification",
}: UpiPaymentPanelProps) {
  const hasGoogleForm = Boolean(
    googleFormUrl &&
      googleFormUrl.trim().length > 0 &&
      (googleFormUrl.startsWith("https://") ||
        googleFormUrl.startsWith("http://"))
  );

  return (
    <Card className="overflow-hidden border-sky-200/90 bg-[#F8FBFF]">
      <CardHeader className="border-b border-slate-200/80 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge
            variant={
              enrollmentStatus === "approved"
                ? "success"
                : enrollmentStatus === "rejected"
                  ? "destructive"
                  : "warning"
            }
          >
            <Clock className="h-3.5 w-3.5" />
            {enrollmentStatus === "approved"
              ? "Payment Approved"
              : enrollmentStatus === "rejected"
                ? "Enrollment Rejected"
                : "Pending Manual Verification"}
          </Badge>
          <span className="text-xs font-medium text-slate-500">
            Manual UPI Verification &bull; No Automated Gateway
          </span>
        </div>
        <CardTitle className="pt-2">
          UPI Payment &amp; Screenshot Verification
        </CardTitle>
        <CardDescription>
          Scan the official UPI QR below, pay the exact fee, and submit your
          transaction ID &amp; screenshot via the Google Form.
        </CardDescription>
      </CardHeader>

      <CardContent className="p-5 sm:p-6 space-y-5">
        {/* Selected Program Summary */}
        <div className="grid gap-3 sm:grid-cols-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-2xs">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Program Name
            </p>
            <p className="mt-1 text-sm font-bold text-[#0B2545]">
              {programTitle}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Selected Duration
            </p>
            <p className="mt-1 text-sm font-bold text-[#0B2545]">
              {durationLabel}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Program Fee
            </p>
            <p className="mt-1 text-lg font-extrabold text-[#1D4ED8] flex items-center gap-0.5 tabular-nums">
              <IndianRupee className="h-4 w-4" />
              {formatINR(feeAmount).replace("₹", "")}
            </p>
          </div>
        </div>

        {/* UPI QR + Instructions */}
        <div className="grid gap-5 md:grid-cols-12 items-start">
          <div className="md:col-span-5 flex flex-col items-center rounded-2xl border border-slate-200/90 bg-white p-5 text-center shadow-2xs">
            <span className="mb-3 inline-flex items-center rounded-full bg-sky-50 border border-sky-200/80 px-2.5 py-0.5 text-[11px] font-semibold text-[#0B2545]">
              Step 1 &bull; Scan &amp; Pay
            </span>
            {upiQrUrl ? (
              <>
                <Image
                  src={upiQrUrl}
                  alt="Official TECHLURA UPI QR Code"
                  width={208}
                  height={208}
                  className="h-48 w-48 sm:h-52 sm:w-52 rounded-xl object-contain border border-slate-200/80 p-2 bg-white"
                />
                <p className="mt-3 text-xs font-semibold text-[#0B2545]">
                  Official TECHLURA UPI QR Code
                </p>
              </>
            ) : (
              <div className="flex h-48 w-48 sm:h-52 sm:w-52 flex-col items-center justify-center rounded-xl border-2 border-dashed border-sky-300 bg-sky-50/60 p-4 text-center">
                <QrCode className="h-12 w-12 text-sky-600 mb-2" />
                <p className="text-xs font-bold text-[#0B2545]">
                  UPI QR Placeholder
                </p>
                <p className="mt-1 text-[11px] text-slate-600">
                  Official UPI QR image has not been uploaded by the admin yet.
                </p>
              </div>
            )}

            {upiId && (
              <div className="mt-3 w-full rounded-xl bg-slate-50 px-3 py-2 text-xs font-mono font-semibold text-[#0B2545] border border-slate-200/80 break-all">
                UPI ID: {upiId}
              </div>
            )}
          </div>

          <div className="md:col-span-7 space-y-4">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 space-y-2.5 shadow-2xs">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-[#0B2545]">
                  Step 2 &bull; Payment &amp; Verification Instructions
                </h4>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                {upiInstructions ||
                  "Scan the official Techlura UPI QR code using any UPI app, pay the exact program fee shown above, and submit your payment screenshot with UPI transaction/reference ID through the Google Form button below."}
              </p>
              <ul className="mt-2 list-disc list-inside text-xs text-slate-600 space-y-1.5">
                <li>
                  Ensure the Google Form includes your full name, registered
                  email, selected program, duration, fee paid, UPI
                  transaction/reference ID, and payment screenshot.
                </li>
                <li>
                  Enrollment remains <strong>Pending Verification</strong> until
                  the TECHLURA admin manually confirms your payment.
                </li>
                <li>
                  Project Task PDFs and Guidelines unlock automatically once
                  your status becomes <strong>Approved</strong>.
                </li>
              </ul>
            </div>

            {hasGoogleForm ? (
              <div className="space-y-2">
                <Button asChild variant="primary" size="lg" className="w-full">
                  <a
                    href={googleFormUrl!}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Submit Payment Screenshot (Google Form)
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </Button>
                <p className="text-[11px] text-slate-500 text-center">
                  Opens the official payment form in a new tab. Manual admin
                  review applies after submission.
                </p>
              </div>
            ) : (
              <Alert variant="warning">
                <AlertTriangle className="h-4 w-4 inline mr-2" />
                <AlertTitle>Google Form URL Setup Required</AlertTitle>
                <AlertDescription className="text-xs mt-1">
                  The payment submission Google Form URL has not been configured
                  by the administrator yet. Please configure the Google Form URL
                  in Admin &rarr; Settings before accepting live payments.
                  <div className="mt-3">
                    <Button disabled variant="outline" size="sm">
                      Submit Payment Screenshot (Setup Pending)
                    </Button>
                  </div>
                </AlertDescription>
              </Alert>
            )}

            <Alert variant="default">
              <ShieldAlert className="h-4 w-4 inline mr-2" />
              <AlertDescription className="text-xs">
                Clicking the Google Form button does not automatically approve
                your enrollment. Every payment is personally verified by
                TECHLURA.
              </AlertDescription>
            </Alert>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
