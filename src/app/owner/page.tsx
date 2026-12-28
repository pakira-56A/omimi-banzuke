import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { LoadingMessage } from "@/components/common/status-message";
import { HiddenSongCard } from "@/components/owner/hidden-song-card";
import { OWNER_PAGE } from "@/lib/constants";
import { noticePath } from "@/lib/notice";
import { UI_STYLES } from "@/lib/ui-styles";

import { loadHiddenSongsForOwner } from "./hidden-songs";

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

async function HiddenSongs() {
  await connection();
  const songs = await loadHiddenSongsForOwner();
  if (!songs) redirect(noticePath("page"));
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
