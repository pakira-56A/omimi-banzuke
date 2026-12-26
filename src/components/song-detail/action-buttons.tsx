import { OwnerGate } from "@/components/layout/login-state";
import { FavoriteButton } from "@/components/ranking/favorite-button";
import { FavoriteGate } from "@/components/ranking/favorite-gate";
import { XShareButton } from "@/components/ranking/x-share-button";
import { OwnerButtons } from "@/components/song-detail/owner-buttons";
import type { Song } from "@/lib/songs";
import { UI_STYLES } from "@/lib/ui-styles";
import { buildXShareUrl } from "@/lib/x-share";

// 曲のページの右下のボタン群（一覧のカードと同じアイコンだけのボタン）。並びは一覧のカードと同じ（X シェア → お気に入り → 編集・削除）。
// お気に入りは「自分の投稿ではない」とき（未ログインでも出し、押すとログインのお知らせ）、編集・削除は「ログイン中かつ自分の投稿」のときだけ出す
export function ActionButtons({ song }: { song: Song }) {
  return (
    <div className={UI_STYLES.songActions}>
      <XShareButton href={buildXShareUrl(song.title, song.id)} />
      <FavoriteGate postedById={song.postedById}>
        <FavoriteButton className={UI_STYLES.songFavoriteButton} />
      </FavoriteGate>
      <OwnerGate postedById={song.postedById}>
        <OwnerButtons songId={song.id} songTitle={song.title} />
      </OwnerGate>
    </div>
  );
}
