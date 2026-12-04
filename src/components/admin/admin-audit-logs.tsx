"use client";

import React, { useMemo, useState } from "react";
import { History, Search } from "lucide-react";
import type { AdminAuditLog } from "@/lib/types/database";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

export function AdminAuditLogs({ auditLogs }: { auditLogs: AdminAuditLog[] }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return auditLogs;
    return auditLogs.filter(
      (log) =>
        log.action.toLowerCase().includes(q) ||
        log.entity_type.toLowerCase().includes(q) ||
        (log.entity_id || "").toLowerCase().includes(q)
    );
  }, [auditLogs, query]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#0B2545]">Audit Logs</h2>
        <p className="text-sm text-slate-600">
          Append-only administrative security trail covering verifications,
          reviews, certificate issuance, program edits, and settings updates.
        </p>
      </div>

      <div className="relative max-w-md">
        <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by action, entity type, or ID..."
          className="pl-9"
        />
      </div>

      {filtered.length === 0 ? (
        <Card className="p-8 text-center">
          <History className="h-8 w-8 text-sky-600 mx-auto mb-2" />
          <p className="font-semibold text-[#0B2545]">No audit logs found</p>
        </Card>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-sky-100 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-sky-50/70 text-xs uppercase tracking-wider text-[#0B2545] border-b border-sky-100">
              <tr>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Entity</th>
                <th className="px-4 py-3">Details</th>
                <th className="px-4 py-3 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((log) => (
                <tr key={log.id} className="hover:bg-sky-50/30 align-top">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-[#0B2545]">
                    {log.action}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <Badge variant="default">{log.entity_type}</Badge>
                    {log.entity_id && (
                      <p className="mt-1 font-mono text-[11px] text-slate-500">
                        {log.entity_id}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-slate-600 max-w-md break-words">
                    {Object.keys(log.details || {}).length > 0
                      ? JSON.stringify(log.details)
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500 text-right whitespace-nowrap">
                    {formatDate(log.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
