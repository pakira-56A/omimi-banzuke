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
