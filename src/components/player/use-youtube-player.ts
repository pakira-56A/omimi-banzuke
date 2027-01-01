"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { isOtherVideo, loadYouTubeApi, YT_STATE, type YouTubePlayer } from "@/components/player/youtube-api";

type Handlers = {
  onPlayed: () => void;
  onPaused: () => void;
  onEnded: (loadId: number) => void;
  // プレーヤーの中の音量・ミュートを動かした
  onVolumeObserved: (volume: number, muted: boolean) => void;
  // 今の再生位置と曲の長さ（秒）を読んだ
  onProgress: (loadId: number, position: number, duration: number) => void;
  // code は YouTube のプレーヤーが返したエラー番号（2・5・100・101・150 など）
  onFailed: (loadId: number, code: number) => void;
  // YouTube のスクリプト自体を読めなかった（通信が切れている・広告ブロックなど）
  onApiFailed: () => void;
};

type Options = {
  videoId: string;
  loadId: number;
  playing: boolean;
  volume: number;
  muted: boolean;
  // 曲を途中から始める位置（秒）と、そのときの曲の長さ（秒）。開始秒つきの曲と、ページを読み直して続きから流すとき 0 より大きい（長さは、続きのときだけ）
  startSeconds: number;
  startDuration: number;
} & Handlers;

const POSITION_INTERVAL_MS = 500;
// 小窓からプレーヤーへ音量を当てた直後、プレーヤーから読んだ音量を無視する時間。
// 当てた値がプレーヤーに届く前の古い値を読んで、小窓の音量を戻してしまうのを防ぐ
const VOLUME_SETTLE_MS = 1000;

type Waiting = { position: number; duration: number } | null;

// 今の曲の再生位置と長さ（秒）を決める。曲を替えている途中は、プレーヤーがまだ前の曲の値を答えるので読まない
// （途中から始める曲はその位置、ほかは頭）。read は、プレーヤーから位置と長さを読む
export function readProgress(switching: boolean, waiting: Waiting, read: () => { position: number; duration: number }): { position: number; duration: number } {
  if (switching) return { position: waiting?.position ?? 0, duration: waiting?.duration ?? 0 };
  const now = read();
  return { position: waiting ? waiting.position : Math.floor(now.position || 0), duration: Math.floor(now.duration || 0) || (waiting?.duration ?? 0) };
}

// 小窓の状態（曲・再生／停止・音量・ミュート）を、YouTube のプレーヤーにつなぐ。
// プレーヤーは1回だけ作り、曲が替わっても作り直さず loadVideoById で中身だけ替える。
export function useYouTubePlayer({ videoId, loadId, playing, volume, muted, startSeconds, startDuration, ...handlers }: Options) {
  const mountRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YouTubePlayer | null>(null);
  const [ready, setReady] = useState(false);
  const [position, setPosition] = useState(startSeconds);
  const [duration, setDuration] = useState(startDuration);
  // いちばん新しい値（プレーヤーからの知らせは、作ったときの値ではなく今の値で受ける）
  const latest = useRef({ videoId, loadId, playing, volume, muted, startSeconds, startDuration, ...handlers });
  // プレーヤーに読み込ませた曲の番号
  const loadedId = useRef(loadId);
  const loadedVideoId = useRef(videoId);
  // プレーヤーが実際に流しているか。知らせで状態がそろっただけのときに、命令を出し直さないために持つ
  const observedPlaying = useRef(false);
  // 曲を替えている途中か。YouTube は曲を替えるとき、前の曲の「停止」を知らせてくるので、その知らせを停止ボタンと取り違えない
  const switching = useRef(false);
  // プレーヤーに最後に当てた（または最後に読んだ）音量・ミュートと、当てた時刻
  const syncedVolume = useRef({ volume, muted });
  const volumeAppliedAt = useRef(0);
  // 途中から始める曲が、まだ流れ出していない間の位置と長さ（自動再生を止められた・止めたまま戻った）。
  // その間プレーヤーは位置を 0 と答えるので、この値を出す。流れ出すか、ゲージを動かしたら null
  const waitingAt = useRef<Waiting>(startSeconds > 0 ? { position: startSeconds, duration: startDuration } : null);

  useEffect(() => {
    latest.current = { videoId, loadId, playing, volume, muted, startSeconds, startDuration, ...handlers };
  });

  // 小窓の音量・ミュートを、プレーヤーに当てる
  const applyVolume = useCallback((player: YouTubePlayer) => {
    const now = latest.current;
    syncedVolume.current = { volume: now.volume, muted: now.muted };
    volumeAppliedAt.current = Date.now();
    player.setVolume(now.volume);
    if (now.muted) player.mute();
    else player.unMute();
  }, []);

  const load = useCallback((player: YouTubePlayer) => {
    const now = latest.current;
    loadedId.current = now.loadId;
    loadedVideoId.current = now.videoId;
    observedPlaying.current = now.playing;
    switching.current = true;
    waitingAt.current = now.startSeconds > 0 ? { position: now.startSeconds, duration: now.startDuration } : null;
    setPosition(now.startSeconds);
    setDuration(now.startDuration);
    // 止めている間に前へ・次へを押したときは、流さずに曲だけ替える
    if (now.playing) player.loadVideoById(now.videoId, now.startSeconds);
    else player.cueVideoById(now.videoId, now.startSeconds);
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
          // 流していたなら自動で流す。止めたまま戻ったときは、流さずに同じ位置で待つ
          playerVars: { autoplay: created.playing ? 1 : 0, playsinline: 1, rel: 0, start: created.startSeconds },
          events: {
            onReady: () => {
              if (cancelled || !player) return;
              playerRef.current = player;
              applyVolume(player);
              // 作っている間に曲が替わっていたら、今の曲を読み込み直す
              if (latest.current.loadId !== loadedId.current) load(player);
              // 流し始めてから止められたときだけ止める（止めたまま作ったときは、もう止まっている）
              else if (created.playing && !latest.current.playing) player.pauseVideo();
              setReady(true);
            },
            onStateChange: ({ data }) => {
              if (data === YT_STATE.playing) {
                switching.current = false;
                waitingAt.current = null;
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
            onError: ({ data }) => {
              let playerUrl = "";
              try {
                playerUrl = player?.getVideoUrl() ?? "";
              } catch {
                // 読めなければ、今の曲のエラーとして扱う
              }
              if (isOtherVideo(playerUrl, loadedVideoId.current)) return;
              // 原因を調べられるよう、エラー番号をブラウザのコンソールに残す
              console.warn("YouTube のプレーヤーが再生できなかった", { code: data, videoId: loadedVideoId.current });
              latest.current.onFailed(loadedId.current, data);
            },
            // ブラウザが自動再生を止めたときは「停止中」にそろえる（プレーヤーを押せば流れる）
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
  }, [load, applyVolume]);

  // 曲が替わった（または同じ曲を流し直す）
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

  // 音量・ミュート。プレーヤーから読んでそろえただけのときは、当て直さない
  useEffect(() => {
    const player = playerRef.current;
    if (!ready || !player) return;
    if (volume === syncedVolume.current.volume && muted === syncedVolume.current.muted) return;
    applyVolume(player);
  }, [ready, volume, muted, applyVolume]);

  // 再生位置と曲の長さ、音量・ミュートを、プレーヤーから定期的に読む
  useEffect(() => {
    if (!ready) return;
    const timer = setInterval(() => {
      const player = playerRef.current;
      if (!player) return;
      const { position: seconds, duration: length } = readProgress(switching.current, waitingAt.current, () => ({ position: player.getCurrentTime(), duration: player.getDuration() }));
      setPosition(seconds);
      setDuration(length);
      latest.current.onProgress(loadedId.current, seconds, length);
      // プレーヤーの中で音量・ミュートを動かしたら、小窓に知らせる
      if (Date.now() - volumeAppliedAt.current < VOLUME_SETTLE_MS) return;
      const observedVolume = player.getVolume();
      if (typeof observedVolume !== "number" || Number.isNaN(observedVolume)) return;
      const observed = { volume: Math.round(observedVolume), muted: player.isMuted() === true };
      if (observed.volume === syncedVolume.current.volume && observed.muted === syncedVolume.current.muted) return;
      syncedVolume.current = observed;
      latest.current.onVolumeObserved(observed.volume, observed.muted);
    }, POSITION_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [ready]);

  const seekTo = useCallback((seconds: number) => {
    waitingAt.current = null;
    playerRef.current?.seekTo(seconds, true);
    setPosition(seconds);
  }, []);

  return { mountRef, position, duration, seekTo };
}
