"use client";

import { HeartbeatIcon, HeartBreakIcon, HeartIcon } from "@phosphor-icons/react/ssr";
import { HoverIconSwap } from "@/components/common/hover-icon-swap";
import { useFavorite } from "@/components/ranking/favorite-provider";
import { SONG_ROW_ACTIONS } from "@/lib/constants";

// ハートのボタン（一覧・お気に入り・曲のページで共通）。見た目は className で渡す
export function FavoriteButton({ className }: { className: string }) {
  const { isFavorite, toggle } = useFavorite();
  return (
    <button
      type="button"
      aria-label={isFavorite ? SONG_ROW_ACTIONS.unfavorite : SONG_ROW_ACTIONS.favorite}
      className={className}
      onClick={toggle}
    >
      {isFavorite ? (
        <HoverIconSwap before={HeartbeatIcon} after={HeartBreakIcon} />
      ) : (
        <HoverIconSwap before={HeartIcon} after={HeartbeatIcon} beforeWeight="regular" />
      )}
    </button>
  );
}
