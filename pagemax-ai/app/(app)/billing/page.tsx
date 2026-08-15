import { requireUser } from "@/lib/auth/require-user";
import { fetchPlans, fetchStarPackages } from "@/lib/catalog";
import { createClient } from "@/lib/supabase/server";
import { t } from "@/lib/i18n";
import { formatDzd, formatStars } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckoutButtons } from "@/components/app/checkout-buttons";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default async function BillingPage() {
  const ctx = await requireUser();
  const supabase = await createClient();
  const [plans, packs, { data: balance }, { data: sub }, { data: payments }] = await Promise.all([
    fetchPlans(),
    fetchStarPackages(),
    supabase.from("credit_balances").select("available").eq("workspace_id", ctx.workspace!.id).maybeSingle(),
    supabase
      .from("subscriptions")
      .select("status, renews_at, plans(name_ar, name_en, price_dzd)")
      .eq("workspace_id", ctx.workspace!.id)
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("payments")
      .select("id, amount_dzd, status, purpose, created_at")
      .eq("workspace_id", ctx.workspace!.id)
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  const plan = sub?.plans as { name_ar: string; price_dzd: number } | { name_ar: string; price_dzd: number }[] | null;
  const planRow = Array.isArray(plan) ? plan[0] : plan;

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">{t("ar", "billing.title")}</h1>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t("ar", "billing.current")}</CardTitle>
          </CardHeader>
          <CardContent>
            {planRow ? (
              <>
                <p className="text-xl font-bold">{planRow.name_ar}</p>
                <p className="text-sm text-slate-500">
                  {t("ar", "billing.entitlement")} {sub?.renews_at ? new Date(sub.renews_at).toLocaleDateString("ar-DZ") : ""}
                </p>
                <p className="mt-2 text-xs text-slate-400">{t("ar", "billing.noAutorenew")}</p>
              </>
            ) : (
              <p className="text-slate-500">{t("ar", "billing.none")}</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{t("ar", "billing.stars")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{formatStars(balance?.available ?? 0)}</p>
          </CardContent>
        </Card>
      </div>
      <CheckoutButtons plans={plans} packs={packs} />
      <Card>
        <CardHeader>
          <CardTitle>{t("ar", "billing.transactions")}</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>المبلغ</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead>الغرض</TableHead>
                <TableHead>التاريخ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments?.map((payment) => (
                <TableRow key={payment.id}>
                  <TableCell>{formatDzd(payment.amount_dzd)}</TableCell>
                  <TableCell>{payment.status}</TableCell>
                  <TableCell>{payment.purpose}</TableCell>
                  <TableCell>{new Date(payment.created_at).toLocaleString("ar-DZ")}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
