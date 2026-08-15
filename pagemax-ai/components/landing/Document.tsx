import type { ColorPalette, LandingPageJson, LandingSection } from "@/lib/ai/schema";
import { Benefits } from "@/components/landing/Benefits";
import { Comparison } from "@/components/landing/Comparison";
import { Contact } from "@/components/landing/Contact";
import { Cta } from "@/components/landing/Cta";
import { Faq } from "@/components/landing/Faq";
import { Features } from "@/components/landing/Features";
import { Footer } from "@/components/landing/Footer";
import { Guarantee } from "@/components/landing/Guarantee";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Offer } from "@/components/landing/Offer";
import { Problem } from "@/components/landing/Problem";
import { ProductShowcase } from "@/components/landing/ProductShowcase";
import { SocialProof } from "@/components/landing/SocialProof";
import { Solution } from "@/components/landing/Solution";
import { StoreInfo } from "@/components/landing/StoreInfo";
import { Urgency } from "@/components/landing/Urgency";

export function LandingDocument({ data }: { data: LandingPageJson }) {
  const palette = data.colorPalette;
  return (
    <div style={{ background: palette.background, color: palette.text }} className="flex min-h-full flex-col">
      {data.sections.map((section, index) => (
        <SectionView key={`${section.type}-${index}`} section={section} palette={palette} />
      ))}
      <Footer storeName={data.productFacts.storeName} />
    </div>
  );
}

function SectionView({ section, palette }: { section: LandingSection; palette: ColorPalette }) {
  switch (section.type) {
    case "hero":
      return <Hero section={section} palette={palette} />;
    case "benefits":
      return <Benefits section={section} />;
    case "product_showcase":
      return <ProductShowcase section={section} />;
    case "problem":
      return <Problem section={section} />;
    case "solution":
      return <Solution section={section} />;
    case "features":
      return <Features section={section} />;
    case "how_it_works":
      return <HowItWorks section={section} />;
    case "comparison":
      return <Comparison section={section} />;
    case "offer":
    case "pricing":
      return <Offer section={section} palette={palette} />;
    case "testimonials":
    case "social_proof":
      return <SocialProof section={section} />;
    case "faq":
      return <Faq section={section} />;
    case "guarantee":
      return <Guarantee section={section} />;
    case "urgency":
      return <Urgency section={section} />;
    case "cta":
      return <Cta section={section} palette={palette} />;
    case "store_info":
      return <StoreInfo section={section} />;
    case "contact":
      return <Contact section={section} palette={palette} />;
    default:
      return null;
  }
}
