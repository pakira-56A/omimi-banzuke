import { eq } from "drizzle-orm";
import type { Mock } from "vitest";

import { findOrCreateUser } from "@/lib/auth/users";

import * as schema from "./schema";
import { createTestDb, type TestDb } from "./test-db";

// DB を作るのは重いので、テストのファイルごとに1回だけ作って使い回す
let testDb: Promise<TestDb> | undefined;

// テスト用。users を空にして「本人」と「他人」を1人ずつ作り、本人でログインしている状態にする
export async function loginAsMe(mocks: { auth: Mock; getDb: Mock }, { name, iconUrl }: { name: string; iconUrl: string | null }) {
  const db = await (testDb ??= createTestDb());
  await db.delete(schema.users);
  const me = await findOrCreateUser(db, { googleSub: "sub-1", name, iconUrl });
  const other = await findOrCreateUser(db, { googleSub: "sub-2", name: "他人", iconUrl: null });
  mocks.getDb.mockReturnValue(db);
  mocks.auth.mockResolvedValue({ user: { id: me.id }, expires: "" });
  return { db, me, other };
}

// テスト用。DB に今入っている、その人の行をそのまま読む
export async function userRowOf(db: TestDb, id: string) {
  const [row] = await db.select().from(schema.users).where(eq(schema.users.id, id));
  return row;
}
