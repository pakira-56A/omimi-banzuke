import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { beforeEach, describe, expect, it } from "vitest";

import { CATEGORIES, OSHI_POINTS, type CategoryId } from "@/lib/constants";

import * as schema from "./schema";

// 本物の Neon にはつながず、メモリ上の Postgres（PGlite）に drizzle/ のマイグレーションを流して確かめる
async function createTestDb() {
  const db = drizzle(new PGlite(), { schema });
  await migrate(db, { migrationsFolder: "./drizzle" });
  return db;
}

type TestDb = Awaited<ReturnType<typeof createTestDb>>;

async function addUser(db: TestDb, googleSub: string) {
  const [user] = await db.insert(schema.users).values({ googleSub, name: "テスト" }).returning();
  return user;
}

function addSong(db: TestDb, userId: string, youtubeVideoId: string, category: CategoryId = CATEGORIES[0].id) {
  return db
    .insert(schema.songs)
    .values({ youtubeVideoId, title: "テストの曲", category, userId })
    .returning();
}

describe("DB のきまり（マイグレーションを流した結果）", () => {
  let db: TestDb;

  beforeEach(async () => {
    db = await createTestDb();
  });

  it("ユーザーと曲の ID は、連番でなくランダムな英数字で入る", async () => {
    const user = await addUser(db, "sub-1");
    const [song] = await addSong(db, user.id, "video-1");

    expect(user.id).toMatch(/^[0-9a-z]{12}$/);
    expect(song.id).toMatch(/^[0-9a-z]{12}$/);
    expect(song.id).not.toBe(user.id);
  });

  it("AC-2: 同じ動画IDの曲は2回登録できない", async () => {
    const user = await addUser(db, "sub-1");
    const other = await addUser(db, "sub-2");
    await addSong(db, user.id, "video-1");

    await expect(addSong(db, other.id, "video-1")).rejects.toThrow();
    await expect(addSong(db, other.id, "video-2")).resolves.toHaveLength(1);
    expect(await db.select().from(schema.songs)).toHaveLength(2);
  });

  it("AC-3: 同じ人が同じ曲を2回お気に入りできない（別の人・別の曲はできる）", async () => {
    const poster = await addUser(db, "sub-1");
    const fan = await addUser(db, "sub-2");
    const [song] = await addSong(db, poster.id, "video-1");
    const [another] = await addSong(db, poster.id, "video-2");
    const favorite = (userId: string, songId: string) => db.insert(schema.favorites).values({ userId, songId });

    await favorite(fan.id, song.id);

    await expect(favorite(fan.id, song.id)).rejects.toThrow();
    await favorite(fan.id, another.id);
    await favorite(poster.id, song.id);
    expect(await db.select().from(schema.favorites)).toHaveLength(3);
  });

  it("同じ Google アカウントのユーザーは2行できない", async () => {
    await addUser(db, "sub-1");

    await expect(addUser(db, "sub-1")).rejects.toThrow();
  });

  it("部門は constants.ts の値を全部入れられる（値を足して db:generate を忘れると落ちる）", async () => {
    const user = await addUser(db, "sub-1");

    for (const category of CATEGORIES) {
      await addSong(db, user.id, `video-${category.id}`, category.id);
    }

    expect(await db.select().from(schema.songs)).toHaveLength(CATEGORIES.length);
  });

  it("中毒ポイントは constants.ts の値を全部入れられ、同じ曲に同じ値は2回入らない", async () => {
    const user = await addUser(db, "sub-1");
    const [song] = await addSong(db, user.id, "video-1");
    const points = OSHI_POINTS.map((point) => ({ songId: song.id, oshiPoint: point.id }));

    await db.insert(schema.songOshiPoints).values(points);

    await expect(db.insert(schema.songOshiPoints).values(points[0])).rejects.toThrow();
    expect(await db.select().from(schema.songOshiPoints)).toHaveLength(OSHI_POINTS.length);
  });

  it("曲を消すと、その曲のお気に入りと中毒ポイントも消える", async () => {
    const user = await addUser(db, "sub-1");
    const [song] = await addSong(db, user.id, "video-1");
    await db.insert(schema.favorites).values({ userId: user.id, songId: song.id });
    await db.insert(schema.songOshiPoints).values({ songId: song.id, oshiPoint: OSHI_POINTS[0].id });

    await db.delete(schema.songs);

    expect(await db.select().from(schema.favorites)).toHaveLength(0);
    expect(await db.select().from(schema.songOshiPoints)).toHaveLength(0);
  });
});
