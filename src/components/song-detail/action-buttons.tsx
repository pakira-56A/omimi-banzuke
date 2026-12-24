import { OwnerGate } from "@/components/layout/login-state";
import { FavoriteButton } from "@/components/ranking/favorite-button";
import { FavoriteGate } from "@/components/ranking/favorite-gate";
import { OwnerButtons } from "@/components/song-detail/owner-buttons";
import { SONG_DETAIL } from "@/lib/constants";
import type { Song } from "@/lib/songs";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

// お気に入りのボタン（横幅いっぱい）。一覧と同じく「ログイン中かつ自分の投稿ではない」ときだけ出す。
// 編集・削除は「ログイン中かつ自分の投稿」のときだけ出す
export function ActionButtons({ song }: { song: Song }) {
  return (
    <>
      <div className={UI_STYLES.detailFavoriteRow}>
        <FavoriteGate postedById={song.postedById}>
          <FavoriteButton className={cn(UI_STYLES.detailActionBase, UI_STYLES.detailActionFavorite)} detail>
            {SONG_DETAIL.favorite}
          </FavoriteButton>
        </FavoriteGate>
      </div>
      <OwnerGate postedById={song.postedById}>
        <OwnerButtons songId={song.id} songTitle={song.title} />
      </OwnerGate>
    </>
  );
}
