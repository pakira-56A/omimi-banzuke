"use client";

import { Play } from "lucide-react";
import { useState } from "react";
import { usePlayer } from "@/components/player/player-provider";
import { THUMBNAIL } from "@/lib/constants";
import type { Song } from "@/lib/songs";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";
import { thumbnailUrl } from "@/lib/youtube-url";

// 曲のサムネイル。押すと queue の index 番目の曲から再生を始める
export function SongThumbnailButton({ queue, index, className }: { queue: Song[]; index: number; className?: string }) {
  const { playFrom } = usePlayer();
  const [failed, setFailed] = useState(false);
  const song = queue[index];

  return (
    <button type="button" className={cn(UI_STYLES.thumbButton, className)} aria-label={THUMBNAIL.playLabel(song.title)} onClick={() => playFrom(queue, index)}>
      {!failed && (
        // eslint-disable-next-line @next/next/no-img-element -- 外部の YouTube 画像。最適化は不要
        <img src={thumbnailUrl(song.videoId)} alt={song.title} loading="lazy" className={UI_STYLES.thumbImage} onError={() => setFailed(true)} />
      )}
      <span className={UI_STYLES.thumbPlayCircle}>
        <Play className="size-5 fill-white" aria-hidden />
      </span>
    </button>
  );
}
