import type { ColorPalette } from "@/lib/ai/schema";
import type { z } from "zod";
import type { ctaSectionSchema } from "@/lib/ai/schema";

export function Cta({ section, palette }: { section: z.infer<typeof ctaSectionSchema>; palette: ColorPalette }) {
  return (
    <section className="px-12 py-12">
      <div className="rounded-3xl px-8 py-12 text-center text-white" style={{ background: palette.secondary ?? "#0F172A" }}>
        <h2 className="text-4xl font-bold">{section.headline}</h2>
        {section.body ? <p className="mt-4 text-lg opacity-90">{section.body}</p> : null}
        {section.cta ? (
          <p className="mt-8 inline-flex rounded-2xl px-10 py-4 text-2xl font-bold" style={{ background: palette.primary }}>
            {section.cta}
          </p>
        ) : null}
      </div>
    </section>
  );
}
