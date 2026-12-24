import { beforeEach, describe, expect, it, vi } from "vitest";

import { getDb } from "@/db/client";
import * as schema from "@/db/schema";
import { createTestDb, type TestDb } from "@/db/test-db";

import { getSongForShareImage, getUserNameForShareImage } from "./share-image-data";

// connection() は Next のリクエストの中でしか動かないので、何もしない関数に替える
vi.mock("next/server", () => ({ connection: async () => {} }));
vi.mock("@/db/client", () => ({ getDb: vi.fn() }));

let db: TestDb;

beforeEach(async () => {
  db = await createTestDb();
  vi.mocked(getDb).mockReset().mockReturnValue(db as unknown as ReturnType<typeof getDb>);
});

async function addUserAndSong() {
  const [user] = await db.insert(schema.users).values({ googleSub: "sub-1", name: "みみ" }).returning();
  const [song] = await db
    .insert(schema.songs)
    .values({ userId: user.id, title: "曲", youtubeVideoId: "video-1", category: "laugh", comment: "耳から離れへん" })
    .returning();
  return { user, song };
}

describe("シェア画像に描く中身", () => {
  it("ある曲はひとことと部門が、ある投稿者は名前が返る", async () => {
    const { user, song } = await addUserAndSong();

    expect(await getSongForShareImage(song.id)).toMatchObject({ comment: "耳から離れへん", category: "laugh" });
    expect(await getUserNameForShareImage(user.id)).toBe("みみ");
  });

  it("無い ID は undefined", async () => {
    await addUserAndSong();

    expect(await getSongForShareImage("無いID")).toBeUndefined();
    expect(await getUserNameForShareImage("無いID")).toBeUndefined();
  });

  it("DB が例外を投げたら、落ちずに undefined を返して記録を残す", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(getDb).mockImplementation(() => {
      throw new Error("DB に届かない");
    });

    expect(await getSongForShareImage("song")).toBeUndefined();
    expect(await getUserNameForShareImage("user")).toBeUndefined();
    expect(log).toHaveBeenCalledTimes(2);
    log.mockRestore();
  });
});
