import { eq, inArray } from "drizzle-orm";
import { beforeAll, describe, expect, it } from "vitest";

import { normalizeForSearch } from "@/lib/search-text";

import { selectSongsByTitle } from "./posts";
import * as schema from "./schema";
import { createTestDb, type TestDb } from "./test-db";

// そろえ方（全角・半角、大文字・小文字、かな、空白、記号）の違いが出る題
const TITLES = [
  "ＡＢＣ　うた",
  "カタカナ",
  "ｶﾀｶﾅ",
  "ヴァー",
  "たぶ\tと\n改行 入り",
  "①㈱",
  "ÀÉ",
  "100%_ok",
  "ひらがな",
  "Hello World",
  "ヵヶヷヺ・ー",
  "ǅ ß ﬁ Σ",
  "a\u00a0b\u2003c\u3000d\ufeffe\u2028f",
];
const HIDDEN = "かくれたカタカナ";
const ALL = 100;

let db: TestDb;

beforeAll(async () => {
  db = await createTestDb();
  const [user] = await db.insert(schema.users).values({ googleSub: "sub-1", name: "テスト", iconUrl: "https://example.com/1.png" }).returning();
  await db.insert(schema.songs).values([...TITLES, HIDDEN].map((title, i) => ({ userId: user.id, title, youtubeVideoId: `video-${i}`, category: "laugh" as const })));
  await db.update(schema.songs).set({ hiddenAt: new Date() }).where(eq(schema.songs.title, HIDDEN));
});

const found = async (key: string, limit = ALL) => (await selectSongsByTitle(db, key, limit, "nobody")).map(({ title }) => title).sort();
// JS でそろえて絞ったとき（画面の検索と同じ比べ方）に当たる題
const expected = (key: string) => TITLES.filter((title) => normalizeForSearch(title).includes(key)).sort();

describe("曲名で投稿済みの曲を探す", () => {
  it("動画の ID・YouTube の投稿者名と、その人がお気に入りにしているかも返す", async () => {
    const [user] = await db.select().from(schema.users);
    const [song] = await db.select().from(schema.songs).where(eq(schema.songs.title, TITLES[0]));
    await db.update(schema.songs).set({ channelTitle: "投稿者ちゃんねる" }).where(eq(schema.songs.id, song.id));
    await db.insert(schema.favorites).values({ userId: user.id, songId: song.id });
    const key = normalizeForSearch(TITLES[0]);
    const pick = async (userId: string) => (await selectSongsByTitle(db, key, ALL, userId)).find(({ id }) => id === song.id);
    expect(await pick(user.id)).toEqual({ id: song.id, title: TITLES[0], videoId: song.youtubeVideoId, channel: "投稿者ちゃんねる", isFavorite: true });
    expect(await pick("nobody")).toMatchObject({ isFavorite: false });
  });

  it.each(TITLES)("題「%s」をそろえた検索語で、その題が当たる", async (title) => {
    expect(await found(normalizeForSearch(title))).toContain(title);
  });

  it("どの検索語でも、JS でそろえて絞った結果と同じ題が当たる", async () => {
    const keys = [
      ...TITLES.map(normalizeForSearch),
      ...TITLES.flatMap((title) => Array.from(normalizeForSearch(title))),
      ...["かたかな", "abc", "うた", "ゔぁ", "1株", "àé", "ok", "%", "_", "%_", "無い題", "カタカナ", "A", " "],
    ];
    for (const key of new Set(keys)) expect(await found(key), `検索語「${key}」`).toEqual(expected(key));
  });

  it("% と _ は、ただの字として比べる", async () => {
    expect(await found("%")).toEqual(["100%_ok"]);
    expect(await found("_")).toEqual(["100%_ok"]);
    expect(await found("%_")).toEqual(["100%_ok"]);
    expect(await found("1_0")).toEqual([]);
  });

  // 小文字にする決まりが JS と Postgres で違う字。題の全部を打っても当たらないが、ほかの字の所を打てば当たる
  it("JS と食い違う字：トルコ語の「İ」と、語の終わりの「Σ」は、DB では別の小文字になる", async () => {
    const [user] = await db.select().from(schema.users);
    const rare = ["İstanbul", "ΟΔΟΣ"];
    await db.insert(schema.songs).values(rare.map((title, i) => ({ userId: user.id, title, youtubeVideoId: `rare-${i}`, category: "laugh" as const })));
    try {
      expect(await found(normalizeForSearch("İstanbul"))).toEqual([]);
      expect(await found(normalizeForSearch("ΟΔΟΣ"))).toEqual([]);
      expect(await found("stanbul")).toEqual(["İstanbul"]);
      expect(await found("οδο")).toEqual(["ΟΔΟΣ"]);
    } finally {
      await db.delete(schema.songs).where(inArray(schema.songs.title, rare));
    }
  });

  it("通報で隠した曲は出ない", async () => {
    expect(normalizeForSearch(HIDDEN)).toContain("かたかな");
    expect(await found("かたかな")).toEqual(["カタカナ", "ｶﾀｶﾅ"]);
    expect(await found(normalizeForSearch(HIDDEN))).toEqual([]);
  });

  it("limit 件までしか返さない", async () => {
    expect(await found("かたかな", 1)).toHaveLength(1);
    expect(await found("かたかな", 2)).toHaveLength(2);
  });
});
