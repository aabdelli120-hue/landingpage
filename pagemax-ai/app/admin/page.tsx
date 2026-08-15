import { requireAdmin } from "@/lib/auth/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { t } from "@/lib/i18n";

export default async function AdminHome() {
  await requireAdmin();
  const db = createAdminClient();
  const [{ count: users }, { count: gens }, { count: paid }, { data: stars }] = await Promise.all([
    db.from("profiles").select("id", { count: "exact", head: true }),
    db.from("generations").select("id", { count: "exact", head: true }),
    db.from("payments").select("id", { count: "exact", head: true }).eq("status", "paid"),
    db.from("credit_balances").select("available"),
  ]);
  const totalStars = (stars ?? []).reduce((sum, row) => sum + (row.available ?? 0), 0);

  const cards = [
    { title: t("ar", "admin.users"), value: users ?? 0 },
    { title: t("ar", "admin.generations"), value: gens ?? 0 },
    { title: t("ar", "admin.payments"), value: paid ?? 0 },
    { title: "مجموع النجوم", value: totalStars },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardHeader>
            <CardTitle className="text-sm text-slate-500">{card.title}</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-bold">{card.value}</CardContent>
        </Card>
      ))}
    </div>
  );
}
