"use client";

import Link from "next/link";
import { usePlayer } from "@/components/player/player-provider";
import { RankingList } from "@/components/ranking/ranking-list";
import { PLAYLIST } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

// 再生リストの中身。小窓のプレイヤーの並びを、再生順のまま一覧にする（シャッフルした順もそのまま）。
// サムネイルを押すと、並びは変えずにその曲から流す。小窓に出ている曲のカードには「再生中」などのバッジが付く
export function PlaylistView() {
  const { queue } = usePlayer();
  if (queue.length === 0) {
    return (
      <div className="py-8 text-center">
        <p className={UI_STYLES.emptyMessage}>{PLAYLIST.empty}</p>
        <Link href="/" className={UI_STYLES.newPostButton}>
          {PLAYLIST.findSongs}
        </Link>
      </div>
    );
  }

  return (
    <>
      <p className={UI_STYLES.playlistCount}>{PLAYLIST.count(queue.length)}</p>
      <RankingList songs={queue} showRank={false} />
    </>
  );
}
