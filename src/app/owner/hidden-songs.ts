import { getDb } from "@/db/client";
import { selectHiddenSongs } from "@/db/songs";
import { AuthError, requireOwner } from "@/lib/auth/guards";
import type { Song } from "@/lib/songs";

// オーナーの画面の入口。本人確認を通った人にだけ、通報で隠した投稿を返す。
// オーナー以外（未ログイン・ほかの利用者・OWNER_USER_ID が未設定）には null を返し、一覧は取りに行かない
export async function loadHiddenSongsForOwner(): Promise<Song[] | null> {
  const db = getDb();
  try {
    await requireOwner(db);
  } catch (error) {
    if (error instanceof AuthError) return null;
    throw error;
  }
  return selectHiddenSongs(db);
}
