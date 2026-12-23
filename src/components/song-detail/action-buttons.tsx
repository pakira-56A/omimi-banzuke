import { HeartIcon, HeartbeatIcon } from "@phosphor-icons/react/ssr";
import { ThumbsUp } from "lucide-react";
import { XShareButton } from "@/components/ranking/x-share-button";
import { SONG_DETAIL } from "@/lib/constants";
import type { Song } from "@/lib/songs";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

// お気に入り・Xシェア・投票の3つ横並び。お気に入りと投票はモックなので押しても何も起きない
export function ActionButtons({ song }: { song: Song }) {
  return (
    <div className={UI_STYLES.detailActions}>
      <button
        type="button"
        aria-label={SONG_DETAIL.favoriteLabel}
        className={cn(
          UI_STYLES.detailActionBase,
          UI_STYLES.detailActionFavorite,
        )}
      >
        <HeartIcon
          weight="fill"
          className={`${UI_STYLES.detailActionIcon} group-hover:hidden`}
          aria-hidden
        />
        <HeartbeatIcon
          weight="fill"
          className={`${UI_STYLES.detailActionIcon} hidden group-hover:block`}
          aria-hidden
        />
        {SONG_DETAIL.favorite}
      </button>
      <XShareButton title={song.title} songId={song.id} detail />
      <button
        type="button"
        aria-label={SONG_DETAIL.voteLabel}
        className={cn(UI_STYLES.detailActionBase, UI_STYLES.detailActionVote)}
      >
        <ThumbsUp className={UI_STYLES.detailActionIcon} aria-hidden />
        {SONG_DETAIL.vote}
      </button>
    </div>
  );
}
