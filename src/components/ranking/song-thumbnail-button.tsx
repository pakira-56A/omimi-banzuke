"use client";

import { Pause, Play } from "lucide-react";
import { useState } from "react";
import { usePlayer } from "@/components/player/player-provider";
import { THUMBNAIL } from "@/lib/constants";
import type { Song } from "@/lib/songs";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn, formatDuration } from "@/lib/utils";
import { thumbnailUrl } from "@/lib/youtube-url";

// 曲のサムネイル。押すと queue の index 番目の曲から再生を始める。
// 小窓に出ている曲なら、頭から流し直さず、再生／一時停止を切り替える（丸の中のアイコンも小窓と同じ向きにする）
// smallDuration：小さいサムネ（再生リスト）では、右下の長さの文字を小さくする
export function SongThumbnailButton({ queue, index, className, smallDuration = false }: { queue: Song[]; index: number; className?: string; smallDuration?: boolean }) {
  const { playFrom, current, playing } = usePlayer();
  const [failed, setFailed] = useState(false);
  const song = queue[index];
  const nowPlaying = playing && current?.id === song.id;
  const Icon = nowPlaying ? Pause : Play;

  return (
    <button type="button" className={cn(UI_STYLES.thumbButton, className)} aria-label={nowPlaying ? THUMBNAIL.pauseLabel : THUMBNAIL.playLabel()} onClick={() => playFrom(queue, index)}>
      {!failed && (
        // eslint-disable-next-line @next/next/no-img-element -- 外部の YouTube 画像。最適化は不要
        <img src={thumbnailUrl(song.videoId)} alt={song.title} loading="lazy" className={UI_STYLES.thumbImage} onError={() => setFailed(true)} />
      )}
      <span className={UI_STYLES.thumbPlayCircle}>
        <Icon className="size-5 fill-white" aria-hidden />
      </span>
      {song.durationSeconds !== undefined && <span className={cn(UI_STYLES.thumbDuration, smallDuration ? UI_STYLES.thumbDurationSizeSmall : UI_STYLES.thumbDurationSize)}>{formatDuration(song.durationSeconds)}</span>}
    </button>
  );
}
