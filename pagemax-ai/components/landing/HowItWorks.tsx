import type { z } from "zod";
import type { howItWorksSectionSchema } from "@/lib/ai/schema";

export function HowItWorks({ section }: { section: z.infer<typeof howItWorksSectionSchema> }) {
  return (
    <section className="px-12 py-10">
      {section.title ? <h2 className="mb-6 text-center text-3xl font-bold">{section.title}</h2> : null}
      <ol className="space-y-4">
        {section.steps.map((step, index) => (
          <li key={step.title} className="flex gap-4 rounded-2xl bg-white p-5 ring-1 ring-[#E2E8F0]">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#2563EB] font-bold text-white">
              {index + 1}
            </span>
            <div>
              <h3 className="text-lg font-semibold">{step.title}</h3>
              {step.body ? <p className="text-slate-600">{step.body}</p> : null}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
