import { and, eq, lt, sql } from "drizzle-orm";

import type { AppDb } from "@/lib/auth/users";
import { LIMITS } from "@/lib/constants";

import { editUsages } from "./schema";
import { dropOlderUsages, usageWindow } from "./usage-window";

type EditKind = (typeof editUsages.$inferInsert)["kind"];

// 種類ごとの、1人1分の上限。"post" は投稿の編集と削除の合計、"profile" はプロフィールの保存
const MAX_PER_MINUTE: Record<EditKind, number> = {
  post: LIMITS.postChangesPerUserPerMinute,
  profile: LIMITS.profileSavesPerUserPerMinute,
};

// 編集・削除・保存の1回分を使う。今の1分の区切りでもう上限まで使っていたら、使わずに false。
// 数えるのと上限の判定を1つの SQL でするので、同時に送っても上限を超えない。
// 断る操作（入力の不正・無い投稿・他人の投稿）では枠を使わないように、確かめ終わってから呼ぶ
export async function takeEdit(db: AppDb, userId: string, kind: EditKind, now: Date): Promise<boolean> {
  const windowStart = usageWindow(now);
  const [usage] = await db
    .insert(editUsages)
    .values({ kind, userId, windowStart, count: 1 })
    .onConflictDoUpdate({
      target: [editUsages.userId, editUsages.kind, editUsages.windowStart],
      set: { count: sql`${editUsages.count} + 1` },
      setWhere: sql`${editUsages.count} < ${MAX_PER_MINUTE[kind]}`,
    })
    .returning({ count: editUsages.count });
  if (!usage) return false;
  // 区切りが変わった最初の1回だけ、その人のその種類の古い行を消す（行をためない）
  if (usage.count === 1) {
    const older = and(eq(editUsages.userId, userId), eq(editUsages.kind, kind), lt(editUsages.windowStart, windowStart));
    await dropOlderUsages("edit_usages", () => db.delete(editUsages).where(older));
  }
  return true;
}
