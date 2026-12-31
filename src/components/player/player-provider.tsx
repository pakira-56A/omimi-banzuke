"use client";

import { createContext, useContext, useEffect, useMemo, useReducer, useRef, type ReactNode } from "react";
import { INITIAL_PLAYER_STATE, playerReducer, serializePlayer, type PlayerProgress, type PlayerState } from "@/components/player/player-state";
import { readSavedPlayer, writeSavedPlayer } from "@/components/player/player-storage";
import type { ListenCondition } from "@/lib/listen-filter";
import type { Song } from "@/lib/songs";

type PlayerContextValue = PlayerState & {
  current: Song | null;
  // 前（次）の曲があるか。無ければ「前へ」「次へ」を押せなくする
  canPrev: boolean;
  canNext: boolean;
  // condition は、並びを作った絞り込みの条件（絞り込みモーダルが渡す。再生リストの画面で見せる）
  start: (queue: Song[], condition?: ListenCondition) => void;
  playFrom: (queue: Song[], index: number) => void;
  // 並びだけ入れ替える（再生は始めない）
  load: (queue: Song[], condition?: ListenCondition) => void;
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
  // 今の再生位置と曲の長さ（秒）。ページを読み直しても続きから流せるように保存する
  reportProgress: (loadId: number, position: number, duration: number) => void;
  // モーダルが開いた・閉じた（PauseWhileModalOpen だけが呼ぶ）
  reportModalOpened: () => void;
  reportModalClosed: () => void;
};

const PlayerContext = createContext<PlayerContextValue | null>(null);

// 再生状態をアプリ全体で持つ。layout に置くので、ページを移っても消えへん。
// ログイン・ログアウトでページを読み直すときは、sessionStorage に置いた状態から続ける
export function PlayerProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(playerReducer, INITIAL_PLAYER_STATE);
  // いちばん新しい状態と、プレーヤーから読んだ再生位置（位置は 0.5 秒ごとに届くので、画面を描き直さないよう state に入れない）
  const latestState = useRef(state);
  const progress = useRef<PlayerProgress | null>(null);

  // 状態が変わるたびに保存する。終了したら保存を消す。
  // まだ何もしていない間（最初の状態のまま）は触らない（下の読み込みより先に、保存を消してしまわないように）
  useEffect(() => {
    latestState.current = state;
    if (state !== INITIAL_PLAYER_STATE) writeSavedPlayer(serializePlayer(state, progress.current));
  }, [state]);

  // 読み直す前の状態へ戻す。サーバーが描いた画面とずれないよう、画面が出たあとに読む
  useEffect(() => {
    const saved = readSavedPlayer();
    if (saved) dispatch({ type: "restore", saved });
  }, []);

  const actions = useMemo(
    () => ({
      start: (queue: Song[], condition?: ListenCondition) => dispatch({ type: "start", queue, condition }),
      playFrom: (queue: Song[], index: number) => dispatch({ type: "playFrom", queue, index }),
      load: (queue: Song[], condition?: ListenCondition) => dispatch({ type: "load", queue, condition }),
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
      reportProgress: (loadId: number, position: number, duration: number) => {
        const last = progress.current;
        if (last && last.loadId === loadId && last.position === position && last.duration === duration) return;
        progress.current = { loadId, position, duration };
        const now = latestState.current;
        if (now.queue.length > 0) writeSavedPlayer(serializePlayer(now, progress.current));
      },
      reportModalOpened: () => dispatch({ type: "modalOpened" }),
      reportModalClosed: () => dispatch({ type: "modalClosed" }),
    }),
    [],
  );

  const value = useMemo<PlayerContextValue>(
    () => ({
      ...state,
      // 小窓を閉じている間は、今の曲なし（小窓も「再生中」のバッジも出さない。並びと条件は残る）
      current: state.closed ? null : (state.queue[state.index] ?? null),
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
