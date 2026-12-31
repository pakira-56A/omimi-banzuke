import type { Metadata } from "next";
import { Suspense } from "react";
import { PlaylistView } from "@/components/playlist/playlist-view";
import { PLAYLIST } from "@/lib/constants";
import { getSongs } from "@/lib/page-data";
import { UI_STYLES } from "@/lib/ui-styles";

export const metadata: Metadata = { title: PLAYLIST.title };

// 再生リストの画面。小窓のプレイヤーの今の並びを見せる（並びはブラウザが持つので、一覧はサーバーを待たずに出す）。
// 全投稿は「条件を見る・変える」の絞り込みモーダルが絞り込む元の曲で、ホームと同じ取り方（ログイン中なら本人のお気に入りの印つき）。届いたら「条件を見る・変える」が出る
export default function PlaylistPage() {
  return (
    <main className={`playlist-page-blue ${UI_STYLES.pageMain}`}>
      <Suspense fallback={<PlaylistView />}>
        <PlaylistWithAllSongs />
      </Suspense>
    </main>
  );
}

async function PlaylistWithAllSongs() {
  return <PlaylistView allSongs={await getSongs()} />;
}
