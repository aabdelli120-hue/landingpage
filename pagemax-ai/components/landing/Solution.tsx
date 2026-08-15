import type { z } from "zod";
import type { solutionSectionSchema } from "@/lib/ai/schema";

export function Solution({ section }: { section: z.infer<typeof solutionSectionSchema> }) {
  return (
    <section className="px-12 py-10">
      {section.title ? <h2 className="mb-4 text-center text-3xl font-bold">{section.title}</h2> : null}
      {section.body ? <p className="mb-4 text-center text-lg text-slate-600">{section.body}</p> : null}
      {section.items?.length ? (
        <ul className="space-y-2">
          {section.items.map((item) => (
            <li key={item} className="rounded-xl bg-white px-5 py-4 ring-1 ring-[#E2E8F0]">
              {item}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
