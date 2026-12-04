import React from "react";

export default function GlobalLoading() {
  return (
    <div className="min-h-screen bg-white">
      <div className="h-16 border-b border-sky-100 bg-white/95" />
      <div className="techlura-container py-14 space-y-6">
        <div className="h-6 w-36 animate-pulse rounded-full bg-sky-100" />
        <div className="h-10 w-2/3 max-w-xl animate-pulse rounded-lg bg-slate-100" />
        <div className="h-5 w-1/2 max-w-md animate-pulse rounded bg-slate-100" />
        <div className="grid gap-6 pt-4 md:grid-cols-3">
          <div className="h-52 animate-pulse rounded-xl border border-sky-100 bg-sky-50/40" />
          <div className="h-52 animate-pulse rounded-xl border border-sky-100 bg-sky-50/40" />
          <div className="h-52 animate-pulse rounded-xl border border-sky-100 bg-sky-50/40" />
        </div>
      </div>
    </div>
  );
}
