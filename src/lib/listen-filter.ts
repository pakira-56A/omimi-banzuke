import { LISTEN, type CategoryId, type ListenModeId, type ListenOrderId, type ListenRowId, type ListenTargetId, type OshiPointId } from "@/lib/constants";
import { isCategory, isOshiPoint, isRecord } from "@/lib/saved-value";
import type { Song } from "@/lib/songs";

export type ListenFilter = {
  categories: CategoryId[]; // 空ならすべて
  oshiPoints: OshiPointId[]; // 空ならすべて（どれかに当てはまれば対象）
  order: ListenOrderId;
  target: ListenTargetId; // all=全投稿／favorites=お気に入りだけ／mine=自分の投稿だけ／sensitive=センシティブの印が付いた曲だけ／user=その投稿者の投稿だけ
  // 対象と同じものを除外すると0曲になる。画面は行ごとに「ふくむ｜だけ｜除く」から1つ選ぶので、同じ行で両方は立たない（withListenMode）
  excludeMine: boolean;
  excludeFavorites: boolean;
  excludeSensitive: boolean; // 投稿者がセンシティブの印を付けた曲を外す
};

export const DEFAULT_LISTEN_FILTER: ListenFilter = {
  categories: [],
  oshiPoints: [],
  order: "shuffle",
  target: "all",
  excludeMine: false,
  excludeFavorites: false,
  excludeSensitive: false,
};

// 投稿者のページの投稿者（同じ名前の人がいるので、絞り込みは id でする）
export type ListenPoster = { id: string; name: string };

// 再生リストを作ったときの条件（絞り込みと、対象「<投稿者の名前>の投稿」の投稿者）。再生リストの画面で札にして見せ、あとから変えるのに使う
export type ListenCondition = { filter: ListenFilter; poster?: ListenPoster };

// 行ごとの「除く」を持つ欄（投稿者の行には「除く」が無い）
const EXCLUDE_KEYS = { favorites: "excludeFavorites", mine: "excludeMine", sensitive: "excludeSensitive" } as const;

// その行で今選んでいる切り替え（だけ＝対象になっている／除く＝除外に入っている／どちらでもなければ「ふくむ」）
export function listenMode(filter: ListenFilter, row: ListenRowId): ListenModeId {
  if (filter.target === row) return "only";
  return row !== "user" && filter[EXCLUDE_KEYS[row]] ? "exclude" : "include";
}

// 行の切り替えを選んだあとの絞り込み。「だけ」は同時に1行だけなので、ほかの行の「だけ」は「ふくむ」に戻る（ほかの行の「除く」は残す）。
// その行を「だけ」から外したら、対象は全投稿に戻る
export function withListenMode(filter: ListenFilter, row: ListenRowId, mode: ListenModeId): ListenFilter {
  const target = mode === "only" ? row : filter.target === row ? "all" : filter.target;
  return row === "user" ? { ...filter, target } : { ...filter, target, [EXCLUDE_KEYS[row]]: mode === "exclude" };
}

// 未ログインでは選べない行（お気に入り・自分の投稿）を「ふくむ」に戻す
export function withoutLoginRows(filter: ListenFilter): ListenFilter {
  return withListenMode(withListenMode(filter, "favorites", "include"), "mine", "include");
}

const isFlag = (value: unknown): value is boolean => typeof value === "boolean";

// 保存されていた条件を確かめる。形が合わなければ null（条件は不明として扱う）。知らない項目は捨てる
export function parseListenCondition(value: unknown): ListenCondition | null {
  if (!isRecord(value) || !isRecord(value.filter)) return null;
  const { categories, oshiPoints, order, target, excludeMine, excludeFavorites, excludeSensitive } = value.filter;
  if (!Array.isArray(categories) || !categories.every(isCategory) || !Array.isArray(oshiPoints) || !oshiPoints.every(isOshiPoint)) return null;
  const orderId = LISTEN.orders.find((option) => option.id === order)?.id;
  const targetId = (["all", LISTEN.userTarget.id, ...LISTEN.targets.map((row) => row.id)] as const).find((id) => id === target);
  if (!orderId || !targetId || !isFlag(excludeMine) || !isFlag(excludeFavorites) || !isFlag(excludeSensitive)) return null;
  const filter: ListenFilter = { categories, oshiPoints, order: orderId, target: targetId, excludeMine, excludeFavorites, excludeSensitive };
  if (value.poster === undefined) return targetId === LISTEN.userTarget.id ? null : { filter };
  const { poster } = value;
  if (!isRecord(poster) || typeof poster.id !== "string" || poster.id.length === 0 || typeof poster.name !== "string") return null;
  return { filter, poster: { id: poster.id, name: poster.name } };
}

function byFavoriteCount(a: Song, b: Song): number {
  return b.favoriteCount - a.favoriteCount || Date.parse(b.postedAt) - Date.parse(a.postedAt);
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

type ListenPeople = { viewerId?: string; posterId?: string };

// 選んでいる部門・中毒ポイントに当てはまる曲か（どちらも、何も選んでいなければ全部が当てはまる）
function inTags(song: Song, filter: ListenFilter): boolean {
  return (filter.categories.length === 0 || filter.categories.includes(song.category)) && (filter.oshiPoints.length === 0 || song.oshiPoints.some((point) => filter.oshiPoints.includes(point)));
}

// 「再生対象」の行に当たる曲か（お気に入り・自分の投稿・センシティブ・その投稿者の投稿）
function inRow(song: Song, row: ListenRowId, { viewerId, posterId }: ListenPeople): boolean {
  if (row === "favorites") return song.isFavorite;
  if (row === "mine") return song.postedById === viewerId;
  if (row === "sensitive") return song.isSensitive;
  return song.postedById === posterId;
}

// 「再生対象」の行の名前の末尾に出す件数。選んでいる部門・中毒ポイントに当てはまる曲のうち、その行に当たる曲の数。
// その行の「ふくむ｜だけ｜除く」にも、ほかの行の選択にも左右されない（行の中身が何曲あるかを示す）
export function countListenRow(songs: Song[], filter: ListenFilter, row: ListenRowId, people: ListenPeople): number {
  return songs.filter((song) => inTags(song, filter) && inRow(song, row, people)).length;
}

// 絞り込んだ曲を、再生する順（シャッフル／中毒者数順／新着順）に並べて返す。中毒者数順は、お気に入りの多い順で、同じ数は新しい順。
// viewerId は、見ている本人の users.id（未ログインなら undefined。「自分の投稿」は0曲になる）。
// posterId は、対象「<投稿者の名前>の投稿」で絞る投稿者の users.id（投稿者のページで開いたときだけ渡す）
export function pickListenSongs(songs: Song[], filter: ListenFilter, { viewerId, posterId }: ListenPeople): Song[] {
  const people = { viewerId, posterId };
  const matched = songs
    .filter((song) => inTags(song, filter))
    .filter((song) => filter.target === "all" || inRow(song, filter.target, people))
    .filter((song) => !filter.excludeMine || !inRow(song, "mine", people))
    .filter((song) => !filter.excludeFavorites || !inRow(song, "favorites", people))
    .filter((song) => !filter.excludeSensitive || !inRow(song, "sensitive", people));
  if (filter.order === "shuffle") return shuffle(matched);
  if (filter.order === "popular") return [...matched].sort(byFavoriteCount);
  return [...matched].sort((a, b) => Date.parse(b.postedAt) - Date.parse(a.postedAt));
}
