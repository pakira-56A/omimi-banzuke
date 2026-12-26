import { connection } from "next/server";

import { getDb } from "@/db/client";
import { selectSongById } from "@/db/songs";
import { selectUserProfile } from "@/db/users";
import { logError } from "@/lib/log-error";

// シェア画像に描く中身を DB から取る入口。画像は誰にでも同じものを配って短い間覚えさせるので、見ている本人（クッキー）は読まない。
// 見つからないとき・DB から読めないときは undefined（描く側が共通の画像にする）

export function getSongForShareImage(id: string) {
  return readOrUndefined(() => selectSongById(getDb(), id, null));
}

export async function getUserNameForShareImage(id: string) {
  const user = await readOrUndefined(() => selectUserProfile(getDb(), id));
  return user?.name;
}

async function readOrUndefined<T>(read: () => Promise<T | undefined>): Promise<T | undefined> {
  // try の中に入れると、ビルド中にここで止める合図まで捕まえてしまう
  await connection();
  try {
    return await read();
  } catch (error) {
    logError(error, "シェア画像の中身を DB から読めなかった");
    return undefined;
  }
}
