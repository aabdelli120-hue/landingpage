export type GenerationEmailInput = {
  to: string;
  productName: string;
  downloadUrl: string;
  pageTitle: string;
};

export interface EmailProvider {
  sendGenerationEmail(input: GenerationEmailInput): Promise<{ id: string }>;
}
