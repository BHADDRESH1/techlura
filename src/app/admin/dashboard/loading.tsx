import React from "react";

export default function AdminDashboardLoading() {
  return (
    <div className="min-h-screen bg-sky-50/30 flex">
      <aside className="hidden lg:block w-72 shrink-0 border-r border-sky-900/20 bg-[#0B2545] p-6 space-y-4">
        <div className="h-10 w-40 animate-pulse rounded-lg bg-white/10" />
        <div className="space-y-2 pt-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-9 w-full animate-pulse rounded-lg bg-white/10"
            />
          ))}
        </div>
      </aside>
      <main className="flex-1 p-6 lg:p-8 space-y-6">
        <div className="h-8 w-56 animate-pulse rounded-lg bg-sky-100" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-xl border border-sky-100 bg-white"
            />
          ))}
        </div>
        <div className="h-80 animate-pulse rounded-xl border border-sky-100 bg-white" />
      </main>
    </div>
  );
}
