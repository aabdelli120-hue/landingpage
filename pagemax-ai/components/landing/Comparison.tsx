import type { z } from "zod";
import type { comparisonSectionSchema } from "@/lib/ai/schema";

export function Comparison({ section }: { section: z.infer<typeof comparisonSectionSchema> }) {
  return (
    <section className="px-12 py-10">
      {section.title ? <h2 className="mb-6 text-center text-3xl font-bold">{section.title}</h2> : null}
      <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white">
        <div className="grid grid-cols-3 bg-[#F8FAFC] p-4 font-semibold">
          <span />
          <span>{section.leftTitle}</span>
          <span>{section.rightTitle}</span>
        </div>
        {section.rows.map((row) => (
          <div key={row.label} className="grid grid-cols-3 border-t border-[#E2E8F0] p-4">
            <span className="font-medium">{row.label}</span>
            <span>{row.left}</span>
            <span>{row.right}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
