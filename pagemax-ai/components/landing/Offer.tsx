import type { ColorPalette } from "@/lib/ai/schema";
import type { z } from "zod";
import type { offerSectionSchema, pricingSectionSchema } from "@/lib/ai/schema";

type OfferLike = z.infer<typeof offerSectionSchema> | z.infer<typeof pricingSectionSchema>;

export function Offer({ section, palette }: { section: OfferLike; palette: ColorPalette }) {
  const details = "details" in section ? section.details : "note" in section ? section.note : undefined;
  return (
    <section className="px-12 py-12">
      <div className="rounded-3xl p-10 text-center text-white" style={{ background: palette.primary }}>
        {section.title ? <h2 className="text-3xl font-bold">{section.title}</h2> : null}
        <p className="mt-4 text-5xl font-extrabold">{section.price}</p>
        {section.oldPrice ? <p className="mt-2 text-xl line-through opacity-80">{section.oldPrice}</p> : null}
        {"discount" in section && section.discount ? <p className="mt-3 text-lg">{section.discount}</p> : null}
        {details ? <p className="mt-4 text-lg opacity-90">{details}</p> : null}
        {section.cta ? (
          <p className="mt-8 inline-flex rounded-2xl bg-white px-10 py-4 text-2xl font-bold" style={{ color: palette.primary }}>
            {section.cta}
          </p>
        ) : null}
      </div>
    </section>
  );
}
