import Link from "next/link";
import { PosterLink } from "@/components/common/poster-link";
import { SongComment } from "@/components/common/song-comment";
import { UserAvatar } from "@/components/common/user-avatar";
import { VideoChannel, VideoViews } from "@/components/common/video-meta";
import { FavoriteCount } from "@/components/ranking/favorite-count";
import { FavoriteProvider } from "@/components/ranking/favorite-provider";
import { SongThumbnailButton } from "@/components/ranking/song-thumbnail-button";
import { SongActions } from "@/components/ranking/song-actions";
import { SongCard } from "@/components/ranking/song-card";
import { CardContent } from "@/components/ui/card";
import {
  CATEGORY_FONTS,
  LIMITS,
  OSHI_POINTS,
  RANKING_TEXT,
} from "@/lib/constants";
import type { RowVariant, Song } from "@/lib/songs";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

export function SongRow({
  rank,
  queue,
  variant = "ranking",
  showRank = true,
}: {
  rank: number;
  queue: Song[];
  variant?: RowVariant;
  showRank?: boolean;
}) {
  const song = queue[rank - 1];
  const hideByline = variant === "user" || variant === "mine";
  const actions = <SongActions song={song} variant={variant} />;
  return (
    <FavoriteProvider song={song}>
      <SongCard songId={song.id}>
        <CardContent className="flex flex-wrap items-start gap-x-3 gap-y-2 sm:flex-nowrap">
          <div className={UI_STYLES.songLead}>
            {showRank && (
              <div className={UI_STYLES.rankColumn}>
                <span className={UI_STYLES.rankNumber}>
                  {rank}
                  <span className="text-sm">{RANKING_TEXT.rankSuffix}</span>
                </span>
                <FavoriteCount />
              </div>
            )}
            <SongThumbnailButton queue={queue} index={rank - 1} className={UI_STYLES.cardThumb} />
          </div>
          <div className={UI_STYLES.songBody}>
            <div className={UI_STYLES.songMainRow}>
              <Link href={`/songs/${song.id}`} data-song-link data-tip={RANKING_TEXT.detailTip} className={UI_STYLES.songMainLink}>
                <h2 className={cn(UI_STYLES.songTitle, CATEGORY_FONTS[song.category].className, UI_STYLES.songTitleBold)}>{song.title}</h2>
                {(song.channel || song.viewCount !== undefined) && (
                  <div className={UI_STYLES.cardVideoMeta}>
                    {song.channel && <VideoChannel channel={song.channel} />}
                    {song.viewCount !== undefined && <VideoViews viewCount={song.viewCount} />}
                  </div>
                )}
                {song.comment && <SongComment text={headOfComment(song.comment)} className={UI_STYLES.cardComment} />}
              </Link>
            </div>
            {/* 下の段。左端に #中毒ポイント、右に投稿者名とボタン群（動画の投稿者名と再生回数は曲名のすぐ下、その下にひとこと）。投稿者ページとマイページでは投稿者名を出さない */}
            <div className={UI_STYLES.songFooter}>
              <Link href={`/songs/${song.id}`} data-song-link data-tip={RANKING_TEXT.detailTip} className={cn(UI_STYLES.songFooterOshi, !hideByline && UI_STYLES.songFooterOshiWithByline)}>
                <ul className={UI_STYLES.oshiList} aria-label={RANKING_TEXT.oshiListLabel}>
                  {OSHI_POINTS.filter((point) =>
                    song.oshiPoints.includes(point.id),
                  ).map((point) => (
                    <li key={point.id}>
                      <span className={cn(UI_STYLES.oshiTag, CATEGORY_FONTS[song.category].className, UI_STYLES.oshiTagThin, UI_STYLES.oshiTagGray)}>#{point.label}</span>
                    </li>
                  ))}
                  {song.isSensitive && (
                    <li className={UI_STYLES.sensitiveTagGap}>
                      <span className={cn(UI_STYLES.oshiTag, CATEGORY_FONTS[song.category].className, UI_STYLES.oshiTagThin, UI_STYLES.sensitiveTag)}>{RANKING_TEXT.sensitiveTag}</span>
                    </li>
                  )}
                </ul>
              </Link>
              {!hideByline && (
                <p className={cn(UI_STYLES.byline, UI_STYLES.cardBylineWide)}>
                  <PosterLink
                    userId={song.postedById}
                    tip={RANKING_TEXT.posterTip}
                  >
                    <UserAvatar
                      name={song.postedBy}
                      iconUrl={song.postedByIconUrl}
                    />
                    {song.postedBy}
                  </PosterLink>
                </p>
              )}
              {actions}
            </div>
          </div>
        </CardContent>
      </SongCard>
    </FavoriteProvider>
  );
}

// ひとことの頭の部分。上限を超えた分は「...」にする（絵文字を途中で切らないよう、文字単位で数える）
function headOfComment(comment: string) {
  const chars = Array.from(comment);
  return chars.length > LIMITS.cardCommentLength
    ? `${chars.slice(0, LIMITS.cardCommentLength).join("")}...`
    : comment;
}
