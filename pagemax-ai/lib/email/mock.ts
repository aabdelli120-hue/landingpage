import type { EmailProvider, GenerationEmailInput } from "@/lib/email/provider";

const sent: GenerationEmailInput[] = [];

export class MockEmailProvider implements EmailProvider {
  async sendGenerationEmail(input: GenerationEmailInput) {
    sent.push(input);
    console.info("[email:mock]", input.to, input.downloadUrl);
    return { id: `mock_email_${sent.length}` };
  }
}

export function getMockEmails() {
  return sent;
}
