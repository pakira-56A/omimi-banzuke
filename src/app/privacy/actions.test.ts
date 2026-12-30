import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { TestDb } from "@/db/test-db";
import { loginAsMe, userRowOf } from "@/db/test-users";
import { ANALYTICS_NOTICE, AUTH_ERRORS, POST_ERRORS } from "@/lib/constants";

import { getAnalyticsAllowedAction, saveAnalyticsAllowedAction } from "./actions";

const mocks = vi.hoisted(() => ({ auth: vi.fn(), getDb: vi.fn() }));
vi.mock("@/auth", () => mocks);
vi.mock("@/db/client", () => mocks);

describe("アクセス解析のお知らせへの答え", () => {
  let db: TestDb;
  let me: { id: string };
  let other: { id: string };

  const savedOf = async (id: string) => (await userRowOf(db, id)).analyticsAllowed;

  beforeEach(async () => {
    vi.resetAllMocks();
    ({ db, me, other } = await loginAsMe(mocks, { name: "自分", iconUrl: null }));
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("未ログインは、読むのも保存するのも断る", async () => {
    mocks.auth.mockResolvedValue(null);
    const refused = { status: "error", message: AUTH_ERRORS.loginRequired };

    await expect(getAnalyticsAllowedAction(me.id)).resolves.toEqual(refused);
    await expect(saveAnalyticsAllowedAction(me.id, true)).resolves.toEqual(refused);
    expect(await savedOf(me.id)).toBeNull();
  });

  it("まだ答えていなければ、null と読める", async () => {
    await expect(getAnalyticsAllowedAction(me.id)).resolves.toEqual({ status: "ok", allowed: null });
  });

  it("答えを保存すると、その答えが読める。あとから変えられる", async () => {
    for (const allowed of [true, false, true]) {
      await expect(saveAnalyticsAllowedAction(me.id, allowed)).resolves.toEqual({ status: "done" });
      await expect(getAnalyticsAllowedAction(me.id)).resolves.toEqual({ status: "ok", allowed });
    }
  });

  it("変わるのは本人の行だけ", async () => {
    await saveAnalyticsAllowedAction(me.id, true);

    expect(await savedOf(me.id)).toBe(true);
    expect(await savedOf(other.id)).toBeNull();
  });

  it("画面を開いた人と、今ログイン中の人が違えば、読むのも保存するのも断る", async () => {
    const refused = { status: "error", message: ANALYTICS_NOTICE.accountChanged };

    await expect(getAnalyticsAllowedAction(other.id)).resolves.toEqual(refused);
    await expect(saveAnalyticsAllowedAction(other.id, true)).resolves.toEqual(refused);
    expect(await savedOf(me.id)).toBeNull();
    expect(await savedOf(other.id)).toBeNull();
  });

  it.each([["文字", "true"], ["数", 1], ["null", null], ["undefined", undefined], ["オブジェクト", {}]])("boolean 以外（%s）は断り、答えを変えない", async (_, value) => {
    await saveAnalyticsAllowedAction(me.id, false);

    await expect(saveAnalyticsAllowedAction(me.id, value as boolean)).resolves.toEqual({ status: "error", message: POST_ERRORS.invalid });
    expect(await savedOf(me.id)).toBe(false);
  });

  it("想定外の失敗は、未回答と区別できる形で返し、中身を画面に出さずログに残す", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.getDb.mockImplementation(() => {
      throw new Error("接続先の秘密");
    });
    const failed = { status: "error", message: POST_ERRORS.failed };

    await expect(getAnalyticsAllowedAction(me.id)).resolves.toEqual(failed);
    await expect(saveAnalyticsAllowedAction(me.id, true)).resolves.toEqual(failed);
    expect(log).toHaveBeenCalledTimes(2);
  });
});
