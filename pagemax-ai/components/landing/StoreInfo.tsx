import type { z } from "zod";
import type { storeInfoSectionSchema } from "@/lib/ai/schema";

export function StoreInfo({ section }: { section: z.infer<typeof storeInfoSectionSchema> }) {
  return (
    <section className="px-12 py-10">
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center">
        {section.storeName ? <h2 className="text-2xl font-bold">{section.storeName}</h2> : null}
        {section.deliveryInfo ? <p className="mt-3 text-slate-600">{section.deliveryInfo}</p> : null}
        {section.paymentMethod ? <p className="mt-1 text-slate-600">{section.paymentMethod}</p> : null}
        <div className="mt-4 space-y-1 text-sm text-slate-500">
          {section.phone ? <p>{section.phone}</p> : null}
          {section.whatsapp ? <p>{section.whatsapp}</p> : null}
          {section.facebookUrl ? <p>{section.facebookUrl}</p> : null}
          {section.instagramUrl ? <p>{section.instagramUrl}</p> : null}
          {section.storeUrl ? <p>{section.storeUrl}</p> : null}
        </div>
      </div>
    </section>
  );
}
