import { EmptyAction } from "@/components/ranking/empty-action";
import { SongRow } from "@/components/ranking/song-row";
import { RANKING_TEXT } from "@/lib/constants";
import type { RowVariant, Song } from "@/lib/songs";
import { UI_STYLES } from "@/lib/ui-styles";

export function RankingList({ songs, variant = "ranking", showRank = true }: { songs: Song[]; variant?: RowVariant; showRank?: boolean }) {
  if (songs.length === 0) {
    return (
      <div className="py-8 text-center">
        <p className={UI_STYLES.emptyMessage}>{RANKING_TEXT.empty}</p>
        <EmptyAction />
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
