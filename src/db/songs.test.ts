import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";

import { jpegDataUrl } from "@/lib/profile/test-jpeg";
import { DEFAULT_LISTEN_FILTER, pickListenSongs } from "@/lib/listen-filter";
import { rankSongs, songsPostedBy, sortByNewest } from "@/lib/ranking";

import * as schema from "./schema";
import { selectSongById, selectSongs } from "./songs";
import { createTestDb, type TestDb } from "./test-db";
import { selectUserIconValue, selectUserProfile, updateUserProfile } from "./users";

let db: TestDb;

beforeEach(async () => {
  db = await createTestDb();
});

async function addUser(googleSub: string, name = "テスト") {
  const [user] = await db
    .insert(schema.users)
    .values({ googleSub, name, iconUrl: `https://example.com/${googleSub}.png` })
    .returning();
  return user;
}

async function addSong(userId: string, title: string, day: number) {
  const [song] = await db
    .insert(schema.songs)
    .values({ userId, title, youtubeVideoId: title, category: "laugh", createdAt: new Date(Date.UTC(2026, 11, day)) })
    .returning();
  return song;
}

const addFavorite = (userId: string, songId: string) => db.insert(schema.favorites).values({ userId, songId });
const titles = (songs: { title: string }[]) => songs.map((song) => song.title);

describe("一覧に出す曲", () => {
  it("AC-1: 入れた順に関係なく、新しい順に並ぶ", async () => {
    const user = await addUser("sub-1");
    await addSong(user.id, "中", 5);
    await addSong(user.id, "新", 9);
    await addSong(user.id, "古", 1);

    const songs = await selectSongs(db, null);

    expect(titles(songs)).toEqual(["新", "中", "古"]);
    expect(titles(sortByNewest(rankSongs(songs, "laugh", [])))).toEqual(["新", "中", "古"]);
  });

  it("動画の長さがある曲は、その秒を渡す。長さが無い曲には付けない", async () => {
    const user = await addUser("sub-1");
    await addSong(user.id, "長さなし", 1);
    const song = await addSong(user.id, "長さあり", 2);
    await db.update(schema.songs).set({ durationSeconds: 200 }).where(eq(schema.songs.id, song.id));

    expect((await selectSongs(db, null)).map((found) => found.durationSeconds)).toEqual([200, undefined]);
    expect((await selectSongById(db, song.id, null))?.durationSeconds).toBe(200);
  });

  it("開始秒つきの曲は、その秒を渡す。開始秒が無い曲には付けない", async () => {
    const user = await addUser("sub-1");
    await addSong(user.id, "頭から", 1);
    const song = await addSong(user.id, "途中から", 2);
    await db.update(schema.songs).set({ startSeconds: 90 }).where(eq(schema.songs.id, song.id));

    expect((await selectSongs(db, null)).map((found) => found.startSeconds)).toEqual([90, undefined]);
    expect((await selectSongById(db, song.id, null))?.startSeconds).toBe(90);
  });

  it("AC-2: お気に入りの数を favorites から数え、多い順（同じ数は新しい順）に並ぶ", async () => {
    const [poster, fan, another] = [await addUser("sub-1"), await addUser("sub-2"), await addUser("sub-3")];
    const two = await addSong(poster.id, "2件", 1);
    const one = await addSong(poster.id, "1件", 2);
    await addSong(poster.id, "0件・古い", 3);
    await addSong(poster.id, "0件・新しい", 4);
    // 中毒ポイントが複数あっても、お気に入りの数が増えて数えられない
    await db.insert(schema.songOshiPoints).values([
      { songId: one.id, oshiPoint: "voice" },
      { songId: one.id, oshiPoint: "sound" },
    ]);
    await addFavorite(fan.id, two.id);
    await addFavorite(another.id, two.id);
    await addFavorite(fan.id, one.id);

    const ranked = rankSongs(await selectSongs(db, null), "laugh", []);

    expect(titles(ranked)).toEqual(["2件", "1件", "0件・新しい", "0件・古い"]);
    expect(ranked.map((song) => song.favoriteCount)).toEqual([2, 1, 0, 0]);
  });

  it("AC-3: 自分の投稿だけにできる。同じ名前の別人の投稿は混ざらない", async () => {
    const me = await addUser("sub-1", "おなじ名前");
    const namesake = await addUser("sub-2", "おなじ名前");
    await addSong(me.id, "自分の曲", 1);
    await addSong(namesake.id, "別人の曲", 2);

    const songs = await selectSongs(db, me.id);

    expect(titles(songsPostedBy(songs, me.id))).toEqual(["自分の曲"]);
    expect(titles(songsPostedBy(songs, namesake.id))).toEqual(["別人の曲"]);
    // 「絞り込んで再生する」の対象と除外でも混ざらない
    const listen = (patch: object, posterId?: string) =>
      titles(pickListenSongs(songs, { ...DEFAULT_LISTEN_FILTER, ...patch }, { viewerId: me.id, posterId }));
    expect(listen({ target: "mine" })).toEqual(["自分の曲"]);
    expect(listen({ excludeMine: true })).toEqual(["別人の曲"]);
    expect(listen({ target: "user" }, namesake.id)).toEqual(["別人の曲"]);
  });

  it("AC-4: 曲が0件なら空の一覧が返る", async () => {
    const songs = await selectSongs(db, null);

    expect(songs).toEqual([]);
    expect(rankSongs(songs, "laugh", [])).toEqual([]);
  });

  it("お気に入りの印は、見ている本人の分だけ付く（未ログインなら付かない）", async () => {
    const [poster, fan] = [await addUser("sub-1"), await addUser("sub-2")];
    const song = await addSong(poster.id, "曲", 1);
    await addFavorite(fan.id, song.id);

    const isFavorite = async (viewerId: string | null) => (await selectSongs(db, viewerId))[0].isFavorite;

    expect(await isFavorite(fan.id)).toBe(true);
    expect(await isFavorite(poster.id)).toBe(false);
    expect(await isFavorite(null)).toBe(false);
  });

  it("#62: 投稿した時点の動画の投稿者名と再生回数が付く。列を足す前の投稿（空）は、値なしで返る", async () => {
    const user = await addUser("sub-1");
    await addSong(user.id, "前からある曲", 1);
    await db
      .insert(schema.songs)
      .values({ userId: user.id, title: "新しい曲", youtubeVideoId: "new", category: "laugh", channelTitle: "歌手", viewCount: 0, createdAt: new Date(Date.UTC(2026, 11, 2)) });

    const [added, old] = await selectSongs(db, null);

    // 再生回数 0 回も「値あり」として返す（空とは別に扱う）
    expect(added).toMatchObject({ title: "新しい曲", channel: "歌手", viewCount: 0 });
    expect(old.title).toBe("前からある曲");
    expect(old.channel).toBeUndefined();
    expect(old.viewCount).toBeUndefined();
  });

  it("センシティブの印が載る。印を付けていない投稿（列を足す前の投稿も）は false", async () => {
    const user = await addUser("sub-1");
    const plain = await addSong(user.id, "印なし", 1);
    const marked = await addSong(user.id, "印あり", 2);
    await db.update(schema.songs).set({ sensitive: true }).where(eq(schema.songs.id, marked.id));

    expect((await selectSongs(db, null)).map((song) => song.isSensitive)).toEqual([true, false]);
    expect((await selectSongById(db, marked.id, null))?.isSensitive).toBe(true);
    expect((await selectSongById(db, plain.id, null))?.isSensitive).toBe(false);
  });
});

describe("1曲・1人を ID で取る", () => {
  it("画面に使う値がそろい、google_sub は入らない", async () => {
    const user = await addUser("sub-1", "投稿者");
    const { id } = await addSong(user.id, "曲", 1);
    await db.insert(schema.songOshiPoints).values([
      { songId: id, oshiPoint: "voice" },
      { songId: id, oshiPoint: "sound" },
    ]);

    const song = await selectSongById(db, id, null);

    expect(song).toEqual({
      id,
      videoId: "曲",
      title: "曲",
      postedById: user.id,
      postedBy: "投稿者",
      postedByIconUrl: "https://example.com/sub-1.png",
      category: "laugh",
      oshiPoints: expect.arrayContaining(["voice", "sound"]),
      favoriteCount: 0,
      isFavorite: false,
      comment: undefined,
      isSensitive: false,
      postedAt: "2026-12-01T00:00:00.000Z",
    });
    expect(await selectUserProfile(db, user.id)).toEqual({ id: user.id, name: "投稿者", iconUrl: "https://example.com/sub-1.png" });
  });

  it("#42: 保存したアイコン（data URL）は、一覧にも1人の情報にも画像そのものを入れず、同じ短い URL で渡す", async () => {
    const user = await addUser("sub-1");
    const icon = jpegDataUrl({ padding: 5000 });
    await updateUserProfile(db, user.id, { name: "投稿者", iconUrl: icon });
    await addSong(user.id, "曲1", 1);
    await addSong(user.id, "曲2", 2);

    const songs = await selectSongs(db, null);
    const profile = await selectUserProfile(db, user.id);

    expect(JSON.stringify([songs, profile])).not.toContain("data:");
    expect(new Set([...songs.map((song) => song.postedByIconUrl), profile?.iconUrl]).size).toBe(1);
    expect(profile?.iconUrl).toMatch(new RegExp(`^/api/users/${user.id}/icon\\?v=`));
    expect(await selectUserIconValue(db, user.id)).toBe(icon);
  });

  it("無い ID なら undefined（画面は 404 にする）", async () => {
    expect(await selectSongById(db, "no-such-song", null)).toBeUndefined();
    expect(await selectUserProfile(db, "no-such-user")).toBeUndefined();
  });
});
