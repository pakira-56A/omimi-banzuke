import { and, eq, isNull } from "drizzle-orm";

import { auth } from "@/auth";
import { getDb } from "@/db/client";
import * as schema from "@/db/schema";
import { AUTH_ERRORS, POST_ERRORS } from "@/lib/constants";
import { logError } from "@/lib/log-error";

import type { AppDb } from "./users";

// サーバー側の本人確認はここ1か所。画面の出し分け（login-state.tsx）には頼らず、書き込みの処理の最初で必ず呼ぶ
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

// サーバー処理の catch 節で使う。本人確認の断りはその文を返し、想定外のエラーは中身を画面に出さずログにだけ残す
export function toFailure(error: unknown) {
  if (error instanceof AuthError) return { status: "error", message: error.message } as const;
  logError(error);
  return { status: "error", message: POST_ERRORS.failed } as const;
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

// オーナー（運営）だけを通す。オーナーは環境変数 OWNER_USER_ID（users.id）で決める。設定が無ければ、だれも通さない
export async function requireOwner(db: AppDb): Promise<void> {
  const user = await requireUser(db);
  const ownerId = process.env.OWNER_USER_ID?.trim();
  if (!ownerId || user.id !== ownerId) throw new AuthError(AUTH_ERRORS.ownerOnly, 403);
}

// 投稿の持ち主だけを通す（編集・削除の処理の最初で呼ぶ）。他人の投稿・無い投稿・通報で隠した投稿は断る
export async function requireSongOwner(db: AppDb, songId: string, userId: string) {
  const [song] = await db.select().from(schema.songs)
    .where(and(eq(schema.songs.id, songId), isNull(schema.songs.hiddenAt)));
  if (!song) throw new AuthError(AUTH_ERRORS.songNotFound, 404);
  if (song.userId !== userId) throw new AuthError(AUTH_ERRORS.notOwner, 403);
  return song;
}
