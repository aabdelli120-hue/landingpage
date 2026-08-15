import type { z } from "zod";
import type { urgencySectionSchema } from "@/lib/ai/schema";

export function Urgency({ section }: { section: z.infer<typeof urgencySectionSchema> }) {
  if (!section.body && !section.title) return null;
  return (
    <section className="px-12 py-8">
      <div className="rounded-2xl border border-[#F59E0B]/40 bg-[#FFFBEB] p-6 text-center">
        {section.title ? <h2 className="text-2xl font-bold text-[#92400E]">{section.title}</h2> : null}
        {section.body ? <p className="mt-2 text-[#92400E]">{section.body}</p> : null}
      </div>
    </section>
  );
}
