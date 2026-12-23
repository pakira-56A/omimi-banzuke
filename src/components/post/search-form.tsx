import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LIMITS } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

type Props = {
  artist: string;
  song: string;
  remaining: number;
  onArtistChange: (value: string) => void;
  onSongChange: (value: string) => void;
  onSearch: () => void;
};

export function SearchForm({ artist, song, remaining, onArtistChange, onSongChange, onSearch }: Props) {
  const canSearch = artist.trim() !== "" && song.trim() !== "" && remaining > 0;
  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <label htmlFor="artist" className={UI_STYLES.formLabel}>
          アーティスト名
        </label>
        <Input id="artist" value={artist} onChange={(event) => onArtistChange(event.target.value)} className={cn(UI_STYLES.textInput, "h-11")} />
      </div>
      <div className="space-y-1">
        <label htmlFor="song" className={UI_STYLES.formLabel}>
          曲名
        </label>
        <Input id="song" value={song} onChange={(event) => onSongChange(event.target.value)} className={cn(UI_STYLES.textInput, "h-11")} />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Button variant="outline" className={cn(UI_STYLES.searchButton, "min-h-11 px-6")} disabled={!canSearch} onClick={onSearch}>
          YouTube で探す
        </Button>
        <p className={cn(UI_STYLES.counter, "tabular-nums")} aria-live="polite">
          今日はあと{remaining}回探せる（1日{LIMITS.searchesPerUserPerDay}回まで）
        </p>
      </div>
      {remaining === 0 ? (
        <p className="text-sm text-destructive">今日の探せる回数を使い切った。下の「URLを貼る」なら、回数に関係なく投稿できる。</p>
      ) : null}
    </div>
  );
}
