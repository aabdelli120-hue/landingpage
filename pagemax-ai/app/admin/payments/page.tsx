import { requireAdmin } from "@/lib/auth/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatDzd } from "@/lib/utils";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { t } from "@/lib/i18n";

export default async function AdminPayments() {
  await requireAdmin();
  const db = createAdminClient();
  const { data } = await db
    .from("payments")
    .select("id, amount_dzd, status, purpose, provider, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">{t("ar", "admin.payments")}</h1>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>المبلغ</TableHead>
            <TableHead>الحالة</TableHead>
            <TableHead>الغرض</TableHead>
            <TableHead>المزود</TableHead>
            <TableHead>التاريخ</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data?.map((payment) => (
            <TableRow key={payment.id}>
              <TableCell>{formatDzd(payment.amount_dzd)}</TableCell>
              <TableCell>{payment.status}</TableCell>
              <TableCell>{payment.purpose}</TableCell>
              <TableCell>{payment.provider}</TableCell>
              <TableCell>{new Date(payment.created_at).toLocaleString("ar-DZ")}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
