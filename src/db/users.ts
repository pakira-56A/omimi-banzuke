import { eq } from "drizzle-orm";

import type { AppDb } from "@/lib/auth/users";
import type { UserProfile } from "@/lib/user-profile";

import { users } from "./schema";

// 画面に出してよい列（ID・名前・アイコン）だけを取る。google_sub は取らない。無ければ undefined
export async function selectUserProfile(db: AppDb, id: string): Promise<UserProfile | undefined> {
  const [user] = await db
    .select({ id: users.id, name: users.name, iconUrl: users.iconUrl })
    .from(users)
    .where(eq(users.id, id));
  return user;
}

// 名前とアイコンを変える。iconUrl を渡さなければ、アイコンは今のまま
export async function updateUserProfile(db: AppDb, id: string, profile: { name: string; iconUrl?: string }) {
  await db.update(users).set({ name: profile.name, iconUrl: profile.iconUrl }).where(eq(users.id, id));
}
