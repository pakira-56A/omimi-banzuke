"use client";

import { usePlayer } from "@/components/player/player-provider";
import { PLAYER } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

// 小窓に出ている曲かどうか（再生中・一時停止中のどちらも含む）
export function useIsCurrentSong(songId: string) {
  return usePlayer().current?.id === songId;
}

// 「再生中」か「一時停止中」のバッジ。小窓に出ている曲の枠の右上に出す（色だけに頼らない）
export function PlayingBadge({ songId }: { songId: string }) {
  const { playing } = usePlayer();
  if (!useIsCurrentSong(songId)) return null;
  return <span className={UI_STYLES.playingBadge}>{playing ? PLAYER.label : PLAYER.pausedLabel}</span>;
}
