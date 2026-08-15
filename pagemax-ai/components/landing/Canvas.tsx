import type { ReactNode } from "react";
import { CANVAS_HEIGHT, CANVAS_WIDTH } from "@/lib/rendering/types";
import { cn } from "@/lib/utils";

export function Canvas({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn("relative overflow-hidden bg-[#F8FAFC] text-[#0F172A]", className)}
      style={{ width: CANVAS_WIDTH, height: CANVAS_HEIGHT }}
    >
      {children}
    </div>
  );
}
