import { describe, expect, test } from "vitest";

import { toAnalyticsUrl } from "@/lib/analytics";

const at = (path: string) => `https://example.com${path}`;

describe("アクセス解析に送る URL", () => {
  test("利用者の ID は消す", () => {
    expect(toAnalyticsUrl(at("/users/0b7c1f0e-1111-4222-8333-444455556666"))).toBe(at("/users/[id]"));
    expect(toAnalyticsUrl(at("/users/abc/more?x=1"))).toBe(at("/users/[id]/more"));
  });

  test("「?」以降と「#」以降は消す", () => {
    expect(toAnalyticsUrl(at("/?q=検索した言葉"))).toBe(at("/"));
    expect(toAnalyticsUrl(at("/post/edit?id=123#top"))).toBe(at("/post/edit"));
  });

  test("曲のページは、どの曲かが分かるまま送る", () => {
    expect(toAnalyticsUrl(at("/songs/dQw4w9WgXcQ?from=x"))).toBe(at("/songs/dQw4w9WgXcQ"));
  });

  test("運営の画面は送らない", () => {
    expect(toAnalyticsUrl(at("/owner"))).toBeNull();
    expect(toAnalyticsUrl(at("/owner/hidden?x=1"))).toBeNull();
    expect(toAnalyticsUrl(at("/owners"))).toBe(at("/owners"));
  });

  test("読み取れない URL は送らない", () => {
    expect(toAnalyticsUrl("/users/abc")).toBeNull();
  });
});
