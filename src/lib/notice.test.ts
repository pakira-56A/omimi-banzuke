import { describe, expect, it } from "vitest";

import { NOTICE_MESSAGES } from "@/lib/constants";
import { noticeMessage, noticePath, type NoticeKey } from "@/lib/notice";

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
