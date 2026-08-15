import type { z } from "zod";
import type { benefitsSectionSchema } from "@/lib/ai/schema";

export function Benefits({ section }: { section: z.infer<typeof benefitsSectionSchema> }) {
  return (
    <section className="px-12 py-12">
      {section.title ? <h2 className="mb-8 text-center text-3xl font-bold">{section.title}</h2> : null}
      <div className="grid gap-4">
        {section.items.map((item) => (
          <div key={item.title} className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
            <h3 className="text-xl font-semibold">{item.title}</h3>
            {item.body ? <p className="mt-2 text-slate-600">{item.body}</p> : null}
          </div>
        ))}
      </div>
    </section>
  );
}
