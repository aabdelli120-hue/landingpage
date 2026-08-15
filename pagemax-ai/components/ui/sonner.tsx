"use client";

import { Toaster as Sonner } from "sonner";

export function Toaster() {
  return (
    <Sonner
      dir="rtl"
      theme="light"
      toastOptions={{
        classNames: {
          toast: "bg-white border border-[#E2E8F0] text-[#0F172A]",
        },
      }}
    />
  );
}
