"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { Song } from "@/lib/songs";

type PlayerState = {
  queue: Song[];
  index: number;
  playing: boolean;
  volume: number; // 0〜100
};

type PlayerContextValue = PlayerState & {
  current: Song | null;
  start: (queue: Song[]) => void;
  playFrom: (queue: Song[], index: number) => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  setVolume: (volume: number) => void;
  stop: () => void;
};

const INITIAL: PlayerState = { queue: [], index: 0, playing: false, volume: 70 };

const PlayerContext = createContext<PlayerContextValue | null>(null);

// 再生状態をアプリ全体で持つ。layout に置くので、ページを移っても消えへん。
export function PlayerProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PlayerState>(INITIAL);

  const start = useCallback((queue: Song[]) => setState((prev) => ({ ...prev, queue, index: 0, playing: queue.length > 0 })), []);
  // 一覧の表示順のまま、index の曲から再生する（index より前の曲は末尾に回る）
  const playFrom = useCallback(
    (queue: Song[], index: number) => setState((prev) => ({ ...prev, queue: [...queue.slice(index), ...queue.slice(0, index)], index: 0, playing: queue.length > 0 })),
    [],
  );
  const toggle = useCallback(() => setState((prev) => ({ ...prev, playing: !prev.playing })), []);
  // 末尾で次へ→先頭、先頭で前へ→末尾
  const next = useCallback(() => setState((prev) => (prev.queue.length === 0 ? prev : { ...prev, index: (prev.index + 1) % prev.queue.length })), []);
  const prevSong = useCallback(() => setState((prev) => (prev.queue.length === 0 ? prev : { ...prev, index: (prev.index - 1 + prev.queue.length) % prev.queue.length })), []);
  const setVolume = useCallback((volume: number) => setState((prev) => ({ ...prev, volume })), []);
  const stop = useCallback(() => setState((prev) => ({ ...INITIAL, volume: prev.volume })), []);

  const value = useMemo<PlayerContextValue>(
    () => ({ ...state, current: state.queue[state.index] ?? null, start, playFrom, toggle, next, prev: prevSong, setVolume, stop }),
    [state, start, playFrom, toggle, next, prevSong, setVolume, stop],
  );

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer(): PlayerContextValue {
  const value = useContext(PlayerContext);
  if (!value) throw new Error("usePlayer は PlayerProvider の中で使う");
  return value;
}
