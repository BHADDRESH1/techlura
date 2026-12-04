import React from "react";

export default function InternshipsLoading() {
  return (
    <div className="min-h-screen bg-white">
      <div className="h-16 border-b border-sky-100 bg-white/95" />
      <div className="border-b border-sky-100 bg-sky-50/60 py-14">
        <div className="techlura-container max-w-4xl space-y-4">
          <div className="h-6 w-40 animate-pulse rounded-full bg-sky-100" />
          <div className="h-10 w-3/4 animate-pulse rounded-lg bg-slate-200/70" />
          <div className="h-5 w-2/3 animate-pulse rounded bg-slate-200/60" />
        </div>
      </div>
      <div className="techlura-container py-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-96 animate-pulse rounded-xl border border-sky-100 bg-sky-50/40"
          />
        ))}
      </div>
    </div>
  );
}
