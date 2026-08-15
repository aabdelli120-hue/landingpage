export const CANVAS_WIDTH = 1080;
export const CANVAS_HEIGHT = 5000;
export const JPEG_QUALITY = 95;

export type RenderInput = {
  productName: string;
  price: string;
  currency: string;
  cta: string;
  storeName?: string;
  sections: Array<{ type: string; title?: string; body?: string }>;
  locale?: "ar" | "fr" | "en";
};

export interface PageRenderer {
  renderJpeg(input: RenderInput): Promise<Buffer>;
}
