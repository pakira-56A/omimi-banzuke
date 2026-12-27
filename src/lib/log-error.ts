import { DrizzleQueryError } from "drizzle-orm";

// 想定外のエラーをログに残す。drizzle のエラー文には、保存しようとした値（ひとこと・ユーザーID など）が丸ごと入るので、元の原因だけにする
export function logError(error: unknown, ...labels: string[]) {
  console.error(...labels, error instanceof DrizzleQueryError ? error.cause : error);
}
