"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { isOtherVideo, loadYouTubeApi, YT_STATE, type YouTubePlayer } from "@/components/player/youtube-api";

type Handlers = {
  onPlayed: () => void;
  onPaused: () => void;
  onEnded: (loadId: number) => void;
  onFailed: (loadId: number) => void;
  // YouTube のスクリプト自体を読めなかった（通信が切れている・広告ブロックなど）
  onApiFailed: () => void;
};

type Options = { videoId: string; loadId: number; playing: boolean; volume: number } & Handlers;

const POSITION_INTERVAL_MS = 500;

// 小窓の状態（曲・再生／停止・音量）を、YouTube のプレーヤーにつなぐ。
// プレーヤーは1回だけ作り、曲が替わっても作り直さず loadVideoById で中身だけ替える。
export function useYouTubePlayer({ videoId, loadId, playing, volume, ...handlers }: Options) {
  const mountRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YouTubePlayer | null>(null);
  const [ready, setReady] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  // いちばん新しい値（プレーヤーからの知らせは、作ったときの値ではなく今の値で受ける）
  const latest = useRef({ videoId, loadId, playing, volume, ...handlers });
  // プレーヤーに読み込ませた曲の番号
  const loadedId = useRef(loadId);
  const loadedVideoId = useRef(videoId);
  // プレーヤーが実際に流しているか。知らせで状態がそろっただけのときに、命令を出し直さないために持つ
  const observedPlaying = useRef(false);
  // 曲を替えている途中か。YouTube は曲を替えるとき、前の曲の「停止」を知らせてくるので、その知らせを停止ボタンと取り違えない
  const switching = useRef(false);

  useEffect(() => {
    latest.current = { videoId, loadId, playing, volume, ...handlers };
  });

  const load = useCallback((player: YouTubePlayer) => {
    const now = latest.current;
    loadedId.current = now.loadId;
    loadedVideoId.current = now.videoId;
    observedPlaying.current = now.playing;
    switching.current = true;
    setPosition(0);
    setDuration(0);
    // 止めている間に前へ・次へを押したときは、流さずに曲だけ替える
    if (now.playing) player.loadVideoById(now.videoId);
    else player.cueVideoById(now.videoId);
  }, []);

  // プレーヤーを作る（小窓が出ている間は1つだけ。小窓を終了したら片づける）
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let cancelled = false;
    let player: YouTubePlayer | null = null;
    const created = latest.current;
    loadedId.current = created.loadId;
    loadedVideoId.current = created.videoId;

    loadYouTubeApi()
      .then((YT) => {
        if (cancelled) return;
        // YouTube は渡した要素を iframe に置き換えるので、React が持つ要素の中に入れ物を作って渡す
        const holder = document.createElement("div");
        mount.appendChild(holder);
        player = new YT.Player(holder, {
          width: "100%",
          height: "100%",
          videoId: created.videoId,
          playerVars: { autoplay: 1, playsinline: 1, rel: 0 },
          events: {
            onReady: () => {
              if (cancelled || !player) return;
              playerRef.current = player;
              player.setVolume(latest.current.volume);
              // 作っている間に曲が替わっていたら、今の曲を読み込み直す
              if (latest.current.loadId !== loadedId.current) load(player);
              else if (!latest.current.playing) player.pauseVideo();
              setReady(true);
            },
            onStateChange: ({ data }) => {
              if (data === YT_STATE.playing) {
                switching.current = false;
                observedPlaying.current = true;
                latest.current.onPlayed();
              } else if (data === YT_STATE.buffering) {
                observedPlaying.current = true;
              } else if (data === YT_STATE.cued) {
                switching.current = false;
              } else if (data === YT_STATE.paused) {
                if (switching.current) return;
                observedPlaying.current = false;
                latest.current.onPaused();
              } else if (data === YT_STATE.ended) {
                observedPlaying.current = false;
                latest.current.onEnded(loadedId.current);
              }
            },
            // 削除・非公開・埋め込み不可などで再生できない
            // 曲を替えた直後に届いた、前の曲のエラーは捨てる（今の曲まで飛ばさない）
            onError: () => {
              let playerUrl = "";
              try {
                playerUrl = player?.getVideoUrl() ?? "";
              } catch {
                // 読めなければ、今の曲のエラーとして扱う
              }
              if (isOtherVideo(playerUrl, loadedVideoId.current)) return;
              latest.current.onFailed(loadedId.current);
            },
            // ブラウザが自動再生を止めたときは「停止中」にそろえる（再生ボタンか、プレーヤーを押せば流れる）
            onAutoplayBlocked: () => {
              observedPlaying.current = false;
              latest.current.onPaused();
            },
          },
        });
      })
      .catch(() => {
        if (!cancelled) latest.current.onApiFailed();
      });

    return () => {
      cancelled = true;
      playerRef.current = null;
      setReady(false);
      player?.destroy();
      mount.replaceChildren();
    };
  }, [load]);

  // 曲が替わった（または同じ曲を頭から流し直す）
  useEffect(() => {
    const player = playerRef.current;
    if (!ready || !player || loadId === loadedId.current) return;
    load(player);
  }, [ready, loadId, load]);

  // 再生／停止ボタン
  useEffect(() => {
    const player = playerRef.current;
    if (!ready || !player || playing === observedPlaying.current) return;
    observedPlaying.current = playing;
    if (playing) player.playVideo();
    else player.pauseVideo();
  }, [ready, playing]);

  useEffect(() => {
    if (ready) playerRef.current?.setVolume(volume);
  }, [ready, volume]);

  // 再生位置と曲の長さを、プレーヤーから定期的に読む
  useEffect(() => {
    if (!ready) return;
    const timer = setInterval(() => {
      const player = playerRef.current;
      if (!player) return;
      setPosition(Math.floor(player.getCurrentTime() || 0));
      setDuration(Math.floor(player.getDuration() || 0));
    }, POSITION_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [ready]);

  const seekTo = useCallback((seconds: number) => {
    playerRef.current?.seekTo(seconds, true);
    setPosition(seconds);
  }, []);

  return { mountRef, position, duration, seekTo };
}
