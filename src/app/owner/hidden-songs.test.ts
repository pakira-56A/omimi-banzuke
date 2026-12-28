import { eq } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import * as schema from "@/db/schema";
import { createTestDb, type TestDb } from "@/db/test-db";

import { loadHiddenSongsForOwner } from "./hidden-songs";

// 差し替えるのは、今のセッションと DB のつなぎ先だけ。本人確認と SQL は本物を通す
const mocks = vi.hoisted(() => ({ auth: vi.fn(), getDb: vi.fn() }));
vi.mock("@/db/client", () => ({ getDb: mocks.getDb }));
vi.mock("@/auth", () => ({ auth: mocks.auth }));
const { auth, getDb } = mocks;

let db: TestDb;
let owner: string;
let visitor: string;
let hidden: string;

const loginAs = (id: string | null) => auth.mockResolvedValue(id && { user: { id }, expires: "" });

beforeEach(async () => {
  db = await createTestDb();
  const users = await db.insert(schema.users)
    .values([{ googleSub: "owner", name: "owner" }, { googleSub: "visitor", name: "visitor" }]).returning();
  [owner, visitor] = users.map(({ id }) => id);
  const songs = await db.insert(schema.songs).values([
    { title: "隠した曲", userId: visitor, youtubeVideoId: "abcdefghijk", category: "laugh", hiddenAt: new Date() },
    { title: "出ている曲", userId: visitor, youtubeVideoId: "lmnopqrstuv", category: "laugh" },
  ]).returning();
  hidden = songs[0].id;
  getDb.mockReturnValue(db);
  vi.stubEnv("OWNER_USER_ID", owner);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("オーナーの画面の入口", () => {
  it("未ログインの人には、隠した投稿を返さない", async () => {
    loginAs(null);
    expect(await loadHiddenSongsForOwner()).toBeNull();
  });

  it("ログイン中でもオーナーでない人には、隠した投稿を返さない", async () => {
    loginAs(visitor);
    expect(await loadHiddenSongsForOwner()).toBeNull();
  });

  it.each(["", "  "])("OWNER_USER_ID が未設定（%j）なら、だれにも返さない", async (value) => {
    vi.stubEnv("OWNER_USER_ID", value);
    for (const id of [owner, visitor, null]) {
      loginAs(id);
      expect(await loadHiddenSongsForOwner()).toBeNull();
    }
  });

  it("users から消えた元オーナーのクッキーでは返さない", async () => {
    loginAs(owner);
    await db.delete(schema.users).where(eq(schema.users.id, owner));
    expect(await loadHiddenSongsForOwner()).toBeNull();
  });

  it("オーナー本人には、隠した投稿だけを返す", async () => {
    loginAs(owner);
    expect((await loadHiddenSongsForOwner())?.map(({ id }) => id)).toEqual([hidden]);
  });

  it("本人確認の断り以外の失敗は、握りつぶさず投げる", async () => {
    auth.mockRejectedValue(new Error("boom"));
    await expect(loadHiddenSongsForOwner()).rejects.toThrow("boom");
  });
});
