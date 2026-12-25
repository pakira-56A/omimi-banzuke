"use client";

import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from "react";
import { INITIAL_PLAYER_STATE, playerReducer, type PlayerState } from "@/components/player/player-state";
import type { Song } from "@/lib/songs";

type PlayerContextValue = PlayerState & {
  current: Song | null;
  // 前（次）の曲があるか。無ければ「前へ」「次へ」を押せなくする
  canPrev: boolean;
  canNext: boolean;
  start: (queue: Song[]) => void;
  playFrom: (queue: Song[], index: number) => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  stop: () => void;
  // 消した曲を並びから外す
  remove: (songId: string) => void;
  // YouTube のプレーヤーから届く知らせ（小窓だけが呼ぶ）
  reportPlayed: () => void;
  reportPaused: () => void;
  reportEnded: (loadId: number) => void;
  reportFailed: (loadId: number) => void;
  reportVolume: (volume: number, muted: boolean) => void;
  // モーダルが開いた・閉じた（PauseWhileModalOpen だけが呼ぶ）
  reportModalOpened: () => void;
  reportModalClosed: () => void;
};

const PlayerContext = createContext<PlayerContextValue | null>(null);

// 再生状態をアプリ全体で持つ。layout に置くので、ページを移っても消えへん。
export function PlayerProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(playerReducer, INITIAL_PLAYER_STATE);

  const actions = useMemo(
    () => ({
      start: (queue: Song[]) => dispatch({ type: "start", queue }),
      playFrom: (queue: Song[], index: number) => dispatch({ type: "playFrom", queue, index }),
      toggle: () => dispatch({ type: "toggle" }),
      next: () => dispatch({ type: "next" }),
      prev: () => dispatch({ type: "prev" }),
      setVolume: (volume: number) => dispatch({ type: "setVolume", volume }),
      toggleMute: () => dispatch({ type: "toggleMute" }),
      stop: () => dispatch({ type: "stop" }),
      remove: (songId: string) => dispatch({ type: "remove", songId }),
      reportPlayed: () => dispatch({ type: "played" }),
      reportPaused: () => dispatch({ type: "paused" }),
      reportEnded: (loadId: number) => dispatch({ type: "ended", loadId }),
      reportFailed: (loadId: number) => dispatch({ type: "failed", loadId }),
      reportVolume: (volume: number, muted: boolean) => dispatch({ type: "volumeObserved", volume, muted }),
      reportModalOpened: () => dispatch({ type: "modalOpened" }),
      reportModalClosed: () => dispatch({ type: "modalClosed" }),
    }),
    [],
  );

  const value = useMemo<PlayerContextValue>(
    () => ({
      ...state,
      current: state.queue[state.index] ?? null,
      canPrev: state.index > 0,
      canNext: state.index < state.queue.length - 1,
      ...actions,
    }),
    [state, actions],
  );

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer(): PlayerContextValue {
  const value = useContext(PlayerContext);
  if (!value) throw new Error("usePlayer は PlayerProvider の中で使う");
  return value;
}

// モーダルが開いている間、再生を止める印。モーダルの中身（開いている間だけ描かれる所）に置く。
// モーダルの幕が YouTube のプレーヤーに重なるため（規約「重ねない」）。PlayerProvider の外では何もしない
export function PauseWhileModalOpen() {
  const value = useContext(PlayerContext);
  const opened = value?.reportModalOpened;
  const closed = value?.reportModalClosed;
  useEffect(() => {
    opened?.();
    return () => closed?.();
  }, [opened, closed]);
  return null;
}
