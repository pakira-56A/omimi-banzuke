import { FavoriteButton } from "@/components/ranking/favorite-button";
import { FavoriteGate } from "@/components/ranking/favorite-gate";
import { XShareButton } from "@/components/ranking/x-share-button";
import { EditLink } from "@/components/song-detail/owner-buttons";
import type { RowVariant, Song } from "@/lib/songs";
import { UI_STYLES } from "@/lib/ui-styles";
import { buildXShareUrl } from "@/lib/x-share";

// 曲カードの右下のボタン群（Xシェア・お気に入り・編集。画面の種類ごとに出すものが変わる。削除は一覧に出さない）
export function SongActions({ song, variant }: { song: Song; variant: RowVariant }) {
  const isRanking = variant === "ranking";
  return (
    <div className={UI_STYLES.songActions}>
      <XShareButton href={buildXShareUrl(song.title, song.id)} />
      {(isRanking || variant === "user") && (
        <FavoriteGate postedById={song.postedById}>
          <FavoriteButton className={isRanking ? UI_STYLES.favoriteButton : UI_STYLES.songFavoriteButton} />
        </FavoriteGate>
      )}
      {variant === "favorites" && <FavoriteButton className={UI_STYLES.songActionButton} />}
      {variant === "mine" && <EditLink songId={song.id} />}
    </div>
  );
}
