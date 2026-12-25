import { describe, expect, it } from "vitest";

import { NOTICE_MESSAGES } from "@/lib/constants";
import { isPagePath, noticeMessage, noticePath, type NoticeKey } from "@/lib/notice";

const KEYS = Object.keys(NOTICE_MESSAGES) as NoticeKey[];

describe("noticePath", () => {
  it.each(KEYS)("合言葉 %s を付けたホームのパスを返す", (key) => {
    expect(noticePath(key)).toBe(`/?notice=${key}`);
  });
});

describe("noticeMessage", () => {
  it.each(KEYS)("合言葉 %s は、constants.ts の文に引き当てる", (key) => {
    expect(noticeMessage(key)).toBe(NOTICE_MESSAGES[key]);
  });

  it("ホームへ移す元のパスの合言葉は、そのまま文に引き当てられる", () => {
    const key = new URL(noticePath("song"), "http://localhost").searchParams.get("notice");
    expect(noticeMessage(key)).toBe("この投稿は見られなくなったよ");
  });

  it("理由ごとに文が違う", () => {
    expect(new Set(Object.values(NOTICE_MESSAGES)).size).toBe(KEYS.length);
  });

  it.each([
    ["でたらめな文字", "xyz"],
    ["画面に出したい文そのもの", "<b>こんにちは</b>"],
    ["大文字にした合言葉", "SONG"],
    ["オブジェクトがもともと持つ名前", "toString"],
    ["オブジェクトがもともと持つ名前", "constructor"],
    ["オブジェクトがもともと持つ名前", "__proto__"],
    ["空の文字", ""],
    ["付いていない", null],
    ["付いていない", undefined],
  ])("%s（%j）では、何も出さない", (_, key) => {
    expect(noticeMessage(key)).toBeUndefined();
  });
});

describe("isPagePath", () => {
  it.each([[["dekirame", "page"]], [["songs", "abc", "extra"]], [["mypage2"]], [["v1.2", "about"]], [["日本語のページ"]]])(
    "画面の URL（拡張子なし）は、ホームへ移す（%j）",
    (segments) => {
      expect(isPagePath(segments)).toBe(true);
    },
  );

  it.each([
    [["foo.png"]],
    [["favicon.ico"]],
    [["robots.txt"]],
    [["images", "logo.SVG"]],
    [["sitemap.xml"]],
    [[".well-known", "x"]],
    [[".well-known", "appspecific", "com.chrome.devtools.json"]],
    [["_next", "static", "chunks", "none"]],
    [["api", "none"]],
  ])("ファイルや仕組み用の URL は、ホームへ移さない（%j）", (segments) => {
    expect(isPagePath(segments)).toBe(false);
  });

  it("末尾が点だけ・点で始まらない名前の途中の点は、拡張子とみなさない", () => {
    expect(isPagePath(["foo."])).toBe(true);
    expect(isPagePath(["a.b", "c"])).toBe(true);
  });
});
