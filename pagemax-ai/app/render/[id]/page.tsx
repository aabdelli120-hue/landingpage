import { notFound } from "next/navigation";
import { Canvas } from "@/components/landing/Canvas";
import { LandingDocument } from "@/components/landing/Document";
import { landingPageJsonSchema } from "@/lib/ai/schema";
import { createAdminClient } from "@/lib/supabase/admin";

export default async function RenderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = createAdminClient();
  const { data: version } = await db
    .from("landing_page_versions")
    .select("json_content")
    .eq("id", id)
    .maybeSingle();
  if (!version?.json_content) notFound();
  const parsed = landingPageJsonSchema.safeParse(version.json_content);
  if (!parsed.success) notFound();

  return (
    <div className="flex justify-center bg-slate-200 p-0">
      <Canvas>
        <LandingDocument data={parsed.data} />
      </Canvas>
    </div>
  );
}
