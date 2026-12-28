import { logError } from "@/lib/log-error";

const WINDOW_MS = 60 * 1000;

// 回数を数える1分の区切りの始まり（お気に入り・通報・編集と削除・プロフィールの保存で同じ区切りを使う）
export const usageWindow = (now: Date) => new Date(Math.floor(now.getTime() / WINDOW_MS) * WINDOW_MS);

// もう使わない古い区切りの行を消す（行をためない）。
// 消せなくても、枠はもう取れているので操作は止めない。ログに表の名前を出して、続けて失敗しているのに気づけるようにする。残った行は、次の区切りの最初の1回でまた消しにいく
export async function dropOlderUsages(table: string, remove: () => PromiseLike<unknown>): Promise<void> {
  try {
    await remove();
  } catch (error) {
    logError(error, `古い回数の行を消せなかった（表: ${table}。操作は続けた）`);
  }
}
