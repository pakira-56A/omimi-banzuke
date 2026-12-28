import { DrizzleQueryError } from "drizzle-orm";

// DB（Postgres）のエラーが持つ手がかりのうち、値を含まない物だけ。detail や where には保存しようとした値が入るので残さない
const DB_FIELDS = ["code", "table", "column", "constraint"] as const;

// ログに残すのは、エラーの種類・メッセージ・DB の手がかりだけ。エラーを丸ごと出すと、保存しようとした値（ひとこと・ユーザーID など）が混ざる
function summarize(error: unknown): Record<string, string> {
  // drizzle のエラー文には SQL と値が丸ごと入るので、元の原因のほうを見る
  const root = error instanceof DrizzleQueryError ? error.cause : error;
  if (!(root instanceof Error)) return { name: typeof root };
  const summary: Record<string, string> = { name: root.name, message: root.message };
  for (const field of DB_FIELDS) {
    const value = (root as unknown as Record<string, unknown>)[field];
    if (typeof value === "string") summary[field] = value;
  }
  return summary;
}

// 想定外のエラーをログに残す。サーバー側のログは、ここを通して出す
export function logError(error: unknown, ...labels: string[]) {
  console.error(...labels, summarize(error));
}
