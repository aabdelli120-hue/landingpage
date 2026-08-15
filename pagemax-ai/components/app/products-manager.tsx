"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createClient } from "@/lib/supabase/client";
import { t } from "@/lib/i18n";
import { useRouter } from "next/navigation";

type Product = {
  id: string;
  name: string;
  price: number | string | null;
  description: string | null;
};

export function ProductsManager({
  workspaceId,
  initial,
}: {
  workspaceId: string;
  initial: Product[];
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createClient();
    const { error } = await supabase.from("products").insert({
      workspace_id: workspaceId,
      name,
      price: price || null,
      description,
    });
    if (error) toast.error(t("ar", "common.error"));
    else {
      toast.success(t("ar", "settings.saved"));
      setName("");
      setPrice("");
      setDescription("");
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t("ar", "products.title")}</h1>
      <form onSubmit={save} className="max-w-xl space-y-3 rounded-2xl border border-[#E2E8F0] bg-white p-6">
        <div className="space-y-2">
          <Label>{t("ar", "products.name")}</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label>{t("ar", "generate.price")}</Label>
          <Input value={price} onChange={(e) => setPrice(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>{t("ar", "generate.description")}</Label>
          <Textarea value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <Button type="submit">{t("ar", "products.save")}</Button>
      </form>
      {!initial.length ? (
        <p className="text-sm text-slate-500">{t("ar", "products.empty")}</p>
      ) : (
        <ul className="divide-y divide-[#E2E8F0] rounded-2xl border border-[#E2E8F0] bg-white">
          {initial.map((product) => (
            <li key={product.id} className="flex justify-between p-4">
              <span className="font-medium">{product.name}</span>
              <span className="text-slate-500">{product.price ?? ""}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
