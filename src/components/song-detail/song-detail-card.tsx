import { CategoryIcon } from "@/components/common/category-icon";
import { CategoryName } from "@/components/common/category-name";
import { SongComment } from "@/components/common/song-comment";
import { VideoChannel, VideoViews } from "@/components/common/video-meta";
import { UserAvatar } from "@/components/common/user-avatar";
import { FavoriteCount } from "@/components/ranking/favorite-count";
import { FavoriteProvider } from "@/components/ranking/favorite-provider";
import { SongThumbnailButton } from "@/components/ranking/song-thumbnail-button";
import { DetailCardFrame } from "@/components/song-detail/detail-card-frame";
import { ActionButtons } from "@/components/song-detail/action-buttons";
import { ReportButton } from "@/components/song-detail/report-button";
import { CATEGORIES, CATEGORY_FONTS, OSHI_POINTS, RANKING_TEXT, SONG_DETAIL } from "@/lib/constants";
import type { Song } from "@/lib/songs";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";
import { PosterLink } from "@/components/common/poster-link";

// 投稿詳細の白い枠（部門・中毒ポイント・お気に入り数・サムネイル・曲名・動画の投稿者名と再生回数・ひとこと・投稿者・操作ボタン・通報ボタン）。
// reported は、ログイン中の本人がこの投稿をもう通報しているか
export function SongDetailCard({ song, reported }: { song: Song; reported: boolean }) {
  const category = CATEGORIES.find((c) => c.id === song.category);
  return (
    <FavoriteProvider song={{ id: song.id, isFavorite: song.isFavorite, favoriteCount: song.favoriteCount }}>
      <DetailCardFrame songId={song.id}>
        <div className={UI_STYLES.detailBadgeRow}>
          {category && (
            <span className={UI_STYLES.detailCategoryBadge}>
              <CategoryIcon id={category.id} />
              <CategoryName category={category} />
            </span>
          )}
          {/* 中身が無いときは出さない（スマホで空の2段目ができるのを防ぐ） */}
          {(song.isSensitive || song.oshiPoints.length > 0) && (
            <ul className={cn(UI_STYLES.oshiList, UI_STYLES.detailOshiList)} aria-label={SONG_DETAIL.oshiPointsLabel}>
              {/* 「#センシティブ」は列の先頭。書体と間隔は中毒ポイントと同じで、色だけ赤 */}
              {song.isSensitive && (
                <li>
                  <span className={cn(UI_STYLES.oshiTag, CATEGORY_FONTS[song.category].className, UI_STYLES.oshiTagThin, UI_STYLES.sensitiveTag)}>{RANKING_TEXT.sensitiveTag}</span>
                </li>
              )}
              {OSHI_POINTS.filter((p) => song.oshiPoints.includes(p.id)).map((p) => (
                <li key={p.id}>
                  <span className={cn(UI_STYLES.oshiTag, CATEGORY_FONTS[song.category].className, UI_STYLES.oshiTagThin)}>#{p.label}</span>
                </li>
              ))}
            </ul>
          )}
          <FavoriteCount inline />
        </div>
        <div className={UI_STYLES.detailLead}>
          <SongThumbnailButton queue={[song]} index={0} className={UI_STYLES.thumbDetail} />
          {(song.channel || song.viewCount !== undefined) && (
            <div className={UI_STYLES.detailVideoMeta}>
              {song.channel && <VideoChannel channel={song.channel} />}
              {song.viewCount !== undefined && <VideoViews viewCount={song.viewCount} />}
            </div>
          )}
        </div>
        <h1 className={cn(UI_STYLES.detailTitle, CATEGORY_FONTS[song.category].className)}>{song.title}</h1>
        {song.comment && <SongComment text={song.comment} className={UI_STYLES.detailComment} />}
        <div className={UI_STYLES.detailByRow}>
          <p className={cn(UI_STYLES.byline, UI_STYLES.cardBylineWide)}>
            <PosterLink userId={song.postedById}>
              <UserAvatar name={song.postedBy} iconUrl={song.postedByIconUrl} />
              {song.postedBy}
            </PosterLink>
          </p>
          <ActionButtons song={song} />
        </div>
        <ReportButton songId={song.id} postedById={song.postedById} reported={reported} />
      </DetailCardFrame>
    </FavoriteProvider>
  );
}
