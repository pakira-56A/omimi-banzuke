import Link from "next/link";
import { EmptyAction } from "@/components/ranking/empty-action";
import { SongRow } from "@/components/ranking/song-row";
import { RANKING_TEXT } from "@/lib/constants";
import { displayRanks } from "@/lib/ranking";
import type { RowVariant, Song } from "@/lib/songs";
import { UI_STYLES } from "@/lib/ui-styles";

export function RankingList({ songs, variant = "ranking", showRank = true }: { songs: Song[]; variant?: RowVariant; showRank?: boolean }) {
  if (songs.length === 0) {
    return (
      <div className="py-8 text-center">
        <p className={UI_STYLES.emptyMessage}>{RANKING_TEXT.empty}</p>
        {/* お気に入りが空のときは、投稿やなく曲探しへ誘う（ホームへのボタン） */}
        {variant === "favorites" ? (
          <Link href="/" className={UI_STYLES.newPostButton}>
            {RANKING_TEXT.findSongs}
          </Link>
        ) : (
          <EmptyAction />
        )}
      </div>
    );
  }

  // 同じお気に入り数の曲は同じ順位で出す（順位を出さない一覧では使わない）
  const ranks = showRank ? displayRanks(songs) : [];

  return (
    <ol className="space-y-2">
      {songs.map((song, index) => (
        <li key={song.id}>
          <SongRow rank={index + 1} rankLabel={ranks[index]} queue={songs} variant={variant} showRank={showRank} />
        </li>
      ))}
    </ol>
  );
}
