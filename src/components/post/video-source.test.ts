import { expect, it } from "vitest";

import type { SearchResult } from "@/lib/post-result";

import { shownPosted, shownResult, videoSource } from "./video-source";

const empty = { videoId: null, startSeconds: undefined, checking: false, done: false };
const checking = { videoId: "url-video", startSeconds: 90, checking: true, done: false };
const done = { videoId: "url-video", startSeconds: 90, checking: false, done: true };
const refused = { videoId: "url-video", startSeconds: 90, checking: false, done: false };

it("URL の確認中と確認後は「探す」を止め、確認が済むまで動画は決まらない", () => {
  expect(videoSource(null, checking)).toEqual({ videoId: null, searchLocked: true, urlLocked: false });
  expect(videoSource(null, done)).toEqual({ videoId: "url-video", startSeconds: 90, searchLocked: true, urlLocked: false });
});

it("何も入れていないときと、URL が断られたときは、どちらも操作できる", () => {
  for (const url of [empty, refused]) expect(videoSource(null, url)).toEqual({ videoId: null, searchLocked: false, urlLocked: false });
});

it("候補を選んだら、URL がどの状態でも、使う動画はその候補だけになる（URL の開始秒も使わない）", () => {
  for (const url of [empty, checking, done, refused]) {
    expect(videoSource("picked", url)).toStrictEqual({ videoId: "picked", searchLocked: false, urlLocked: true });
  }
});

it("探している間は、前の結果を出さない", () => {
  const result: SearchResult = { status: "found", candidates: [], hiddenCount: 0, remaining: 4 };

  expect(shownResult(result, true)).toBeNull();
  expect(shownResult(result, false)).toBe(result);
});

it("投稿済みの曲は、候補が見つかったときも、回数が尽きた・失敗したときも出す", () => {
  const posted = [{ id: "s1", title: "ねむり電波塔 - スープ", videoId: "v1", channel: "ねむり電波塔", isFavorite: false }];

  expect(shownPosted({ status: "found", candidates: [], hiddenCount: 0, remaining: 4, posted })).toBe(posted);
  expect(shownPosted({ status: "usedUp", posted })).toBe(posted);
  expect(shownPosted({ status: "error", message: "失敗", posted })).toBe(posted);
  expect(shownPosted({ status: "usedUp" })).toEqual([]);
  expect(shownPosted(null)).toEqual([]);
});
