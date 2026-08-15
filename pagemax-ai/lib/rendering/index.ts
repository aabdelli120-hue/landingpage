import { env } from "@/lib/env";
import { MockRenderer } from "@/lib/rendering/MockRenderer";
import type { PageRenderer } from "@/lib/rendering/types";

/**
 * Local Chromium rendering is a later worker concern.
 * V1 uses Sharp mock/local JPEG (1080×5000, quality 95) so Vercel does not depend on Playwright.
 */
class LocalRenderer extends MockRenderer {}

export function getRenderer(): PageRenderer {
  if (env.rendererMode === "local") return new LocalRenderer();
  return new MockRenderer();
}
