import { describe, expect, it } from "vitest";

import { rankSongs, sortByNewest, withoutSensitive } from "@/lib/ranking";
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

describe("センシティブを除く", () => {
  it("印の付いた曲だけ外し、並びは変えない", () => {
    const marked = [songs[0], testSong("印あり", { isSensitive: true }), songs[1]];
    expect(songIds(withoutSensitive(marked))).toEqual(["声", "音と歌詞"]);
  });
});

describe("新着順", () => {
  it("元の並びは変えない", () => {
    const before = songIds(songs);
    sortByNewest(songs);
    expect(songIds(songs)).toEqual(before);
  });
});
