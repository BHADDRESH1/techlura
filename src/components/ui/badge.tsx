import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-tight transition-colors",
  {
    variants: {
      variant: {
        default: "border-sky-200/90 bg-sky-50 text-[#0B2545]",
        navy: "border-[#0B2545] bg-[#0B2545] text-white",
        sky: "border-sky-200 bg-sky-100/80 text-sky-900",
        cyan: "border-cyan-200 bg-cyan-50 text-cyan-900",
        success: "border-emerald-200/90 bg-emerald-50 text-emerald-800",
        warning: "border-amber-200/90 bg-amber-50 text-amber-800",
        destructive: "border-red-200/90 bg-red-50 text-red-800",
        outline: "border-slate-200 bg-white text-slate-700",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
