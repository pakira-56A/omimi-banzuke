import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

type Props = {
  keyword: string;
  remaining: number;
  onKeywordChange: (value: string) => void;
  onSearch: () => void;
};

export function SearchForm({ keyword, remaining, onKeywordChange, onSearch }: Props) {
  const canSearch = keyword.trim() !== "" && remaining > 0;
  return (
    <div className="space-y-4">
      <Input
        aria-label="曲名・歌手名"
        value={keyword}
        placeholder="曲名・歌手名"
        onChange={(event) => onKeywordChange(event.target.value)}
        className={cn(UI_STYLES.textInput, "h-11")}
      />
      <Button className={cn(UI_STYLES.primaryButton, UI_STYLES.searchButton, "min-h-11 px-6")} disabled={!canSearch} onClick={onSearch}>
        検索（残り{remaining}回）
      </Button>
      {remaining === 0 ? (
        <p className="text-sm text-destructive">今日の探せる回数を使い切った。下の「URLを貼る」なら、回数に関係なく投稿できる。</p>
      ) : null}
    </div>
  );
}
