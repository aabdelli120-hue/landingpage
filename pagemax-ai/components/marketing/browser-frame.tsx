import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function BrowserFrame({
  children,
  className,
  heightClassName = "h-[28rem]",
  scrolling = true,
}: {
  children: ReactNode;
  className?: string;
  heightClassName?: string;
  scrolling?: boolean;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-[0_18px_50px_-28px_rgba(15,23,42,0.35)]",
        className,
      )}
    >
      <div className="flex items-center gap-3 border-b border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2">
        <div className="flex gap-1.5">
          <span className="size-2 rounded-full bg-[#FECACA]" />
          <span className="size-2 rounded-full bg-[#FDE68A]" />
          <span className="size-2 rounded-full bg-[#BBF7D0]" />
        </div>
        <div className="h-6 flex-1 rounded-md border border-[#E2E8F0] bg-white px-3 text-[11px] leading-6 text-slate-400">
          pagemax.ai/preview
        </div>
      </div>
      <div className={cn("relative overflow-hidden bg-white", heightClassName)}>
        <div className={cn(scrolling && "pagemax-preview-scroll")}>{children}</div>
      </div>
    </div>
  );
}
