import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingMessage } from "@/components/common/status-message";
import { LoginRequired } from "@/components/layout/login-state";
import { RankingBoard } from "@/components/ranking/ranking-board";
import { FAVORITES_TITLE } from "@/lib/constants";
import { getSongs, getViewer } from "@/lib/page-data";
import { UI_STYLES } from "@/lib/ui-styles";

export const metadata: Metadata = { title: FAVORITES_TITLE };

export default function FavoritesPage() {
  return (
    <main className={`favorites-page-fuchsia ${UI_STYLES.pageMain}`}>
      <h1 className={UI_STYLES.pageTitleCenter}>{FAVORITES_TITLE}</h1>
      <Suspense fallback={<LoadingMessage />}>
        <FavoriteSongs />
      </Suspense>
    </main>
  );
}

async function FavoriteSongs() {
  if (!(await getViewer())) return <LoginRequired />;
  const songs = await getSongs();
  return <RankingBoard songs={songs.filter((song) => song.isFavorite)} listenSongs={songs} variant="favorites" />;
}
