"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CreditCard,
  FileImage,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  Sparkles,
  Star,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { createClient } from "@/lib/supabase/client";
import { t } from "@/lib/i18n";
import { cn, formatStars } from "@/lib/utils";

const links = [
  { href: "/dashboard", key: "app.nav.dashboard", icon: LayoutDashboard },
  { href: "/generate", key: "app.nav.generate", icon: Sparkles },
  { href: "/pages", key: "app.nav.pages", icon: FileImage },
  { href: "/products", key: "app.nav.products", icon: Package },
  { href: "/credits", key: "app.nav.credits", icon: Wallet },
  { href: "/billing", key: "app.nav.billing", icon: CreditCard },
  { href: "/settings", key: "app.nav.settings", icon: Settings },
];

export function AppSidebar({
  storeName,
  stars,
  isAdmin,
}: {
  storeName: string;
  stars: number;
  isAdmin: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/login");
  }

  const nav = (
    <div className="flex h-full flex-col">
      <div className="px-4 py-5">
        <Link href="/dashboard" className="text-lg font-bold">
          PageMax <span className="text-[#2563EB]">AI</span>
        </Link>
        <p className="mt-1 truncate text-xs text-slate-500">{storeName}</p>
      </div>
      <nav className="flex-1 space-y-1 px-2">
        {links.map((link) => {
          const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium",
                active ? "bg-[#2563EB]/10 text-[#2563EB]" : "text-slate-600 hover:bg-slate-100",
              )}
            >
              <link.icon className="size-4" />
              {t("ar", link.key)}
            </Link>
          );
        })}
        {isAdmin ? (
          <Link
            href="/admin"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            {t("ar", "app.nav.admin")}
          </Link>
        ) : null}
      </nav>
      <div className="border-t border-[#E2E8F0] p-4">
        <div className="mb-3 flex items-center justify-between rounded-xl bg-[#F8FAFC] px-3 py-2 text-sm">
          <span className="flex items-center gap-1 font-semibold">
            <Star className="size-4 text-[#2563EB]" />
            {formatStars(stars)}
          </span>
          <span className="text-xs text-slate-500">{t("ar", "app.stars")}</span>
        </div>
        <Button asChild className="w-full" size="sm">
          <Link href="/billing">{t("ar", "app.upgrade")}</Link>
        </Button>
        <button
          type="button"
          onClick={signOut}
          className="mt-3 flex w-full items-center justify-center gap-2 text-xs text-slate-500"
        >
          <LogOut className="size-3" />
          {t("ar", "app.signOut")}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 border-l border-[#E2E8F0] bg-white lg:block">{nav}</aside>
      <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-white px-4 py-3 lg:hidden">
        <p className="font-bold">PageMax AI</p>
        <Button variant="outline" size="icon" onClick={() => setOpen(true)} aria-label={t("ar", "app.menu")}>
          <Menu className="size-4" />
        </Button>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="h-[90vh] max-w-sm p-0">
          <DialogTitle className="sr-only">{t("ar", "app.menu")}</DialogTitle>
          {nav}
        </DialogContent>
      </Dialog>
    </>
  );
}
