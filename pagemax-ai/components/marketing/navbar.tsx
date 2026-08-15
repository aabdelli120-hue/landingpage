"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, Menu, X } from "lucide-react";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const links = [
  { id: "how", key: "nav.how" },
  { id: "features", key: "nav.features" },
  { id: "examples", key: "nav.examples" },
  { id: "pricing", key: "nav.pricing" },
  { id: "faq", key: "nav.faq" },
] as const;

export function MarketingNavbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const home = pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const hrefFor = (id: string) => (home ? `#${id}` : `/#${id}`);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-all duration-300",
        scrolled || open
          ? "border-b border-[#E2E8F0]/90 bg-white/85 shadow-[0_8px_30px_-20px_rgba(15,23,42,0.35)] backdrop-blur-md"
          : "border-b border-transparent bg-white/0",
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
        <Link href="/" className="shrink-0 text-lg font-extrabold tracking-tight text-[#0F172A]">
          PageMax <span className="text-[#2563EB]">AI</span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 lg:flex">
          {links.map((link) => (
            <a key={link.id} href={hrefFor(link.id)} className="transition-colors hover:text-[#0F172A]">
              {t("ar", link.key)}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/login"
            className="hidden text-sm font-semibold text-[#0F172A] sm:inline-flex"
          >
            {t("ar", "nav.login")}
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] sm:px-4"
          >
            {t("ar", "nav.start")}
            <ArrowLeft className="size-4" />
          </Link>
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#0F172A] lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? t("ar", "nav.close") : t("ar", "nav.menu")}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="border-t border-[#E2E8F0] bg-white lg:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3">
            {links.map((link) => (
              <a
                key={link.id}
                href={hrefFor(link.id)}
                className="rounded-lg px-3 py-3 text-sm font-medium text-slate-700"
                onClick={() => setOpen(false)}
              >
                {t("ar", link.key)}
              </a>
            ))}
            <Link href="/login" className="rounded-lg px-3 py-3 text-sm font-semibold text-[#0F172A]">
              {t("ar", "nav.login")}
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
