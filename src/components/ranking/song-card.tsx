"use client";

import type { ReactNode } from "react";
import { usePlayer } from "@/components/player/player-provider";
import { Card } from "@/components/ui/card";
import { PLAYER } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

// 投稿カードの枠。再生中の曲のカードだけ、縁を濃いオレンジにして「再生中」のバッジを出す（色だけに頼らない）
export function SongCard({ songId, children }: { songId: string; children: ReactNode }) {
  const { current, playing } = usePlayer();
  const isPlaying = playing && current?.id === songId;
  return (
    <Card
      size="sm"
      aria-current={isPlaying ? "true" : undefined}
      className={cn(UI_STYLES.songCard, isPlaying && UI_STYLES.songCardPlaying)}
    >
      {isPlaying && <span className={UI_STYLES.playingBadge}>{PLAYER.label}</span>}
      {children}
    </Card>
  );
}
