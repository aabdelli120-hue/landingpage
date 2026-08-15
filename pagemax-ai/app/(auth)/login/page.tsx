"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { t } from "@/lib/i18n";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendOtp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { shouldCreateUser: true },
      });
      if (error) throw error;
      toast.success(t("ar", "auth.otpSent"));
      router.push(`/login/verify?email=${encodeURIComponent(email)}`);
    } catch {
      toast.error(t("ar", "auth.error"));
    } finally {
      setLoading(false);
    }
  }

  async function google() {
    const supabase = createClient();
    const origin = window.location.origin;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${origin}/auth/callback` },
    });
    if (error) toast.error(t("ar", "auth.error"));
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4">
      <Link href="/" className="mb-8 text-center text-lg font-bold">
        PageMax <span className="text-[#2563EB]">AI</span>
      </Link>
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold">{t("ar", "auth.login.title")}</h1>
        <p className="mt-1 text-sm text-slate-500">{t("ar", "auth.login.sub")}</p>
        <form onSubmit={sendOtp} className="mt-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">{t("ar", "auth.email")}</Label>
            <Input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t("ar", "auth.emailPlaceholder")}
            />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {t("ar", "auth.sendOtp")}
          </Button>
        </form>
        <div className="my-4 text-center text-xs text-slate-400">{t("ar", "auth.or")}</div>
        <Button type="button" variant="outline" className="w-full" onClick={google}>
          {t("ar", "auth.google")}
        </Button>
      </div>
    </main>
  );
}
