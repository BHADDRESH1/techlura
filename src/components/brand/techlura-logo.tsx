import React from "react";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface TechluraLogoProps {
  logoUrl?: string | null;
  variant?: "light" | "dark";
  className?: string;
  showTagline?: boolean;
}

export function TechluraLogo({
  logoUrl,
  variant = "dark",
  className,
  showTagline = false,
}: TechluraLogoProps) {
  const isLight = variant === "light";

  return (
    <Link
      href="/"
      className={cn("inline-flex items-center gap-3 group", className)}
    >
      {logoUrl ? (
        <Image
          src={logoUrl}
          alt="TECHLURA official logo"
          width={40}
          height={40}
          unoptimized={logoUrl.toLowerCase().endsWith(".svg")}
          className="h-10 w-10 rounded-lg object-contain bg-white p-0.5 border border-sky-200"
        />
      ) : (
        <div
          aria-hidden="true"
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-xl border font-bold tracking-tight transition-transform group-hover:scale-105",
            isLight
              ? "border-sky-400/40 bg-sky-500/20 text-white"
              : "border-sky-200 bg-[#0B2545] text-white shadow-xs"
          )}
        >
          <span className="text-lg font-extrabold tracking-tighter">
            T<span className="text-sky-400">L</span>
          </span>
        </div>
      )}
      <div className="flex flex-col min-w-0">
        <span
          className={cn(
            "text-lg font-extrabold tracking-wider leading-none",
            isLight ? "text-white" : "text-[#0B2545]"
          )}
        >
          TECHLURA
        </span>
        {showTagline && (
          <span
            className={cn(
              "mt-1 text-[10px] font-medium tracking-wide truncate max-w-[180px] sm:max-w-none",
              isLight ? "text-sky-200" : "text-sky-700"
            )}
          >
            Innovating. Promoting. Transforming.
          </span>
        )}
      </div>
    </Link>
  );
}
