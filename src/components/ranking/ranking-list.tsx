import { SongRow } from "@/components/ranking/song-row";
import type { Song } from "@/lib/songs";

export function RankingList({ songs, showRank = true }: { songs: Song[]; showRank?: boolean }) {
  if (songs.length === 0) {
    return <p className="py-8 text-center text-muted-foreground">当てはまる曲はまだないで</p>;
  }

  return (
    <ol className="space-y-2">
      {songs.map((song, index) => (
        <li key={song.id}>
          <SongRow rank={index + 1} queue={songs} showRank={showRank} />
        </li>
      ))}
    </ol>
  );
}
