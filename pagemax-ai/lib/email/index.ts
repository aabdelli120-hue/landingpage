import { env } from "@/lib/env";
import { MockEmailProvider } from "@/lib/email/mock";
import { ResendEmailProvider } from "@/lib/email/resend";
import type { EmailProvider } from "@/lib/email/provider";

export function getEmailProvider(): EmailProvider {
  if (env.emailMode === "resend") return new ResendEmailProvider();
  return new MockEmailProvider();
}
