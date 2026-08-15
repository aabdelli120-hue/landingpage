import type { ColorPalette } from "@/lib/ai/schema";
import type { z } from "zod";
import type { heroSectionSchema } from "@/lib/ai/schema";

type HeroSection = z.infer<typeof heroSectionSchema>;

export function Hero({ section, palette }: { section: HeroSection; palette: ColorPalette }) {
  return (
    <section className="px-12 py-16 text-center" style={{ background: palette.primary, color: "#fff" }}>
      {section.badge ? (
        <p className="mb-4 inline-block rounded-full bg-white/15 px-4 py-1 text-sm">{section.badge}</p>
      ) : null}
      <h1 className="text-5xl leading-tight font-bold">{section.headline}</h1>
      {section.subheadline ? <p className="mx-auto mt-6 max-w-[820px] text-xl leading-relaxed text-white/90">{section.subheadline}</p> : null}
      {section.imageUrl ? (
        <div className="mt-10 overflow-hidden rounded-3xl bg-white p-4">
          {/* Product photo as supplied — never redesigned */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={section.imageUrl} alt={section.headline} className="mx-auto max-h-[720px] w-full object-contain" />
        </div>
      ) : null}
      {section.cta ? (
        <p className="mt-8 inline-flex rounded-2xl bg-white px-10 py-4 text-2xl font-bold" style={{ color: palette.primary }}>
          {section.cta}
        </p>
      ) : null}
    </section>
  );
}
