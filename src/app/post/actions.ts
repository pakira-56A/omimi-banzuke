"use server";

import { revalidatePath } from "next/cache";

import { getDb } from "@/db/client";
import { takeEdit } from "@/db/edits";
import { deleteSong, findPostedSongIds, insertSong, isSongHidden, updateSong } from "@/db/posts";
import { AuthError, requireSongOwner, requireUser } from "@/lib/auth/guards";
import { AUTH_ERRORS, POST_ERRORS, VIDEO_REFUSALS } from "@/lib/constants";
import { logError } from "@/lib/log-error";
import {
  createPostSchema,
  keywordSchema,
  refusalMessage,
  songIdSchema,
  updatePostSchema,
  videoIdSchema,
  type CreatePostInput,
  type UpdatePostInput,
} from "@/lib/post-input";
import type { CreateResult, SaveResult, SearchResult, VideoCheckResult } from "@/lib/post-result";
import { lookUpVideo } from "@/lib/video-lookup";
import { searchVideos } from "@/lib/video-search";
import { YouTubeError } from "@/lib/youtube-api";

// 投稿画面・編集画面・削除ボタンから呼ぶサーバー側の処理。画面を通さずに直接呼べるので、どれも最初に本人を確かめ、届いた値を検査する

const INVALID = { status: "error", message: POST_ERRORS.invalid } as const;
const TOO_MANY = { status: "error", message: POST_ERRORS.tooMany } as const;

// 断った理由・失敗を、画面に出せる文言にして返す。想定外のエラーの中身は、画面には出さずログにだけ残す
async function guarded<T>(work: () => Promise<T>) {
  try {
    return await work();
  } catch (error) {
    if (error instanceof AuthError) return { status: "error", message: error.message } as const;
    if (error instanceof YouTubeError) {
      console.error(error.message);
      return { status: "error", message: POST_ERRORS.youtubeFailed } as const;
    }
    logError(error);
    return { status: "error", message: POST_ERRORS.failed } as const;
  }
}

// 自分の投稿だと確かめてから、編集・削除の1回分を使う（合わせて1人1分 LIMITS.postChangesPerUserPerMinute 回）。
// 断る操作（無い投稿・他人の投稿）では枠を使わない。使い切っていたら false
async function takeOwnPostChange(db: ReturnType<typeof getDb>, songId: string, userId: string) {
  await requireSongOwner(db, songId, userId);
  return takeEdit(db, userId, "post", new Date());
}

// 投稿済みの動画だったときの返事。通報で隠した投稿なら、開けない曲のページへ案内せず、理由も書かずに断る
async function duplicateOf(db: ReturnType<typeof getDb>, songId: string) {
  if (await isSongHidden(db, songId)) return { status: "error", message: VIDEO_REFUSALS.unavailable } as const;
  return { status: "duplicate", songId } as const;
}

// 一覧・曲のページ・ヘッダーの検索の候補を、全部取り直させる
const refreshAll = () => revalidatePath("/", "layout");

export async function searchVideosAction(keyword: string): Promise<SearchResult> {
  return guarded(async () => {
    const db = getDb();
    const user = await requireUser(db);
    const input = keywordSchema.safeParse(keyword);
    return input.success ? searchVideos(db, user.id, input.data) : INVALID;
  });
}

// 貼られた URL の動画が投稿できるか。検索の回数は減らない（動画の情報を聞く回数は、別に数える）
export async function checkVideoAction(videoId: string): Promise<VideoCheckResult> {
  return guarded(async () => {
    const db = getDb();
    const user = await requireUser(db);
    const input = videoIdSchema.safeParse(videoId);
    if (!input.success) return INVALID;
    const songId = (await findPostedSongIds(db, [input.data])).get(input.data);
    if (songId) return duplicateOf(db, songId);
    const found = await lookUpVideo(db, user.id, input.data, "check");
    return found.status === "ok" ? { status: "ok", title: found.video.title } : found;
  });
}

// 動画の長さ以上の開始秒は、指定なしにする（流した直後に終わって、次の曲へ飛ぶため）。配信中など長さが分からない動画も、比べられないので指定なしにする
const startWithin = (startSeconds: number | undefined, durationSeconds = 0) =>
  startSeconds !== undefined && startSeconds < durationSeconds ? startSeconds : undefined;

// 曲名・動画の投稿者名・再生回数はブラウザから受け取らず、ここで YouTube から取った物を保存する
export async function createPostAction(input: CreatePostInput): Promise<CreateResult> {
  return guarded(async () => {
    const db = getDb();
    const user = await requireUser(db);
    const post = createPostSchema.safeParse(input);
    if (!post.success) return { status: "error", message: refusalMessage(post.error) } as const;
    const { videoId } = post.data;

    const postedId = (await findPostedSongIds(db, [videoId])).get(videoId);
    if (postedId) return duplicateOf(db, postedId);
    const found = await lookUpVideo(db, user.id, videoId, "post");
    if (found.status === "error") return found;

    const { title, channel, viewCount, durationSeconds } = found.video;
    const startSeconds = startWithin(post.data.startSeconds, durationSeconds);
    const { duplicateId } = await insertSong(db, { ...post.data, title, channel, viewCount, startSeconds, userId: user.id });
    if (duplicateId) return duplicateOf(db, duplicateId);
    refreshAll();
    return { status: "done" };
  });
}

export async function updatePostAction(input: UpdatePostInput): Promise<SaveResult> {
  return guarded(async () => {
    const db = getDb();
    const user = await requireUser(db);
    const post = updatePostSchema.safeParse(input);
    if (!post.success) return { status: "error", message: refusalMessage(post.error) } as const;
    if (!(await takeOwnPostChange(db, post.data.songId, user.id))) return TOO_MANY;
    // 上の確認のあとに隠れた・消えたら、無い投稿と同じ扱いで断る
    if (!(await updateSong(db, post.data.songId, user.id, post.data))) throw new AuthError(AUTH_ERRORS.songNotFound, 404);
    refreshAll();
    return { status: "done" };
  });
}

export async function deletePostAction(songId: string): Promise<SaveResult> {
  return guarded(async () => {
    const db = getDb();
    const user = await requireUser(db);
    const input = songIdSchema.safeParse(songId);
    if (!input.success) return INVALID;
    if (!(await takeOwnPostChange(db, input.data, user.id))) return TOO_MANY;
    await deleteSong(db, input.data, user.id);
    refreshAll();
    return { status: "done" };
  });
}
