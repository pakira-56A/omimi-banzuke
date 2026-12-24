"use client";

import { createContext, startTransition, use, useOptimistic, useRef, type ReactNode } from "react";
import { toast } from "sonner";
import { setFavoriteAction } from "@/app/favorites/actions";
import { LIMITS } from "@/lib/constants";
import { orFailure } from "@/lib/post-result";
import type { Song } from "@/lib/songs";

type FavoriteState = { isFavorite: boolean; count: number; toggle: () => void };

const FavoriteContext = createContext<FavoriteState | null>(null);

// 1曲分のお気に入りの状態。ハートのボタンと人気数が同じ値を見るように、曲のカード全体を包む
export function FavoriteProvider({ song, children }: { song: Pick<Song, "id" | "isFavorite" | "favoriteCount">; children: ReactNode }) {
  // 押した直後は保存を待たずに見た目を変える。保存に失敗したら、自動で元の値に戻る
  const [isFavorite, setIsFavorite] = useOptimistic(song.isFavorite);
  // 最後に押された状態。送っている間だけ入る（null なら何も送っていない）
  const wanted = useRef<boolean | null>(null);

  // すぐに1回送る。送っている間に押された分は、最後の状態だけを少し待ってからまとめて送る
  const send = async () => {
    let sent: boolean | null = null;
    while (wanted.current !== null && wanted.current !== sent) {
      sent = wanted.current;
      const result = await orFailure(setFavoriteAction(song.id, sent));
      if (result.status === "error") {
        toast.error(result.message);
        break;
      }
      if (wanted.current !== sent) await new Promise((resolve) => setTimeout(resolve, LIMITS.favoriteResendMs));
    }
    wanted.current = null;
  };

  const toggle = () => {
    const next = !isFavorite;
    const sending = wanted.current !== null;
    wanted.current = next;
    startTransition(async () => {
      setIsFavorite(next);
      if (!sending) await send();
    });
  };

  const count = song.favoriteCount + Number(isFavorite) - Number(song.isFavorite);
  return <FavoriteContext value={{ isFavorite, count, toggle }}>{children}</FavoriteContext>;
}

export function useFavorite(): FavoriteState {
  const state = use(FavoriteContext);
  if (!state) throw new Error("FavoriteProvider の外では使えません");
  return state;
}
