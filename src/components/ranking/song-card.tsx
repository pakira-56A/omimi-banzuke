"use client";

import type { ReactNode } from "react";
import { usePlayer } from "@/components/player/player-provider";
import { Card } from "@/components/ui/card";
import { PLAYER } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

// 投稿カードの枠。小窓に出ている曲のカードだけ、縁を濃いオレンジにして「再生中」か「一時停止中」のバッジを出す（色だけに頼らない）
export function SongCard({ songId, children }: { songId: string; children: ReactNode }) {
  const { current, playing } = usePlayer();
  const isCurrent = current?.id === songId;
  return (
    <Card
      size="sm"
      aria-current={isCurrent ? "true" : undefined}
      className={cn(UI_STYLES.songCard, isCurrent && UI_STYLES.songCardPlaying)}
    >
      {isCurrent && <span className={UI_STYLES.playingBadge}>{playing ? PLAYER.label : PLAYER.pausedLabel}</span>}
      {children}
    </Card>
  );
}
