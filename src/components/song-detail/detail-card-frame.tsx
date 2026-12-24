"use client";

import type { ReactNode } from "react";
import { PlayingBadge, useIsCurrentSong } from "@/components/ranking/playing-badge";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

// 投稿詳細の白い枠。小窓に出ている曲のときは、一覧のカードと同じ縁とバッジを出す
export function DetailCardFrame({ songId, children }: { songId: string; children: ReactNode }) {
  const isCurrent = useIsCurrentSong(songId);
  return (
    <section
      aria-current={isCurrent ? "true" : undefined}
      className={cn(UI_STYLES.detailCard, isCurrent && UI_STYLES.songCardPlaying)}
    >
      <PlayingBadge songId={songId} />
      {children}
    </section>
  );
}
