"use client";

import { HeartbeatIcon, HeartBreakIcon, HeartIcon } from "@phosphor-icons/react/ssr";
import type { ReactNode } from "react";
import { HoverIconSwap } from "@/components/common/hover-icon-swap";
import { useFavorite } from "@/components/ranking/favorite-provider";
import { SONG_ROW_ACTIONS } from "@/lib/constants";

// ハートのボタン（一覧・お気に入り・曲のページで共通）。見た目は className、アイコンの右の文字は children で渡す
export function FavoriteButton({ className, detail = false, children }: { className: string; detail?: boolean; children?: ReactNode }) {
  const { isFavorite, toggle } = useFavorite();
  return (
    <button
      type="button"
      aria-label={isFavorite ? SONG_ROW_ACTIONS.unfavorite : SONG_ROW_ACTIONS.favorite}
      className={className}
      onClick={toggle}
    >
      {isFavorite ? (
        <HoverIconSwap before={HeartbeatIcon} after={HeartBreakIcon} detail={detail} />
      ) : (
        <HoverIconSwap before={HeartIcon} after={HeartbeatIcon} beforeWeight="regular" detail={detail} />
      )}
      {children}
    </button>
  );
}
