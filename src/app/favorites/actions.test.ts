import { eq } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { addFavorite } from "@/db/favorites";
import * as schema from "@/db/schema";
import { selectSongs } from "@/db/songs";
import { createTestDb, type TestDb } from "@/db/test-db";
import { AUTH_ERRORS, FAVORITE_ERRORS, LIMITS, POST_ERRORS } from "@/lib/constants";
import { rankSongs } from "@/lib/ranking";

import { setFavoriteAction } from "./actions";

// 差し替えるのは、今のセッション・DB のつなぎ先・画面の取り直しだけ。本人確認・検査・SQL は本物を通す
const { auth, getDb, revalidatePath } = vi.hoisted(() => ({ auth: vi.fn(), getDb: vi.fn(), revalidatePath: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath }));
vi.mock("@/db/client", () => ({ getDb }));
vi.mock("@/auth", () => ({ auth }));

const MAX = LIMITS.favoriteChangesPerUserPerMinute;
const DONE = { status: "done" };
const refused = (message: string) => ({ status: "error", message });

let db: TestDb;
let me: string;
let other: string;
let poster: string;
let older: string;
let newer: string;
let mine: string;

const loginAs = (id: string | null) => auth.mockResolvedValue(id && { user: { id }, expires: "" });
const allFavorites = () => db.select().from(schema.favorites);
const allUsages = () => db.select().from(schema.favoriteUsages);

async function insertUser(googleSub: string) {
  const [row] = await db.insert(schema.users).values({ googleSub, name: googleSub }).returning();
  return row.id;
}

async function insertSong(title: string, userId: string, createdAt: string) {
  const values = { title, userId, youtubeVideoId: title, category: "laugh" as const, createdAt: new Date(createdAt) };
  return (await db.insert(schema.songs).values(values).returning())[0].id;
}

beforeEach(async () => {
  db = await createTestDb();
  [me, other, poster] = [await insertUser("me"), await insertUser("other"), await insertUser("poster")];
  older = await insertSong("古い曲", poster, "2026-12-01T00:00:00Z");
  newer = await insertSong("新しい曲", poster, "2026-12-02T00:00:00Z");
  mine = await insertSong("自分の曲", me, "2026-11-01T00:00:00Z");
  getDb.mockReturnValue(db);
  revalidatePath.mockReset();
  loginAs(me);
  // 途中で1分の区切りをまたいで結果が変わらないように、時計だけ止める
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-25T03:00:10Z") });
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("お気に入りの保存", () => {
  it("AC-1: 付けると保存され、取り直しても残る。外すと消える", async () => {
    expect(await setFavoriteAction(older, true)).toEqual(DONE);
    expect((await selectSongs(db, me)).filter((song) => song.isFavorite).map((song) => song.id)).toEqual([older]);
    expect(revalidatePath).toHaveBeenCalledWith("/", "layout");

    expect(await setFavoriteAction(older, false)).toEqual(DONE);
    expect(await allFavorites()).toEqual([]);
  });

  it("AC-2: 中毒者数順の順位と人気数に反映される", async () => {
    const ranking = async () => rankSongs(await selectSongs(db, null), "laugh", []).map((song) => [song.id, song.favoriteCount]);
    expect(await ranking()).toEqual([[newer, 0], [older, 0], [mine, 0]]);
    await setFavoriteAction(older, true);
    expect(await ranking()).toEqual([[older, 1], [newer, 0], [mine, 0]]);
  });

  it("AC-3: 同じ曲へ同時に何度送っても、1件だけになる", async () => {
    const results = await Promise.all(Array.from({ length: 8 }, () => setFavoriteAction(older, true)));
    expect(results).toEqual(Array(8).fill(DONE));
    expect(await allFavorites()).toHaveLength(1);
  });

  it("外すのは自分の分だけ。他の人のお気に入りは残る", async () => {
    await db.insert(schema.favorites).values([{ userId: me, songId: older }, { userId: other, songId: older }]);
    await setFavoriteAction(older, false);
    expect((await allFavorites()).map((row) => row.userId)).toEqual([other]);
  });
});

describe("お気に入りを断るとき", () => {
  afterEach(async () => {
    expect(await allFavorites()).toEqual([]);
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("AC-4: 自分の投稿は断る", async () => {
    expect(await setFavoriteAction(mine, true)).toEqual(refused(FAVORITE_ERRORS.ownSong));
  });

  it("AC-4: 未ログインは断る", async () => {
    loginAs(null);
    expect(await setFavoriteAction(older, true)).toEqual(refused(AUTH_ERRORS.loginRequired));
    expect(await allUsages()).toEqual([]);
  });

  it("無い曲は断る", async () => {
    expect(await setFavoriteAction("nai-kyoku", true)).toEqual(refused(AUTH_ERRORS.songNotFound));
  });

  it("形が違う値は断る", async () => {
    expect(await setFavoriteAction("", true)).toEqual(refused(POST_ERRORS.invalid));
    expect(await setFavoriteAction(older, "false" as unknown as boolean)).toEqual(refused(POST_ERRORS.invalid));
  });

  it("想定外のエラーは、中身を画面に出さない", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    getDb.mockImplementation(() => {
      throw new Error("秘密の接続先");
    });
    expect(await setFavoriteAction(older, true)).toEqual(refused(POST_ERRORS.failed));
  });
});

describe("短い時間の大量の操作", () => {
  const spam = (times: number) => Promise.all(Array.from({ length: times }, (_, i) => setFavoriteAction(older, i % 2 === 0)));

  it("同時に送っても、付ける・外すの合計で1分の上限までしか通らない", async () => {
    const results = await spam(MAX + 5);
    expect(results.filter((result) => result.status === "done")).toHaveLength(MAX);
    expect(await setFavoriteAction(newer, true)).toEqual(refused(FAVORITE_ERRORS.tooMany));
    expect((await allFavorites()).filter((row) => row.songId === newer)).toEqual([]);
  });

  it("断る操作（自分の投稿・無い曲・隠れた曲・入力の不正）では、回数を使わない", async () => {
    await db.update(schema.songs).set({ hiddenAt: new Date() }).where(eq(schema.songs.id, newer));

    expect(await setFavoriteAction(mine, true)).toEqual(refused(FAVORITE_ERRORS.ownSong));
    expect(await setFavoriteAction("nai-kyoku", true)).toEqual(refused(AUTH_ERRORS.songNotFound));
    expect(await setFavoriteAction(newer, true)).toEqual(refused(AUTH_ERRORS.songNotFound));
    expect(await setFavoriteAction("", true)).toEqual(refused(POST_ERRORS.invalid));
    expect(await setFavoriteAction("a".repeat(LIMITS.idMaxLength + 1), true)).toEqual(refused(POST_ERRORS.invalid));
    expect(await setFavoriteAction(older, "true" as unknown as boolean)).toEqual(refused(POST_ERRORS.invalid));

    expect(await allUsages()).toEqual([]);
    expect(await allFavorites()).toEqual([]);
  });

  it("断る操作を上限より多く送ったあとでも、通る操作は使える", async () => {
    for (let i = 0; i < MAX + 1; i++) await setFavoriteAction(mine, true);

    expect(await setFavoriteAction(older, true)).toEqual(DONE);
    expect(await allUsages()).toMatchObject([{ userId: me, count: 1 }]);
  });

  it("通った操作は、付ける・外す（付いていない曲を外すのも含む）を1回ずつ数える", async () => {
    expect(await setFavoriteAction(older, true)).toEqual(DONE);
    expect(await setFavoriteAction(older, false)).toEqual(DONE);
    expect(await setFavoriteAction(newer, false)).toEqual(DONE);

    expect(await allUsages()).toMatchObject([{ userId: me, count: 3 }]);
  });

  it("確かめた直後に隠れた曲には、お気に入りを入れない", async () => {
    await db.update(schema.songs).set({ hiddenAt: new Date() }).where(eq(schema.songs.id, older));

    await addFavorite(db, me, older);
    await addFavorite(db, me, mine);
    expect(await allFavorites()).toEqual([]);
  });

  it("上限に達しても別の人は使える。次の1分になれば本人もまた使え、古い行は消える", async () => {
    await spam(MAX);
    loginAs(other);
    expect(await setFavoriteAction(newer, true)).toEqual(DONE);

    vi.setSystemTime(new Date("2026-12-25T03:01:00Z"));
    loginAs(me);
    expect(await setFavoriteAction(newer, true)).toEqual(DONE);
    const usages = await allUsages();
    expect(usages.filter((row) => row.userId === me)).toEqual([
      { userId: me, windowStart: new Date("2026-12-25T03:01:00Z"), count: 1 },
    ]);
    expect(usages.filter((row) => row.userId === other)).toHaveLength(1);
  });
});
