import { ProductsManager } from "@/components/app/products-manager";
import { requireUser } from "@/lib/auth/require-user";
import { createClient } from "@/lib/supabase/server";

export default async function ProductsPage() {
  const ctx = await requireUser();
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("id, name, price, description")
    .eq("workspace_id", ctx.workspace!.id)
    .order("created_at", { ascending: false });

  return <ProductsManager workspaceId={ctx.workspace!.id} initial={data ?? []} />;
}
