import type { Song } from "@/lib/songs";

// テストで使う曲。並べ替えと絞り込みに関わる値だけを、呼ぶ側で上書きする
export function testSong(id: string, patch: Partial<Song> = {}): Song {
  return {
    id,
    videoId: id,
    title: id,
    postedById: "someone",
    postedBy: "テスト",
    postedByIconUrl: "",
    category: "laugh",
    oshiPoints: [],
    favoriteCount: 0,
    isFavorite: false,
    isSensitive: false,
    postedAt: "2026-12-01T00:00:00.000Z",
    ...patch,
  };
}

export const songIds = (songs: Song[]) => songs.map((song) => song.id);
