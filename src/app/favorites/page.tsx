import type { Metadata } from "next";
import { RankingBoard } from "@/components/ranking/ranking-board";
import { getFavoriteSongs } from "@/lib/dummy-songs";
import { UI_STYLES } from "@/lib/ui-styles";

export const metadata: Metadata = { title: "お気に入り" };

export default function FavoritesPage() {
  return (
    <main className="favorites-page-pink mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-6">
      <h1 className={`${UI_STYLES.pageTitle} text-center`}>お気に入り</h1>
      <RankingBoard songs={getFavoriteSongs()} variant="favorites" />
    </main>
  );
}
