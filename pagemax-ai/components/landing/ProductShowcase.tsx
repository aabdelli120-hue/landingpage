import type { z } from "zod";
import type { productShowcaseSectionSchema } from "@/lib/ai/schema";

export function ProductShowcase({ section }: { section: z.infer<typeof productShowcaseSectionSchema> }) {
  return (
    <section className="px-12 py-10">
      {section.title ? <h2 className="mb-6 text-center text-3xl font-bold">{section.title}</h2> : null}
      <div className="grid gap-4">
        {section.imageUrls.map((src) => (
          <div key={src} className="overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white p-3">
            {/* Product photo as supplied — never redesigned */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" className="w-full object-contain" />
          </div>
        ))}
      </div>
      {section.caption ? <p className="mt-4 text-center text-slate-500">{section.caption}</p> : null}
    </section>
  );
}
