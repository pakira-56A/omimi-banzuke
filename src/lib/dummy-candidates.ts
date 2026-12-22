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

export function searchCandidates(): Candidate[] {
  return CANDIDATES;
}
