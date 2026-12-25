"use client";

import { Pause, Play, VolumeOff } from "lucide-react";
import { usePlayer } from "@/components/player/player-provider";
import { PLAYER } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

// 小窓に出ている曲かどうか（再生中・一時停止中のどちらも含む）
export function useIsCurrentSong(songId: string) {
  return usePlayer().current?.id === songId;
}

// 「再生中」「一時停止中」「ミュート中」のバッジ。小窓に出ている曲の枠の右上に出す（色だけに頼らない）。
// 文字の頭に、意味を表すアイコンを付ける。止まっている間は、ミュートより「一時停止中」を先に出す
export function PlayingBadge({ songId }: { songId: string }) {
  const { playing, muted } = usePlayer();
  if (!useIsCurrentSong(songId)) return null;
  const [Icon, label] = !playing
    ? ([Pause, PLAYER.pausedLabel] as const)
    : muted
      ? ([VolumeOff, PLAYER.mutedLabel] as const)
      : ([Play, PLAYER.label] as const);
  return (
    <span className={UI_STYLES.playingBadge}>
      <Icon className="size-3" fill={Icon === VolumeOff ? "none" : "currentColor"} aria-hidden />
      {label}
    </span>
  );
}
