"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n";

export function PageActions({ id, signedUrl }: { id: string; signedUrl: string | null }) {
  const router = useRouter();
  const [zoom, setZoom] = useState(0.32);
  const [busy, setBusy] = useState(false);

  async function post(path: string) {
    setBusy(true);
    try {
      const response = await fetch(path, { method: "POST" });
      const payload = (await response.json()) as {
        error?: string;
        landingPageId?: string;
        url?: string;
      };
      if (!response.ok) throw new Error(payload.error ?? t("ar", "common.error"));
      if (payload.url) window.location.href = payload.url;
      if (payload.landingPageId && payload.landingPageId !== id) {
        router.push(`/pages/${payload.landingPageId}`);
      }
      toast.success("تم");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("ar", "common.error"));
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!confirm(t("ar", "pages.confirmDelete"))) return;
    setBusy(true);
    try {
      const response = await fetch(`/api/pages/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error();
      router.push("/pages");
      router.refresh();
    } catch {
      toast.error(t("ar", "common.error"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      {signedUrl ? (
        <div className="overflow-auto rounded-2xl border border-[#E2E8F0] bg-[#F1F5F9] p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={signedUrl}
            alt={t("ar", "pages.preview")}
            style={{ width: 1080 * zoom }}
            className="mx-auto h-auto"
          />
        </div>
      ) : (
        <p className="text-sm text-slate-500">{t("ar", "pages.preview")}</p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => setZoom((z) => Math.min(1, z + 0.1))}>
          {t("ar", "pages.zoom")} +
        </Button>
        <Button variant="outline" onClick={() => setZoom((z) => Math.max(0.15, z - 0.1))}>
          {t("ar", "pages.zoom")} -
        </Button>
        <Button variant="outline" onClick={() => post(`/api/pages/${id}/download`)} disabled={busy}>
          {t("ar", "pages.download")}
        </Button>
        <Button variant="outline" onClick={() => post(`/api/pages/${id}/email`)} disabled={busy}>
          {t("ar", "pages.email")}
        </Button>
        <Button variant="outline" onClick={() => post(`/api/pages/${id}/regenerate`)} disabled={busy}>
          {t("ar", "pages.regenerate")}
        </Button>
        <Button variant="outline" onClick={() => post(`/api/pages/${id}/duplicate`)} disabled={busy}>
          {t("ar", "pages.duplicate")}
        </Button>
        <Button variant="danger" onClick={remove} disabled={busy}>
          {t("ar", "pages.delete")}
        </Button>
      </div>
      <p className="text-xs text-slate-500">{t("ar", "pages.duplicateHint")}</p>
    </div>
  );
}
