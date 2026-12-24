import Link from "next/link";
import {
  HeartIcon,
  HeartbeatIcon,
  HeartBreakIcon,
  PencilSimpleIcon,
  PencilSimpleLineIcon,
} from "@phosphor-icons/react/ssr";
import { HoverIconSwap } from "@/components/common/hover-icon-swap";
import { FavoriteGate } from "@/components/ranking/favorite-gate";
import { XShareButton } from "@/components/ranking/x-share-button";
import { DeleteButton } from "@/components/song-detail/delete-button";
import { MOCK_FAVORITE_SONG_IDS, SONG_ROW_ACTIONS } from "@/lib/constants";
import type { RowVariant, Song } from "@/lib/songs";
import { UI_STYLES } from "@/lib/ui-styles";
import { buildXShareUrl } from "@/lib/x-share";

// 曲カードの右下のボタン群（Xシェア・お気に入り・編集・削除。画面の種類ごとに出すものが変わる）
export function SongActions({ song, variant }: { song: Song; variant: RowVariant }) {
  const isRanking = variant === "ranking";
  const isFavorite = (MOCK_FAVORITE_SONG_IDS as readonly string[]).includes(song.id);
  return (
    <div className={UI_STYLES.songActions}>
      <XShareButton href={buildXShareUrl(song.title, song.id)} />
      {(isRanking || variant === "user") && (
        <FavoriteGate postedBy={song.postedBy}>
          <button
            type="button"
            aria-label={isFavorite ? SONG_ROW_ACTIONS.unfavorite : SONG_ROW_ACTIONS.favorite}
            className={isRanking ? UI_STYLES.favoriteButton : UI_STYLES.songFavoriteButton}
          >
            {isFavorite ? (
              <HoverIconSwap before={HeartbeatIcon} after={HeartBreakIcon} />
            ) : (
              <HoverIconSwap before={HeartIcon} after={HeartbeatIcon} beforeWeight="regular" />
            )}
          </button>
        </FavoriteGate>
      )}
      {variant === "favorites" && (
        <button type="button" aria-label={SONG_ROW_ACTIONS.unfavorite} className={UI_STYLES.songActionButton}>
          <HoverIconSwap before={HeartbeatIcon} after={HeartBreakIcon} />
        </button>
      )}
      {variant === "mine" && (
        <>
          <Link href={`/post/edit?id=${song.id}`} aria-label={SONG_ROW_ACTIONS.edit} className={UI_STYLES.songEditButton}>
            <HoverIconSwap before={PencilSimpleIcon} after={PencilSimpleLineIcon} />
          </Link>
          <DeleteButton songTitle={song.title} iconOnly />
        </>
      )}
    </div>
  );
}
