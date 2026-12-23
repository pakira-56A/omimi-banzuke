import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

type Props = {
  keyword: string;
  remaining: number;
  notFound: boolean;
  onKeywordChange: (value: string) => void;
  onSearch: () => void;
};

export function SearchForm({ keyword, remaining, notFound, onKeywordChange, onSearch }: Props) {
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
      <div className="relative">
        {remaining === 0 ? (
          <p role="alert" className={cn(UI_STYLES.bubbleError, "-top-14")}>
            今日の探せる回数を使い切ったよ。
            <br />
            URLを貼る方法なら投稿できるよ
          </p>
        ) : notFound ? (
          <p role="status" className={cn(UI_STYLES.bubble, "-top-14")}>
            再生回数300万回以下では見つからなかった。
            <br />
            隣のURL指定する方法でも投稿できるよ
          </p>
        ) : null}
        <Button className={cn(UI_STYLES.primaryButton, UI_STYLES.searchButton, "min-h-11 px-6")} disabled={!canSearch} onClick={onSearch}>
          探す（残り{remaining}回）
        </Button>
      </div>
    </div>
  );
}
