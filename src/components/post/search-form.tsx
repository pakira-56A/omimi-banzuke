import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LIMITS, POST_FORM } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

type Props = {
  keyword: string;
  remaining: number;
  notFound: boolean;
  searching: boolean;
  onKeywordChange: (value: string) => void;
  onSearch: () => void;
};

export function SearchForm({ keyword, remaining, notFound, searching, onKeywordChange, onSearch }: Props) {
  const canSearch = keyword.trim() !== "" && remaining > 0 && !searching;
  return (
    <div className="relative space-y-4">
      {remaining <= 0 ? (
        <p role="alert" className={cn(UI_STYLES.bubbleError, "-top-14")}>
          {POST_FORM.searchUsedUp[0]}
          <br />
          {POST_FORM.searchUsedUp[1]}
        </p>
      ) : notFound ? (
        <p role="status" className={cn(UI_STYLES.bubble, "-top-14")}>
          {POST_FORM.searchNotFound[0]}
          <br />
          {POST_FORM.searchNotFound[1]}
        </p>
      ) : null}
      <Input
        aria-label={POST_FORM.searchPlaceholder}
        value={keyword}
        placeholder={POST_FORM.searchPlaceholder}
        maxLength={LIMITS.searchKeywordMaxLength}
        onChange={(event) => onKeywordChange(event.target.value)}
        className={cn(UI_STYLES.textInput, "h-11")}
      />
      <div>
        <Button className={cn(UI_STYLES.primaryButton, UI_STYLES.searchButton, "min-h-11 px-6")} disabled={!canSearch} onClick={onSearch}>
          {searching ? POST_FORM.searching : POST_FORM.searchButton(remaining)}
        </Button>
      </div>
    </div>
  );
}
