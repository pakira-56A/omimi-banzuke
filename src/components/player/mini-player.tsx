"use client";

import { ChevronDown, ChevronUp, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { PlayerLinks, PlaylistLink, SeekRow } from "@/components/player/player-controls";
import { usePlayer } from "@/components/player/player-provider";
import { isLastFailure, resumeOf, startPositionOf } from "@/components/player/player-state";
import { SeekGauge } from "@/components/player/seek-gauge";
import { useYouTubePlayer } from "@/components/player/use-youtube-player";
import { VolumeControl } from "@/components/player/volume-control";
import { PLAYER, PLAYLIST } from "@/lib/constants";
import type { Song } from "@/lib/songs";
import { UI_STYLES } from "@/lib/ui-styles";

// 小窓が出ている間、本文が隠れんようにする下の余白。小窓の高さに合わせる
// （縮小表示と PC はプレーヤー 200px＋余白と枠。スマホは上に曲名の行が付く。曲名の行は、ボタンの高さ 40px に合わせる。スマホの拡大表示はプレーヤーが横幅いっぱいの 16:9 で、その下に再生位置と音量の行が並ぶ）
const SPACER_COLLAPSED = "h-[16.125rem] shrink-0 sm:h-[14.75rem]";
const SPACER_EXPANDED = "h-[calc((100vw_-_1.5rem)_*_0.5625_+_11.25rem)] shrink-0 sm:h-[14.75rem]";
// YouTube のプレーヤーの枠。規約の下限（縦横とも 200px 以上）より小さくはできない。
// 縮小・拡大のどちらも、動画と同じ 16:9 にして黒い帯を出さない。
// 縮小表示は、16:9 で規約を守れるいちばん小さい 356×200px（スマホは中央に置く。画面がそれより狭ければ横幅いっぱい）。
// 拡大表示は、スマホは横幅いっぱい＋高さ 200px 以上、PC は 356×200px
const VIDEO_FRAME_COLLAPSED = "mx-auto h-[200px] w-[356px] max-w-full shrink-0 bg-black sm:mx-0";
const VIDEO_FRAME_EXPANDED =
  "aspect-video min-h-[200px] w-full shrink-0 bg-black sm:aspect-auto sm:h-[200px] sm:min-h-0 sm:w-[356px]";

// 再生の小窓。スマホ・PC とも、フッターのすぐ上に横長で固定する。スマホだけ、拡大／縮小を切り替えられる（#3）。
// 曲を流している間だけ中身を出す。layout に置くので、ページを移ってもプレーヤーは作り直されへん
export function MiniPlayer() {
  const { current } = usePlayer();
  if (!current) return null;
  return <MiniPlayerBody current={current} />;
}

function MiniPlayerBody({ current }: { current: Song }) {
  const player = usePlayer();
  const { playing, volume, muted, canPrev, canNext, next, prev, setVolume, toggleMute, stop } = player;
  // 縮小表示はスマホだけ（曲名・拡大ボタン・プレーヤー）。PC は使う広さが変わらへんので、いつも拡大表示の中身を出す
  const [collapsed, setCollapsed] = useState(true);
  // 「再生リスト」へ移るボタンは、再生リストの画面に居る間は出さない
  const showPlaylist = usePathname() !== PLAYLIST.path;
  // ページを読み直す前に流していた位置（読み直した直後の曲だけ。曲を替えたら、その曲の開始秒か頭から）
  const resume = resumeOf(player);
  const { mountRef, position, duration, seekTo } = useYouTubePlayer({
    videoId: current.videoId,
    loadId: player.loadId,
    playing,
    volume,
    muted,
    startSeconds: startPositionOf(player),
    startDuration: resume?.duration ?? 0,
    onProgress: player.reportProgress,
    onPlayed: player.reportPlayed,
    onPaused: player.reportPaused,
    onEnded: player.reportEnded,
    onVolumeObserved: player.reportVolume,
    onFailed: (loadId, code) => {
      // 再生できなかった曲は、黙って飛ばさずに知らせる。並びの全曲が再生できなかったら、小窓を閉じる前に理由を出す
      if (loadId === player.loadId) {
        toast.error(isLastFailure(player) ? PLAYER.allFailed : PLAYER.skipped(current.title), { description: PLAYER.errorCode(code) });
      }
      player.reportFailed(loadId);
    },
    onApiFailed: () => {
      toast.error(PLAYER.loadFailed);
      stop();
    },
  });

  const title = (
    <p className={UI_STYLES.miniPlayerTitle} title={current.title}>
      <span className="mini-player-marquee">{current.title}</span>
    </p>
  );
  const closeButton = (
    <button type="button" aria-label={PLAYER.close} onClick={stop} className={UI_STYLES.miniPlayerStop}>
      <X className="size-6" aria-hidden />
    </button>
  );
  // スマホ：縮小表示は拡大ボタン、拡大表示は終了ボタン（縮小表示で誤って止めんよう、終了は拡大表示だけ）
  const mobileButton = collapsed ? (
    <button
      type="button"
      aria-label={PLAYER.expand}
      aria-expanded={false}
      onClick={() => setCollapsed(false)}
      className={UI_STYLES.miniPlayerClose}
    >
      <ChevronUp className="size-6" aria-hidden />
    </button>
  ) : (
    closeButton
  );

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
        <div className={`${UI_STYLES.miniPlayerInner} ${collapsed ? "space-y-0.5" : ""}`}>
          {/* スマホ：いちばん上の行に、曲名と拡大／終了ボタン。プレーヤーはこの下に置く。
              縮小表示は、音量の行（「再生リスト」のボタンがある）を出さないので、ここに「再生リスト」を置く（音量の行と同じ見た目） */}
          <div className="flex items-center gap-1 sm:hidden">
            {title}
            {collapsed && showPlaylist && <PlaylistLink />}
            {mobileButton}
          </div>
          <div className={`flex flex-col sm:flex-row sm:gap-3 ${collapsed ? "gap-1" : "gap-2"}`}>
            {/* YouTube のプレーヤー。規約どおり、縮小・拡大のどちらでも 200px 以上で見せ、上に何も重ねない
                （角を丸めると四隅が欠けるので、丸めない）。縮小・拡大を切り替えても同じ要素のままなので、曲は途切れへん */}
            <div
              ref={mountRef}
              role="group"
              aria-label={PLAYER.video}
              data-player-video
              className={collapsed ? VIDEO_FRAME_COLLAPSED : VIDEO_FRAME_EXPANDED}
            />
            {/* プレーヤーの右（スマホは下）。PC は上から、終了ボタン（右上）・曲名・再生位置・音量。
                スマホの縮小表示は、小窓を低くするためにここを出さない（動画の中のボタンとゲージで動かせる） */}
            <div className={`min-w-0 flex-1 flex-col gap-2 ${collapsed ? "hidden sm:flex" : "flex"}`}>
              <div className="hidden justify-end sm:flex">{closeButton}</div>
              <div className="hidden sm:flex">{title}</div>
              <SeekRow canPrev={canPrev} canNext={canNext} onPrev={prev} onNext={next}>
                <SeekGauge position={position} duration={duration} onSeek={seekTo} />
              </SeekRow>
              <div className={collapsed ? "hidden sm:block" : ""}>
                <PlayerLinks current={current} showPlaylist={showPlaylist}>
                  <VolumeControl volume={volume} muted={muted} onChange={setVolume} onToggleMute={toggleMute} className="min-w-0 flex-1" />
                </PlayerLinks>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
