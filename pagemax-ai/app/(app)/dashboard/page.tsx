import Link from "next/link";
import { FileImage, Package, Sparkles, Star } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/require-user";
import { createClient } from "@/lib/supabase/server";
import { t } from "@/lib/i18n";
import { formatStars } from "@/lib/utils";

export default async function DashboardPage() {
  const ctx = await requireUser();
  const supabase = await createClient();
  const workspaceId = ctx.workspace!.id;
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const [{ data: balance }, { count: pagesCount }, { count: monthCount }, { count: productsCount }, { data: recent }] =
    await Promise.all([
      supabase.from("credit_balances").select("available").eq("workspace_id", workspaceId).maybeSingle(),
      supabase.from("landing_pages").select("id", { count: "exact", head: true }).eq("workspace_id", workspaceId),
      supabase
        .from("landing_pages")
        .select("id", { count: "exact", head: true })
        .eq("workspace_id", workspaceId)
        .gte("created_at", startOfMonth.toISOString()),
      supabase.from("products").select("id", { count: "exact", head: true }).eq("workspace_id", workspaceId),
      supabase
        .from("landing_pages")
        .select("id, title, created_at")
        .eq("workspace_id", workspaceId)
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

  const cards = [
    { title: t("ar", "dashboard.stars"), value: formatStars(balance?.available ?? 0), icon: Star },
    { title: t("ar", "dashboard.pages"), value: String(pagesCount ?? 0), icon: FileImage },
    { title: t("ar", "dashboard.month"), value: String(monthCount ?? 0), icon: Sparkles },
    { title: t("ar", "dashboard.products"), value: String(productsCount ?? 0), icon: Package },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t("ar", "dashboard.title")}</h1>
          <p className="text-slate-500">
            {t("ar", "dashboard.welcome")} {ctx.workspace?.name}
          </p>
        </div>
        <Button asChild>
          <Link href="/generate">{t("ar", "dashboard.cta")}</Link>
        </Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <Card key={card.title}>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle className="text-sm text-slate-500">{card.title}</CardTitle>
              <card.icon className="size-4 text-[#2563EB]" />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{card.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <CardTitle>{t("ar", "dashboard.recent")}</CardTitle>
        </CardHeader>
        <CardContent>
          {!recent?.length ? (
            <p className="text-sm text-slate-500">{t("ar", "dashboard.empty")}</p>
          ) : (
            <ul className="divide-y divide-[#E2E8F0]">
              {recent.map((page) => (
                <li key={page.id} className="flex items-center justify-between py-3">
                  <span>{page.title}</span>
                  <Link href={`/pages/${page.id}`} className="text-sm text-[#2563EB]">
                    {t("ar", "pages.open")}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
