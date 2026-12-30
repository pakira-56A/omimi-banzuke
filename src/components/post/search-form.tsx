"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ClearableInput } from "@/components/post/clearable-input";
import { LIMITS, POST_FORM } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

type Props = {
  keyword: string;
  // 今日の残りの回数。未ログインなら null
  remaining: number | null;
  notFound: boolean;
  searching: boolean;
  onKeywordChange: (value: string) => void;
  onSearch: () => void;
  // × を押したとき（入力・検索結果・選んだ動画を消して、最初の状態に戻す）
  onClear: () => void;
  // 「探す」の左に並べるボタン（検索結果を開き直すボタン）
  beforeSearch?: React.ReactNode;
};

export function SearchForm({ keyword, remaining, notFound, searching, onKeywordChange, onSearch, onClear, beforeSearch }: Props) {
  const usedUp = remaining !== null && remaining <= 0;
  const canSearch = keyword.trim() !== "" && !usedUp && !searching;
  // 入力欄にフォーカスがある間だけ、案内の吹き出しを出す（エラー → 見つからなかった → 案内 の順に1つだけ）
  const [focused, setFocused] = useState(false);
  return (
    <div className="relative space-y-4">
      {usedUp ? (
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
      ) : focused ? (
        <p role="status" className={cn(UI_STYLES.bubble, "-top-14")}>
          {POST_FORM.searchHint}
        </p>
      ) : null}
      <ClearableInput
        aria-label={POST_FORM.searchPlaceholder}
        value={keyword}
        placeholder={POST_FORM.searchPlaceholder}
        maxLength={LIMITS.searchKeywordMaxLength}
        onChange={(event) => onKeywordChange(event.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        clearLabel={POST_FORM.searchClear}
        onClear={onClear}
      />
      {/* 「探す」は枠の右端に置く。検索結果を開き直すボタンは、その左。PC の2列でも1行に収まるよう、この行だけ左右の余白を詰めて折り返さない */}
      <div className="flex items-center justify-end gap-2 [&>button]:whitespace-nowrap sm:[&>button]:px-3">
        {beforeSearch}
        <Button className={cn(UI_STYLES.primaryButton, UI_STYLES.primaryButtonSize)} disabled={!canSearch} onClick={onSearch}>
          {searching ? POST_FORM.searching : remaining === null ? POST_FORM.searchLogin : POST_FORM.searchButton(remaining)}
        </Button>
      </div>
    </div>
  );
}
