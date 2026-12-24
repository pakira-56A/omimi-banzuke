import { HeartIcon, HeartbeatIcon } from "@phosphor-icons/react/ssr";
import { HoverIconSwap } from "@/components/common/hover-icon-swap";
import { OwnerGate } from "@/components/layout/mock-auth";
import { FavoriteGate } from "@/components/ranking/favorite-gate";
import { OwnerButtons } from "@/components/song-detail/owner-buttons";
import { XShareButton } from "@/components/ranking/x-share-button";
import { SONG_DETAIL } from "@/lib/constants";
import type { Song } from "@/lib/songs";
import { UI_STYLES } from "@/lib/ui-styles";
import { buildXShareUrl } from "@/lib/x-share";
import { cn } from "@/lib/utils";

// お気に入り・Xシェアの横並び。お気に入りは一覧と同じく「ログイン中かつ自分の投稿ではない」ときだけ出す（モックなので押しても何も起きない）。
// 編集・削除は「ログイン中かつ自分の投稿」のときだけ出す
export function ActionButtons({ song }: { song: Song }) {
  return (
    <>
      <div className={UI_STYLES.detailActions}>
        <FavoriteGate postedBy={song.postedBy}>
          <button
            type="button"
            aria-label={SONG_DETAIL.favoriteLabel}
            className={cn(
              UI_STYLES.detailActionBase,
              UI_STYLES.detailActionFavorite,
            )}
          >
            <HoverIconSwap before={HeartIcon} after={HeartbeatIcon} detail />
            {SONG_DETAIL.favorite}
          </button>
        </FavoriteGate>
        <XShareButton href={buildXShareUrl(song.title, song.id)} detail />
      </div>
      <OwnerGate postedBy={song.postedBy}>
        <OwnerButtons songId={song.id} songTitle={song.title} />
      </OwnerGate>
    </>
  );
}
