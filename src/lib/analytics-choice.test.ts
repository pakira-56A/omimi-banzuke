import { describe, expect, it } from "vitest";

import { shouldShowAnalyticsNotice, toAnalyticsChoice, type AnalyticsAnswer, type AnalyticsReadResult } from "./analytics-choice";

const me = { loading: false, userId: "me" };
const answerOf = (userId: string, result: AnalyticsReadResult): AnalyticsAnswer => ({ userId, result });
const unanswered = answerOf("me", { status: "ok", allowed: null });

describe("アクセス解析のお知らせを出すかの判定", () => {
  it("ログイン中で、まだ答えていないと読めたときだけ出す", () => {
    expect(shouldShowAnalyticsNotice(toAnalyticsChoice(me, unanswered))).toBe(true);
  });

  it.each([
    ["ログインを確かめている間", { loading: true, userId: undefined }, null, "loading"],
    ["未ログイン", { loading: false, userId: undefined }, null, "loggedOut"],
    ["ログアウトしたあと（前の答えが残っていても）", { loading: false, userId: undefined }, unanswered, "loggedOut"],
    ["答えを読んでいる間", me, null, "loading"],
    ["読めなかった", me, answerOf("me", { status: "error", message: "失敗" }), "failed"],
    ["前にログインしていた別の人の答えしか無い", me, answerOf("other", { status: "ok", allowed: null }), "loading"],
    ["OK と答えた", me, answerOf("me", { status: "ok", allowed: true }), "ready"],
    ["数えないでと答えた", me, answerOf("me", { status: "ok", allowed: false }), "ready"],
  ] as const)("%s ときは出さない", (_, login, answer, status) => {
    const choice = toAnalyticsChoice(login, answer);
    expect(choice.status).toBe(status);
    expect(shouldShowAnalyticsNotice(choice)).toBe(false);
  });
});
