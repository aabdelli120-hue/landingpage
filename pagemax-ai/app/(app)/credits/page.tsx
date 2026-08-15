import { requireUser } from "@/lib/auth/require-user";
import { createClient } from "@/lib/supabase/server";
import { t } from "@/lib/i18n";
import { formatStars } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default async function CreditsPage() {
  const ctx = await requireUser();
  const supabase = await createClient();
  const [{ data: balance }, { data: txs }] = await Promise.all([
    supabase.from("credit_balances").select("available, reserved").eq("workspace_id", ctx.workspace!.id).maybeSingle(),
    supabase
      .from("credit_transactions")
      .select("id, type, amount, balance_after, created_at")
      .eq("workspace_id", ctx.workspace!.id)
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t("ar", "credits.title")}</h1>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t("ar", "credits.available")}</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-bold">{formatStars(balance?.available ?? 0)}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{t("ar", "credits.reserved")}</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-bold">{formatStars(balance?.reserved ?? 0)}</CardContent>
        </Card>
      </div>
      {!txs?.length ? (
        <p className="text-sm text-slate-500">{t("ar", "credits.empty")}</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>النوع</TableHead>
              <TableHead>المقدار</TableHead>
              <TableHead>الرصيد بعد</TableHead>
              <TableHead>التاريخ</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {txs.map((tx) => (
              <TableRow key={tx.id}>
                <TableCell>{tx.type}</TableCell>
                <TableCell>{tx.amount}</TableCell>
                <TableCell>{tx.balance_after}</TableCell>
                <TableCell>{new Date(tx.created_at).toLocaleString("ar-DZ")}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
