import { env } from "@/lib/env";
import type { EmailProvider, GenerationEmailInput } from "@/lib/email/provider";

export class ResendEmailProvider implements EmailProvider {
  async sendGenerationEmail(input: GenerationEmailInput) {
    if (!env.resendApiKey) {
      throw new Error("RESEND_API_KEY is required when EMAIL_MODE=resend.");
    }

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "PageMax AI <noreply@pagemax.ai>",
        to: [input.to],
        subject: `صفحتك جاهزة: ${input.pageTitle}`,
        html: `<p>صفحة <strong>${input.productName}</strong> جاهزة.</p>
<p>حمّل الملف عبر الرابط الموقَّع (لا نرسل مرفقات ضخمة):</p>
<p><a href="${input.downloadUrl}">${input.downloadUrl}</a></p>`,
      }),
    });

    if (!response.ok) {
      throw new Error(`Resend failed: ${response.status} ${await response.text()}`);
    }
    const data = (await response.json()) as { id?: string };
    return { id: data.id ?? "resend" };
  }
}
