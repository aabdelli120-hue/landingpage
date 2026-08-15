import type { Metadata } from "next";
import { Cairo, Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "PageMax AI — أنشئ صفحة هبوط احترافية لمنتجك",
    template: "%s | PageMax AI",
  },
  description:
    "حوّل صور منتجك ومعلومات متجرك إلى صفحة هبوط إعلانية جاهزة لفيسبوك وإنستغرام خلال دقائق. بدون مصمم وبدون وكالة.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  openGraph: {
    title: "PageMax AI",
    description: "صفحات هبوط إعلانية بالذكاء الاصطناعي للتجار الجزائريين.",
    locale: "ar_DZ",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} ${jakarta.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#F8FAFC] font-sans text-[#0F172A]">
        <TooltipProvider>
          {children}
          <Toaster />
        </TooltipProvider>
      </body>
    </html>
  );
}
