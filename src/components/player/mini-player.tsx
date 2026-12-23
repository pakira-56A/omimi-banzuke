"use client";

// モック：実際の音は鳴らさず、曲・再生/停止・音量の状態だけ動かす。本実装で YouTube IFrame Player に差し替える。
import {
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useEffect, useState, type CSSProperties } from "react";
import { usePlayer } from "@/components/player/player-provider";
import { PLAYER } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

// モック：再生中は1秒ごとに進む。本実装で YouTube の再生位置に差し替える。
const MOCK_SONG_SECONDS = 200;

// ゲージの「進んだ分」の割合を CSS 変数で渡す
function gaugeStyle(percent: number): CSSProperties {
  return { "--gauge-percent": `${percent}%` } as CSSProperties;
}

// 残り秒数を mm:ss にする
function remainingText(seconds: number): string {
  const left = MOCK_SONG_SECONDS - seconds;
  return `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
}

function SeekGauge({ playing }: { playing: boolean }) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(
      () => setSeconds((prev) => Math.min(prev + 1, MOCK_SONG_SECONDS)),
      1000,
    );
    return () => clearInterval(timer);
  }, [playing]);
  return (
    <div className="flex items-center gap-2">
      <input
        type="range"
        min={0}
        max={MOCK_SONG_SECONDS}
        value={seconds}
        style={gaugeStyle((seconds / MOCK_SONG_SECONDS) * 100)}
        aria-label={PLAYER.seek}
        onChange={(e) => setSeconds(Number(e.target.value))}
        className={`${UI_STYLES.miniPlayerVolume} min-w-0 flex-1`}
      />
      <p
        className="shrink-0 text-sm font-light text-green-900 tabular-nums sm:text-xs"
        aria-hidden
      >
        -{remainingText(seconds)}
      </p>
    </div>
  );
}

export function MiniPlayer() {
  const { current, playing, volume, toggle, next, prev, setVolume, stop } =
    usePlayer();
  // スマホだけの縮小表示（曲名＋再生/停止＋次へ の1行）。PC では使わない
  const [collapsed, setCollapsed] = useState(true);
  if (!current) return null;
  const hideWhenCollapsed = collapsed ? "max-sm:hidden" : "";
  // 縮小表示のときだけ、スマホの操作ボタンと縮小ボタンを少し小さくする
  const buttonSize = collapsed ? UI_STYLES.miniPlayerButtonCompact : "";
  const iconSize = collapsed ? "size-4 sm:size-4" : "size-5 sm:size-4";

  return (
    <>
      <div
        aria-hidden
        className={
          collapsed
            ? UI_STYLES.miniPlayerSpacerCollapsed
            : UI_STYLES.miniPlayerSpacerExpanded
        }
      />
      <section
        aria-label={PLAYER.label}
        className={UI_STYLES.miniPlayer}
      >
        <div className="flex items-center gap-2">
          <p
            className={UI_STYLES.miniPlayerTitle}
            title={current.title}
          >
            <span className="mini-player-marquee">{current.title}</span>
          </p>
          <div className="ml-auto flex items-center gap-1">
            <button
              type="button"
              aria-label={collapsed ? PLAYER.expand : PLAYER.collapse}
              aria-expanded={!collapsed}
              onClick={() => setCollapsed((prev) => !prev)}
              className={`${UI_STYLES.miniPlayerClose} sm:hidden`}
            >
              {collapsed ? (
                <ChevronUp className="size-5 sm:size-6" aria-hidden />
              ) : (
                <ChevronDown className="size-5 sm:size-6" aria-hidden />
              )}
            </button>
            <button
              type="button"
              aria-label={PLAYER.close}
              onClick={stop}
              className={UI_STYLES.miniPlayerClose}
            >
              <X className="size-6 sm:size-4" aria-hidden />
            </button>
          </div>
        </div>
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            aria-label={PLAYER.prev}
            onClick={prev}
            className={`${UI_STYLES.miniPlayerButton} ${buttonSize} ${hideWhenCollapsed}`}
          >
            <SkipBack
              className={iconSize}
              fill="currentColor"
              aria-hidden
            />
          </button>
          <button
            type="button"
            aria-label={playing ? PLAYER.pause : PLAYER.play}
            onClick={toggle}
            className={`${UI_STYLES.miniPlayerButton} ${buttonSize}`}
          >
            {playing ? (
              <Pause
                className={iconSize}
                fill="currentColor"
                aria-hidden
              />
            ) : (
              <Play
                className={iconSize}
                fill="currentColor"
                aria-hidden
              />
            )}
          </button>
          <button
            type="button"
            aria-label={PLAYER.next}
            onClick={next}
            className={`${UI_STYLES.miniPlayerButton} ${buttonSize}`}
          >
            <SkipForward
              className={iconSize}
              fill="currentColor"
              aria-hidden
            />
          </button>
        </div>
        <div className={hideWhenCollapsed}>
          <SeekGauge key={current.id} playing={playing} />
        </div>
        <div
          className={`flex items-center gap-2 text-green-900 ${hideWhenCollapsed}`}
        >
          {volume === 0 ? (
            <VolumeX
              className="size-7 shrink-0 sm:size-5"
              strokeWidth={1.5}
              aria-hidden
            />
          ) : (
            <Volume2
              className="size-7 shrink-0 sm:size-5"
              strokeWidth={1.5}
              aria-hidden
            />
          )}
          <input
            type="range"
            min={0}
            max={100}
            value={volume}
            style={gaugeStyle(volume)}
            aria-label={PLAYER.volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className={`${UI_STYLES.miniPlayerVolume} flex-1`}
          />
          <span
            className="w-8 shrink-0 text-right text-sm font-light tabular-nums sm:text-xs"
            aria-hidden
          >
            {volume}
          </span>
        </div>
      </section>
    </>
  );
}
