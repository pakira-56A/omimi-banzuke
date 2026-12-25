import { describe, expect, it } from "vitest";

import { jpegDataUrl } from "@/lib/profile/test-jpeg";
import { iconResponse, iconSrc } from "@/lib/user-icon";

const GOOGLE_ICON = "https://lh3.googleusercontent.com/a/example";
const versionOf = (src: string | null) => new URL(src ?? "", "http://localhost").searchParams.get("v");

describe("画面に渡すアイコンの URL", () => {
  it("AC-1: 保存した画像は、画像そのものでなく受け口の短い URL になる", () => {
    const src = iconSrc("user-1", jpegDataUrl({ padding: 5000 }));
    expect(src).toMatch(/^\/api\/users\/user-1\/icon\?v=[\w-]{12}$/);
  });

  it("AC-3: 画像を変えると URL も変わる", () => {
    expect(iconSrc("user-1", jpegDataUrl({ padding: 1 }))).not.toBe(iconSrc("user-1", jpegDataUrl({ padding: 2 })));
  });

  it("AC-4: Google の画像 URL はそのまま、無ければ null", () => {
    expect(iconSrc("user-1", GOOGLE_ICON)).toBe(GOOGLE_ICON);
    expect(iconSrc("user-1", null)).toBeNull();
  });
});

describe("アイコンの受け口の返事", () => {
  it("AC-2: 保存した画像を JPEG として返し、nosniff を付ける", async () => {
    const icon = jpegDataUrl({ padding: 10 });
    const response = iconResponse(icon, versionOf(iconSrc("user-1", icon)));
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("image/jpeg");
    expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(response.headers.get("Cache-Control")).toContain("immutable");
    const body = Buffer.from(await response.arrayBuffer());
    expect(`data:image/jpeg;base64,${body.toString("base64")}`).toBe(icon);
  });

  it("AC-3: URL の印が今の画像と違うときは、長く覚えさせない", () => {
    expect(iconResponse(jpegDataUrl(), "old-version").headers.get("Cache-Control")).toBe("no-cache");
    expect(iconResponse(jpegDataUrl(), null).headers.get("Cache-Control")).toBe("no-cache");
  });

  it("AC-2: Google の URL・SVG・アイコンなしは返さない（404。外へ転送もしない）", () => {
    for (const value of [GOOGLE_ICON, "data:image/svg+xml;base64,PHN2Zy8+", undefined]) {
      const response = iconResponse(value, null);
      expect(response.status).toBe(404);
      expect(response.headers.get("Location")).toBeNull();
    }
  });
});
