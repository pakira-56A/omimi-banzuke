// 投稿画面モック用の架空の検索結果。YouTube 検索につないだら差し替える
export type Candidate = {
  id: string;
  title: string;
  channel: string;
  viewCount: number;
};

const CANDIDATES: Candidate[] = [
  { id: "c01", title: "ねむり電波塔 - 夜更けのスープ (Official Audio)", channel: "ねむり電波塔", viewCount: 12_400 },
  { id: "c02", title: "【MV】ねむり電波塔「踏切のむこう」", channel: "ねむり電波塔", viewCount: 58_900 },
  { id: "c03", title: "ねむり電波塔 / 月曜日のおまじない [Lyric Video]", channel: "ねむり電波塔 Topic", viewCount: 3_210 },
];

// 全角・半角、大文字・小文字、ひらがな・カタカナ、空白の違いを無視して比べるための形にそろえる
function normalizeForSearch(text: string): string {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u30a1-\u30f6]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0x60))
    .replace(/\s+/g, "");
}

export function searchCandidates(artist: string, song: string): Candidate[] {
  const artistKey = normalizeForSearch(artist);
  const songKey = normalizeForSearch(song);
  return CANDIDATES.filter(
    (candidate) =>
      normalizeForSearch(`${candidate.title}${candidate.channel}`).includes(artistKey) &&
      normalizeForSearch(candidate.title).includes(songKey),
  );
}

// モック用：YouTube の動画情報の取得（再生回数）の代わり。ID が "hit" で始まる動画は300万回を超える扱い。
// 本実装では YouTube Data API の videos.list に差し替える
export async function fetchViewCount(videoId: string): Promise<number> {
  await new Promise((resolve) => setTimeout(resolve, 600));
  return videoId.startsWith("hit") ? 5_200_000 : 40_000;
}
