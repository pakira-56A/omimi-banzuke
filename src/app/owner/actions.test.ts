import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { setFavoriteAction } from "@/app/favorites/actions";
import { checkVideoAction, deletePostAction, updatePostAction } from "@/app/post/actions";
import { reportSongAction } from "@/app/songs/[id]/actions";
import { selectSongsByTitle } from "@/db/posts";
import { hasReported } from "@/db/reports";
import * as schema from "@/db/schema";
import { selectHiddenSongs, selectSongById, selectSongs } from "@/db/songs";
import { BAD_IDS, createTestDb, type TestDb } from "@/db/test-db";
import { AUTH_ERRORS, LIMITS, POST_ERRORS, REPORT, VIDEO_REFUSALS } from "@/lib/constants";
import { reportKey } from "@/lib/report-key";

import { deleteHiddenSongAction, restoreSongAction } from "./actions";

// 差し替えるのは、今のセッション・DB のつなぎ先・画面の取り直しだけ。本人確認・検査・SQL は本物を通す
const mocks = vi.hoisted(() => ({ auth: vi.fn(), getDb: vi.fn(), revalidatePath: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock("@/db/client", () => ({ getDb: mocks.getDb }));
vi.mock("@/auth", () => ({ auth: mocks.auth }));
const { auth, getDb, revalidatePath } = mocks;

const DONE = { status: "done" };
const refused = (message: string) => ({ status: "error", message });
const VIDEO_ID = "abcdefghijk";

let db: TestDb;
let owner: string;
let poster: string;
let song: string;
let another: string;
// 通報する人たち（投稿者でもオーナーでもない利用者）
let reporters: string[];

const loginAs = (id: string | null) => auth.mockResolvedValue(id && { user: { id }, expires: "" });
const allReports = () => db.select().from(schema.songReports);
const allUsages = () => db.select().from(schema.reportUsages);
const visibleIds = async () => (await selectSongs(db, null)).map(({ id }) => id);
const hiddenIds = async () => (await selectHiddenSongs(db)).map(({ id }) => id);

// その利用者でログインして通報する。差し替えるのはこの1回の本人確認だけで、前後のログイン状態（loginAs）は変えない
function reportAs(userId: string, songId = song) {
  auth.mockResolvedValueOnce({ user: { id: userId }, expires: "" });
  return reportSongAction(songId);
}

async function hide(songId = song) {
  for (const userId of reporters.slice(0, LIMITS.reportsToHide)) await reportAs(userId, songId);
}

async function insertSong(title: string, youtubeVideoId: string) {
  const values = { title, userId: poster, youtubeVideoId, category: "laugh" as const };
  return (await db.insert(schema.songs).values(values).returning())[0].id;
}

async function insertUser(googleSub: string) {
  return (await db.insert(schema.users).values({ googleSub, name: googleSub }).returning())[0].id;
}

beforeEach(async () => {
  db = await createTestDb();
  [owner, poster] = [await insertUser("owner"), await insertUser("poster")];
  reporters = [];
  for (const name of ["reporter-1", "reporter-2", "reporter-3", "reporter-4", "reporter-5"]) reporters.push(await insertUser(name));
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
  it("AC-2: 同じ人が何回通報しても1件。users.id は通報の記録に残らない", async () => {
    const [reporter] = reporters;
    for (let i = 0; i < 4; i++) expect(await reportAs(reporter)).toEqual(DONE);

    const rows = await allReports();
    expect(rows).toHaveLength(1);
    expect(JSON.stringify([rows, await allUsages()])).not.toContain(reporter);
    expect(await visibleIds()).toContain(song);
  });

  it("未ログインは断り、何も残さない", async () => {
    expect(await reportSongAction(song)).toEqual(refused(AUTH_ERRORS.loginRequired));
    // クッキーが残っていても、users に行が無い人は通さない
    expect(await reportAs(crypto.randomUUID())).toEqual(refused(AUTH_ERRORS.loginRequired));

    expect(await allReports()).toEqual([]);
    expect(await allUsages()).toEqual([]);
  });

  it("自分の投稿は断り、通報は入らず、1分の枠も使わない", async () => {
    expect(await reportAs(poster)).toEqual(refused(REPORT.ownSong));
    expect(await allReports()).toEqual([]);
    expect(await allUsages()).toEqual([]);
  });

  it("通報済みかどうかは、通報した本人とその曲だけ true になる", async () => {
    const [reporter, other] = reporters;
    await reportAs(reporter);

    expect(await hasReported(db, song, reportKey(reporter, song))).toBe(true);
    expect(await hasReported(db, song, reportKey(other, song))).toBe(false);
    expect(await hasReported(db, another, reportKey(reporter, another))).toBe(false);
  });

  it("AC-3: 2件では見えたまま、違う人の3件目で、一覧・検索・曲のページから消える。ほかの曲は残る", async () => {
    await reportAs(reporters[0]);
    await reportAs(reporters[1]);
    expect(await selectSongById(db, song, null)).toBeDefined();

    // どちらの題にも当たる検索語で引く
    const searchedIds = async () => (await selectSongsByTitle(db, "曲", 10, "nobody")).map(({ id }) => id).sort();
    expect(await searchedIds()).toEqual([song, another].sort());

    expect(await reportAs(reporters[2])).toEqual(DONE);

    expect(await visibleIds()).toEqual([another]);
    expect(await searchedIds()).toEqual([another]);
    expect(await selectSongById(db, song, null)).toBeUndefined();
    expect(await hiddenIds()).toEqual([song]);
    // 3件目の人にだけ隠れたと分からないよう、画面は取り直さない
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("同時に3件より多く届いても隠れる", async () => {
    await Promise.all(reporters.map((userId) => reportAs(userId)));

    expect(await hiddenIds()).toEqual([song]);
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("隠れた曲には通報が入らない（4人目は断り、3件のまま）", async () => {
    await hide();
    expect(await reportAs(reporters[3])).toEqual(refused(AUTH_ERRORS.songNotFound));
    expect(await allReports()).toHaveLength(LIMITS.reportsToHide);
    expect(await allUsages()).toHaveLength(LIMITS.reportsToHide);
  });

  it("1人の通報は、1分の上限を超えたら断り、次の1分でまた送れる", async () => {
    const [reporter, other] = reporters;
    // 上限ちょうどの回までは通る
    for (let i = 0; i < LIMITS.reportsPerUserPerMinute; i++) expect(await reportAs(reporter)).toEqual(DONE);
    expect(await reportAs(reporter, another)).toEqual(refused(REPORT.tooMany));
    expect(await reportAs(other, another)).toEqual(DONE);

    vi.setSystemTime(new Date("2026-12-26T03:01:00Z"));
    expect(await reportAs(reporter, another)).toEqual(DONE);
    // 前の1分の行は残さない
    expect(await allUsages()).toHaveLength(1);
  });

  it.each<[string, string | undefined]>([
    ["空", ""],
    ["無い", undefined],
  ])("AUTH_SECRET が%sなら、通報を受けずに失敗を返し、何も残さない。ログに利用者の ID は出さない", async (_, secret) => {
    vi.stubEnv("AUTH_SECRET", secret);
    vi.spyOn(console, "error").mockImplementation(() => {});
    const [reporter] = reporters;

    expect(await reportAs(reporter)).toEqual(refused(POST_ERRORS.failed));
    expect(await allReports()).toEqual([]);
    expect(await allUsages()).toEqual([]);
    expect(await visibleIds()).toContain(song);
    const logged = JSON.stringify(vi.mocked(console.error).mock.calls);
    expect(logged).toContain("AUTH_SECRET");
    expect(logged).not.toContain(reporter);
  });

  it("無い曲・おかしな値は断り、何も残さない", async () => {
    expect(await reportAs(reporters[0], crypto.randomUUID())).toEqual(refused(AUTH_ERRORS.songNotFound));
    expect(await reportAs(reporters[0], {} as string)).toEqual(refused(POST_ERRORS.invalid));
    expect(await allReports()).toEqual([]);
    expect(await allUsages()).toEqual([]);
  });
});

describe("隠れた投稿への操作", () => {
  it("投稿者本人でも編集・削除できず、お気に入りにも付けられない", async () => {
    await hide();
    loginAs(poster);
    const edit = { songId: song, category: "laugh" as const, oshiPoints: ["voice" as const], comment: "書き換え", sensitive: false };
    expect(await updatePostAction(edit)).toEqual(refused(AUTH_ERRORS.songNotFound));
    expect(await deletePostAction(song)).toEqual(refused(AUTH_ERRORS.songNotFound));
    loginAs(owner);
    expect(await setFavoriteAction(song, true)).toEqual(refused(AUTH_ERRORS.songNotFound));
    expect(await db.select().from(schema.favorites)).toEqual([]);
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
    expect(revalidatePath).toHaveBeenCalledWith("/", "layout");
    expect(await visibleIds()).toContain(song);
    expect(await allReports()).toEqual([]);

    await reportAs(reporters[3]);
    expect(await visibleIds()).toContain(song);
  });

  it("完全に消すと、投稿も通報の記録も無くなる", async () => {
    await hide();
    loginAs(owner);
    expect(await deleteHiddenSongAction(song)).toEqual(DONE);
    expect((await db.select().from(schema.songs)).map(({ id }) => id)).toEqual([another]);
    expect(await allReports()).toEqual([]);
  });

  it("完全に消すと、その曲のお気に入りと中毒ポイントも消える。ほかの曲の分は残る", async () => {
    const [fan] = reporters;
    await db.insert(schema.favorites).values([{ userId: fan, songId: song }, { userId: fan, songId: another }]);
    await db.insert(schema.songOshiPoints).values([{ songId: song, oshiPoint: "voice" }, { songId: another, oshiPoint: "voice" }]);
    await hide();
    loginAs(owner);

    expect(await deleteHiddenSongAction(song)).toEqual(DONE);
    expect(await db.select().from(schema.favorites)).toMatchObject([{ userId: fan, songId: another }]);
    expect(await db.select().from(schema.songOshiPoints)).toEqual([{ songId: another, oshiPoint: "voice" }]);
  });

  it.each<[string, unknown]>([...BAD_IDS, ["長すぎる ID", "a".repeat(LIMITS.idMaxLength + 1)]])("おかしな値は、戻すのも消すのも断り、隠れたまま何も変わらない（%s）", async (_, badId) => {
    await hide();
    loginAs(owner);
    const before = [await db.select().from(schema.songs), await allReports()];

    expect(await restoreSongAction(badId as string)).toEqual(refused(POST_ERRORS.invalid));
    expect(await deleteHiddenSongAction(badId as string)).toEqual(refused(POST_ERRORS.invalid));
    expect([await db.select().from(schema.songs), await allReports()]).toEqual(before);
    expect(await hiddenIds()).toEqual([song]);
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("見えている投稿・無い投稿は断り、画面も取り直さない（消えず、通報の数も減らない）", async () => {
    await reportAs(reporters[0]);
    loginAs(owner);
    for (const songId of [song, crypto.randomUUID()]) {
      expect(await deleteHiddenSongAction(songId)).toEqual(refused(AUTH_ERRORS.songNotFound));
      expect(await restoreSongAction(songId)).toEqual(refused(AUTH_ERRORS.songNotFound));
    }
    expect(revalidatePath).not.toHaveBeenCalled();
    expect(await visibleIds()).toContain(song);
    expect(await allReports()).toHaveLength(1);
  });

  it("設定値の前後に空白があっても、オーナーと認める", async () => {
    await hide();
    loginAs(owner);
    vi.stubEnv("OWNER_USER_ID", ` ${owner}\n`);
    expect(await restoreSongAction(song)).toEqual(DONE);
    expect(await visibleIds()).toContain(song);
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
