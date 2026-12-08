import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/70 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer active:scale-[0.99]",
  {
    variants: {
      variant: {
        default:
          "bg-[#0B2545] text-white shadow-sm shadow-slate-900/10 hover:bg-[#13315C] active:bg-[#06152E]",
        primary:
          "bg-gradient-to-r from-[#1D4ED8] to-[#0284C7] text-white shadow-sm shadow-sky-900/15 hover:from-[#1E40AF] hover:to-[#0369A1]",
        secondary:
          "bg-sky-50/90 text-[#0B2545] border border-sky-200/80 hover:bg-sky-100 hover:border-sky-300",
        outline:
          "border border-slate-200 bg-white text-[#0B2545] shadow-2xs hover:bg-sky-50/70 hover:border-sky-300",
        ghost: "text-slate-600 hover:bg-sky-50/80 hover:text-[#0B2545]",
        destructive:
          "bg-red-600 text-white shadow-sm shadow-red-900/10 hover:bg-red-700",
        link: "text-[#1D4ED8] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-lg px-3 text-xs",
        lg: "h-11 rounded-xl px-6 text-base",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot.Root : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
