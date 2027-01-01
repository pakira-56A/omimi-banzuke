import { describe, expect, it } from "vitest";

import { SITE_URL } from "@/lib/constants";
import { buildUserShareUrl, buildXReviewsUrl, buildXShareUrl } from "@/lib/x-share";

// 文面は定数から組み立てず、X に出る文字のまま書く（定数の書き間違いにも気づけるように）
const HASHTAGS = "#お耳が中毒番付 #RUNTEQ祭";

function readShare(href: string) {
  const share = new URL(href);
  expect(`${share.origin}${share.pathname}`).toBe("https://x.com/intent/post");
  return share.searchParams.get("text");
}

describe("曲の X シェア", () => {
  it.each([
    ["dopamine", "💥"],
    ["serotonin", "🌿"],
    ["laugh", "😊"],
  ] as const)("曲名のすぐ後ろに「を布教します」と部門の絵文字を付け、曲のページの URL を載せる（%s）", (category, emoji) => {
    expect(readShare(buildXShareUrl({ id: "song1", title: "曲名 & #記号 100%+?", category }))).toBe(
      `\n${HASHTAGS}\n曲名 & #記号 100%+?を布教します${emoji}\n${SITE_URL}/songs/song1`,
    );
  });
});

describe("投稿一覧の X シェア", () => {
  it("「中毒になった曲一覧」のすぐ後ろに「を布教します🎧🎶」を付け、名前でなくユーザーIDの URL を載せる", () => {
    expect(readShare(buildUserShareUrl("なまえ & #記号", "AbC123"))).toBe(
      `\n${HASHTAGS}\nなまえ & #記号が中毒になった曲一覧を布教します🎧🎶\n${SITE_URL}/users/AbC123`,
    );
  });
});

describe("みんなの感想の X 検索", () => {
  it("「#お耳が中毒番付」のハッシュタグ検索を、最新順で開く URL を作る", () => {
    expect(buildXReviewsUrl()).toBe(
      "https://x.com/hashtag/%E3%81%8A%E8%80%B3%E3%81%8C%E4%B8%AD%E6%AF%92%E7%95%AA%E4%BB%98?src=hashtag_click&f=live",
    );
  });
});
