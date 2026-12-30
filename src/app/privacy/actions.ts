"use server";

import { z } from "zod";

import { getDb } from "@/db/client";
import { selectAnalyticsAllowed, updateAnalyticsAllowed } from "@/db/users";
import type { AnalyticsReadResult } from "@/lib/analytics-choice";
import { AuthError, requireUser, toFailure } from "@/lib/auth/guards";
import { ANALYTICS_NOTICE, POST_ERRORS } from "@/lib/constants";
import type { SaveResult } from "@/lib/post-result";

// ログイン中の本人を返す。画面がログイン中だと思っている人（screenUserId）と違えば断る。
// 別のタブで別のアカウントに替わっていると、お知らせを見た人と別の人の答えになるため
async function requireScreenUser(db: ReturnType<typeof getDb>, screenUserId: string) {
  const user = await requireUser(db);
  if (user.id !== screenUserId) throw new AuthError(ANALYTICS_NOTICE.accountChanged, 403);
  return user;
}

// アクセス解析のお知らせへの、ログイン中の本人の答え。まだ答えていなければ allowed が null。
// 未ログインと、読めなかったときは error（「まだ答えていない」と混ぜない）
export async function getAnalyticsAllowedAction(screenUserId: string): Promise<AnalyticsReadResult> {
  try {
    const db = getDb();
    const user = await requireScreenUser(db, screenUserId);
    return { status: "ok", allowed: await selectAnalyticsAllowed(db, user.id) };
  } catch (error) {
    return toFailure(error);
  }
}

// 答えを保存する。保存する行はログイン中の本人の行だけ（保存先は画面の ID で選ばない）。
// 画面を通さずに直接呼べるので、届いた値も検査する
export async function saveAnalyticsAllowedAction(screenUserId: string, allowed: boolean): Promise<SaveResult> {
  try {
    const db = getDb();
    const user = await requireScreenUser(db, screenUserId);
    const input = z.boolean().safeParse(allowed);
    if (!input.success) return { status: "error", message: POST_ERRORS.invalid };
    await updateAnalyticsAllowed(db, user.id, input.data);
    return { status: "done" };
  } catch (error) {
    return toFailure(error);
  }
}
