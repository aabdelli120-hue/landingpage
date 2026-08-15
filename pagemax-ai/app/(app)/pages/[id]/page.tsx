import { notFound } from "next/navigation";
import { PageActions } from "@/components/app/page-actions";
import { requireUser } from "@/lib/auth/require-user";
import { createClient } from "@/lib/supabase/server";
import { t } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function PageDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = await requireUser();
  const supabase = await createClient();
  const { data: page } = await supabase
    .from("landing_pages")
    .select("id, title, current_version_id, created_at")
    .eq("id", id)
    .eq("workspace_id", ctx.workspace!.id)
    .maybeSingle();
  if (!page) notFound();

  const { data: versions } = await supabase
    .from("landing_page_versions")
    .select("id, version_number, jpeg_path, created_at")
    .eq("landing_page_id", id)
    .order("version_number", { ascending: false });

  const current = versions?.find((v) => v.id === page.current_version_id) ?? versions?.[0];
  let signedUrl: string | null = null;
  if (current?.jpeg_path) {
    const { data } = await supabase.storage.from("landing-pages").createSignedUrl(current.jpeg_path, 3600);
    signedUrl = data?.signedUrl ?? null;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{page.title}</h1>
        <p className="text-sm text-slate-500">{t("ar", "pages.preview")}</p>
      </div>
      <PageActions id={id} signedUrl={signedUrl} />
      <Card>
        <CardHeader>
          <CardTitle>{t("ar", "pages.versions")}</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm">
            {versions?.map((version) => (
              <li key={version.id} className="flex justify-between">
                <span>v{version.version_number}</span>
                <span className="text-slate-500">{new Date(version.created_at).toLocaleString("ar-DZ")}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
