"use client";

import { useRouter } from "next/navigation";
import { createContext, use, useSyncExternalStore, type ReactNode } from "react";
import { toast } from "sonner";
import { getPressedFavorite, pressFavorite, subscribeFavorites } from "@/components/ranking/favorite-store";
import type { Song } from "@/lib/songs";

type FavoriteState = { isFavorite: boolean; count: number; toggle: () => void };

const FavoriteContext = createContext<FavoriteState | null>(null);

// 1曲分のお気に入りの状態。ハートのボタンと人気数が同じ値を見るように、曲のカード全体を包む
export function FavoriteProvider({ song, children }: { song: Pick<Song, "id" | "isFavorite" | "favoriteCount">; children: ReactNode }) {
  const router = useRouter();
  // 押した直後は保存を待たずに見た目を変える
  const pressed = useSyncExternalStore(subscribeFavorites, () => getPressedFavorite(song.id), () => undefined);
  const isFavorite = pressed ?? song.isFavorite;

  // startTransition で包まない。包むと、保存が終わるまで画面の移動まで待たされる
  const toggle = () => {
    void pressFavorite(song.id, !isFavorite, (message) => {
      toast.error(message);
      // 保存はできて返事だけ届かなかった場合もあるので、本当の状態を取り直す。
      // 通信が切れたまま取り直すと、Next.js がページごと読み込み直して「接続できません」の画面になるので、先につながるか確かめる
      fetch("/icon.png", { method: "HEAD", cache: "no-store" }).then(() => router.refresh(), () => {});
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
