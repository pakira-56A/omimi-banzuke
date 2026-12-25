import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { setFavoriteAction } from "@/app/favorites/actions";
import { checkVideoAction, deletePostAction, updatePostAction } from "@/app/post/actions";
import { reportSongAction } from "@/app/songs/[id]/actions";
import { selectSongTitles } from "@/db/posts";
import * as schema from "@/db/schema";
import { selectHiddenSongs, selectSongById, selectSongs } from "@/db/songs";
import { createTestDb, type TestDb } from "@/db/test-db";
import { AUTH_ERRORS, LIMITS, POST_ERRORS, REPORT, VIDEO_REFUSALS } from "@/lib/constants";

import { deleteHiddenSongAction, restoreSongAction } from "./actions";

// 差し替えるのは、今のセッション・DB のつなぎ先・届いたヘッダー・画面の取り直しだけ。本人確認・検査・SQL は本物を通す
const { auth, getDb, revalidatePath, headers } = vi.hoisted(() => ({
  auth: vi.fn(),
  getDb: vi.fn(),
  revalidatePath: vi.fn(),
  headers: vi.fn(),
}));
vi.mock("next/cache", () => ({ revalidatePath }));
vi.mock("next/headers", () => ({ headers }));
vi.mock("@/db/client", () => ({ getDb }));
vi.mock("@/auth", () => ({ auth }));

const DONE = { status: "done" };
const refused = (message: string) => ({ status: "error", message });
const VIDEO_ID = "abcdefghijk";

let db: TestDb;
let owner: string;
let poster: string;
let song: string;
let another: string;

const loginAs = (id: string | null) => auth.mockResolvedValue(id && { user: { id }, expires: "" });
const allReports = () => db.select().from(schema.songReports);
const visibleIds = async () => (await selectSongs(db, null)).map(({ id }) => id);
const hiddenIds = async () => (await selectHiddenSongs(db)).map(({ id }) => id);

function reportFrom(ip: string, songId = song) {
  headers.mockResolvedValueOnce(new Headers({ "x-vercel-forwarded-for": ip }));
  return reportSongAction(songId);
}

async function hide(songId = song) {
  for (const ip of ["192.0.2.1", "192.0.2.2", "192.0.2.3"]) await reportFrom(ip, songId);
}

async function insertUser(googleSub: string) {
  return (await db.insert(schema.users).values({ googleSub, name: googleSub }).returning())[0].id;
}

async function insertSong(title: string, youtubeVideoId: string) {
  const values = { title, userId: poster, youtubeVideoId, category: "laugh" as const };
  return (await db.insert(schema.songs).values(values).returning())[0].id;
}

beforeEach(async () => {
  db = await createTestDb();
  [owner, poster] = [await insertUser("owner"), await insertUser("poster")];
  song = await insertSong("通報される曲", VIDEO_ID);
  another = await insertSong("ほかの曲", "lmnopqrstuv");
  getDb.mockReturnValue(db);
  revalidatePath.mockReset();
  loginAs(null);
  vi.stubEnv("AUTH_SECRET", "test-secret");
  vi.stubEnv("OWNER_USER_ID", owner);
  // 途中で1分の区切りをまたいで結果が変わらないように、時計だけ止める
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-26T03:00:10Z") });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("通報", () => {
  it("AC-2: 同じ回線から何回通報しても1件。ログインなしで押せて、IP アドレスは残らない", async () => {
    for (let i = 0; i < 4; i++) expect(await reportFrom("192.0.2.1")).toEqual(DONE);

    const rows = await allReports();
    expect(rows).toHaveLength(1);
    expect(JSON.stringify([rows, await db.select().from(schema.reportUsages)])).not.toContain("192.0.2.1");
    expect(await visibleIds()).toContain(song);
  });

  it("AC-3: 2件では見えたまま、違う回線の3件目で、一覧・検索・曲のページから消える。ほかの曲は残る", async () => {
    await reportFrom("192.0.2.1");
    await reportFrom("192.0.2.2");
    expect(await selectSongById(db, song, null)).toBeDefined();
    expect(revalidatePath).not.toHaveBeenCalled();

    expect(await reportFrom("192.0.2.3")).toEqual(DONE);

    expect(await visibleIds()).toEqual([another]);
    expect((await selectSongTitles(db)).map(({ id }) => id)).toEqual([another]);
    expect(await selectSongById(db, song, null)).toBeUndefined();
    expect(await hiddenIds()).toEqual([song]);
    expect(revalidatePath).toHaveBeenCalledWith("/", "layout");
  });

  it("同時に3件届いても隠れる。3件より多く同時に来ても、隠すのは1回だけ", async () => {
    await Promise.all(["192.0.2.1", "192.0.2.2", "192.0.2.3", "192.0.2.4", "192.0.2.5"].map((ip) => reportFrom(ip)));

    expect(await hiddenIds()).toEqual([song]);
    expect(revalidatePath).toHaveBeenCalledTimes(1);
  });

  it("1つの回線の通報は、1分の上限を超えたら断り、次の1分でまた送れる", async () => {
    for (let i = 0; i < LIMITS.reportsPerLinePerMinute; i++) await reportFrom("192.0.2.1");
    expect(await reportFrom("192.0.2.1", another)).toEqual(refused(REPORT.tooMany));
    expect(await reportFrom("192.0.2.2", another)).toEqual(DONE);

    vi.setSystemTime(new Date("2026-12-26T03:01:00Z"));
    expect(await reportFrom("192.0.2.1", another)).toEqual(DONE);
    // 前の1分の行は残さない
    expect(await db.select().from(schema.reportUsages)).toHaveLength(1);
  });

  it("無い曲・おかしな値は断り、何も残さない", async () => {
    expect(await reportFrom("192.0.2.1", crypto.randomUUID())).toEqual(refused(AUTH_ERRORS.songNotFound));
    expect(await reportSongAction({} as string)).toEqual(refused(POST_ERRORS.invalid));
    expect(await allReports()).toEqual([]);
  });
});

describe("隠れた投稿への操作", () => {
  it("投稿者本人でも編集・削除できず、お気に入りにも付けられない", async () => {
    await hide();
    loginAs(poster);
    const edit = { songId: song, category: "laugh" as const, oshiPoints: ["voice" as const], comment: "書き換え" };
    expect(await updatePostAction(edit)).toEqual(refused(AUTH_ERRORS.songNotFound));
    expect(await deletePostAction(song)).toEqual(refused(AUTH_ERRORS.songNotFound));
    loginAs(owner);
    expect((await setFavoriteAction(song, true)).status).toBe("error");
    expect(await hiddenIds()).toEqual([song]);
  });

  it("同じ動画は投稿できず、隠れた曲の ID も返さない", async () => {
    loginAs(owner);
    expect(await checkVideoAction(VIDEO_ID)).toEqual({ status: "duplicate", songId: song });
    await hide();
    expect(await checkVideoAction(VIDEO_ID)).toEqual(refused(VIDEO_REFUSALS.unavailable));
  });
});

describe("オーナーの操作（AC-4）", () => {
  it("戻すとまた見える。古い通報は消えていて、次の1件では隠れ直さない", async () => {
    await hide();
    loginAs(owner);
    expect(await restoreSongAction(song)).toEqual(DONE);
    expect(await visibleIds()).toContain(song);
    expect(await allReports()).toEqual([]);

    await reportFrom("192.0.2.4");
    expect(await visibleIds()).toContain(song);
  });

  it("完全に消すと、投稿も通報の記録も無くなる", async () => {
    await hide();
    loginAs(owner);
    expect(await deleteHiddenSongAction(song)).toEqual(DONE);
    expect((await db.select().from(schema.songs)).map(({ id }) => id)).toEqual([another]);
    expect(await allReports()).toEqual([]);
  });

  it("見えている投稿には効かない（消えず、通報の数も減らない）", async () => {
    await reportFrom("192.0.2.1");
    loginAs(owner);
    await deleteHiddenSongAction(song);
    await restoreSongAction(song);
    expect(await visibleIds()).toContain(song);
    expect(await allReports()).toHaveLength(1);
  });

  const denied: [string, () => void, string][] = [
    ["未ログイン", () => loginAs(null), AUTH_ERRORS.loginRequired],
    ["オーナー以外（投稿者本人）", () => loginAs(poster), AUTH_ERRORS.ownerOnly],
    ["設定値が空", () => { loginAs(owner); vi.stubEnv("OWNER_USER_ID", ""); }, AUTH_ERRORS.ownerOnly],
    ["設定値が無い", () => { loginAs(owner); vi.stubEnv("OWNER_USER_ID", undefined); }, AUTH_ERRORS.ownerOnly],
  ];
  it.each(denied)("%s なら断り、隠れたまま残る", async (_, setUp, message) => {
    await hide();
    setUp();
    expect(await restoreSongAction(song)).toEqual(refused(message));
    expect(await deleteHiddenSongAction(song)).toEqual(refused(message));
    expect(await hiddenIds()).toEqual([song]);
  });
});
