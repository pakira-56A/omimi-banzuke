"use client";

import type { ReactNode } from "react";
import { usePlayer } from "@/components/player/player-provider";
import { Card } from "@/components/ui/card";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

// 投稿カードの枠。再生中の曲のカードだけ、縁をオレンジにする
export function SongCard({ songId, children }: { songId: string; children: ReactNode }) {
  const { current, playing } = usePlayer();
  const isPlaying = playing && current?.id === songId;
  return (
    <Card size="sm" className={cn(UI_STYLES.songCard, isPlaying && UI_STYLES.songCardPlaying)}>
      {children}
    </Card>
  );
}
