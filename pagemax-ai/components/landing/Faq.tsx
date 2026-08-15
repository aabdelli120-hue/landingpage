import type { z } from "zod";
import type { faqSectionSchema } from "@/lib/ai/schema";

export function Faq({ section }: { section: z.infer<typeof faqSectionSchema> }) {
  return (
    <section className="px-12 py-10">
      {section.title ? <h2 className="mb-6 text-center text-3xl font-bold">{section.title}</h2> : null}
      <div className="space-y-3">
        {section.items.map((item) => (
          <div key={item.question} className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
            <h3 className="font-semibold">{item.question}</h3>
            <p className="mt-2 text-slate-600">{item.answer}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
