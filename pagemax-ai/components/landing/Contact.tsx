import type { ColorPalette } from "@/lib/ai/schema";
import type { z } from "zod";
import type { contactSectionSchema } from "@/lib/ai/schema";

export function Contact({ section, palette }: { section: z.infer<typeof contactSectionSchema>; palette: ColorPalette }) {
  return (
    <section className="px-12 py-10">
      <div className="rounded-2xl p-8 text-center text-white" style={{ background: palette.primary }}>
        <h2 className="text-3xl font-bold">{section.title ?? "تواصل معنا"}</h2>
        {section.phone ? <p className="mt-4 text-xl">{section.phone}</p> : null}
        {section.whatsapp ? <p className="mt-1 text-xl">{section.whatsapp}</p> : null}
        {section.cta ? <p className="mt-6 text-lg font-semibold">{section.cta}</p> : null}
      </div>
    </section>
  );
}
