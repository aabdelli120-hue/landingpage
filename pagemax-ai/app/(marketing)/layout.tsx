import type { ReactNode } from "react";
import Link from "next/link";
import { t } from "@/lib/i18n";

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-full">
      <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link href="/" className="text-lg font-bold text-[#0F172A]">
            PageMax <span className="text-[#2563EB]">AI</span>
          </Link>
          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
            <a href="#how">{t("ar", "nav.how")}</a>
            <a href="#features">{t("ar", "nav.features")}</a>
            <a href="#pricing">{t("ar", "nav.pricing")}</a>
            <a href="#faq">{t("ar", "nav.faq")}</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm font-semibold text-[#0F172A]">
              {t("ar", "nav.login")}
            </Link>
            <Link
              href="/login"
              className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
            >
              {t("ar", "nav.start")}
            </Link>
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}
