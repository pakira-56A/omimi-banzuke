"use client";

import type { ReactNode } from "react";
import { PlayingBadge, useIsCurrentSong } from "@/components/ranking/playing-badge";
import { Card } from "@/components/ui/card";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

// 投稿カードの枠。小窓に出ている曲のカードだけ、縁を濃いオレンジにして「再生中」か「一時停止中」のバッジを出す
export function SongCard({ songId, children }: { songId: string; children: ReactNode }) {
  const isCurrent = useIsCurrentSong(songId);
  return (
    <Card
      size="sm"
      aria-current={isCurrent ? "true" : undefined}
      className={cn(UI_STYLES.songCard, isCurrent && UI_STYLES.songCardPlaying)}
    >
      <PlayingBadge songId={songId} />
      {children}
    </Card>
  );
}
