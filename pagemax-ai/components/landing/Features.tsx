import type { z } from "zod";
import type { featuresSectionSchema } from "@/lib/ai/schema";

export function Features({ section }: { section: z.infer<typeof featuresSectionSchema> }) {
  return (
    <section className="px-12 py-10">
      {section.title ? <h2 className="mb-6 text-center text-3xl font-bold">{section.title}</h2> : null}
      <ul className="space-y-3">
        {section.items.map((item) => (
          <li key={item.title} className="rounded-2xl bg-white px-6 py-5 ring-1 ring-[#E2E8F0]">
            <strong className="text-lg">{item.title}</strong>
            {item.body ? <p className="mt-1 text-slate-600">{item.body}</p> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
