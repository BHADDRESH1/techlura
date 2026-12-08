import React from "react";

export default function InternDashboardLoading() {
  return (
    <div className="min-h-screen bg-[#F4F8FC] flex">
      <aside className="hidden lg:block w-64 shrink-0 bg-[#0B2545] p-5 space-y-5">
        <div className="h-10 w-36 animate-pulse rounded-xl bg-white/10" />
        <div className="space-y-2 pt-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="h-10 w-full animate-pulse rounded-xl bg-white/10"
            />
          ))}
        </div>
      </aside>
      <div className="flex-1 flex flex-col">
        <div className="h-16 border-b border-slate-200/80 bg-white" />
        <main className="p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-6">
          <div className="h-28 animate-pulse rounded-2xl bg-[#0B2545]/10" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl border border-slate-200/80 bg-white"
              />
            ))}
          </div>
          <div className="h-72 animate-pulse rounded-2xl border border-slate-200/80 bg-white" />
        </main>
      </div>
    </div>
  );
}
