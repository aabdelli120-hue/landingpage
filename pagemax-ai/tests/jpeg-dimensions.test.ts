import { describe, expect, it } from "vitest";
import sharp from "sharp";
import { MockRenderer } from "@/lib/rendering/MockRenderer";
import { CANVAS_HEIGHT, CANVAS_WIDTH } from "@/lib/rendering/types";

describe("jpeg dimensions", () => {
  it("renders 1080x5000 progressive jpeg", async () => {
    const buffer = await new MockRenderer().renderJpeg({
      productName: "منتج تجريبي",
      price: "1000",
      currency: "DA",
      cta: "اطلب الآن",
      storeName: "متجر",
      locale: "ar",
      sections: [
        { type: "hero", title: "العنوان", body: "وصف" },
        { type: "offer", title: "العرض", body: "1000 DA" },
      ],
    });
    const meta = await sharp(buffer).metadata();
    expect(meta.width).toBe(CANVAS_WIDTH);
    expect(meta.height).toBe(CANVAS_HEIGHT);
    expect(meta.format).toBe("jpeg");
  });
});
