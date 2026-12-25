"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import { getDb } from "@/db/client";
import { addReport, reportWindow, takeReport } from "@/db/reports";
import { AUTH_ERRORS, POST_ERRORS, REPORT } from "@/lib/constants";
import { songIdSchema } from "@/lib/post-input";
import type { SaveResult } from "@/lib/post-result";
import { readLine, reportKey, reportUsageKey } from "@/lib/report-line";

// 投稿を通報する。ログインなしでも呼べる。同じ回線の2回目も「通報した」と返す（件数は増えない）。
// 隠れたかどうかは返さない
export async function reportSongAction(songId: string): Promise<SaveResult> {
  try {
    const input = songIdSchema.safeParse(songId);
    if (!input.success) return { status: "error", message: POST_ERRORS.invalid };
    const db = getDb();
    const line = readLine(await headers());
    const windowStart = reportWindow(new Date());
    if (!(await takeReport(db, reportUsageKey(line, windowStart), windowStart))) return { status: "error", message: REPORT.tooMany };
    const result = await addReport(db, input.data, reportKey(line, input.data));
    if (result === "songNotFound") return { status: "error", message: AUTH_ERRORS.songNotFound };
    // 隠したときだけ、一覧・検索・曲のページを取り直させる
    if (result === "hidden") revalidatePath("/", "layout");
    return { status: "done" };
  } catch (error) {
    // 想定外のエラーの中身は、画面には出さずログにだけ残す
    console.error(error);
    return { status: "error", message: POST_ERRORS.failed };
  }
}
