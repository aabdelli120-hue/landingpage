import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
  {
    variants: {
      variant: {
        default: "bg-[#2563EB]/10 text-[#2563EB]",
        success: "bg-[#16A34A]/10 text-[#16A34A]",
        warning: "bg-[#F59E0B]/10 text-[#B45309]",
        danger: "bg-[#DC2626]/10 text-[#DC2626]",
        outline: "border border-[#E2E8F0] text-slate-600",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export function Badge({
  className,
  variant,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant, className }))} {...props} />;
}
