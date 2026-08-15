import Link from "next/link";
import { requireUser } from "@/lib/auth/require-user";
import { createClient } from "@/lib/supabase/server";
import { t } from "@/lib/i18n";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default async function PagesIndex({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const ctx = await requireUser();
  const resolved = await searchParams;
  const q = typeof resolved.q === "string" ? resolved.q : "";
  const supabase = await createClient();
  let query = supabase
    .from("landing_pages")
    .select("id, title, created_at, template_slug")
    .eq("workspace_id", ctx.workspace!.id)
    .order("created_at", { ascending: false });
  if (q) query = query.ilike("title", `%${q}%`);
  const { data: pages } = await query;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{t("ar", "pages.title")}</h1>
        <Button asChild>
          <Link href="/generate">{t("ar", "dashboard.cta")}</Link>
        </Button>
      </div>
      <form>
        <Input name="q" defaultValue={q} placeholder={t("ar", "pages.search")} />
      </form>
      {!pages?.length ? (
        <div className="rounded-2xl border border-dashed border-[#E2E8F0] bg-white p-12 text-center text-slate-500">
          {t("ar", "pages.empty")}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {pages.map((page) => (
            <Card key={page.id}>
              <CardContent className="p-5">
                <h2 className="font-semibold">{page.title}</h2>
                <p className="mt-1 text-xs text-slate-500">{page.template_slug}</p>
                <Link href={`/pages/${page.id}`} className="mt-4 inline-block text-sm text-[#2563EB]">
                  {t("ar", "pages.open")}
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
