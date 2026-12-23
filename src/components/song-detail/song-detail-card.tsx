import Link from "next/link";
import { UserAvatar } from "@/components/common/user-avatar";
import { SongThumbnailButton } from "@/components/ranking/song-thumbnail-button";
import { ActionButtons } from "@/components/song-detail/action-buttons";
import { Badge } from "@/components/ui/badge";
import { CATEGORIES, OSHI_POINTS, SONG_DETAIL } from "@/lib/constants";
import type { Song } from "@/lib/songs";
import { UI_STYLES } from "@/lib/ui-styles";
import { userPath } from "@/lib/user-path";

// 投稿詳細の白い枠（部門・推しポイント・曲名・サムネイル・投稿者・推し文・操作ボタン）
export function SongDetailCard({ song }: { song: Song }) {
  const category = CATEGORIES.find((c) => c.id === song.category);
  return (
    <section className={UI_STYLES.detailCard}>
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
              <Badge variant="secondary" className={UI_STYLES.badge}>
                {p.label}
              </Badge>
            </li>
          ))}
        </ul>
      </div>
      <h1 className={UI_STYLES.detailTitle}>{song.title}</h1>
      <SongThumbnailButton queue={[song]} index={0} className={UI_STYLES.thumbDetail} />
      <div className={UI_STYLES.detailByRow}>
        <p className={UI_STYLES.byline}>
          {SONG_DETAIL.by}{" "}
          <Link href={userPath(song.postedBy)} className={UI_STYLES.userLink}>
            <UserAvatar name={song.postedBy} iconUrl={song.postedByIconUrl} />
            {song.postedBy}
          </Link>
        </p>
        <p className={UI_STYLES.votes}>{song.votes}票</p>
      </div>
      {song.comment && <p className={UI_STYLES.detailComment}>{song.comment}</p>}
      <ActionButtons song={song} />
    </section>
  );
}
