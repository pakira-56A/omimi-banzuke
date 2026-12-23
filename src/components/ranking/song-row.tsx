import Link from "next/link";
import { UserAvatar } from "@/components/common/user-avatar";
import { FavoriteCount } from "@/components/ranking/favorite-count";
import { SongThumbnailButton } from "@/components/ranking/song-thumbnail-button";
import {
  HeartIcon,
  HeartbeatIcon,
  HeartBreakIcon,
  PencilSimpleIcon,
  PencilSimpleLineIcon,
  TrashIcon,
  TrashSimpleIcon,
} from "@phosphor-icons/react/ssr";
import { XShareButton } from "@/components/ranking/x-share-button";
import { SongCard } from "@/components/ranking/song-card";
import { CardContent } from "@/components/ui/card";
import {
  MOCK_FAVORITE_SONG_IDS,
  OSHI_POINTS,
  SONG_ROW_ACTIONS,
} from "@/lib/constants";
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
  const isRanking = variant === "ranking";
  const song = queue[rank - 1];
  const isFavorite = (MOCK_FAVORITE_SONG_IDS as readonly string[]).includes(
    song.id,
  );
  return (
    <SongCard songId={song.id}>
      <CardContent className="flex flex-wrap items-start gap-x-3 gap-y-2 sm:flex-nowrap">
        {isRanking && (
          <div className={UI_STYLES.rankColumn}>
            {showRank && (
              <span className={UI_STYLES.rankNumber}>
                {rank}
                <span className="text-sm">位</span>
              </span>
            )}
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
            <ul className={UI_STYLES.oshiList} aria-label="推しポイント">
              {OSHI_POINTS.filter((point) =>
                song.oshiPoints.includes(point.id),
              ).map((point) => (
                <li key={point.id}>
                  <span className={UI_STYLES.oshiTag}>#{point.label}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className={UI_STYLES.songFooter}>
            {variant !== "user" && variant !== "mine" && (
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
            )}
            <div className={UI_STYLES.songActions}>
              <XShareButton title={song.title} songId={song.id} />
              {(isRanking || variant === "user") && (
                <button
                  type="button"
                  aria-label={
                    isFavorite
                      ? SONG_ROW_ACTIONS.unfavorite
                      : SONG_ROW_ACTIONS.favorite
                  }
                  className={
                    isRanking
                      ? UI_STYLES.favoriteButton
                      : UI_STYLES.songFavoriteButton
                  }
                >
                  {isFavorite ? (
                    <>
                      <HeartbeatIcon
                        weight="fill"
                        className={UI_STYLES.iconBeforeHover}
                        aria-hidden
                      />
                      <HeartBreakIcon
                        weight="fill"
                        className={UI_STYLES.iconAfterHover}
                        aria-hidden
                      />
                    </>
                  ) : (
                    <>
                      <HeartIcon
                        weight="regular"
                        className={UI_STYLES.iconBeforeHover}
                        aria-hidden
                      />
                      <HeartbeatIcon
                        weight="fill"
                        className={UI_STYLES.iconAfterHover}
                        aria-hidden
                      />
                    </>
                  )}
                </button>
              )}
              {variant === "favorites" && (
                <button
                  type="button"
                  aria-label={SONG_ROW_ACTIONS.unfavorite}
                  className={UI_STYLES.songActionButton}
                >
                  <HeartbeatIcon
                    weight="fill"
                    className={UI_STYLES.iconBeforeHover}
                    aria-hidden
                  />
                  <HeartBreakIcon
                    weight="fill"
                    className={UI_STYLES.iconAfterHover}
                    aria-hidden
                  />
                </button>
              )}
              {variant === "mine" && (
                <>
                  <Link
                    href={`/post/edit?id=${song.id}`}
                    aria-label={SONG_ROW_ACTIONS.edit}
                    className={UI_STYLES.songEditButton}
                  >
                    <PencilSimpleIcon
                      weight="fill"
                      className={UI_STYLES.iconBeforeHover}
                      aria-hidden
                    />
                    <PencilSimpleLineIcon
                      weight="fill"
                      className={UI_STYLES.iconAfterHover}
                      aria-hidden
                    />
                  </Link>
                  <button
                    type="button"
                    aria-label={SONG_ROW_ACTIONS.remove}
                    className={UI_STYLES.songDeleteButton}
                  >
                    <TrashSimpleIcon
                      weight="fill"
                      className={UI_STYLES.iconBeforeHover}
                      aria-hidden
                    />
                    <TrashIcon
                      weight="fill"
                      className={UI_STYLES.iconAfterHover}
                      aria-hidden
                    />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </SongCard>
  );
}
