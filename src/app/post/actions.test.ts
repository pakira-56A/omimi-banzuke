import { inspect } from "node:util";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { updateSong } from "@/db/posts";
import * as schema from "@/db/schema";
import { selectSearchesLeft, takeSearch } from "@/db/searches";
import { BAD_IDS, createTestDb, type TestDb } from "@/db/test-db";
import { AUTH_ERRORS, LIMITS, OSHI_POINTS, POST_ERRORS, POST_FORM, VIDEO_REFUSALS } from "@/lib/constants";
import type { CreatePostInput, PostFields } from "@/lib/post-input";

import { checkVideoAction, createPostAction, deletePostAction, searchVideosAction, updatePostAction } from "./actions";

// 差し替えるのは、今のセッション・DB のつなぎ先・YouTube への通信だけ。本人確認・検査・SQL は本物を通す
const mocks = vi.hoisted(() => ({ auth: vi.fn(), getDb: vi.fn(), revalidatePath: vi.fn(), fetch: vi.fn() }));
vi.mock("@/auth", () => ({ auth: mocks.auth }));
vi.mock("@/db/client", () => ({ getDb: mocks.getDb }));
vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));

const FAKE_KEY = "fake-youtube-key";
const VIDEO_ID = "abcdefghi01";
const OTHER_VIDEO_ID = "abcdefghi02";

type FakeVideo = { title?: string; categoryId?: string; privacyStatus?: string; embeddable?: boolean; viewCount?: string | null; duration?: string };
type Batch = (queries: unknown) => Promise<unknown>;

let db: TestDb;
let me: string;
let other: string;
// 偽の YouTube にある動画
let youtube: Record<string, FakeVideo>;
let realBatch: Batch;

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const youtubeError = (status: number, reason: string) =>
  json({ error: { message: `key=${FAKE_KEY}`, errors: [{ reason }] } }, status);

function fakeYouTube(input: string) {
  const url = new URL(input);
  if (url.pathname.endsWith("/search")) {
    return json({ items: Object.keys(youtube).map((videoId) => ({ id: { videoId } })) });
  }
  const ids = url.searchParams.get("id")?.split(",") ?? [];
  return json({
    items: ids
      .filter((id) => id in youtube)
      .map((id) => {
        const { title = `曲 ${id}`, categoryId = "10", privacyStatus = "public", embeddable = true, viewCount = "100", duration } = youtube[id];
        return {
          id,
          snippet: { title, channelTitle: "歌手", categoryId },
          status: { privacyStatus, embeddable },
          contentDetails: { duration },
          statistics: viewCount === null ? {} : { viewCount },
        };
      }),
  });
}

const calls = (path: string) => mocks.fetch.mock.calls.filter(([url]) => new URL(url).pathname.endsWith(path)).length;
const loginAs = (id: string | null) => mocks.auth.mockResolvedValue(id && { user: { id }, expires: "" });
const input = (patch: Partial<CreatePostInput> = {}): CreatePostInput => ({
  videoId: VIDEO_ID,
  category: "laugh",
  oshiPoints: ["voice", "sound"],
  comment: "最高",
  sensitive: false,
  ...patch,
});
const allSongs = () => db.select().from(schema.songs);
const allPoints = async () => (await db.select().from(schema.songOshiPoints)).map((row) => row.oshiPoint).sort();

const DONE = { status: "done" };
const failure = (message: string) => ({ status: "error", message });
// 時計だけ止める（タイマーは本物のまま動かす）
const stopClockAt = (iso: string) => vi.useFakeTimers({ toFake: ["Date"], now: new Date(iso) });
// 書き込み（db.batch）を別の処理に替える。本物は realBatch に控えてあるので、替えた処理の中から呼べる
const replaceBatch = (replacement: Batch) => {
  db.batch = replacement as unknown as TestDb["batch"];
};

async function addUser(googleSub: string) {
  const [user] = await db.insert(schema.users).values({ googleSub, name: "テスト" }).returning();
  return user.id;
}

async function addSong(userId: string, videoId: string, title = "投稿済みの曲") {
  const [song] = await db.insert(schema.songs).values({ youtubeVideoId: videoId, title, category: "laugh", userId }).returning();
  await db.insert(schema.songOshiPoints).values({ songId: song.id, oshiPoint: "voice" });
  return song.id;
}

beforeEach(async () => {
  db = await createTestDb();
  realBatch = db.batch as Batch;
  me = await addUser("sub-me");
  other = await addUser("sub-other");
  youtube = { [VIDEO_ID]: { title: "YouTube の曲名" } };
  mocks.getDb.mockReturnValue(db);
  mocks.fetch.mockReset().mockImplementation(async (url: string) => fakeYouTube(url));
  mocks.revalidatePath.mockReset();
  loginAs(me);
  vi.stubGlobal("fetch", mocks.fetch);
  vi.stubEnv("YOUTUBE_API_KEY", FAKE_KEY);
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("投稿する", () => {
  it("AC-1: 曲名で探すと候補が出て、選んだ動画を投稿できる。曲名は YouTube から取った物が入る", async () => {
    const found = await searchVideosAction("さがす言葉");

    expect(found).toMatchObject({ status: "found", candidates: [{ id: VIDEO_ID, title: "YouTube の曲名" }], hiddenCount: 0, remaining: 4 });

    // ブラウザから曲名を足して送っても使わない
    expect(await createPostAction({ ...input(), title: "にせの曲名" } as CreatePostInput)).toEqual(DONE);
    expect(await allSongs()).toMatchObject([{ youtubeVideoId: VIDEO_ID, title: "YouTube の曲名", channelTitle: "歌手", viewCount: 100, userId: me, category: "laugh", comment: "最高", sensitive: false }]);
    expect(await allPoints()).toEqual(["sound", "voice"]);
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/", "layout");
  });

  it("AC-3: 投稿済みの動画は、投稿しようとしても URL を貼っても、その曲へ案内する", async () => {
    const songId = await addSong(other, VIDEO_ID);

    expect(await createPostAction(input())).toEqual({ status: "duplicate", songId });
    expect(await checkVideoAction(VIDEO_ID)).toEqual({ status: "duplicate", songId });
    expect(await allSongs()).toHaveLength(1);
    expect(mocks.fetch).not.toHaveBeenCalled();
  });

  it("AC-3: 確かめたあとに別の人が先に投稿しても、落ちずにその曲へ案内し、中毒ポイントも混ざらない", async () => {
    let songId = "";
    mocks.fetch.mockImplementation(async (url: string) => {
      songId = await addSong(other, VIDEO_ID);
      return fakeYouTube(url);
    });

    expect(await createPostAction(input())).toEqual({ status: "duplicate", songId });
    expect(await allSongs()).toHaveLength(1);
    expect(await allPoints()).toEqual(["voice"]);
  });

  it("AC-6: ひとことの改行と空白は取り除いて保存し、取り除いたあとで50字を超える文は保存しない", async () => {
    const max = "あ".repeat(LIMITS.oshiCommentMaxLength);

    expect(await createPostAction(input({ comment: `${max}い` }))).toEqual(failure(POST_ERRORS.invalid));
    expect(await allSongs()).toHaveLength(0);

    expect(await createPostAction(input({ comment: ` ${max.slice(0, 10)}\r\n\u3000${max.slice(10)} \n` }))).toEqual(DONE);
    expect((await allSongs())[0].comment).toBe(max);
  });

  it("センシティブの印を付けて投稿すると、印が保存される", async () => {
    expect(await createPostAction(input({ sensitive: true }))).toEqual(DONE);
    expect(await allSongs()).toMatchObject([{ youtubeVideoId: VIDEO_ID, sensitive: true }]);
  });

  it.each<[string, string]>([
    ["空", ""],
    ["空白と改行だけ", " \n\u3000"],
  ])("ひとことが無い投稿は、YouTube を呼ばずに断る（%s）", async (_, comment) => {
    expect(await createPostAction(input({ comment }))).toEqual(failure(POST_ERRORS.commentRequired));
    expect(await allSongs()).toHaveLength(0);
    expect(mocks.fetch).not.toHaveBeenCalled();
  });

  it.each<[string, object]>([
    ["部門が無い値", { category: "none" }],
    ["中毒ポイントが0個", { oshiPoints: [] }],
    ["中毒ポイントが無い値", { oshiPoints: ["none"] }],
    ["中毒ポイントが選択肢の数より多い", { oshiPoints: Array<string>(OSHI_POINTS.length + 1).fill("voice") }],
    ["動画IDの形が違う", { videoId: "short" }],
    ["ひとことが文字でない", { comment: 1 }],
    ["センシティブの印が boolean でない", { sensitive: "true" }],
    ["センシティブの印が無い", { sensitive: undefined }],
    ["開始秒が0", { startSeconds: 0 }],
    ["開始秒が負の数", { startSeconds: -1 }],
    ["開始秒が整数でない", { startSeconds: 1.5 }],
    ["開始秒が数でない", { startSeconds: "90" }],
    ["開始秒が上限を超える", { startSeconds: LIMITS.maxStartSeconds + 1 }],
  ])("届いた値がおかしければ、YouTube を呼ばずに断る（%s）", async (_, patch) => {
    expect(await createPostAction(input(patch))).toEqual(failure(POST_ERRORS.invalid));
    expect(mocks.fetch).not.toHaveBeenCalled();
  });

  it.each<[string, FakeVideo | undefined, keyof typeof VIDEO_REFUSALS]>([
    ["300万回を超える", { viewCount: String(LIMITS.maxViewCount + 1) }, "over"],
    ["非公開", { privacyStatus: "private" }, "unavailable"],
    ["埋め込み不可", { embeddable: false }, "unavailable"],
    ["再生回数が分からない", { viewCount: null }, "unavailable"],
    ["無い動画", undefined, "unavailable"],
  ])("投稿のきまりに合わない動画は、サーバーでも断る（%s）", async (_, video, reason) => {
    youtube = video ? { [VIDEO_ID]: video } : {};
    const refused = failure(VIDEO_REFUSALS[reason]);

    expect(await checkVideoAction(VIDEO_ID)).toEqual(refused);
    expect(await createPostAction(input())).toEqual(refused);
    expect(await allSongs()).toHaveLength(0);
  });

  it("URL で投稿するときは、音楽の分類でない動画も投稿できる", async () => {
    youtube = { [VIDEO_ID]: { title: "分類が映画の曲", categoryId: "1" } };

    expect(await checkVideoAction(VIDEO_ID)).toMatchObject({ status: "ok", title: "分類が映画の曲" });
    expect(await createPostAction(input())).toEqual(DONE);
  });

  it.each<[string, string | undefined, number | null]>([
    ["YouTube が返した長さを秒で保存する", "PT3M20S", 200],
    ["1時間を超える長さも秒で保存する", "PT1H2M3S", 3723],
    ["配信中で長さが0と返る動画は空で保存する", "P0D", null],
    ["長さが返ってこない動画は空で保存する", undefined, null],
  ])("動画の長さ：%s", async (_, duration, stored) => {
    youtube = { [VIDEO_ID]: { duration } };

    expect(await createPostAction(input())).toEqual(DONE);
    expect((await allSongs())[0].durationSeconds).toBe(stored);
  });

  it.each<[string, string | undefined, number | undefined, number | null]>([
    ["送られた開始秒を保存する", "PT3M20S", 199, 199],
    ["検索から選んだ動画のように、開始秒が無ければ空で保存する", "PT3M20S", undefined, null],
    ["動画の長さと同じなら捨てる", "PT3M20S", 200, null],
    ["1日を超える動画でも、長さと比べる", "P1DT1S", LIMITS.maxStartSeconds, LIMITS.maxStartSeconds],
    ["1時間を超える動画の長さを超えたら捨てる", "PT1H2M3S", 3724, null],
    ["配信中で長さが0と返る動画なら捨てる", "P0D", 90, null],
    ["長さが返ってこない動画なら捨てる", undefined, 90, null],
  ])("開始秒：%s", async (_, duration, startSeconds, stored) => {
    youtube = { [VIDEO_ID]: { duration } };

    expect(await createPostAction(input({ startSeconds }))).toEqual(DONE);
    expect((await allSongs())[0].startSeconds).toBe(stored);
  });

  it("言葉で探すときは、分類を絞らずに YouTube に聞く", async () => {
    await searchVideosAction("言葉");

    const searchUrl = mocks.fetch.mock.calls.map(([url]) => new URL(url)).find((url) => url.pathname.endsWith("/search"));
    expect(searchUrl?.searchParams.get("type")).toBe("video");
    expect(searchUrl?.searchParams.has("videoCategoryId")).toBe(false);
  });

  it("再生回数がちょうど300万回なら投稿できる", async () => {
    youtube = { [VIDEO_ID]: { title: "ちょうどの曲", viewCount: String(LIMITS.maxViewCount) } };

    expect(await checkVideoAction(VIDEO_ID)).toMatchObject({ status: "ok", title: "ちょうどの曲" });
    expect(await createPostAction(input())).toEqual(DONE);
  });

  it("保存できたのに返事だけが届かなかったときは、重複でも失敗でもなく、投稿できたと返す", async () => {
    replaceBatch(async (queries) => {
      await realBatch(queries);
      throw new Error("fetch failed");
    });

    expect(await createPostAction(input())).toEqual(DONE);
    expect(await allSongs()).toHaveLength(1);
    expect(await allPoints()).toEqual(["sound", "voice"]);
    expect(mocks.revalidatePath).toHaveBeenCalled();
  });

  it("途中で失敗したら、曲だけが残ることは無い", async () => {
    await db.execute("drop table song_oshi_points");

    expect(await createPostAction(input())).toEqual(failure(POST_ERRORS.failed));
    expect(await allSongs()).toHaveLength(0);
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });
});

describe("動画の情報を聞く回数", () => {
  const total = LIMITS.videoLookupsPerUserPerDay;
  const checkable = total - LIMITS.videoLookupsKeptForPosting;
  const usedUp = failure(POST_ERRORS.videoLookupsUsedUp);
  const times = <T>(count: number, work: () => Promise<T>) => Promise.all(Array.from({ length: count }, work));

  it("URL の確認は、同時に送っても上限で止まる。確認が止まっても投稿はできて、ほかの人と検索の回数には響かない", async () => {
    const results = await times(checkable + 5, () => checkVideoAction(VIDEO_ID));

    expect(results.filter((result) => result.status === "ok")).toHaveLength(checkable);
    expect(results.filter((result) => result.status === "error")).toEqual(Array(5).fill(usedUp));
    expect(calls("/videos")).toBe(checkable);
    expect(await selectSearchesLeft(db, me, new Date())).toBe(LIMITS.searchesPerUserPerDay);

    expect(await createPostAction(input())).toEqual(DONE);
    loginAs(other);
    expect(await checkVideoAction(OTHER_VIDEO_ID)).not.toEqual(usedUp);
  });

  it("投稿の処理を直接送り続けても、上限で止まる。日本時間の0時に戻る", async () => {
    stopClockAt("2026-12-25T14:59:59Z");
    youtube = {};
    const results = await times(total + 5, () => createPostAction(input()));

    expect(results.filter((result) => "message" in result && result.message === usedUp.message)).toHaveLength(5);
    expect(calls("/videos")).toBe(total);

    vi.setSystemTime(new Date("2026-12-25T15:00:00Z"));
    youtube = { [VIDEO_ID]: {} };
    expect(await createPostAction(input())).toEqual(DONE);
  });

  it("投稿済みの動画の確認と、鍵が無いときの失敗では減らない", async () => {
    await addSong(other, VIDEO_ID);
    await checkVideoAction(VIDEO_ID);
    vi.stubEnv("YOUTUBE_API_KEY", "");
    await checkVideoAction(OTHER_VIDEO_ID);

    expect(await db.select().from(schema.searchUsages)).toHaveLength(0);
  });
});

describe("編集・削除する", () => {
  const edit: PostFields = { category: "dopamine", oshiPoints: ["lyrics", "rhythm"], comment: "直した 文", sensitive: true };
  const update = (songId: string, patch: Partial<PostFields> = {}) => updatePostAction({ songId, ...edit, ...patch });

  it("AC-4: 自分の投稿は編集・削除できる", async () => {
    const songId = await addSong(me, VIDEO_ID);
    const untouched = await addSong(me, OTHER_VIDEO_ID);

    expect(await update(songId)).toEqual(DONE);
    expect((await allSongs()).find((song) => song.id === songId)).toMatchObject({ category: "dopamine", comment: "直した文", sensitive: true, title: "投稿済みの曲" });
    expect(await allPoints()).toEqual(["lyrics", "rhythm", "voice"]);

    expect(await deletePostAction(songId)).toEqual(DONE);
    expect((await allSongs()).map((song) => song.id)).toEqual([untouched]);
    expect(mocks.revalidatePath).toHaveBeenCalledTimes(2);
  });

  it("編集で、センシティブの印を外せる。boolean でない値は断り、何も変えない", async () => {
    const songId = await addSong(me, VIDEO_ID);
    await update(songId);

    expect(await update(songId, { sensitive: false })).toEqual(DONE);
    expect((await allSongs())[0].sensitive).toBe(false);

    const before = await allSongs();
    expect(await update(songId, { sensitive: "true" as unknown as boolean })).toEqual(failure(POST_ERRORS.invalid));
    expect(await allSongs()).toEqual(before);
  });

  it("消した投稿の動画は、だれでももう一度投稿できる", async () => {
    const songId = await addSong(me, VIDEO_ID);

    expect(await deletePostAction(songId)).toEqual(DONE);
    expect(await checkVideoAction(VIDEO_ID)).toMatchObject({ status: "ok" });
    expect(await createPostAction(input())).toEqual(DONE);
    expect(await allSongs()).toHaveLength(1);
  });

  it("AC-4: 他人の投稿は、編集も削除も断る", async () => {
    const songId = await addSong(other, VIDEO_ID);
    const before = await allSongs();
    const refused = failure(AUTH_ERRORS.notOwner);

    expect(await update(songId)).toEqual(refused);
    expect(await deletePostAction(songId)).toEqual(refused);
    expect(await allSongs()).toEqual(before);
    expect(await allPoints()).toEqual(["voice"]);
  });

  it("持ち主の確認の直後に隠れた・消えた投稿は、中毒ポイントも含めて書き換えずに断る", async () => {
    const songId = await addSong(me, VIDEO_ID);
    // 確認が済んで、書き込む直前に割り込ませる
    const interruptWith = (work: () => PromiseLike<unknown>) =>
      replaceBatch(async (queries) => {
        await work();
        return realBatch(queries);
      });
    const refused = failure(AUTH_ERRORS.songNotFound);

    interruptWith(() => db.update(schema.songs).set({ hiddenAt: new Date() }));
    expect(await update(songId)).toEqual(refused);
    expect(await allSongs()).toMatchObject([{ category: "laugh", comment: null }]);
    expect(await allPoints()).toEqual(["voice"]);

    await db.update(schema.songs).set({ hiddenAt: null });
    interruptWith(() => db.delete(schema.songs));
    expect(await update(songId)).toEqual(refused);
    expect(await allPoints()).toEqual([]);
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it("DB に書く所だけでも、他人の投稿は書き換えない", async () => {
    const songId = await addSong(other, VIDEO_ID);
    const before = await allSongs();

    expect(await updateSong(db, songId, me, edit)).toBe(false);
    expect(await allSongs()).toEqual(before);
    expect(await allPoints()).toEqual(["voice"]);
  });

  it("編集の途中で失敗したら、部門・ひとこと・中毒ポイントのどれも元のまま", async () => {
    const songId = await addSong(me, VIDEO_ID);
    const before = await allSongs();
    await db.execute("alter table song_oshi_points add constraint only_voice check (oshi_point = 'voice')");

    expect(await update(songId)).toEqual(failure(POST_ERRORS.failed));
    expect(await allSongs()).toEqual(before);
    expect(await allPoints()).toEqual(["voice"]);
  });

  it("DB の失敗をログに残すとき、保存しようとしたひとことと利用者の ID は出さない", async () => {
    await db.execute("alter table songs drop column comment");

    expect(await createPostAction(input({ comment: "ひみつのひとこと" }))).toEqual(failure(POST_ERRORS.failed));
    const logged = inspect(vi.mocked(console.error).mock.calls);
    expect(logged).toContain("comment");
    expect(logged).not.toContain("ひみつのひとこと");
    expect(logged).not.toContain(me);
  });

  it("長すぎる曲IDは、編集でも削除でも DB を見ずに断る", async () => {
    const longId = "a".repeat(LIMITS.idMaxLength + 1);

    expect(await update(longId, { oshiPoints: ["voice"] })).toEqual(failure(POST_ERRORS.invalid));
    expect(await deletePostAction(longId)).toEqual(failure(POST_ERRORS.invalid));
  });

  // 編集も削除も同じ文で断り、投稿も中毒ポイントも変わらないことを確かめる
  async function expectBothRefused(songId: string, message: string) {
    await addSong(me, VIDEO_ID);
    const before = await allSongs();

    expect(await update(songId)).toEqual(failure(message));
    expect(await deletePostAction(songId)).toEqual(failure(message));
    expect(await allSongs()).toEqual(before);
    expect(await allPoints()).toEqual(["voice"]);
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  }

  it.each(BAD_IDS)("曲IDが文字列でない・空なら、編集も削除も断り、何も変わらない（%s）", async (_, badId) => {
    await expectBothRefused(badId as string, POST_ERRORS.invalid);
  });

  it("無い投稿の ID なら、編集も削除も「見つからない」の文で断り、何も変わらない", async () => {
    await expectBothRefused("nai-kyoku", AUTH_ERRORS.songNotFound);
  });

  it("本人が削除すると、その曲のお気に入りと中毒ポイントも消える。ほかの曲の分は残る", async () => {
    const [songId, untouched] = [await addSong(me, VIDEO_ID), await addSong(me, OTHER_VIDEO_ID)];
    await db.insert(schema.favorites).values([{ userId: other, songId }, { userId: other, songId: untouched }]);

    expect(await deletePostAction(songId)).toEqual(DONE);
    expect(await db.select().from(schema.favorites)).toMatchObject([{ userId: other, songId: untouched }]);
    expect(await db.select().from(schema.songOshiPoints)).toEqual([{ songId: untouched, oshiPoint: "voice" }]);
  });

  it("AC-6: 編集でも、50字を超えるひとことは保存しない", async () => {
    const songId = await addSong(me, VIDEO_ID);
    const comment = "あ".repeat(LIMITS.oshiCommentMaxLength + 1);

    expect(await update(songId, { oshiPoints: ["voice"], comment })).toEqual(failure(POST_ERRORS.invalid));
    expect((await allSongs())[0].comment).toBeNull();
  });

  it.each<[string, string]>([
    ["空", ""],
    ["空白と改行だけ", " \n\u3000"],
  ])("編集でも、ひとことが無ければ保存しない（%s）", async (_, comment) => {
    const songId = await addSong(me, VIDEO_ID);
    const before = await allSongs();

    expect(await update(songId, { oshiPoints: ["voice"], comment })).toEqual(failure(POST_ERRORS.commentRequired));
    expect(await allSongs()).toEqual(before);
  });
});

describe("短い時間の大量の編集・削除", () => {
  const MAX = LIMITS.postChangesPerUserPerMinute;
  const TOO_MANY = failure(POST_ERRORS.tooMany);
  const change = (songId: string, comment = "直した") => updatePostAction({ songId, category: "dopamine", oshiPoints: ["voice"], comment, sensitive: false });
  const usages = () => db.select().from(schema.editUsages);

  // 途中で1分の区切りをまたいで結果が変わらないように、時計だけ止める
  beforeEach(() => {
    stopClockAt("2026-12-27T03:00:10Z");
  });

  it("編集と削除を合わせて数える。上限ちょうどの回は通り、次の回は編集も削除も断る", async () => {
    const [songId, spare] = [await addSong(me, VIDEO_ID), await addSong(me, OTHER_VIDEO_ID)];
    for (let i = 0; i < MAX - 2; i++) expect(await change(songId)).toEqual(DONE);
    expect(await deletePostAction(songId)).toEqual(DONE);
    expect(await change(spare, "上限ちょうど")).toEqual(DONE);

    expect(await change(spare, "超えた分")).toEqual(TOO_MANY);
    expect(await deletePostAction(spare)).toEqual(TOO_MANY);
    expect(await allSongs()).toMatchObject([{ id: spare, comment: "上限ちょうど" }]);
    expect(await usages()).toMatchObject([{ kind: "post", userId: me, count: MAX }]);
  });

  it("断る操作（他人の投稿・無い投稿・入力の不正）では、枠を使わない", async () => {
    const [mine, theirs] = [await addSong(me, VIDEO_ID), await addSong(other, OTHER_VIDEO_ID)];

    expect(await change(theirs)).toMatchObject({ status: "error" });
    expect(await deletePostAction(theirs)).toMatchObject({ status: "error" });
    expect(await deletePostAction("nai-kyoku")).toMatchObject({ status: "error" });
    expect(await change(mine, "")).toMatchObject({ status: "error" });
    expect(await usages()).toEqual([]);
  });

  it("上限に達しても別の人は使える。次の1分になれば本人もまた使え、古い行は消える", async () => {
    const [mine, theirs] = [await addSong(me, VIDEO_ID), await addSong(other, OTHER_VIDEO_ID)];
    for (let i = 0; i < MAX; i++) await change(mine);
    expect(await change(mine)).toEqual(TOO_MANY);
    loginAs(other);
    expect(await change(theirs)).toEqual(DONE);

    vi.setSystemTime(new Date("2026-12-27T03:01:00Z"));
    loginAs(me);
    expect(await deletePostAction(mine)).toEqual(DONE);
    const rows = await usages();
    expect(rows.filter((row) => row.userId === me)).toEqual([
      { kind: "post", userId: me, windowStart: new Date("2026-12-27T03:01:00Z"), count: 1 },
    ]);
    expect(rows.filter((row) => row.userId === other)).toHaveLength(1);
  });
});

it("未ログインなら、探す・確かめる・投稿・編集・削除のどれも断る", async () => {
  const songId = await addSong(me, OTHER_VIDEO_ID);
  loginAs(null);
  const refused = failure(AUTH_ERRORS.loginRequired);

  expect(await searchVideosAction("言葉")).toEqual(refused);
  expect(await checkVideoAction(VIDEO_ID)).toEqual(refused);
  expect(await createPostAction(input())).toEqual(refused);
  expect(await updatePostAction({ songId, category: "laugh", oshiPoints: ["voice"], comment: "", sensitive: false })).toEqual(refused);
  expect(await deletePostAction(songId)).toEqual(refused);
  expect(await allSongs()).toHaveLength(1);
  expect(mocks.fetch).not.toHaveBeenCalled();
});

describe("YouTube を探す", () => {
  it("AC-2: 6回目は YouTube を呼ばずに止まる。画面には「URL を貼れば投稿できるで」を出す", async () => {
    for (let n = 1; n <= LIMITS.searchesPerUserPerDay; n++) {
      expect(await searchVideosAction(`言葉${n}`)).toMatchObject({ status: "found", remaining: LIMITS.searchesPerUserPerDay - n });
    }
    expect(await searchVideosAction("言葉6")).toEqual({ status: "usedUp" });

    expect(calls("/search")).toBe(LIMITS.searchesPerUserPerDay);
    expect(POST_FORM.searchUsedUp).toContain("URL を貼れば投稿できるで");
    // URL での投稿は続けられる
    expect(await createPostAction(input())).toEqual(DONE);
  });

  it("AC-2: 同時に押しても5回を超えず、ほかの人の回数は減らない", async () => {
    const results = await Promise.all(Array.from({ length: 8 }, (_, n) => searchVideosAction(`言葉${n}`)));

    expect(results.filter((result) => result.status === "found")).toHaveLength(LIMITS.searchesPerUserPerDay);
    expect(calls("/search")).toBe(LIMITS.searchesPerUserPerDay);
    expect(await selectSearchesLeft(db, other, new Date())).toBe(LIMITS.searchesPerUserPerDay);
  });

  it("回数は、日本時間の0時に戻る", async () => {
    const beforeMidnight = new Date("2026-12-25T14:59:59Z");
    const midnight = new Date("2026-12-25T15:00:00Z");
    for (let n = 0; n < LIMITS.searchesPerUserPerDay; n++) await takeSearch(db, me, beforeMidnight);

    expect(await takeSearch(db, me, beforeMidnight)).toBeNull();
    expect(await takeSearch(db, me, midnight)).toBe(LIMITS.searchesPerUserPerDay - 1);
  });

  it("同じ言葉（表記の違いを含む）は結果を使い回し、回数も減らない。期限が過ぎたら探し直す", async () => {
    stopClockAt("2026-12-25T03:00:00Z");
    await searchVideosAction("ABC うた");

    expect(await searchVideosAction("ａｂｃウタ")).toMatchObject({ status: "found", remaining: 4 });
    expect(calls("/search")).toBe(1);

    vi.setSystemTime(Date.now() + LIMITS.searchCacheHours * 60 * 60 * 1000);
    await searchVideosAction("別の言葉");
    expect(await db.select().from(schema.searchCaches)).toHaveLength(1);
    await searchVideosAction("ABC うた");
    expect(calls("/search")).toBe(3);
  });

  it("投稿済みの曲名に当てはまっても、YouTube も探して、投稿済みの曲と候補の両方を返す（回数は YouTube に聞いた1回分だけ減る）", async () => {
    const songId = await addSong(other, VIDEO_ID, "ねむり電波塔 - スープ");
    const posted = [{ id: songId, title: "ねむり電波塔 - スープ" }];

    const result = await searchVideosAction("ネムリ電波塔");
    expect(result).toMatchObject({ status: "found", posted, remaining: LIMITS.searchesPerUserPerDay - 1 });
    expect(calls("/search")).toBe(1);

    // 同じ言葉の2回目は、ためた結果を使うので YouTube に聞かず、回数も減らない
    expect(await searchVideosAction("ネムリ電波塔")).toMatchObject({ status: "found", posted, remaining: LIMITS.searchesPerUserPerDay - 1 });
    expect(calls("/search")).toBe(1);
    expect(await selectSearchesLeft(db, me, new Date())).toBe(LIMITS.searchesPerUserPerDay - 1);
  });

  it("YouTube の回数が尽きた・失敗したときも、投稿済みの曲は返す", async () => {
    const songId = await addSong(other, VIDEO_ID, "ねむり電波塔 - スープ");
    const posted = [{ id: songId, title: "ねむり電波塔 - スープ" }];

    mocks.fetch.mockImplementation(async () => new Response("", { status: 500 }));
    expect(await searchVideosAction("ネムリ電波塔")).toMatchObject({ status: "error", message: POST_ERRORS.youtubeFailed, posted });

    mocks.fetch.mockImplementation(async (url: string) => fakeYouTube(url));
    for (let n = 2; n <= LIMITS.searchesPerUserPerDay; n++) await searchVideosAction(`言葉${n}`);
    expect(await searchVideosAction("ネムリ電波塔")).toMatchObject({ status: "usedUp", posted });
  });

  it("有名曲と投稿済みの動画は候補から外して、外した数だけ返す", async () => {
    const free = "abcdefghi04";
    youtube = { [VIDEO_ID]: {}, [OTHER_VIDEO_ID]: { viewCount: "99999999" }, abcdefghi03: { embeddable: false }, [free]: {} };
    await addSong(other, VIDEO_ID);

    const result = await searchVideosAction("言葉");

    expect(result).toMatchObject({ status: "found", hiddenCount: 2, candidates: [{ id: free }] });
    expect(result).toHaveProperty("candidates.length", 1);
  });

  it.each(["", " \u3000", "あ".repeat(LIMITS.searchKeywordMaxLength + 1)])("空・長すぎる言葉は、YouTube を呼ばずに断る", async (keyword) => {
    expect(await searchVideosAction(keyword)).toEqual(failure(POST_ERRORS.invalid));
    expect(mocks.fetch).not.toHaveBeenCalled();
  });
});

describe("YouTube の失敗", () => {
  it.each<[string, () => Response]>([
    ["403 quotaExceeded", () => youtubeError(403, "quotaExceeded")],
    ["403 dailyLimitExceeded", () => youtubeError(403, "dailyLimitExceeded")],
    ["403 rateLimitExceeded", () => youtubeError(403, "rateLimitExceeded")],
    ["403 userRateLimitExceeded", () => youtubeError(403, "userRateLimitExceeded")],
    ["429 rateLimitExceeded", () => youtubeError(429, "rateLimitExceeded")],
    ["429 理由の一覧が無い形", () => json({ error: { code: 429, message: "", status: "RESOURCE_EXHAUSTED" } }, 429)],
    ["403 RESOURCE_EXHAUSTED", () => json({ error: { code: 403, message: "", status: "RESOURCE_EXHAUSTED" } }, 403)],
    ["429 JSON でない返事", () => new Response("<html>", { status: 429 })],
  ])("アプリ全体の枠が尽きたら、URL での投稿を案内し、回数は減らさない（%s）", async (_, respond) => {
    mocks.fetch.mockImplementation(async () => respond());

    expect(await searchVideosAction("言葉")).toEqual({ status: "error", message: POST_ERRORS.youtubeQuota, remaining: 5 });
    expect(await selectSearchesLeft(db, me, new Date())).toBe(5);
    expect(await db.select().from(schema.searchCaches)).toHaveLength(0);
  });

  it("検索は通って、動画の情報の取得だけ枠切れで断られたら、検索は済んでいるので回数は戻さない", async () => {
    mocks.fetch.mockImplementation(async (url: string) =>
      new URL(url).pathname.endsWith("/search") ? fakeYouTube(url) : youtubeError(429, "rateLimitExceeded"),
    );

    expect(await searchVideosAction("言葉")).toEqual({ status: "error", message: POST_ERRORS.youtubeFailed, remaining: 4 });
    expect(calls("/search")).toBe(1);
    expect(await selectSearchesLeft(db, me, new Date())).toBe(4);
  });

  it("結果をためる所で失敗しても、見つけた動画は返す。ログには決まった文と、エラーの種類・メッセージだけを残す", async () => {
    mocks.fetch.mockImplementation(async (url: string) => {
      await db.execute("drop table if exists search_caches");
      return fakeYouTube(url);
    });

    expect(await searchVideosAction("言葉")).toMatchObject({ status: "found", candidates: [{ id: VIDEO_ID }], remaining: 4 });
    expect(vi.mocked(console.error).mock.calls).toEqual([
      ["検索結果をためられなかった（結果は返した）", expect.objectContaining({ name: expect.any(String), message: expect.any(String) })],
    ]);
  });

  it("鍵が無ければ、回数を減らさずに失敗を返す", async () => {
    vi.stubEnv("YOUTUBE_API_KEY", "");

    expect(await searchVideosAction("言葉")).toEqual(failure(POST_ERRORS.youtubeFailed));
    expect(await selectSearchesLeft(db, me, new Date())).toBe(5);
  });

  it.each<[string, () => Promise<Response>]>([
    ["通信が切れた", () => Promise.reject(new Error(`https://example.com/?key=${FAKE_KEY}`))],
    ["鍵の間違い", async () => youtubeError(400, "keyInvalid")],
    ["JSON でない返事", async () => new Response("<html>", { status: 502 })],
    ["形の違う返事", async () => json({})],
  ])("失敗を成功と見せず、鍵を返事にもログにも出さない（%s）", async (_, respond) => {
    mocks.fetch.mockImplementation(respond);
    const failed = failure(POST_ERRORS.youtubeFailed);

    const results = [await checkVideoAction(VIDEO_ID), await createPostAction(input()), await searchVideosAction("言葉")];

    expect(results).toEqual([failed, failed, { ...failed, remaining: 4 }]);
    expect(await allSongs()).toHaveLength(0);
    expect(JSON.stringify([results, vi.mocked(console.error).mock.calls])).not.toContain(FAKE_KEY);
  });

  it("AC-5: 鍵は URL に入れず、ヘッダーだけで送る", async () => {
    await searchVideosAction("言葉");

    for (const [url, init] of mocks.fetch.mock.calls) {
      expect(url).not.toContain(FAKE_KEY);
      expect(init.headers).toEqual({ "X-goog-api-key": FAKE_KEY });
    }
  });
});
