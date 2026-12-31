import type { Metadata } from "next";
import { PlaylistView } from "@/components/playlist/playlist-view";
import { PLAYLIST } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

export const metadata: Metadata = { title: PLAYLIST.title };

// 再生リストの画面。小窓のプレイヤーの今の並びを見せる（並びはブラウザが持つので、サーバーからは曲を取らない）
export default function PlaylistPage() {
  return (
    <main className={`playlist-page-blue ${UI_STYLES.pageMain}`}>
      <h1 className={UI_STYLES.pageTitleCenter}>{PLAYLIST.title}</h1>
      <PlaylistView />
    </main>
  );
}
