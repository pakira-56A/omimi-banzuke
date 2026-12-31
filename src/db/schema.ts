import { boolean, date, index, integer, jsonb, pgEnum, pgTable, primaryKey, text, timestamp } from "drizzle-orm/pg-core";

import { OSHI_POINTS, type CategoryId, type OshiPointId } from "@/lib/constants";
import type { VideoSearchResult } from "@/lib/youtube-api";

import { createId } from "./id";

// 部門・中毒ポイントの値は constants.ts を正にする（ここに値を書かない）。値を足したら db:generate でマイグレーションを作る
function idsOf<T extends string>(items: readonly { id: T }[]): [T, ...T[]] {
  return items.map((item) => item.id) as [T, ...T[]];
}

// 部門だけは DB の型の並びをここで固定する（CATEGORIES は画面の並び。並べ替えるたびに型の作り直しが要らんように）。部門を足したらここにも足す
export const categoryEnum = pgEnum("category", ["serotonin", "dopamine", "laugh"] as const satisfies readonly CategoryId[]);
export const oshiPointEnum = pgEnum("oshi_point", idsOf<OshiPointId>(OSHI_POINTS));

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

// 1分の区切りごとに回数を数える表の、共通の列。windowStart は区切りの始まり
const perMinute = () => ({
  windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
  count: integer("count").notNull(),
});

export const users = pgTable("users", {
  id: text("id").primaryKey().$defaultFn(createId),
  // Google アカウントの変わらない番号（ID トークンの sub）。同じ人を2行にしない
  googleSub: text("google_sub").notNull().unique(),
  name: text("name").notNull(),
  iconUrl: text("icon_url"),
  createdAt: createdAt(),
});

export const songs = pgTable(
  "songs",
  {
    id: text("id").primaryKey().$defaultFn(createId),
    // 同じ動画は2回投稿できない
    youtubeVideoId: text("youtube_video_id").notNull().unique(),
    title: text("title").notNull(),
    category: categoryEnum("category").notNull(),
    comment: text("comment"),
    // 投稿した時点の、YouTube の動画の投稿者名と再生回数（投稿カードに出す）。この列を足す前の投稿は null で、カードに出さない
    channelTitle: text("channel_title"),
    viewCount: integer("view_count"),
    // 再生を始める秒（投稿した URL の t= など）。null なら頭から
    startSeconds: integer("start_seconds"),
    // 動画の長さ（秒）。投稿した時点に YouTube から取る。この列を足す前の投稿と、長さが決まっていない動画（配信中など）は null で、カードに出さない
    durationSeconds: integer("duration_seconds"),
    // 投稿者が付ける印。下ネタなど。見たくない人は一覧と再生から外せる
    sensitive: boolean("sensitive").notNull().default(false),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    createdAt: createdAt(),
    // YouTube から取った情報（曲名など）を最後に取り直した日時。規約の30日以内の取り直しに使う
    fetchedAt: timestamp("fetched_at", { withTimezone: true }).notNull().defaultNow(),
    // 通報がたまって隠した日時。null なら見えている。隠しても行は消さない（オーナーが戻すか消すかを決める）
    hiddenAt: timestamp("hidden_at", { withTimezone: true }),
  },
  (table) => [index("songs_user_id_idx").on(table.userId)],
);

export const songOshiPoints = pgTable(
  "song_oshi_points",
  {
    songId: text("song_id")
      .notNull()
      .references(() => songs.id, { onDelete: "cascade" }),
    oshiPoint: oshiPointEnum("oshi_point").notNull(),
  },
  (table) => [primaryKey({ columns: [table.songId, table.oshiPoint] })],
);

// 「誰が・どの曲を」で1件（1人1曲1回）
export const favorites = pgTable(
  "favorites",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    songId: text("song_id")
      .notNull()
      .references(() => songs.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.songId] }),
    index("favorites_song_id_idx").on(table.songId),
  ],
);

// YouTube を使った回数。1人・1日（日本時間の日付）で1行。count は検索、videoLookups は動画の情報を聞いた回数
export const searchUsages = pgTable(
  "search_usages",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    day: date("day").notNull(),
    count: integer("count").notNull(),
    videoLookups: integer("video_lookups").notNull().default(0),
  },
  (table) => [primaryKey({ columns: [table.userId, table.day] })],
);

// YouTube の検索結果の使い回し。keyword は表記の違いをそろえた言葉。期限（LIMITS.searchCacheHours）を過ぎた行は使わず、次に検索したときに消す
export const searchCaches = pgTable("search_caches", {
  keyword: text("keyword").primaryKey(),
  result: jsonb("result").$type<VideoSearchResult>().notNull(),
  fetchedAt: timestamp("fetched_at", { withTimezone: true }).notNull(),
});

// お気に入りを付けた・外した回数。1人・1分の区切りで1行。短い時間の大量の操作を断るために数える
export const favoriteUsages = pgTable(
  "favorite_usages",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    ...perMinute(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.windowStart] })],
);

// 投稿の編集・削除（kind が "post"。両方の合計）と、プロフィールの保存（"profile"）の回数。1人・種類・1分の区切りで1行。短い時間の大量の操作を断るために数える
export const editUsages = pgTable(
  "edit_usages",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    kind: text("kind").$type<"post" | "profile">().notNull(),
    ...perMinute(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.kind, table.windowStart] })],
);

// 投稿への通報。同じ人（アカウント）・同じ投稿で1件。lineKey は users.id と曲の ID を混ぜて鍵つきで変換した値（src/lib/report-key.ts）。
// 列の名前は、回線で数えていたころのまま（本番 DB に入れたあとなので変えない）。
// 同じ人でも曲ごとに別の値になり、日時も残さないので、鍵（AUTH_SECRET）が無ければ、だれが何を通報したかは追えない
export const songReports = pgTable(
  "song_reports",
  {
    songId: text("song_id")
      .notNull()
      .references(() => songs.id, { onDelete: "cascade" }),
    lineKey: text("line_key").notNull(),
  },
  (table) => [primaryKey({ columns: [table.songId, table.lineKey] })],
);

// 通報を送った回数。1人（アカウント）・1分の区切りで1行。lineKey は users.id と区切りの時刻を混ぜて変換した値で、1分ごとに別の値になる。短い時間の大量の通報を断るために数える
export const reportUsages = pgTable(
  "report_usages",
  {
    lineKey: text("line_key").notNull(),
    ...perMinute(),
  },
  (table) => [primaryKey({ columns: [table.lineKey, table.windowStart] })],
);
