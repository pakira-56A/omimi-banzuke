"use client";

import { createContext, useContext, useMemo, useReducer, type ReactNode } from "react";
import { INITIAL_PLAYER_STATE, playerReducer, type PlayerState } from "@/components/player/player-state";
import type { Song } from "@/lib/songs";

type PlayerContextValue = PlayerState & {
  current: Song | null;
  start: (queue: Song[]) => void;
  playFrom: (queue: Song[], index: number) => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  setVolume: (volume: number) => void;
  stop: () => void;
  // YouTube のプレーヤーから届く知らせ（小窓だけが呼ぶ）
  reportPlayed: () => void;
  reportPaused: () => void;
  reportEnded: (loadId: number) => void;
  reportFailed: (loadId: number) => void;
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
      stop: () => dispatch({ type: "stop" }),
      reportPlayed: () => dispatch({ type: "played" }),
      reportPaused: () => dispatch({ type: "paused" }),
      reportEnded: (loadId: number) => dispatch({ type: "ended", loadId }),
      reportFailed: (loadId: number) => dispatch({ type: "failed", loadId }),
    }),
    [],
  );

  const value = useMemo<PlayerContextValue>(() => ({ ...state, current: state.queue[state.index] ?? null, ...actions }), [state, actions]);

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer(): PlayerContextValue {
  const value = useContext(PlayerContext);
  if (!value) throw new Error("usePlayer は PlayerProvider の中で使う");
  return value;
}
