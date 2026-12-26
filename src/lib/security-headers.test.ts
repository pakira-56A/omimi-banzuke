import { describe, expect, it } from "vitest";

import nextConfig from "../../next.config";
import { SECURITY_HEADERS } from "./security-headers";

describe("守りのヘッダー", () => {
  it("全ページに、枠への埋め込みを断るヘッダーを付ける", async () => {
    const rules = await nextConfig.headers?.();
    const all = rules?.find((rule) => rule.source === "/:path*");
    expect(all?.headers).toEqual(SECURITY_HEADERS);
    const values = Object.fromEntries(SECURITY_HEADERS.map((header) => [header.key, header.value]));
    expect(values["X-Frame-Options"]).toBe("DENY");
    expect(values["Content-Security-Policy"]).toContain("frame-ancestors 'none'");
    expect(values["X-Content-Type-Options"]).toBe("nosniff");
    // YouTube のプレーヤーが動くよう、サイト名は渡す
    expect(values["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
  });
});
