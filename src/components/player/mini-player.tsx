"use client";

import { ChevronDown, ChevronUp, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PlayerControls, PlayerLinks } from "@/components/player/player-controls";
import { usePlayer } from "@/components/player/player-provider";
import { isLastFailure } from "@/components/player/player-state";
import { SeekGauge } from "@/components/player/seek-gauge";
import { useYouTubePlayer } from "@/components/player/use-youtube-player";
import { VolumeControl } from "@/components/player/volume-control";
import { PLAYER } from "@/lib/constants";
import type { Song } from "@/lib/songs";
import { UI_STYLES } from "@/lib/ui-styles";

// 小窓が出ている間、本文が隠れんようにする下の余白。小窓の高さに合わせる
// （縮小表示と PC はプレーヤー 200px＋余白と枠。スマホの拡大表示はプレーヤーが横幅いっぱいの 16:9 で、その下に曲名と操作が並ぶ）
const SPACER_COLLAPSED = "h-[19rem] shrink-0 sm:h-[13.25rem]";
const SPACER_EXPANDED = "h-[calc((100vw_-_1.5rem)_*_0.5625_+_12.5rem)] shrink-0 sm:h-[17.5rem]";
// YouTube のプレーヤーの枠。規約の下限（縦横とも 200px 以上）より小さくはできない。
// 縮小・拡大のどちらも、動画と同じ 16:9 にして黒い帯を出さない。
// 縮小表示は、16:9 で規約を守れるいちばん小さい 356×200px（スマホは中央に置く。画面がそれより狭ければ横幅いっぱい）。
// 拡大表示は、スマホは横幅いっぱい＋高さ 200px 以上、PC は 356×200px
const VIDEO_FRAME_COLLAPSED = "mx-auto h-[200px] w-[356px] max-w-full shrink-0 bg-black sm:mx-0";
const VIDEO_FRAME_EXPANDED =
  "aspect-video min-h-[200px] w-full shrink-0 bg-black sm:aspect-auto sm:h-[200px] sm:min-h-0 sm:w-[356px]";

// 再生の小窓。スマホ・PC とも、フッターのすぐ上に横長で固定し、拡大／縮小を切り替えられる（#3）。
// 曲を流している間だけ中身を出す。layout に置くので、ページを移ってもプレーヤーは作り直されへん
export function MiniPlayer() {
  const { current } = usePlayer();
  if (!current) return null;
  return <MiniPlayerBody current={current} />;
}

function MiniPlayerBody({ current }: { current: Song }) {
  const player = usePlayer();
  const { playing, volume, toggle, next, prev, setVolume, stop } = player;
  // 縮小表示（プレーヤーの横に、曲名・前へ・再生/停止・次へ・再生位置・拡大だけ。音量・投稿を見る・シェア・終了は拡大表示だけ）
  const [collapsed, setCollapsed] = useState(true);
  const { mountRef, position, duration, seekTo } = useYouTubePlayer({
    videoId: current.videoId,
    loadId: player.loadId,
    playing,
    volume,
    onPlayed: player.reportPlayed,
    onPaused: player.reportPaused,
    onEnded: player.reportEnded,
    onFailed: (loadId) => {
      // 並びの全曲が再生できなかったら、小窓を閉じる前に理由を出す
      if (loadId === player.loadId && isLastFailure(player)) toast.error(PLAYER.allFailed);
      player.reportFailed(loadId);
    },
    onApiFailed: () => {
      toast.error(PLAYER.loadFailed);
      stop();
    },
  });

  return (
    <>
      <div aria-hidden className={collapsed ? SPACER_COLLAPSED : SPACER_EXPANDED} />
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
        <div className={UI_STYLES.miniPlayerInner}>
          <div className="flex flex-col gap-3 sm:flex-row">
            {/* YouTube のプレーヤー。規約どおり、縮小・拡大のどちらでも 200px 以上で見せ、上に何も重ねない
                （角を丸めると四隅が欠けるので、丸めない）。縮小・拡大を切り替えても同じ要素のままなので、曲は途切れへん */}
            <div
              ref={mountRef}
              role="group"
              aria-label={PLAYER.video}
              data-player-video
              className={collapsed ? VIDEO_FRAME_COLLAPSED : VIDEO_FRAME_EXPANDED}
            />
            {/* プレーヤーの横（スマホは下）：曲名・操作ボタン・再生位置と残り時間 */}
            <div className="flex min-w-0 flex-1 flex-col justify-center gap-2">
              <div className="flex items-center gap-1">
                <p className={UI_STYLES.miniPlayerTitle} title={current.title}>
                  <span className="mini-player-marquee">{current.title}</span>
                </p>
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
                  <button type="button" aria-label={PLAYER.close} onClick={stop} className={`${UI_STYLES.miniPlayerClose} size-7`}>
                    <X className="size-6" aria-hidden />
                  </button>
                )}
              </div>
              <PlayerControls playing={playing} onPrev={prev} onToggle={toggle} onNext={next} />
              {/* スマホの縮小表示は、小窓を低くするために再生位置を出さない（動画の中のゲージで動かせる） */}
              <div className={collapsed ? "hidden sm:block" : undefined}>
                <SeekGauge position={position} duration={duration} onSeek={seekTo} />
              </div>
            </div>
          </div>
          {!collapsed && (
            <PlayerLinks current={current}>
              <VolumeControl volume={volume} onChange={setVolume} className="min-w-0 flex-1" />
            </PlayerLinks>
          )}
        </div>
      </section>
    </>
  );
}
