import { requireAdmin } from "@/lib/auth/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { t } from "@/lib/i18n";

export default async function AdminGenerations() {
  await requireAdmin();
  const db = createAdminClient();
  const { data } = await db
    .from("generations")
    .select("id, status, stars_consumed, tool_slug, created_at, error_message")
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">{t("ar", "admin.generations")}</h1>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>الحالة</TableHead>
            <TableHead>النجوم</TableHead>
            <TableHead>الأداة</TableHead>
            <TableHead>خطأ</TableHead>
            <TableHead>التاريخ</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data?.map((row) => (
            <TableRow key={row.id}>
              <TableCell>{row.status}</TableCell>
              <TableCell>{row.stars_consumed}</TableCell>
              <TableCell>{row.tool_slug}</TableCell>
              <TableCell className="max-w-xs truncate">{row.error_message}</TableCell>
              <TableCell>{new Date(row.created_at).toLocaleString("ar-DZ")}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
