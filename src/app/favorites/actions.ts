"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getDb } from "@/db/client";
import { addFavorite, removeFavorite, takeFavoriteChange } from "@/db/favorites";
import { AuthError, requireUser } from "@/lib/auth/guards";
import { AUTH_ERRORS, FAVORITE_ERRORS, POST_ERRORS } from "@/lib/constants";
import { songIdSchema } from "@/lib/post-input";
import type { SaveResult } from "@/lib/post-result";

const inputSchema = z.object({ songId: songIdSchema, favorite: z.boolean() });
const REFUSALS = { songNotFound: AUTH_ERRORS.songNotFound, ownSong: FAVORITE_ERRORS.ownSong } as const;

const refuse = (message: string): SaveResult => ({ status: "error", message });

// お気に入りを付ける（favorite が true）・外す（false）。「今の逆にする」でなく付けたい状態を受け取るので、同じ物が何度届いても結果は同じ。
// 画面を通さずに直接呼べるので、最初に本人を確かめ、届いた値を検査する
export async function setFavoriteAction(songId: string, favorite: boolean): Promise<SaveResult> {
  try {
    const db = getDb();
    const user = await requireUser(db);
    const input = inputSchema.safeParse({ songId, favorite });
    if (!input.success) return refuse(POST_ERRORS.invalid);
    if (!(await takeFavoriteChange(db, user.id, new Date()))) return refuse(FAVORITE_ERRORS.tooMany);
    if (input.data.favorite) {
      const result = await addFavorite(db, user.id, input.data.songId);
      if (result !== "done") return refuse(REFUSALS[result]);
    } else {
      await removeFavorite(db, user.id, input.data.songId);
    }
    // 一覧の順位・人気数・お気に入りの画面を、全部取り直させる
    revalidatePath("/", "layout");
    return { status: "done" };
  } catch (error) {
    if (error instanceof AuthError) return refuse(error.message);
    // 想定外のエラーの中身は、画面には出さずログにだけ残す
    console.error(error);
    return refuse(POST_ERRORS.failed);
  }
}
