import type { Metadata } from "next";
import { RankingBoard } from "@/components/ranking/ranking-board";
import { FAVORITES_TITLE } from "@/lib/constants";
import { getFavoriteSongs, getSongs } from "@/lib/dummy-songs";
import { UI_STYLES } from "@/lib/ui-styles";

export const metadata: Metadata = { title: FAVORITES_TITLE };

export default function FavoritesPage() {
  return (
    <main className={`favorites-page-fuchsia ${UI_STYLES.pageMain}`}>
      <h1 className={UI_STYLES.pageTitleCenter}>{FAVORITES_TITLE}</h1>
      <RankingBoard songs={getFavoriteSongs()} listenSongs={getSongs()} variant="favorites" />
    </main>
  );
}
