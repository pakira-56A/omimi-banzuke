import { Button } from "@/components/ui/button";
import { RequiredMark } from "@/components/post/required-mark";
import { Input } from "@/components/ui/input";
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
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="min-w-0 flex-1 space-y-1">
          <label htmlFor="artist" className={UI_STYLES.formLabel}>
            アーティスト名
            <RequiredMark />
          </label>
          <Input
            id="artist"
            value={artist}
            placeholder="例：ねむり電波塔"
            onChange={(event) => onArtistChange(event.target.value)}
            className={cn(UI_STYLES.textInput, "h-11")}
          />
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <label htmlFor="song" className={UI_STYLES.formLabel}>
            曲名
            <RequiredMark />
          </label>
          <Input
            id="song"
            value={song}
            placeholder="例：夜更けのスープ"
            onChange={(event) => onSongChange(event.target.value)}
            className={cn(UI_STYLES.textInput, "h-11")}
          />
        </div>
      </div>
      <Button className={cn(UI_STYLES.primaryButton, UI_STYLES.searchButton, "min-h-11 px-6")} disabled={!canSearch} onClick={onSearch}>
        検索（残り{remaining}回）
      </Button>
      {remaining === 0 ? (
        <p className="text-sm text-destructive">今日の探せる回数を使い切った。下の「URLを貼る」なら、回数に関係なく投稿できる。</p>
      ) : null}
    </div>
  );
}
