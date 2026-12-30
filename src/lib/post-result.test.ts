import { UnrecognizedActionError } from "next/dist/client/components/unrecognized-action-error";
import { expect, it } from "vitest";

import { POST_ERRORS, VIDEO_REFUSALS } from "@/lib/constants";
import { canRetryCheck, isOutdated, orFailure } from "@/lib/post-result";

const failed = (message: string) => ({ status: "error", message }) as const;

it.each([POST_ERRORS.failed, POST_ERRORS.youtubeFailed])("一時的な失敗は、同じ URL のまま確かめ直せる（%s）", (message) => {
  expect(canRetryCheck(failed(message))).toBe(true);
});

it.each([POST_ERRORS.outdated, POST_ERRORS.videoLookupsUsedUp, POST_ERRORS.invalid, ...Object.values(VIDEO_REFUSALS)])(
  "画面が古い版のまま・動画が断られたとき・回数を使い切ったときは、確かめ直させない（%s）",
  (message) => {
    expect(canRetryCheck(failed(message))).toBe(false);
  },
);

it("確認できた・投稿済み・まだ結果が無いときは、確かめ直させない", () => {
  expect(canRetryCheck({ status: "ok", title: "曲", channel: "投稿者", viewCount: 1 })).toBe(false);
  expect(canRetryCheck({ status: "duplicate", songId: "s1" })).toBe(false);
  expect(canRetryCheck(null)).toBe(false);
});

it("画面が古い版のままで断られたときは、再読み込みを案内する", async () => {
  const result = await orFailure(Promise.reject(new UnrecognizedActionError("not found")), "保存できなかった");
  expect(result).toEqual(failed(POST_ERRORS.outdated));
  expect(isOutdated(failed(POST_ERRORS.outdated))).toBe(true);
});

it("それ以外の失敗は、いつもの文言か、渡した文言にする", async () => {
  const offline = () => Promise.reject(new TypeError("Failed to fetch"));
  expect(await orFailure(offline())).toEqual(failed(POST_ERRORS.failed));
  expect(await orFailure(offline(), "保存できなかった")).toEqual(failed("保存できなかった"));
  expect(isOutdated(failed(POST_ERRORS.failed))).toBe(false);
  expect(isOutdated({ status: "done" })).toBe(false);
});

it("成功したときは、結果をそのまま返す", async () => {
  expect(await orFailure(Promise.resolve({ status: "done" }))).toEqual({ status: "done" });
});
