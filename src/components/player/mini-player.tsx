"use client";

// モック：実際の音は鳴らさず、曲・再生/停止・音量の状態だけ動かす。本実装で YouTube IFrame Player に差し替える。
import { ChevronDown, ChevronUp, X } from "lucide-react";
import { useState } from "react";
import { PlayerControls } from "@/components/player/player-controls";
import { usePlayer } from "@/components/player/player-provider";
import { SeekGauge } from "@/components/player/seek-gauge";
import { VolumeControl } from "@/components/player/volume-control";
import { PLAYER } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

export function MiniPlayer() {
  const { current, playing, volume, toggle, next, prev, setVolume, stop } =
    usePlayer();
  // スマホだけの縮小表示（曲名＋再生/停止＋次へ の1行）。PC では使わない
  const [collapsed, setCollapsed] = useState(true);
  if (!current) return null;
  const hideWhenCollapsed = collapsed ? "max-sm:hidden" : "";
  const CollapseIcon = collapsed ? ChevronUp : ChevronDown;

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
        data-mini-player
        className={`${UI_STYLES.miniPlayer} ${collapsed ? UI_STYLES.miniPlayerCompact : ""}`}
      >
        <div className="flex items-center gap-2">
          <p className={UI_STYLES.miniPlayerTitle} title={current.title}>
            <span className="mini-player-marquee">{current.title}</span>
          </p>
          <div className="ml-auto flex items-center gap-1">
            <button
              type="button"
              aria-label={collapsed ? PLAYER.expand : PLAYER.collapse}
              aria-expanded={!collapsed}
              onClick={() => setCollapsed((prev) => !prev)}
              className={`${UI_STYLES.miniPlayerClose} sm:hidden ${collapsed ? "max-sm:size-7" : ""}`}
            >
              <CollapseIcon className="size-5 sm:size-6" aria-hidden />
            </button>
            <button
              type="button"
              aria-label={PLAYER.close}
              onClick={stop}
              className={`${UI_STYLES.miniPlayerClose} ${collapsed ? "max-sm:size-7" : ""}`}
            >
              <X className="size-6 sm:size-4" aria-hidden />
            </button>
          </div>
        </div>
        <PlayerControls
          current={current}
          playing={playing}
          collapsed={collapsed}
          onPrev={prev}
          onToggle={toggle}
          onNext={next}
        />
        <div className={hideWhenCollapsed}>
          <SeekGauge key={current.id} playing={playing} />
        </div>
        <VolumeControl volume={volume} onChange={setVolume} className={hideWhenCollapsed} />
      </section>
    </>
  );
}
