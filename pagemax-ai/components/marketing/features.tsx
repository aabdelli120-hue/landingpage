import {
  FileImage,
  FolderOpen,
  ImageDown,
  Images,
  Languages,
  LayoutTemplate,
  Layers,
  Mail,
  PenLine,
} from "lucide-react";
import { t } from "@/lib/i18n";
import { Reveal } from "@/components/marketing/reveal";

const items = [
  { icon: LayoutTemplate, n: 1 },
  { icon: PenLine, n: 2 },
  { icon: Layers, n: 3 },
  { icon: ImageDown, n: 4 },
  { icon: FileImage, n: 5 },
  { icon: Images, n: 6 },
  { icon: Languages, n: 7 },
  { icon: FolderOpen, n: 8 },
  { icon: Mail, n: 9 },
] as const;

export function FeatureGrid() {
  return (
    <section id="features" className="scroll-mt-24 bg-white py-20">
      <div className="mx-auto max-w-7xl px-4">
        <Reveal>
          <h2 className="text-center text-3xl font-bold tracking-tight sm:text-4xl">
            {t("ar", "marketing.features.title")}
          </h2>
        </Reveal>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => (
            <Reveal key={item.n} delayMs={index * 40}>
              <article className="group h-full rounded-xl border border-[#E2E8F0] bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#BFDBFE] hover:shadow-[0_12px_30px_-20px_rgba(37,99,235,0.45)]">
                <item.icon className="size-5 text-[#2563EB] transition-transform duration-200 group-hover:scale-110" />
                <h3 className="mt-4 text-base font-semibold">{t("ar", `marketing.features.${item.n}.title`)}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {t("ar", `marketing.features.${item.n}.body`)}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
