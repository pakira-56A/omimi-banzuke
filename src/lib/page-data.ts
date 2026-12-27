import { connection } from "next/server";
import { cache } from "react";

import { auth } from "@/auth";
import { getDb } from "@/db/client";
import { hasReported } from "@/db/reports";
import { selectSearchesLeft } from "@/db/searches";
import { selectSongById, selectSongs } from "@/db/songs";
import { selectUserProfile } from "@/db/users";
import { japanDay } from "@/lib/japan-day";
import { logError } from "@/lib/log-error";
import type { SearchesLeft } from "@/lib/post-result";
import { reportKey } from "@/lib/report-key";

// 画面（サーバー側）がデータを取る入口。1回の表示の中で同じものを何度呼んでも、DB へ聞くのは1回（cache）。
// どれもアクセスのたびに取る。ビルド中は connection() で止まるので、DATABASE_URL が無くてもビルドは通る

// ログイン中の本人の users.id（未ログインなら null）
export const getViewerId = cache(async () => {
  await connection();
  return (await auth())?.user?.id ?? null;
});

// ログイン中の本人。名前とアイコンはあとで変えられるので、クッキーの値でなく DB の値を使う。users に行が無ければ未ログインと同じ扱い
export const getViewer = cache(async () => {
  const id = await getViewerId();
  return id ? getUserProfile(id) : undefined;
});

export const getUserProfile = cache(async (id: string) => {
  await connection();
  return selectUserProfile(getDb(), id);
});

export const getSongs = cache(async () => {
  const viewerId = await getViewerId();
  return selectSongs(getDb(), viewerId);
});

export const getSong = cache(async (id: string) => {
  const viewerId = await getViewerId();
  return selectSongById(getDb(), id, viewerId);
});

// ログイン中の本人が、その投稿をもう通報しているか（未ログインなら false）。
// 調べるのに失敗しても曲のページは出す（false にしてログに残す）。getViewerId は Next.js の合図（throw）を出すので try に入れない
export const getHasReported = cache(async (songId: string) => {
  const viewerId = await getViewerId();
  if (!viewerId) return false;
  try {
    return await hasReported(getDb(), songId, reportKey(viewerId, songId));
  } catch (error) {
    logError(error);
    return false;
  }
});

// 今日、YouTube をあと何回探せるか（投稿画面のボタンに出す）
export async function getSearchesLeft(userId: string): Promise<SearchesLeft> {
  await connection();
  const now = new Date();
  return { left: await selectSearchesLeft(getDb(), userId, now), day: japanDay(now) };
}
