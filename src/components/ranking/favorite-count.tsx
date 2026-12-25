"use client";

import { HeartIcon } from "@phosphor-icons/react/ssr";
import { useFavorite } from "@/components/ranking/favorite-provider";
import { UI_STYLES } from "@/lib/ui-styles";

// お気に入りされた数（紫のハート＋件数）。順位の基準になる数字。inline は曲のページ用（どの幅でも横並びで、行の右端に置く）
export function FavoriteCount({ inline = false }: { inline?: boolean }) {
  const { count } = useFavorite();
  return (
    <p className={inline ? UI_STYLES.favoriteCountInline : UI_STYLES.favoriteCount} aria-label={`お気に入り ${count}件`}>
      <HeartIcon weight="fill" className="size-4" aria-hidden />
      {count}
    </p>
  );
}
