"use client";

import Link from "next/link";
import { VideoChannel } from "@/components/common/video-meta";
import { useIsCurrentSong } from "@/components/ranking/playing-badge";
import { SongCard } from "@/components/ranking/song-card";
import { SongThumbnailButton } from "@/components/ranking/song-thumbnail-button";
import { CardContent } from "@/components/ui/card";
import { CATEGORY_FONTS, OSHI_POINTS, RANKING_TEXT } from "@/lib/constants";
import type { Song } from "@/lib/songs";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

// 再生リストの1曲（小さいカード）。左に小さいサムネイル、右に曲名・動画の投稿者名・#中毒ポイントを縦に並べる。
// サムネイルを押すと、並びは変えずにその曲から流す。文字の側を押すと曲のページへ移る。
// 再生回数・ひとこと・投稿者名・Xシェア・お気に入りのボタンは出さない（曲のページで見られる）
export function PlaylistRow({ queue, index }: { queue: Song[]; index: number }) {
  const song = queue[index];
  const font = CATEGORY_FONTS[song.category].className;
  // 小窓に出ている曲は、カードの右上のバッジに曲名が重ならないよう、文字の側を少し下げる
  const isCurrent = useIsCurrentSong(song.id);
  return (
    <SongCard songId={song.id}>
      <CardContent className={UI_STYLES.playlistRow}>
        <SongThumbnailButton queue={queue} index={index} className={UI_STYLES.playlistThumb} smallDuration />
        <Link href={`/songs/${song.id}`} data-song-link data-tip={RANKING_TEXT.detailTip} className={cn(UI_STYLES.playlistBody, isCurrent && UI_STYLES.playlistBodyPlaying)}>
          <h2 className={cn(UI_STYLES.songTitle, font, UI_STYLES.songTitleBold)}>{song.title}</h2>
          {song.channel && <VideoChannel channel={song.channel} className={UI_STYLES.oneLineText} />}
          <ul className={UI_STYLES.playlistOshi} aria-label={RANKING_TEXT.oshiListLabel}>
            {/* 印は先頭に置く（末尾だと、1行に入りきらない曲で「…」に隠れて見えなくなる） */}
            {song.isSensitive && (
              <li>
                <span className={cn(UI_STYLES.oshiTag, font, UI_STYLES.oshiTagThin, UI_STYLES.sensitiveTag)}>{RANKING_TEXT.sensitiveTag}</span>
              </li>
            )}
            {OSHI_POINTS.filter((point) => song.oshiPoints.includes(point.id)).map((point) => (
              <li key={point.id}>
                <span className={cn(UI_STYLES.oshiTag, font, UI_STYLES.oshiTagThin, UI_STYLES.oshiTagGray)}>#{point.label}</span>
              </li>
            ))}
          </ul>
        </Link>
      </CardContent>
    </SongCard>
  );
}
