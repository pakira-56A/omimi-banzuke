import { eq } from "drizzle-orm";

import { auth } from "@/auth";
import { getDb } from "@/db/client";
import * as schema from "@/db/schema";
import { AUTH_ERRORS } from "@/lib/constants";

import type { AppDb } from "./users";

// サーバー側の本人確認はここ1か所。画面の出し分け（login-state.tsx）には頼らず、書き込みの処理の最初で必ず呼ぶ
/** @public 編集・削除の処理（後の Issue）が instanceof で受ける。使い始めたらこの印を消す */
export class AuthError extends Error {
  constructor(
    message: string,
    // 401: ログインしていない／403: ログインはしているが持ち主ではない／404: 対象が無い
    readonly status: 401 | 403 | 404,
  ) {
    super(message);
    this.name = "AuthError";
  }
}

// ログイン中の本人（DB の users.id）を返す。未ログインなら断る。
// クッキーは30日有効なので、クッキーの ID をそのまま信じず、users に今も行があるかを毎回確かめる（消したユーザーを通さない）
export async function requireUser(db?: AppDb): Promise<{ id: string }> {
  const session = await auth();
  const id = session?.user?.id;
  if (!id) throw new AuthError(AUTH_ERRORS.loginRequired, 401);
  const [user] = await (db ?? getDb())
    .select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.id, id));
  if (!user) throw new AuthError(AUTH_ERRORS.loginRequired, 401);
  return user;
}

// 投稿の持ち主だけを通す（編集・削除の処理の最初で呼ぶ）。他人の投稿・無い投稿は断る
export async function requireSongOwner(db: AppDb, songId: string, userId: string) {
  const [song] = await db.select().from(schema.songs).where(eq(schema.songs.id, songId));
  if (!song) throw new AuthError(AUTH_ERRORS.songNotFound, 404);
  if (song.userId !== userId) throw new AuthError(AUTH_ERRORS.notOwner, 403);
  return song;
}
