"use server";

import { revalidatePath } from "next/cache";

import { getDb } from "@/db/client";
import { deleteHiddenSong, restoreSong } from "@/db/reports";
import { requireOwner, toFailure } from "@/lib/auth/guards";
import { AUTH_ERRORS, POST_ERRORS } from "@/lib/constants";
import { songIdSchema } from "@/lib/post-input";
import type { SaveResult } from "@/lib/post-result";

type Work = (db: ReturnType<typeof getDb>, songId: string) => Promise<boolean>; // 対象（隠れた投稿）が無ければ false

// 画面を通さずに直接呼べるので、最初にオーナーかを確かめ、届いた値を検査する
async function asOwner(songId: string, work: Work): Promise<SaveResult> {
  try {
    const db = getDb();
    await requireOwner(db);
    const input = songIdSchema.safeParse(songId);
    if (!input.success) return { status: "error", message: POST_ERRORS.invalid };
    if (!(await work(db, input.data))) return { status: "error", message: AUTH_ERRORS.songNotFound };
    revalidatePath("/", "layout");
    return { status: "done" };
  } catch (error) {
    return toFailure(error);
  }
}

export async function restoreSongAction(songId: string): Promise<SaveResult> {
  return asOwner(songId, restoreSong);
}

export async function deleteHiddenSongAction(songId: string): Promise<SaveResult> {
  return asOwner(songId, deleteHiddenSong);
}
