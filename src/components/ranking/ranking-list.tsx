import Link from "next/link";
import { SongRow } from "@/components/ranking/song-row";
import { UI_STYLES } from "@/lib/ui-styles";
import type { RowVariant, Song } from "@/lib/songs";

export function RankingList({ songs, variant = "ranking", showRank = true }: { songs: Song[]; variant?: RowVariant; showRank?: boolean }) {
  if (songs.length === 0) {
    return (
      <div className="py-8 text-center">
        <p className="text-muted-foreground">当てはまる曲はまだないで</p>
        {(variant === "user" || variant === "mine") && (
          <Link href="/post/create" className={UI_STYLES.newPostButton}>
            曲を投稿する
          </Link>
        )}
      </div>
    );
  }

  return (
    <ol className="space-y-2">
      {songs.map((song, index) => (
        <li key={song.id}>
          <SongRow rank={index + 1} queue={songs} variant={variant} showRank={showRank} />
        </li>
      ))}
    </ol>
  );
}
