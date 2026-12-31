import { describe, expect, it } from "vitest";

import { countListenRow, DEFAULT_LISTEN_FILTER, listenMode, parseListenCondition, pickListenSongs, withListenMode, withoutLoginRows, type ListenFilter } from "@/lib/listen-filter";
import { songIds, testSong } from "@/lib/test-song";

// 自分の投稿の扱い（対象・除外）は src/db/songs.test.ts でも見ている。ここは再生順と、ほかの絞り込み
const songs = [
  testSong("古い・2件", { favoriteCount: 2, postedAt: "2026-12-01T00:00:00.000Z", oshiPoints: ["voice"] }),
  testSong("新しい・2件", { favoriteCount: 2, postedAt: "2026-12-03T00:00:00.000Z", isFavorite: true }),
  testSong("自分の曲", { favoriteCount: 5, postedAt: "2026-12-02T00:00:00.000Z", postedById: "me", category: "dopamine", isSensitive: true }),
];

const pick = (patch: Partial<ListenFilter>, viewerId?: string) =>
  songIds(pickListenSongs(songs, { ...DEFAULT_LISTEN_FILTER, order: "newest", ...patch }, { viewerId }));

describe("聞く曲の再生順", () => {
  it("人気順は、お気に入りの多い順で、同じ数は新しい順", () => {
    expect(pick({ order: "popular" })).toEqual(["自分の曲", "新しい・2件", "古い・2件"]);
  });

  it("新着順は、投稿が新しい順", () => {
    expect(pick({ order: "newest" })).toEqual(["新しい・2件", "自分の曲", "古い・2件"]);
  });

  it("シャッフルは、同じ曲を過不足なく返す", () => {
    expect(pick({ order: "shuffle" }).sort()).toEqual(pick({}).sort());
  });
});

describe("聞く曲の絞り込み", () => {
  it("部門と中毒ポイントで絞る", () => {
    expect(pick({ categories: ["dopamine"] })).toEqual(["自分の曲"]);
    expect(pick({ oshiPoints: ["voice"] })).toEqual(["古い・2件"]);
  });

  it("お気に入りだけにする・お気に入りを除く", () => {
    expect(pick({ target: "favorites" })).toEqual(["新しい・2件"]);
    expect(pick({ excludeFavorites: true })).toEqual(["自分の曲", "古い・2件"]);
  });

  it("自分の投稿を除く。未ログインなら「自分の投稿」は0曲", () => {
    expect(pick({ excludeMine: true }, "me")).toEqual(["新しい・2件", "古い・2件"]);
    expect(pick({ target: "mine" })).toEqual([]);
  });

  it("センシティブの印が付いた曲を除く。除かなければ混ざる", () => {
    expect(pick({ excludeSensitive: true })).toEqual(["新しい・2件", "古い・2件"]);
    expect(pick({})).toContain("自分の曲");
  });

  it("センシティブの印が付いた曲だけにする。未ログインでも選べる", () => {
    expect(pick({ target: "sensitive" })).toEqual(["自分の曲"]);
    expect(pick({ target: "sensitive", categories: ["laugh"] })).toEqual([]);
  });

  it("対象も除外もセンシティブなら0曲", () => {
    expect(pick({ target: "sensitive", excludeSensitive: true })).toEqual([]);
  });
});

// 絞り込みモーダルの「再生対象」の行の名前の末尾に出す件数
describe("再生対象の行の件数", () => {
  const people = { viewerId: "me", posterId: "me" };

  it("行に当たる曲の数を返す", () => {
    expect(countListenRow(songs, DEFAULT_LISTEN_FILTER, "favorites", people)).toBe(1);
    expect(countListenRow(songs, DEFAULT_LISTEN_FILTER, "mine", people)).toBe(1);
    expect(countListenRow(songs, DEFAULT_LISTEN_FILTER, "sensitive", people)).toBe(1);
    expect(countListenRow(songs, DEFAULT_LISTEN_FILTER, "user", people)).toBe(1);
  });

  it("選んでいる部門・中毒ポイントに当てはまる曲だけ数える", () => {
    expect(countListenRow(songs, { ...DEFAULT_LISTEN_FILTER, categories: ["dopamine"] }, "favorites", people)).toBe(0);
    expect(countListenRow(songs, { ...DEFAULT_LISTEN_FILTER, categories: ["dopamine"] }, "sensitive", people)).toBe(1);
    expect(countListenRow(songs, { ...DEFAULT_LISTEN_FILTER, oshiPoints: ["voice"] }, "mine", people)).toBe(0);
  });

  it("行の「だけ」「除く」には左右されない", () => {
    expect(countListenRow(songs, { ...DEFAULT_LISTEN_FILTER, target: "favorites", excludeSensitive: true }, "sensitive", people)).toBe(1);
  });
});

// 絞り込みモーダルの「再生対象」。行ごとに「ふくむ｜だけ｜除く」から1つ選ぶ
describe("再生対象の行の切り替え", () => {
  it("初期は、どの行も「ふくむ」", () => {
    for (const row of ["favorites", "mine", "sensitive", "user"] as const) expect(listenMode(DEFAULT_LISTEN_FILTER, row)).toBe("include");
  });

  it("「だけ」は同時に1行だけ。ほかの行の「だけ」は「ふくむ」に戻り、「除く」は残る", () => {
    const first = withListenMode(withListenMode(DEFAULT_LISTEN_FILTER, "sensitive", "exclude"), "favorites", "only");
    const second = withListenMode(first, "mine", "only");
    expect(second.target).toBe("mine");
    expect(listenMode(second, "favorites")).toBe("include");
    expect(listenMode(second, "sensitive")).toBe("exclude");
  });

  it("同じ行で「だけ」と「除く」は同時に立たない", () => {
    const only = withListenMode(DEFAULT_LISTEN_FILTER, "sensitive", "only");
    const excluded = withListenMode(only, "sensitive", "exclude");
    expect(excluded).toMatchObject({ target: "all", excludeSensitive: true });
    expect(withListenMode(excluded, "sensitive", "only")).toMatchObject({ target: "sensitive", excludeSensitive: false });
  });

  it("「ふくむ」に戻すと、その行の「だけ」も「除く」も外れる。ほかの行の「だけ」は変えない", () => {
    const only = withListenMode(DEFAULT_LISTEN_FILTER, "mine", "only");
    expect(withListenMode(only, "mine", "include")).toEqual(DEFAULT_LISTEN_FILTER);
    expect(withListenMode(withListenMode(only, "favorites", "exclude"), "favorites", "include")).toEqual(only);
  });

  it("投稿者の行は「ふくむ」と「だけ」。ほかの行の「除く」は変えない", () => {
    const excluded = withListenMode(DEFAULT_LISTEN_FILTER, "mine", "exclude");
    const user = withListenMode(excluded, "user", "only");
    expect(user).toMatchObject({ target: "user", excludeMine: true });
    expect(withListenMode(user, "user", "include")).toEqual(excluded);
  });
});


describe("未ログインで選べない行を戻す", () => {
  it("お気に入り・自分の投稿の「だけ」「除く」を「ふくむ」に戻し、ほかは変えない", () => {
    expect(withoutLoginRows({ ...DEFAULT_LISTEN_FILTER, target: "favorites", excludeMine: true, excludeSensitive: true })).toEqual({ ...DEFAULT_LISTEN_FILTER, excludeSensitive: true });
    const sensitiveOnly: ListenFilter = { ...DEFAULT_LISTEN_FILTER, target: "sensitive", excludeFavorites: true };
    expect(withoutLoginRows(sensitiveOnly)).toEqual({ ...DEFAULT_LISTEN_FILTER, target: "sensitive" });
  });
});

describe("保存されていた条件の確かめ", () => {
  const filter: ListenFilter = { ...DEFAULT_LISTEN_FILTER, categories: ["laugh"], target: "mine", excludeSensitive: true };

  it("正しい値は通す。知らない項目は捨てる", () => {
    expect(parseListenCondition({ filter: { ...filter, extra: 1 }, extra: 2 })).toEqual({ filter });
    const poster = { id: "u1", name: "たろう" };
    expect(parseListenCondition({ filter: { ...filter, target: "user" }, poster: { ...poster, extra: 1 } })).toEqual({ filter: { ...filter, target: "user" }, poster });
  });

  it("形が合わない値は null", () => {
    for (const value of [null, "x", {}, { filter: { ...filter, order: "x" } }, { filter: { ...filter, target: "x" } }, { filter: { ...filter, categories: ["x"] } }, { filter: { ...filter, excludeMine: "yes" } }, { filter, poster: { id: "", name: "a" } }, { filter: { ...filter, target: "user" } }]) {
      expect(parseListenCondition(value)).toBeNull();
    }
  });
});
