import { beforeEach, describe, expect, it, vi } from "vitest";

import * as schema from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import { CATEGORIES } from "@/lib/constants";

import { requireSongOwner, requireUser } from "./guards";
import { findOrCreateUser } from "./users";

// Auth.js の本体は読み込まず、「今のセッション」だけ差し替える
const auth = vi.hoisted(() => vi.fn());
vi.mock("@/auth", () => ({ auth }));

describe("サーバー側の本人確認", () => {
  beforeEach(() => {
    auth.mockReset();
  });

  it("未ログインなら requireUser が断る（401）", async () => {
    auth.mockResolvedValue(null);

    await expect(requireUser()).rejects.toMatchObject({ name: "AuthError", status: 401 });
  });

  it("セッションに自分の DB の ID が無ければ断る（401）", async () => {
    auth.mockResolvedValue({ user: { name: "テスト" }, expires: "" });

    await expect(requireUser()).rejects.toMatchObject({ status: 401 });
  });

  it("ログイン中なら、自分の DB の ID を返す", async () => {
    const db = await createTestDb();
    const user = await findOrCreateUser(db, { googleSub: "sub-1", name: "テスト", iconUrl: null });
    auth.mockResolvedValue({ user: { id: user.id }, expires: "" });

    await expect(requireUser(db)).resolves.toEqual({ id: user.id });
  });

  it("クッキーに ID があっても、users に行が無ければ断る（401）", async () => {
    const db = await createTestDb();
    auth.mockResolvedValue({ user: { id: "deleted-user" }, expires: "" });

    await expect(requireUser(db)).rejects.toMatchObject({ status: 401 });
  });
});

describe("投稿の持ち主の確認（AC-4）", () => {
  async function setup() {
    const db = await createTestDb();
    const owner = await findOrCreateUser(db, { googleSub: "sub-1", name: "持ち主", iconUrl: null });
    const other = await findOrCreateUser(db, { googleSub: "sub-2", name: "他人", iconUrl: null });
    const [song] = await db
      .insert(schema.songs)
      .values({ youtubeVideoId: "video-1", title: "テストの曲", category: CATEGORIES[0].id, userId: owner.id })
      .returning();
    return { db, owner, other, song };
  }

  it("他人の投稿は断る（403）", async () => {
    const { db, other, song } = await setup();

    await expect(requireSongOwner(db, song.id, other.id)).rejects.toMatchObject({ name: "AuthError", status: 403 });
  });

  it("自分の投稿は通して、その投稿を返す", async () => {
    const { db, owner, song } = await setup();

    await expect(requireSongOwner(db, song.id, owner.id)).resolves.toMatchObject({ id: song.id });
  });

  it("無い投稿は断る（404）", async () => {
    const { db, owner } = await setup();

    await expect(requireSongOwner(db, "no-such-song", owner.id)).rejects.toMatchObject({ status: 404 });
  });
});
