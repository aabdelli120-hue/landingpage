import sharp from "sharp";
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  JPEG_QUALITY,
  type PageRenderer,
  type RenderInput,
} from "@/lib/rendering/types";

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export class MockRenderer implements PageRenderer {
  async renderJpeg(input: RenderInput): Promise<Buffer> {
    const dir = input.locale === "ar" ? "rtl" : "ltr";
    const blocks = input.sections.slice(0, 12);
    const blockHeight = 280;
    const startY = 520;

    const sectionRects = blocks
      .map((section, index) => {
        const y = startY + index * (blockHeight + 24);
        const title = escapeXml(section.title || section.type);
        const body = escapeXml((section.body || "").slice(0, 180));
        return `
          <g>
            <rect x="48" y="${y}" width="${CANVAS_WIDTH - 96}" height="${blockHeight}" rx="24" fill="#FFFFFF" stroke="#E2E8F0"/>
            <text x="${CANVAS_WIDTH - 80}" y="${y + 64}" text-anchor="end" font-size="28" fill="#0F172A" font-family="Segoe UI, Arial">${title}</text>
            <text x="${CANVAS_WIDTH - 80}" y="${y + 110}" text-anchor="end" font-size="22" fill="#475569" font-family="Segoe UI, Arial">${body}</text>
          </g>`;
      })
      .join("");

    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${CANVAS_WIDTH}" height="${CANVAS_HEIGHT}" viewBox="0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}" xmlns="http://www.w3.org/2000/svg" direction="${dir}">
  <rect width="100%" height="100%" fill="#F8FAFC"/>
  <rect x="0" y="0" width="${CANVAS_WIDTH}" height="420" fill="#2563EB"/>
  <text x="${CANVAS_WIDTH - 64}" y="90" text-anchor="end" font-size="28" fill="#DBEAFE" font-family="Segoe UI, Arial">PageMax AI</text>
  <text x="${CANVAS_WIDTH - 64}" y="170" text-anchor="end" font-size="48" fill="#FFFFFF" font-family="Segoe UI, Arial">${escapeXml(input.productName)}</text>
  <text x="${CANVAS_WIDTH - 64}" y="240" text-anchor="end" font-size="36" fill="#FFFFFF" font-family="Segoe UI, Arial">${escapeXml(input.price)} ${escapeXml(input.currency)}</text>
  <rect x="64" y="300" width="${CANVAS_WIDTH - 128}" height="72" rx="16" fill="#FFFFFF"/>
  <text x="${CANVAS_WIDTH / 2}" y="348" text-anchor="middle" font-size="28" fill="#2563EB" font-family="Segoe UI, Arial">${escapeXml(input.cta)}</text>
  ${sectionRects}
  <text x="${CANVAS_WIDTH / 2}" y="${CANVAS_HEIGHT - 48}" text-anchor="middle" font-size="20" fill="#64748B" font-family="Segoe UI, Arial">${escapeXml(input.storeName || "")}</text>
</svg>`;

    return sharp(Buffer.from(svg))
      .resize(CANVAS_WIDTH, CANVAS_HEIGHT, { fit: "fill" })
      .jpeg({ quality: JPEG_QUALITY, progressive: true })
      .toBuffer();
  }
}
