import type { z } from "zod";
import type { socialProofSectionSchema, testimonialsSectionSchema } from "@/lib/ai/schema";

type Proof = z.infer<typeof socialProofSectionSchema> | z.infer<typeof testimonialsSectionSchema>;

export function SocialProof({ section }: { section: Proof }) {
  if (section.type === "testimonials") {
    if (!section.items.length) return null;
    return (
      <section className="px-12 py-10">
        {section.title ? <h2 className="mb-6 text-center text-3xl font-bold">{section.title}</h2> : null}
        <div className="space-y-3">
          {section.items.map((item) => (
            <blockquote key={item.quote} className="rounded-2xl bg-white p-6 ring-1 ring-[#E2E8F0]">
              <p className="text-lg">“{item.quote}”</p>
              {item.name ? (
                <footer className="mt-3 text-sm text-slate-500">
                  {item.name}
                  {item.city ? ` — ${item.city}` : ""}
                </footer>
              ) : null}
            </blockquote>
          ))}
        </div>
      </section>
    );
  }
  return (
    <section className="px-12 py-10">
      {section.title ? <h2 className="mb-6 text-center text-3xl font-bold">{section.title}</h2> : null}
      <ul className="space-y-2">
        {section.items.map((item) => (
          <li key={item} className="rounded-xl bg-white px-5 py-4 ring-1 ring-[#E2E8F0]">
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
