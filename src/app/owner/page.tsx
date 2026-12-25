import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { LoadingMessage } from "@/components/common/status-message";
import { HiddenSongCard } from "@/components/owner/hidden-song-card";
import { getDb } from "@/db/client";
import { selectHiddenSongs } from "@/db/songs";
import { AuthError, requireOwner } from "@/lib/auth/guards";
import { OWNER_PAGE } from "@/lib/constants";
import { noticePath } from "@/lib/notice";
import { UI_STYLES } from "@/lib/ui-styles";

export const metadata: Metadata = { robots: { index: false } };

// オーナーだけの画面。通報で隠れた投稿を見て、戻すか完全に消すかを決める。
// ほかの人が開いたら、無いページと同じ動き（ホームへ移してお知らせ）にする
export default function OwnerPage() {
  return (
    <main className={UI_STYLES.pageMain}>
      <Suspense fallback={<LoadingMessage />}>
        <HiddenSongs />
      </Suspense>
    </main>
  );
}

async function isOwner(): Promise<boolean> {
  try {
    await requireOwner(getDb());
    return true;
  } catch (error) {
    if (error instanceof AuthError) return false;
    throw error;
  }
}

async function HiddenSongs() {
  await connection();
  if (!(await isOwner())) redirect(noticePath("page"));
  const songs = await selectHiddenSongs(getDb());
  return (
    <>
      <h1 className={UI_STYLES.pageTitleCenter}>{OWNER_PAGE.title}</h1>
      {songs.length === 0 && <p className={UI_STYLES.statusMessage}>{OWNER_PAGE.empty}</p>}
      {songs.map((song) => (
        <HiddenSongCard key={song.id} song={song} />
      ))}
    </>
  );
}
