import { requireAdmin } from "@/lib/auth/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatDzd } from "@/lib/utils";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { t } from "@/lib/i18n";

export default async function AdminPlans() {
  await requireAdmin();
  const db = createAdminClient();
  const { data } = await db.from("plans").select("*").order("sort_order");

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">{t("ar", "admin.plans")}</h1>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>الاسم</TableHead>
            <TableHead>السعر</TableHead>
            <TableHead>النجوم</TableHead>
            <TableHead>نشط</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data?.map((plan) => (
            <TableRow key={plan.id}>
              <TableCell>{plan.name_ar}</TableCell>
              <TableCell>{formatDzd(plan.price_dzd)}</TableCell>
              <TableCell>{plan.stars + plan.bonus_stars}</TableCell>
              <TableCell>{plan.is_active ? "نعم" : "لا"}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
