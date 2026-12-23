import { NewPostLink } from "@/components/post/new-post-link";
import { SongRow } from "@/components/ranking/song-row";
import { RANKING_TEXT } from "@/lib/constants";
import type { RowVariant, Song } from "@/lib/songs";

export function RankingList({ songs, variant = "ranking", showRank = true }: { songs: Song[]; variant?: RowVariant; showRank?: boolean }) {
  if (songs.length === 0) {
    return (
      <div className="py-8 text-center">
        <p className="text-muted-foreground">{RANKING_TEXT.empty}</p>
        {(variant === "user" || variant === "mine") && (
          <NewPostLink>{RANKING_TEXT.postFirst}</NewPostLink>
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
