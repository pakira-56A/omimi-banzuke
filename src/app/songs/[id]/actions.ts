"use server";

import { revalidatePath } from "next/cache";

import { getDb } from "@/db/client";
import { addReport, reportWindow, takeReport } from "@/db/reports";
import { AuthError, requireUser } from "@/lib/auth/guards";
import { AUTH_ERRORS, POST_ERRORS, REPORT } from "@/lib/constants";
import { songIdSchema } from "@/lib/post-input";
import type { SaveResult } from "@/lib/post-result";
import { reportKey, reportUsageKey } from "@/lib/report-key";

const REFUSALS = { songNotFound: AUTH_ERRORS.songNotFound, ownSong: REPORT.ownSong } as const;

const refuse = (message: string): SaveResult => ({ status: "error", message });

// 投稿を通報する。ログイン中の人だけ。同じ人の2回目も「通報した」と返す（件数は増えない）。自分の投稿は断る。
// 画面を通さずに直接呼べるので、最初に本人を確かめ、届いた値を検査する。隠れたかどうかは返さない
export async function reportSongAction(songId: string): Promise<SaveResult> {
  try {
    const db = getDb();
    const user = await requireUser(db);
    const input = songIdSchema.safeParse(songId);
    if (!input.success) return refuse(POST_ERRORS.invalid);
    const windowStart = reportWindow(new Date());
    if (!(await takeReport(db, reportUsageKey(user.id, windowStart), windowStart))) return refuse(REPORT.tooMany);
    const result = await addReport(db, input.data, user.id, reportKey(user.id, input.data));
    if (result === "songNotFound" || result === "ownSong") return refuse(REFUSALS[result]);
    // 隠したときだけ、一覧・検索・曲のページを取り直させる
    if (result === "hidden") revalidatePath("/", "layout");
    return { status: "done" };
  } catch (error) {
    if (error instanceof AuthError) return refuse(error.message);
    // 想定外のエラーの中身は、画面には出さずログにだけ残す
    console.error(error);
    return refuse(POST_ERRORS.failed);
  }
}
