import type { ReactNode } from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth/require-admin";
import { t } from "@/lib/i18n";

const links = [
  { href: "/admin", key: "admin.analytics" },
  { href: "/admin/users", key: "admin.users" },
  { href: "/admin/plans", key: "admin.plans" },
  { href: "/admin/payments", key: "admin.payments" },
  { href: "/admin/generations", key: "admin.generations" },
  { href: "/admin/ai-settings", key: "admin.ai" },
];

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <header className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-4">
          <Link href="/admin" className="font-bold">
            {t("ar", "admin.title")}
          </Link>
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="text-sm text-slate-600 hover:text-[#2563EB]">
              {t("ar", link.key)}
            </Link>
          ))}
          <Link href="/dashboard" className="ms-auto text-sm text-[#2563EB]">
            {t("ar", "app.nav.dashboard")}
          </Link>
        </div>
      </header>
      <div className="mx-auto max-w-6xl p-6">{children}</div>
    </div>
  );
}
