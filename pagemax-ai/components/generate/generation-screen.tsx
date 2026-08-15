"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const serverSteps = [
  "generate.screen.analyze",
  "generate.screen.structure",
  "generate.screen.copy",
  "generate.screen.design",
  "generate.screen.export",
] as const;

export function GenerationScreen({
  phase,
  uploadProgress,
}: {
  phase: "uploading" | "generating";
  uploadProgress: number;
}) {
  const [active, setActive] = useState(0);
  const [waitProgress, setWaitProgress] = useState(32);

  useEffect(() => {
    if (phase !== "generating") return;
    const rotate = window.setInterval(() => {
      setActive((value) => (value + 1) % serverSteps.length);
    }, 1800);
    const fill = window.setInterval(() => {
      setWaitProgress((value) => (value >= 88 ? 88 : value + 1));
    }, 400);
    return () => {
      window.clearInterval(rotate);
      window.clearInterval(fill);
    };
  }, [phase]);

  const bar = phase === "uploading" ? Math.min(28, Math.round(uploadProgress * 0.28)) : waitProgress;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/55 p-4 backdrop-blur-[2px]">
      <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_24px_80px_-24px_rgba(15,23,42,0.5)]">
        <p className="text-xl font-bold text-[#0F172A]">{t("ar", "generate.screen.title")}</p>
        <p className="mt-2 text-sm leading-6 text-slate-500">{t("ar", "generate.screen.wait")}</p>

        <ul className="mt-6 space-y-2">
          <li className="flex items-center justify-between rounded-lg bg-[#F8FAFC] px-3 py-2.5 text-sm">
            <span>{t("ar", "generate.screen.upload")}</span>
            {phase === "generating" ? (
              <Check className="size-4 text-[#16A34A]" />
            ) : (
              <span className="text-xs text-[#2563EB]">{Math.round(uploadProgress)}%</span>
            )}
          </li>
          {serverSteps.map((key, index) => {
            const isActive = phase === "generating" && index === active;
            return (
              <li
                key={key}
                className={cn(
                  "flex items-center justify-between rounded-lg px-3 py-2.5 text-sm",
                  isActive ? "bg-[#EFF6FF] text-[#0F172A]" : "text-slate-400",
                )}
              >
                <span>{t("ar", key)}</span>
                {isActive ? <span className="text-[#2563EB]">...</span> : null}
              </li>
            );
          })}
        </ul>

        <div className="relative mt-6 h-1.5 overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-[#2563EB] transition-[width] duration-300"
            style={{ width: `${bar}%` }}
          />
        </div>
      </div>
    </div>
  );
}
