// 部門名・推しポイント・上限値は、ここだけに書く（仕様の正本は docs/design.md）。

export const APP_NAME = "お耳がヤクチュー番付";

export const CATEGORIES = [
  { id: "serotonin", emoji: "😌", label: "セロトニン" },
  { id: "dopamine", emoji: "🤯", label: "ドーパミン" },
  { id: "laugh", emoji: "🤣", label: "笑い" },
] as const;

export const OSHI_POINTS = [
  { id: "voice", label: "声" },
  { id: "lyrics", label: "歌詞" },
  { id: "sound", label: "音" },
  { id: "rhythm", label: "リズム" },
] as const;

export const LIMITS = {
  searchesPerUserPerDay: 5,
  maxViewCount: 3_000_000,
  oshiCommentMaxLength: 50,
  playerSizePx: 200,
  youtubeDataRetentionDays: 30,
} as const;
