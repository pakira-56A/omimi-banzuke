import { beforeEach, describe, expect, it, vi } from "vitest";

import { takeEdit } from "./edits";
import { takeFavoriteChange } from "./favorites";
import { takeReport } from "./reports";
import * as schema from "./schema";
import { createTestDb, type TestDb } from "./test-db";
import { dropOlderUsages, usageWindow } from "./usage-window";

const NOW = new Date("2026-12-25T03:01:30Z");
const WINDOW = new Date("2026-12-25T03:01:00Z");
const BEFORE = new Date("2026-12-25T03:00:00Z");

describe("1分の区切り", () => {
  it("その分の始まりに切り捨てる", () => {
    expect(usageWindow(NOW)).toEqual(WINDOW);
    expect(usageWindow(WINDOW)).toEqual(WINDOW);
  });
});

describe("古い行を消す所が失敗したとき", () => {
  let db: TestDb;
  let userId: string;
  let logged: ReturnType<typeof vi.spyOn>;

  // 枠を取る insert は通し、古い行を消す delete だけ落とす
  const breakDelete = () =>
    vi.spyOn(db, "delete").mockImplementation(() => {
      throw new Error("消せない");
    });

  beforeEach(async () => {
    db = await createTestDb();
    userId = (await db.insert(schema.users).values({ googleSub: "me", name: "me" }).returning())[0].id;
    logged = vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("失敗をログに残して、投げない", async () => {
    await expect(dropOlderUsages("edit_usages", () => Promise.reject(new Error("消せない")))).resolves.toBeUndefined();
    expect(logged.mock.calls[0].join(" ")).toContain("edit_usages");
    expect(logged).toHaveBeenCalledOnce();
  });

  it("投稿の編集・削除とプロフィールの保存は、枠を取れたら通る", async () => {
    await db.insert(schema.editUsages).values({ kind: "post", userId, windowStart: BEFORE, count: 1 });
    breakDelete();
    expect(await takeEdit(db, userId, "post", NOW)).toBe(true);
    expect(await takeEdit(db, userId, "profile", NOW)).toBe(true);
    expect(logged).toHaveBeenCalledTimes(2);
  });

  it("お気に入りは、枠を取れたら通る", async () => {
    breakDelete();
    expect(await takeFavoriteChange(db, userId, NOW)).toBe(true);
    expect(logged).toHaveBeenCalledOnce();
  });

  it("通報は、枠を取れたら通る", async () => {
    breakDelete();
    expect(await takeReport(db, "key", WINDOW)).toBe(true);
    expect(logged).toHaveBeenCalledOnce();
  });

  it("残った古い行は、次の区切りの最初の1回で消える", async () => {
    await db.insert(schema.editUsages).values({ kind: "post", userId, windowStart: BEFORE, count: 1 });
    const broken = breakDelete();
    await takeEdit(db, userId, "post", NOW);
    broken.mockRestore();
    await takeEdit(db, userId, "post", new Date("2026-12-25T03:02:00Z"));
    expect(await db.select().from(schema.editUsages)).toEqual([
      { kind: "post", userId, windowStart: new Date("2026-12-25T03:02:00Z"), count: 1 },
    ]);
  });
});
