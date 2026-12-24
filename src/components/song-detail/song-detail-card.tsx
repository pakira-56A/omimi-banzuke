import { UserAvatar } from "@/components/common/user-avatar";
import { FavoriteCount } from "@/components/ranking/favorite-count";
import { FavoriteProvider } from "@/components/ranking/favorite-provider";
import { XShareButton } from "@/components/ranking/x-share-button";
import { SongThumbnailButton } from "@/components/ranking/song-thumbnail-button";
import { DetailCardFrame } from "@/components/song-detail/detail-card-frame";
import { ActionButtons } from "@/components/song-detail/action-buttons";
import { CATEGORIES, OSHI_POINTS, SONG_DETAIL } from "@/lib/constants";
import type { Song } from "@/lib/songs";
import { UI_STYLES } from "@/lib/ui-styles";
import { buildXShareUrl } from "@/lib/x-share";
import { PosterLink } from "@/components/common/poster-link";

// 投稿詳細の白い枠（部門・中毒ポイント・曲名・サムネイル・投稿者・ひとこと・操作ボタン）
export function SongDetailCard({ song }: { song: Song }) {
  const category = CATEGORIES.find((c) => c.id === song.category);
  return (
    <FavoriteProvider song={{ id: song.id, isFavorite: song.isFavorite, favoriteCount: song.favoriteCount }}>
      <DetailCardFrame songId={song.id}>
        <div className={UI_STYLES.detailBadgeRow}>
          {category && (
            <span className={UI_STYLES.detailCategoryBadge}>
              {category.emoji}
              {category.label}
            </span>
          )}
          <ul className={UI_STYLES.oshiList} aria-label={SONG_DETAIL.oshiPointsLabel}>
            {OSHI_POINTS.filter((p) => song.oshiPoints.includes(p.id)).map((p) => (
              <li key={p.id}>
                <span className={UI_STYLES.oshiTag}>#{p.label}</span>
              </li>
            ))}
          </ul>
        </div>
        <h1 className={UI_STYLES.detailTitle}>{song.title}</h1>
        <SongThumbnailButton queue={[song]} index={0} className={UI_STYLES.thumbDetail} />
        <div className={UI_STYLES.detailByRow}>
          <p className={UI_STYLES.byline}>
            {SONG_DETAIL.by}{" "}
            <PosterLink userId={song.postedById}>
              <UserAvatar name={song.postedBy} iconUrl={song.postedByIconUrl} />
              {song.postedBy}
            </PosterLink>
          </p>
          <div className={UI_STYLES.detailCountRow}>
            <FavoriteCount />
            <XShareButton href={buildXShareUrl(song.title, song.id)} />
          </div>
        </div>
        {song.comment && <p className={`${UI_STYLES.detailComment} break-words`}>{song.comment}</p>}
        <ActionButtons song={song} />
      </DetailCardFrame>
    </FavoriteProvider>
  );
}
