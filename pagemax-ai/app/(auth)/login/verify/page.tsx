"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { t } from "@/lib/i18n";

function VerifyForm() {
  const router = useRouter();
  const params = useSearchParams();
  const email = params.get("email") ?? "";
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(false);

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.verifyOtp({ email, token, type: "email" });
      if (error) throw error;
      router.replace("/dashboard");
    } catch {
      toast.error(t("ar", "auth.error"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4">
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8">
        <h1 className="text-2xl font-bold">{t("ar", "auth.otp.title")}</h1>
        <p className="mt-1 text-sm text-slate-500">
          {t("ar", "auth.otp.sub")} {email}
        </p>
        <form onSubmit={verify} className="mt-6 space-y-4">
          <Input
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={6}
            required
            value={token}
            onChange={(e) => setToken(e.target.value.replace(/\D/g, "").slice(0, 6))}
            className="text-center text-2xl tracking-[0.4em]"
            placeholder="000000"
          />
          <Button type="submit" className="w-full" disabled={loading || token.length !== 6}>
            {t("ar", "auth.otp.verify")}
          </Button>
        </form>
        <Link href="/login" className="mt-4 block text-center text-sm text-[#2563EB]">
          {t("ar", "auth.back")}
        </Link>
      </div>
    </main>
  );
}

export default function VerifyPage() {
  return (
    <Suspense>
      <VerifyForm />
    </Suspense>
  );
}
