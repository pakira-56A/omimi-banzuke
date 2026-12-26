import { describe, expect, it } from "vitest";

import { SITE_URL } from "@/lib/constants";
import { buildUserShareUrl } from "@/lib/x-share";

describe("投稿一覧の X シェア", () => {
  it("名前でなくユーザーIDの URL（/users/<ID>）を載せる", () => {
    const share = new URL(buildUserShareUrl("なまえ & #記号", "AbC123"));

    expect(`${share.origin}${share.pathname}`).toBe("https://x.com/intent/post");
    expect(share.searchParams.get("text")?.split("\n").at(-1)).toBe(`${SITE_URL}/users/AbC123`);
  });
});
