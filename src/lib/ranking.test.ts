import { describe, expect, it } from "vitest";

import { displayRanks, rankSongs, sortByNewest } from "@/lib/ranking";
import { songIds, testSong } from "@/lib/test-song";

// 並びと「同じ数は新しい順」は src/db/songs.test.ts で見ている。ここは部門と中毒ポイントの絞り込み
const songs = [
  testSong("声", { oshiPoints: ["voice"], postedAt: "2026-12-01T00:00:00.000Z" }),
  testSong("音と歌詞", { oshiPoints: ["sound", "lyrics"], postedAt: "2026-12-02T00:00:00.000Z" }),
  testSong("ポイントなし", { postedAt: "2026-12-03T00:00:00.000Z" }),
  testSong("別の部門", { category: "dopamine", oshiPoints: ["voice"] }),
];

describe("中毒ポイントの絞り込み", () => {
  it("未選択なら、その部門の曲を全部出す", () => {
    expect(songIds(rankSongs(songs, "laugh", []))).toEqual(["ポイントなし", "音と歌詞", "声"]);
  });

  it("選んだポイントのどれかに当てはまる曲を出す（全部そろっていなくてよい）", () => {
    expect(songIds(rankSongs(songs, "laugh", ["voice", "lyrics"]))).toEqual(["音と歌詞", "声"]);
  });
});

describe("新着順", () => {
  it("元の並びは変えない", () => {
    const before = songIds(songs);
    sortByNewest(songs);
    expect(songIds(songs)).toEqual(before);
  });
});

describe("画面に出す順位", () => {
  const counted = (counts: number[]) => counts.map((favoriteCount, i) => testSong(`曲${i}`, { favoriteCount }));

  it("お気に入り数が同じ曲は同じ順位にして、次の曲はその曲数ぶん飛ばす", () => {
    expect(displayRanks(counted([5, 5, 5, 3, 1, 1, 0]))).toEqual([1, 1, 1, 4, 5, 5, 7]);
  });

  it("同じ数が無ければ、上から 1・2・3 と付ける", () => {
    expect(displayRanks(counted([3, 2, 1]))).toEqual([1, 2, 3]);
  });

  it("曲が無ければ空", () => {
    expect(displayRanks([])).toEqual([]);
  });
});
