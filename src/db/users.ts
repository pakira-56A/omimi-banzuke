import { eq } from "drizzle-orm";

import type { AppDb } from "@/lib/auth/users";
import { iconSrc } from "@/lib/user-icon";
import type { UserProfile } from "@/lib/user-profile";

import { users } from "./schema";

// 画面に出してよい列（ID・名前・アイコン）だけを取る。google_sub は取らない。無ければ undefined。
// アイコンは画像そのものでなく、画像の URL にして返す（iconSrc）
export async function selectUserProfile(db: AppDb, id: string): Promise<UserProfile | undefined> {
  const [user] = await db
    .select({ id: users.id, name: users.name, iconUrl: users.iconUrl })
    .from(users)
    .where(eq(users.id, id));
  return user && { ...user, iconUrl: iconSrc(user.id, user.iconUrl) };
}

// users.icon_url に入っている値そのもの（Google の URL か、保存した画像の data URL）。アイコンの受け口だけが使う。無ければ undefined
export async function selectUserIconValue(db: AppDb, id: string): Promise<string | undefined> {
  const [user] = await db.select({ iconUrl: users.iconUrl }).from(users).where(eq(users.id, id));
  return user?.iconUrl ?? undefined;
}

// 名前とアイコンを変える。iconUrl を渡さなければ、アイコンは今のまま
export async function updateUserProfile(db: AppDb, id: string, profile: { name: string; iconUrl?: string }) {
  await db.update(users).set({ name: profile.name, iconUrl: profile.iconUrl }).where(eq(users.id, id));
}

// アクセス解析のお知らせへの答え。まだ答えていなければ null
export async function selectAnalyticsAllowed(db: AppDb, id: string): Promise<boolean | null> {
  const [user] = await db.select({ allowed: users.analyticsAllowed }).from(users).where(eq(users.id, id));
  return user?.allowed ?? null;
}

export async function updateAnalyticsAllowed(db: AppDb, id: string, allowed: boolean) {
  await db.update(users).set({ analyticsAllowed: allowed }).where(eq(users.id, id));
}
