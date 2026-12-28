import { DrizzleQueryError, eq } from "drizzle-orm";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import * as schema from "@/db/schema";
import { createTestDb, type TestDb } from "@/db/test-db";
import { findOrCreateUser } from "@/lib/auth/users";
import { LIMITS, PROFILE_ERRORS } from "@/lib/constants";
import { jpegDataUrl } from "@/lib/profile/test-jpeg";

import { saveProfileAction } from "./actions";

const mocks = vi.hoisted(() => ({ auth: vi.fn(), getDb: vi.fn(), revalidatePath: vi.fn() }));
// どのファイルも、差し替えるのは同じ名前の関数1つだけなので、まとめて渡す
vi.mock("@/auth", () => mocks);
vi.mock("@/db/client", () => mocks);
vi.mock("next/cache", () => mocks);

const GOOGLE_ICON = "https://example.com/google.png";

describe("プロフィールの保存", () => {
  let db: TestDb;
  let me: { id: string };
  let other: { id: string };

  const rowOf = async (id: string) => {
    const [row] = await db.select().from(schema.users).where(eq(schema.users.id, id));
    return { name: row.name, iconUrl: row.iconUrl };
  };

  beforeAll(async () => {
    db = await createTestDb();
  });

  beforeEach(async () => {
    vi.resetAllMocks();
    await db.delete(schema.users);
    me = await findOrCreateUser(db, { googleSub: "sub-1", name: "元の名前", iconUrl: GOOGLE_ICON });
    other = await findOrCreateUser(db, { googleSub: "sub-2", name: "他人", iconUrl: null });
    mocks.getDb.mockReturnValue(db);
    mocks.auth.mockResolvedValue({ user: { id: me.id }, expires: "" });
  });

  it("名前だけ変えると、名前が保存され、アイコンは元のまま（AC-1）", async () => {
    await expect(saveProfileAction({ name: " 新しい名前 " })).resolves.toEqual({ status: "done" });

    expect(await rowOf(me.id)).toEqual({ name: "新しい名前", iconUrl: GOOGLE_ICON });
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/", "layout");
  });

  it("アイコンも変えると、画像が保存される（AC-2）", async () => {
    const icon = jpegDataUrl();
    await expect(saveProfileAction({ name: "新しい名前", icon })).resolves.toEqual({ status: "done" });

    expect(await rowOf(me.id)).toEqual({ name: "新しい名前", iconUrl: icon });
  });

  it("もう一度ログインしても、Google の名前とアイコンに戻らない（AC-1・2）", async () => {
    const icon = jpegDataUrl();
    await saveProfileAction({ name: "新しい名前", icon });
    await findOrCreateUser(db, { googleSub: "sub-1", name: "元の名前", iconUrl: GOOGLE_ICON });

    expect(await rowOf(me.id)).toEqual({ name: "新しい名前", iconUrl: icon });
  });

  it.each([
    ["空の名前", { name: "　 " }, PROFILE_ERRORS.nameEmpty],
    ["上限を超える名前", { name: "あ".repeat(LIMITS.userNameMaxLength + 1) }, PROFILE_ERRORS.nameTooLong],
    ["画像でないファイル", { name: "新しい名前", icon: "data:text/plain;base64,aGVsbG8=" }, PROFILE_ERRORS.iconInvalid],
    ["形の違う入力", null, PROFILE_ERRORS.nameEmpty],
  ])("%s は断り、何も変えない（AC-3）", async (_, input, message) => {
    await expect(saveProfileAction(input as never)).resolves.toEqual({ status: "error", message });

    expect(await rowOf(me.id)).toEqual({ name: "元の名前", iconUrl: GOOGLE_ICON });
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it("未ログインの人は断る（AC-4）", async () => {
    mocks.auth.mockResolvedValue(null);

    await expect(saveProfileAction({ name: "新しい名前" })).resolves.toEqual({ status: "error", message: PROFILE_ERRORS.loginRequired });
    expect((await rowOf(me.id)).name).toBe("元の名前");
  });

  it("他人の ID を混ぜて送っても、変わるのは自分の行だけ（AC-4）", async () => {
    await saveProfileAction({ name: "新しい名前", id: other.id, userId: other.id } as never);

    expect((await rowOf(other.id)).name).toBe("他人");
    expect((await rowOf(me.id)).name).toBe("新しい名前");
  });

  describe("短い時間の大量の保存", () => {
    const MAX = LIMITS.profileSavesPerUserPerMinute;
    const TOO_MANY = { status: "error", message: PROFILE_ERRORS.tooMany };
    const usages = () => db.select().from(schema.editUsages);

    const THIS_MINUTE = new Date("2026-12-27T03:00:00Z");
    const NEXT_MINUTE = new Date("2026-12-27T03:01:00Z");
    // 途中で1分の区切りをまたいで結果が変わらないように、時計だけ止める
    const stopClock = () => vi.useFakeTimers({ toFake: ["Date"], now: THIS_MINUTE });

    afterEach(() => vi.useRealTimers());

    it("上限ちょうどの回は通り、次の回は断って何も変えない。次の1分になればまた保存でき、古い行は消える", async () => {
      stopClock();
      for (let i = 1; i <= MAX; i++) await expect(saveProfileAction({ name: `名前${i}` })).resolves.toEqual({ status: "done" });
      mocks.revalidatePath.mockClear();

      await expect(saveProfileAction({ name: "超えた分" })).resolves.toEqual(TOO_MANY);
      expect((await rowOf(me.id)).name).toBe(`名前${MAX}`);
      expect(mocks.revalidatePath).not.toHaveBeenCalled();

      vi.setSystemTime(NEXT_MINUTE);
      await expect(saveProfileAction({ name: "次の1分" })).resolves.toEqual({ status: "done" });
      expect(await usages()).toEqual([{ kind: "profile", userId: me.id, windowStart: NEXT_MINUTE, count: 1 }]);
    });

    it("断る入力では枠を使わない。投稿の編集・削除の枠や、別の人の枠とも別に数える", async () => {
      stopClock();
      await db.insert(schema.editUsages).values([
        { kind: "post", userId: me.id, windowStart: THIS_MINUTE, count: LIMITS.postChangesPerUserPerMinute },
        { kind: "profile", userId: other.id, windowStart: THIS_MINUTE, count: MAX },
      ]);

      await saveProfileAction({ name: "　 " });
      await expect(saveProfileAction({ name: "新しい名前" })).resolves.toEqual({ status: "done" });
      expect((await usages()).filter((row) => row.userId === me.id && row.kind === "profile")).toMatchObject([{ count: 1 }]);
    });
  });

  it("DB の失敗は、例外でなくメッセージで返す（AC-5）", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.getDb.mockImplementation(() => {
      throw new Error("接続できない");
    });

    await expect(saveProfileAction({ name: "新しい名前" })).resolves.toEqual({ status: "error", message: PROFILE_ERRORS.failed });
  });

  it("DB の失敗のログに、名前と画像を残さない", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const icon = jpegDataUrl();
    const cause = new Error("接続できない");
    const update = vi.spyOn(db, "update").mockImplementation(() => {
      throw new DrizzleQueryError("update users", ["新しい名前", icon], cause);
    });

    await saveProfileAction({ name: "新しい名前", icon });
    update.mockRestore();

    expect(log.mock.calls).toEqual([[{ name: "Error", message: "接続できない" }]]);
  });
});
