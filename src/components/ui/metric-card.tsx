"use client";

import React from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon: LucideIcon;
  tone?: "navy" | "blue" | "cyan" | "emerald" | "amber";
  onClick?: () => void;
}

const TONE_MAP = {
  navy: {
    iconWrap: "bg-[#0B2545]/8 text-[#0B2545] border-[#0B2545]/10",
    valueText: "text-[#0B2545]",
    accentBar: "from-[#0B2545] to-[#1D4ED8]",
  },
  blue: {
    iconWrap: "bg-blue-50 text-[#1D4ED8] border-blue-100",
    valueText: "text-[#1D4ED8]",
    accentBar: "from-[#1D4ED8] to-sky-500",
  },
  cyan: {
    iconWrap: "bg-cyan-50 text-cyan-700 border-cyan-100",
    valueText: "text-[#0B2545]",
    accentBar: "from-sky-500 to-cyan-400",
  },
  emerald: {
    iconWrap: "bg-emerald-50 text-emerald-700 border-emerald-100",
    valueText: "text-emerald-700",
    accentBar: "from-emerald-500 to-teal-400",
  },
  amber: {
    iconWrap: "bg-amber-50 text-amber-700 border-amber-100",
    valueText: "text-amber-700",
    accentBar: "from-amber-500 to-orange-400",
  },
} as const;

export function MetricCard({
  label,
  value,
  sublabel,
  icon: Icon,
  tone = "navy",
  onClick,
}: MetricCardProps) {
  const styles = TONE_MAP[tone];
  const Comp = onClick ? "button" : "div";

  return (
    <Comp
      {...(onClick ? { type: "button" as const, onClick } : {})}
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-[0_1px_2px_rgba(11,37,69,0.04),0_8px_24px_-12px_rgba(11,37,69,0.08)] transition-all duration-200",
        onClick &&
          "cursor-pointer hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-[0_4px_14px_rgba(11,37,69,0.06),0_16px_30px_-14px_rgba(2,132,199,0.18)]"
      )}
    >
      <div
        className={cn(
          "absolute inset-x-0 top-0 h-1 bg-gradient-to-r opacity-85 transition-opacity group-hover:opacity-100",
          styles.accentBar
        )}
      />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 truncate">
            {label}
          </p>
          <p
            className={cn(
              "mt-2 text-3xl font-extrabold tracking-tight tabular-nums",
              styles.valueText
            )}
          >
            {value}
          </p>
          {sublabel && (
            <p className="mt-1 text-xs text-slate-500 truncate">{sublabel}</p>
          )}
        </div>
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border",
            styles.iconWrap
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </Comp>
  );
}
