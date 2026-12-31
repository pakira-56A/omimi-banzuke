import { describe, expect, it } from "vitest";

import { DEFAULT_LISTEN_FILTER, pickListenSongs, type ListenFilter } from "@/lib/listen-filter";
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
