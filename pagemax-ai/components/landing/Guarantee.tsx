import type { z } from "zod";
import type { guaranteeSectionSchema } from "@/lib/ai/schema";

export function Guarantee({ section }: { section: z.infer<typeof guaranteeSectionSchema> }) {
  if (!section.body && !section.title) return null;
  return (
    <section className="px-12 py-10">
      <div className="rounded-2xl border border-[#16A34A]/30 bg-[#16A34A]/5 p-8 text-center">
        {section.title ? <h2 className="text-2xl font-bold text-[#166534]">{section.title}</h2> : null}
        {section.body ? <p className="mt-3 text-lg text-[#166534]">{section.body}</p> : null}
      </div>
    </section>
  );
}
