import { beforeEach, describe, expect, it } from "vitest";

import * as schema from "@/db/schema";
import { createTestDb, type TestDb } from "@/db/test-db";

import { findOrCreateUser, initialUserName } from "./users";


describe("ログインした人の登録", () => {
  let db: TestDb;

  beforeEach(async () => {
    db = await createTestDb();
  });

  it("初めてのログインで users に1行できる", async () => {
    const user = await findOrCreateUser(db, { googleSub: "sub-1", name: "テスト", iconUrl: "https://example.com/a.png" });

    expect(user).toMatchObject({ googleSub: "sub-1", name: "テスト", iconUrl: "https://example.com/a.png" });
    expect(user.id).toMatch(/^[0-9a-z]{12}$/);
    expect(await db.select().from(schema.users)).toHaveLength(1);
  });

  it("同じ sub の2回目は行が増えず、同じ ID が返る（名前とアイコンは上書きしない）", async () => {
    const first = await findOrCreateUser(db, { googleSub: "sub-1", name: "テスト", iconUrl: null });
    const second = await findOrCreateUser(db, { googleSub: "sub-1", name: "Google で変えた名前", iconUrl: "https://example.com/b.png" });

    expect(second.id).toBe(first.id);
    expect(second.name).toBe("テスト");
    expect(second.iconUrl).toBeNull();
    expect(await db.select().from(schema.users)).toHaveLength(1);
  });

  it("別の sub は別の人として登録される", async () => {
    const first = await findOrCreateUser(db, { googleSub: "sub-1", name: "テスト", iconUrl: null });
    const other = await findOrCreateUser(db, { googleSub: "sub-2", name: "テスト", iconUrl: null });

    expect(other.id).not.toBe(first.id);
    expect(await db.select().from(schema.users)).toHaveLength(2);
  });
});

describe("最初のユーザー名", () => {
  it("Google の登録名をそのまま使う", () => {
    expect(initialUserName("こたつ番長")).toBe("こたつ番長");
  });

  it("15文字を超える名前は、15文字で切る", () => {
    expect(initialUserName("あいうえおかきくけこさしすせそたちつ")).toBe("あいうえおかきくけこさしすせそ");
  });

  // 入力欄と同じ数え方（length）で上限に収める。超えたままだと、⚙️ を開いたとき保存ボタンが押せない
  it.each([
    ["絵文字（1字で length が2）", "🎧".repeat(20), "🎧".repeat(7)],
    ["𠮷（1字で length が2）", "𠮷".repeat(20), "𠮷".repeat(7)],
    ["家族の絵文字（1字で length が11）は途中で切らず、丸ごと外す", "あいうえお👨‍👩‍👧‍👦", "あいうえお"],
  ])("%s", (_, googleName, expected) => {
    expect(initialUserName(googleName)).toBe(expected);
  });

  it("名前が無い・空白だけなら、仮の名前にする", () => {
    expect(initialUserName(undefined)).toBe("ななしさん");
    expect(initialUserName("   ")).toBe("ななしさん");
  });
});
