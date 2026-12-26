// YouTube IFrame Player API の読み込みと、使う分だけの型（npm の依存を足さず、公式のスクリプトを1回だけ読む）
// 出典: https://developers.google.com/youtube/iframe_api_reference

export type YouTubePlayer = {
  // startSeconds を渡すと、その位置（秒）から始める
  loadVideoById: (videoId: string, startSeconds?: number) => void;
  cueVideoById: (videoId: string, startSeconds?: number) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  setVolume: (volume: number) => void;
  getVolume: () => number;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  getCurrentTime: () => number;
  getDuration: () => number;
  getVideoUrl: () => string;
  destroy: () => void;
};

type PlayerOptions = {
  width: string;
  height: string;
  videoId: string;
  playerVars: Record<string, number | string>;
  events: {
    onReady: () => void;
    onStateChange: (event: { data: number }) => void;
    onError: (event: { data: number }) => void;
    onAutoplayBlocked: () => void;
  };
};

type YouTubeNamespace = { Player: new (element: HTMLElement, options: PlayerOptions) => YouTubePlayer };

declare global {
  interface Window {
    YT?: YouTubeNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

// プレーヤーの状態の番号（onStateChange で届く）
export const YT_STATE = { ended: 0, playing: 1, paused: 2, buffering: 3, cued: 5 } as const;

// プレーヤーが今持っている動画（getVideoUrl の v=）が、読み込ませた動画と別物か。
// 曲を替えた直後に、前の曲のエラーが遅れて届いたのを見分ける。URL から読めなければ、同じ動画とみなす
export function isOtherVideo(playerUrl: string, videoId: string): boolean {
  try {
    const playerVideoId = new URL(playerUrl).searchParams.get("v");
    return !!playerVideoId && playerVideoId !== videoId;
  } catch {
    return false;
  }
}

const SCRIPT_SRC = "https://www.youtube.com/iframe_api";

let loading: Promise<YouTubeNamespace> | null = null;

// 最初の再生のときに1回だけ読む（曲を流さない人のページには、YouTube のスクリプトを読ませない）
export function loadYouTubeApi(): Promise<YouTubeNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  loading ??= new Promise<YouTubeNamespace>((resolve, reject) => {
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      if (window.YT) resolve(window.YT);
    };
    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    // 読めなかったら、次に再生を押したときにもう一度試せるようにする
    script.onerror = () => {
      loading = null;
      script.remove();
      reject(new Error("YouTube IFrame API を読み込めなかった"));
    };
    document.head.appendChild(script);
  });
  return loading;
}
