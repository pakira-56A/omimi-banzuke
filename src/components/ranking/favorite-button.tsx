"use client";

import { HeartbeatIcon, HeartBreakIcon, HeartIcon } from "@phosphor-icons/react/ssr";
import { toast } from "sonner";
import { HoverIconSwap } from "@/components/common/hover-icon-swap";
import { useLoginState } from "@/components/layout/login-state";
import { useFavorite } from "@/components/ranking/favorite-provider";
import { LOGIN_REQUIRED_MESSAGE, SONG_ROW_ACTIONS } from "@/lib/constants";

// ハートのボタン（一覧・お気に入り・曲のページで共通）。見た目は className で渡す。
// 未ログインで押したら、登録はせずお知らせだけ出す（画面は移さない）。ログインの確かめ中は、押しても何もしない
export function FavoriteButton({ className }: { className: string }) {
  const { isFavorite, toggle } = useFavorite();
  const { loading, loggedIn } = useLoginState();
  const press = () => {
    if (loading) return;
    if (loggedIn) return toggle();
    // id を付けて、同じメッセージが2つ重ならないようにする
    toast.error(LOGIN_REQUIRED_MESSAGE, { id: LOGIN_REQUIRED_MESSAGE });
  };
  return (
    <button
      type="button"
      aria-label={isFavorite ? SONG_ROW_ACTIONS.unfavorite : SONG_ROW_ACTIONS.favorite}
      className={className}
      onClick={press}
    >
      {isFavorite ? (
        <HoverIconSwap before={HeartbeatIcon} after={HeartBreakIcon} />
      ) : (
        <HoverIconSwap before={HeartIcon} after={HeartbeatIcon} beforeWeight="regular" />
      )}
    </button>
  );
}
