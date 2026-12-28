import { expect, it } from "vitest";

import { POST_ERRORS, VIDEO_REFUSALS } from "@/lib/constants";
import { canRetryCheck } from "@/lib/post-result";

const failed = (message: string) => ({ status: "error", message }) as const;

it.each([POST_ERRORS.failed, POST_ERRORS.youtubeFailed])("一時的な失敗は、同じ URL のまま確かめ直せる（%s）", (message) => {
  expect(canRetryCheck(failed(message))).toBe(true);
});

it.each([POST_ERRORS.videoLookupsUsedUp, POST_ERRORS.invalid, ...Object.values(VIDEO_REFUSALS)])(
  "動画が断られたとき・回数を使い切ったときは、確かめ直させない（%s）",
  (message) => {
    expect(canRetryCheck(failed(message))).toBe(false);
  },
);

it("確認できた・投稿済み・まだ結果が無いときは、確かめ直させない", () => {
  expect(canRetryCheck({ status: "ok", title: "曲", channel: "投稿者", viewCount: 1 })).toBe(false);
  expect(canRetryCheck({ status: "duplicate", songId: "s1" })).toBe(false);
  expect(canRetryCheck(null)).toBe(false);
});
