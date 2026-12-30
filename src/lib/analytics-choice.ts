// アクセス解析のお知らせへの答えを、画面でどう扱うかの判定

export type AnalyticsReadResult = { status: "ok"; allowed: boolean | null } | { status: "error"; message: string };

// サーバーから読んだ（または保存した）答えと、それがだれの答えか
export type AnalyticsAnswer = { userId: string; result: AnalyticsReadResult };

// ready の allowed が null なら、まだ答えていない
export type AnalyticsChoice =
  | { status: "loading" | "loggedOut" | "failed" }
  | { status: "ready"; allowed: boolean | null };

export function toAnalyticsChoice(
  { loading, userId }: { loading: boolean; userId: string | undefined },
  answer: AnalyticsAnswer | null,
): AnalyticsChoice {
  if (loading) return { status: "loading" };
  if (!userId) return { status: "loggedOut" };
  // 別のアカウントでログインし直したあとは、前の人の答えを使わず、読み終わるのを待つ
  if (answer?.userId !== userId) return { status: "loading" };
  return answer.result.status === "ok" ? { status: "ready", allowed: answer.result.allowed } : { status: "failed" };
}

// お知らせは、まだ答えていないと確かめられたときだけ出す
export function shouldShowAnalyticsNotice(choice: AnalyticsChoice): boolean {
  return choice.status === "ready" && choice.allowed === null;
}
