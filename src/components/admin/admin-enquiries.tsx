"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, Trash2 } from "lucide-react";
import type { ContactEnquiry } from "@/lib/types/database";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { formatDate } from "@/lib/utils";

export function AdminEnquiries({
  enquiries,
}: {
  enquiries: ContactEnquiry[];
}) {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const filtered = enquiries.filter((e) =>
    statusFilter === "all" ? true : e.status === statusFilter
  );

  const updateEnquiryStatus = async (
    id: string,
    status: ContactEnquiry["status"]
  ) => {
    setBusyId(id);
    setBanner(null);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "enquiry_status", id, status }),
      });
      if (!res.ok) {
        setBanner({ type: "error", text: "Failed to update enquiry status." });
      } else {
        setBanner({ type: "success", text: `Enquiry marked as ${status}.` });
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  };

  const deleteEnquiry = async (id: string) => {
    setBusyId(id);
    setBanner(null);
    try {
      const res = await fetch(
        `/api/admin/content?enquiryId=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        setBanner({ type: "error", text: "Failed to delete enquiry." });
      } else {
        setBanner({ type: "success", text: "Enquiry deleted." });
        router.refresh();
      }
    } finally {
      setBusyId(null);
      setConfirmDeleteId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#0B2545]">
            Contact Enquiries
          </h2>
          <p className="text-sm text-slate-600">
            Review, track, and manage enquiries submitted through the Contact Us
            page.
          </p>
        </div>

        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="sm:w-48"
        >
          <option value="all">All Enquiries ({enquiries.length})</option>
          <option value="new">New</option>
          <option value="reviewed">Reviewed</option>
          <option value="resolved">Resolved</option>
        </Select>
      </div>

      {banner && (
        <Alert variant={banner.type === "error" ? "destructive" : "success"}>
          <AlertDescription>{banner.text}</AlertDescription>
        </Alert>
      )}

      {filtered.length === 0 ? (
        <Card className="p-8 text-center">
          <Mail className="h-8 w-8 text-sky-600 mx-auto mb-2" />
          <p className="font-semibold text-[#0B2545]">
            No matching contact enquiries
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((enq) => (
            <Card key={enq.id} className="border-sky-100">
              <CardContent className="p-5 space-y-3 text-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-[#0B2545]">
                        {enq.full_name}
                      </span>
                      <Badge
                        variant={
                          enq.status === "resolved"
                            ? "success"
                            : enq.status === "reviewed"
                              ? "sky"
                              : "warning"
                        }
                      >
                        {enq.status}
                      </Badge>
                      <Badge variant="outline">{enq.enquiry_type}</Badge>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {enq.email}
                      {enq.phone ? ` • ${enq.phone}` : ""}
                      {enq.organization ? ` • ${enq.organization}` : ""}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Select
                      className="w-32 h-8 text-xs"
                      value={enq.status}
                      disabled={busyId === enq.id}
                      onChange={(e) =>
                        updateEnquiryStatus(
                          enq.id,
                          e.target.value as ContactEnquiry["status"]
                        )
                      }
                    >
                      <option value="new">New</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="resolved">Resolved</option>
                    </Select>
                    <Button
                      size="icon"
                      variant="ghost"
                      disabled={busyId === enq.id}
                      aria-label="Delete enquiry"
                      onClick={() => setConfirmDeleteId(enq.id)}
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </div>
                </div>

                <p className="text-slate-700 leading-relaxed">{enq.message}</p>
                <p className="text-xs text-slate-400">
                  Submitted {formatDate(enq.created_at)}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmDeleteId)}
        onOpenChange={(open) => {
          if (!open) setConfirmDeleteId(null);
        }}
        title="Delete Contact Enquiry"
        description="This contact message will be permanently removed from the admin inbox."
        confirmLabel="Delete Enquiry"
        loading={Boolean(confirmDeleteId && busyId === confirmDeleteId)}
        onConfirm={() => {
          if (confirmDeleteId) void deleteEnquiry(confirmDeleteId);
        }}
      />
    </div>
  );
}
