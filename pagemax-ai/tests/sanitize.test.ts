import { describe, expect, it } from "vitest";
import { sanitizePlainText, stripHtml } from "@/lib/security/sanitize";

describe("sanitize", () => {
  it("strips html tags", () => {
    expect(stripHtml("<script>alert(1)</script>مرحبا")).toBe("مرحبا");
  });

  it("strips anchors but keeps text", () => {
    expect(stripHtml('<a href="https://evil">اضغط</a>')).toBe("اضغط");
  });

  it("truncates long text", () => {
    expect(sanitizePlainText("أ".repeat(50), 10).length).toBe(10);
  });
});
