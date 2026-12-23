import Link from "next/link";
import { UserAvatar } from "@/components/common/user-avatar";
import { FavoriteCount } from "@/components/ranking/favorite-count";
import { SongThumbnailButton } from "@/components/ranking/song-thumbnail-button";
import { SongActions } from "@/components/ranking/song-actions";
import { SongCard } from "@/components/ranking/song-card";
import { CardContent } from "@/components/ui/card";
import { OSHI_POINTS, RANKING_TEXT } from "@/lib/constants";
import { userPath } from "@/lib/user-path";
import type { RowVariant, Song } from "@/lib/songs";
import { UI_STYLES } from "@/lib/ui-styles";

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
    <SongCard songId={song.id}>
      <CardContent className="flex flex-wrap items-start gap-x-3 gap-y-2 sm:flex-nowrap">
        {showRank && (
          <div className={UI_STYLES.rankColumn}>
            <span className={UI_STYLES.rankNumber}>
              {rank}
              <span className="text-sm">{RANKING_TEXT.rankSuffix}</span>
            </span>
            <FavoriteCount count={song.favoriteCount} />
          </div>
        )}
        <SongThumbnailButton queue={queue} index={rank - 1} />
        <div className="order-4 min-w-0 basis-full space-y-1.5 sm:order-none sm:basis-0 sm:flex-1">
          <h2 className={UI_STYLES.songTitle}>
            <Link
              href={`/songs/${song.id}`}
              className={UI_STYLES.songTitleLink}
            >
              {song.title}
            </Link>
          </h2>
          <div className={UI_STYLES.bylineRow}>
            <ul className={UI_STYLES.oshiList} aria-label={RANKING_TEXT.oshiListLabel}>
              {OSHI_POINTS.filter((point) =>
                song.oshiPoints.includes(point.id),
              ).map((point) => (
                <li key={point.id}>
                  <span className={UI_STYLES.oshiTag}>#{point.label}</span>
                </li>
              ))}
            </ul>
            {hideByline && actions}
          </div>
          {!hideByline && (
            <div className={UI_STYLES.songFooter}>
              <p className={UI_STYLES.byline}>
                by{" "}
                <Link
                  href={userPath(song.postedBy)}
                  className={UI_STYLES.userLink}
                >
                  <UserAvatar
                    name={song.postedBy}
                    iconUrl={song.postedByIconUrl}
                  />
                  {song.postedBy}
                </Link>
              </p>
              {actions}
            </div>
          )}
        </div>
      </CardContent>
    </SongCard>
  );
}
