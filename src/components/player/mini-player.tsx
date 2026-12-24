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

// 再生の小窓。スマホ・PC とも、フッターのすぐ上に横長で固定し、拡大／縮小を切り替えられる（#3）
export function MiniPlayer() {
  const { current, playing, volume, toggle, next, prev, setVolume, stop } =
    usePlayer();
  // 縮小表示（曲名・前へ・再生/停止・次へ・拡大を1行に並べる。終了は拡大表示だけ）
  const [collapsed, setCollapsed] = useState(true);
  if (!current) return null;
  const hideWhenCollapsed = collapsed ? "hidden" : "";
  const controls = (
    <PlayerControls
      current={current}
      playing={playing}
      collapsed={collapsed}
      onPrev={prev}
      onToggle={toggle}
      onNext={next}
    />
  );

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
        className={`${UI_STYLES.miniPlayer} ${collapsed ? UI_STYLES.miniPlayerCompact : UI_STYLES.miniPlayerExpanded}`}
      >
        {/* 拡大表示の縮小ボタンは、小窓の外の右上に出す */}
        {!collapsed && (
          <button
            type="button"
            aria-label={PLAYER.collapse}
            aria-expanded
            onClick={() => setCollapsed(true)}
            className={UI_STYLES.miniPlayerCloseOutside}
          >
            <ChevronDown className="size-6" aria-hidden />
          </button>
        )}
        <div className={`${UI_STYLES.miniPlayerInner} ${collapsed ? UI_STYLES.miniPlayerInnerCompact : ""}`}>
          <div className="flex items-center gap-2">
            <p className={UI_STYLES.miniPlayerTitle} title={current.title}>
              <span className="mini-player-marquee">{current.title}</span>
            </p>
            {/* 縮小表示は、曲名・操作ボタン・拡大を1行に並べて低くする */}
            {collapsed && controls}
            <div className="ml-auto flex items-center gap-1">
              {/* 縮小表示は拡大ボタン、拡大表示は終了ボタン（縮小表示で誤って止めんよう、終了は拡大表示だけ） */}
              {collapsed ? (
                <button
                  type="button"
                  aria-label={PLAYER.expand}
                  aria-expanded={false}
                  onClick={() => setCollapsed(false)}
                  className={`${UI_STYLES.miniPlayerClose} size-7`}
                >
                  <ChevronUp className="size-5" aria-hidden />
                </button>
              ) : (
                <button
                  type="button"
                  aria-label={PLAYER.close}
                  onClick={stop}
                  className={UI_STYLES.miniPlayerClose}
                >
                  <X className="size-6" aria-hidden />
                </button>
              )}
            </div>
          </div>
          {!collapsed && controls}
          <div className={hideWhenCollapsed}>
            <SeekGauge key={current.id} playing={playing} />
          </div>
          <VolumeControl volume={volume} onChange={setVolume} className={hideWhenCollapsed} />
        </div>
      </section>
    </>
  );
}
