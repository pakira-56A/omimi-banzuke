"use server";

import { getDb } from "@/db/client";
import { addReport, takeReport } from "@/db/reports";
import { checkOthersSong } from "@/db/songs";
import { usageWindow } from "@/db/usage-window";
import { requireUser, toFailure } from "@/lib/auth/guards";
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
    // 断る通報（無い曲・自分の投稿）では、1分の枠を使わない
    const target = await checkOthersSong(db, input.data, user.id);
    if (target !== "ok") return refuse(REFUSALS[target]);
    const windowStart = usageWindow(new Date());
    if (!(await takeReport(db, reportUsageKey(user.id, windowStart), windowStart))) return refuse(REPORT.tooMany);
    // 隠れても画面は取り直さない（取り直すと、3件目の人だけすぐ「見られなくなった」へ飛び、自分の通報で隠れたと分かる）
    await addReport(db, input.data, reportKey(user.id, input.data));
    return { status: "done" };
  } catch (error) {
    return toFailure(error);
  }
}
