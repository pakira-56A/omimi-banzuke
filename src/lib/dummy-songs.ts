import { MOCK_FAVORITE_SONG_IDS, MOCK_MY_SONG_IDS } from "@/lib/constants";
import type { Song } from "@/lib/songs";

// 画面モック用の架空の曲。DB につないだら、このファイルと getSongs の呼び出し元を差し替える
const SONGS: Song[] = [
  { id: "s01", videoId: "dummys01", title: "【MV】ねむり電波塔 - ゼリー色の終電（Official Music Video）", postedBy: "こたつ番長", category: "serotonin", oshiPoints: ["voice", "sound"], favoriteCount: 128, postedAt: "2026-12-01", comment: "息遣いと静かなコード進行が心地よくて、気づいたら朝まで永遠にリピートしていました。" },
  { id: "s02", videoId: "dummys02", title: "まどろみ商店街「午後三時のぬるい風」Official Audio", postedBy: "豆腐の角", category: "serotonin", oshiPoints: ["lyrics"], favoriteCount: 97, postedAt: "2026-11-22" },
  { id: "s03", videoId: "dummys03", title: "湯気とラジオ / ふとんの国境 [Lyric Video]", postedBy: "みかん係長", category: "serotonin", oshiPoints: ["voice", "lyrics"], favoriteCount: 97, postedAt: "2026-12-08" },
  { id: "s04", videoId: "dummys04", title: "雨宿りペンギンズ - しずかな踏切 (Official Video)", postedBy: "ねぐせ三号", category: "serotonin", oshiPoints: ["sound", "rhythm"], favoriteCount: 41, postedAt: "2026-12-10" },
  { id: "d01", videoId: "dummyd01", title: "爆音たまご研究所 - 脳内ジェットコースター【Official MV】", postedBy: "深夜の麦茶", category: "dopamine", oshiPoints: ["rhythm", "sound"], favoriteCount: 215, postedAt: "2026-11-18", comment: "サビの前の溜めで毎回鳥肌が立つ。通勤の電車で聴くと一駅ぶん早く感じます。" },
  { id: "d02", videoId: "dummyd02", title: "ギラギラ回覧板「無限サビ地獄」MUSIC VIDEO", postedBy: "押し入れの主", category: "dopamine", oshiPoints: ["rhythm"], favoriteCount: 164, postedAt: "2026-12-03" },
  { id: "d03", videoId: "dummyd03", title: "NEON DAIKON - Overheat Parade (Official Music Video)", postedBy: "こたつ番長", category: "dopamine", oshiPoints: ["voice", "rhythm"], favoriteCount: 88, postedAt: "2026-12-12" },
  { id: "d04", videoId: "dummyd04", title: "電撃しゃもじ隊 / 加速するおにぎり feat. ハイパー炊飯器（フルバージョン・公式）", postedBy: "豆腐の角", category: "dopamine", oshiPoints: ["lyrics", "sound"], favoriteCount: 52, postedAt: "2026-11-29" },
  { id: "l01", videoId: "dummyl01", title: "【公式】カニ歩き楽団 - 課長のスキップが止まらない", postedBy: "ねぐせ三号", category: "laugh", oshiPoints: ["lyrics"], favoriteCount: 173, postedAt: "2026-11-25", comment: "課長のスキップを想像するだけで笑ってしまう。疲れた日にこれを流すと元気が出ます。" },
  { id: "l02", videoId: "dummyl02", title: "へっぽこ三銃士「靴下が片方ない」Official MV", postedBy: "みかん係長", category: "laugh", oshiPoints: ["lyrics", "voice"], favoriteCount: 131, postedAt: "2026-12-05" },
  { id: "l03", videoId: "dummyl03", title: "ポンコツ合唱団 - ぬか漬け讃歌 (Official Audio)", postedBy: "深夜の麦茶", category: "laugh", oshiPoints: ["voice"], favoriteCount: 76, postedAt: "2026-12-11" },
  { id: "l04", videoId: "dummyl04", title: "木魚ディスコ同好会 - ポクポク・ナイトフィーバー", postedBy: "押し入れの主", category: "laugh", oshiPoints: ["rhythm", "sound"], favoriteCount: 64, postedAt: "2026-11-30" },
];

export function getSongs(): Song[] {
  return SONGS;
}

// 投稿詳細画面用に1曲を引く。無ければ undefined
export function getSongById(id: string): Song | undefined {
  return SONGS.find((song) => song.id === id);
}

// 投稿者の投稿一覧（新しい投稿が上）
export function getSongsByUser(name: string): Song[] {
  return SONGS.filter((song) => song.postedBy === name).sort((a, b) => b.postedAt.localeCompare(a.postedAt));
}

// 投稿者名の一覧（投稿一覧ページを事前に作るため）
export function getPosterNames(): string[] {
  return [...new Set(SONGS.map((song) => song.postedBy))];
}

// 投稿詳細ページを事前に作るための曲 ID の一覧
export function getSongIds(): string[] {
  return SONGS.map((song) => song.id);
}

// お気に入り一覧用（モックは固定の曲。新しい投稿が上）
export function getFavoriteSongs(): Song[] {
  return SONGS.filter((song) => (MOCK_FAVORITE_SONG_IDS as readonly string[]).includes(song.id)).sort((a, b) =>
    b.postedAt.localeCompare(a.postedAt),
  );
}

// マイページ用（モックは固定の曲。新しい投稿が上）
export function getMySongs(): Song[] {
  return SONGS.filter((song) => (MOCK_MY_SONG_IDS as readonly string[]).includes(song.id)).sort((a, b) =>
    b.postedAt.localeCompare(a.postedAt),
  );
}
