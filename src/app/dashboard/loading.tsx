import React from "react";

export default function InternDashboardLoading() {
  return (
    <div className="min-h-screen bg-sky-50/40">
      <div className="h-16 border-b border-sky-100 bg-white" />
      <div className="techlura-container py-8 space-y-6">
        <div className="h-24 animate-pulse rounded-2xl border border-sky-100 bg-white" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-xl border border-sky-100 bg-white"
            />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-xl border border-sky-100 bg-white" />
      </div>
    </div>
  );
}
