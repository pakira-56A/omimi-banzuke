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

export type CategoryId = (typeof CATEGORIES)[number]["id"];
export type OshiPointId = (typeof OSHI_POINTS)[number]["id"];

export const APP_CATCHPHRASE = "なーんかリピートしちゃう、お耳の依存先みつけてみましょう";

export const APP_DESCRIPTION = [
  "マイナーやのに何回もリピートしてしまう曲を、投稿・投票して集めるアプリ。",
  "動画の面白さやなく、耳で中毒になるかで投票する。",
] as const;

export const FOOTER_NAV = [
  { id: "home", emoji: "🏠", label: "ホーム", href: "/" },
  // 画面を作ったら href を足す
  { id: "post", emoji: "➕", label: "投稿", href: "/post" },
  { id: "mypage", emoji: "👤", label: "マイページ", href: null },
] as const;

export const MENU_ITEMS = ["利用規約", "プライバシーポリシー", "ログアウト"] as const;

export const SEARCH_EMPTY_MESSAGE = "まだないよ！投稿しよう！";
export const SEARCH_NEW_POST_LABEL = "自分で曲を投稿";
