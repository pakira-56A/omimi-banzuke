import type { Song } from "@/lib/songs";

// 再生の状態と、その進め方（次の曲の決め方・再生できない曲の飛ばし方）。画面や YouTube に触らない計算だけを置く
export type PlayerState = {
  queue: Song[];
  index: number;
  playing: boolean;
  volume: number; // 0〜100
  // 曲を読み込み直すたびに1つ増える番号。同じ曲をもう一度頭から流すときも増える
  loadId: number;
  // 続けて再生できなかった曲の数。1曲でも流れたら0に戻す
  failures: number;
};

export type PlayerAction =
  | { type: "start"; queue: Song[] }
  | { type: "playFrom"; queue: Song[]; index: number }
  | { type: "toggle" }
  | { type: "next" }
  | { type: "prev" }
  | { type: "setVolume"; volume: number }
  | { type: "stop" }
  // ここから下は、YouTube のプレーヤーから届く知らせ
  | { type: "played" }
  | { type: "paused" }
  | { type: "ended"; loadId: number }
  | { type: "failed"; loadId: number };

export const INITIAL_PLAYER_STATE: PlayerState = { queue: [], index: 0, playing: false, volume: 70, loadId: 0, failures: 0 };

// 並びの全曲が続けて再生できなかったか（次の1回の失敗で、ひと回りするか）
export function isLastFailure(state: PlayerState): boolean {
  return state.failures + 1 >= state.queue.length;
}

function begin(state: PlayerState, queue: Song[]): PlayerState {
  return { ...state, queue, index: 0, playing: queue.length > 0, loadId: state.loadId + 1, failures: 0 };
}

// 末尾で次へ→先頭、先頭で前へ→末尾
function move(state: PlayerState, step: 1 | -1): PlayerState {
  if (state.queue.length === 0) return state;
  return { ...state, index: (state.index + step + state.queue.length) % state.queue.length, loadId: state.loadId + 1 };
}

function stopped(state: PlayerState): PlayerState {
  return { ...INITIAL_PLAYER_STATE, volume: state.volume, loadId: state.loadId + 1 };
}

export function playerReducer(state: PlayerState, action: PlayerAction): PlayerState {
  switch (action.type) {
    case "start":
      return begin(state, action.queue);
    // 一覧の表示順のまま、index の曲から再生する（index より前の曲は末尾に回る）
    case "playFrom":
      return begin(state, [...action.queue.slice(action.index), ...action.queue.slice(0, action.index)]);
    case "toggle":
      return { ...state, playing: !state.playing };
    case "next":
      return { ...move(state, 1), failures: 0 };
    case "prev":
      return { ...move(state, -1), failures: 0 };
    case "setVolume":
      return { ...state, volume: action.volume };
    case "stop":
      return stopped(state);
    case "played":
      return state.playing && state.failures === 0 ? state : { ...state, playing: true, failures: 0 };
    case "paused":
      return state.playing ? { ...state, playing: false } : state;
    // 曲が終わったら次の曲を流す。1曲だけの並びでも、同じ曲を頭から流し直す。前の曲の知らせが遅れて届いたら捨てる
    case "ended":
      if (action.loadId !== state.loadId) return state;
      return { ...move(state, 1), playing: true };
    // 再生できない曲（削除・埋め込み不可）は次の曲へ進む。並びの全曲がだめなら、回り続けずに終える
    case "failed":
      if (action.loadId !== state.loadId || state.queue.length === 0) return state;
      if (isLastFailure(state)) return stopped(state);
      return { ...move(state, 1), failures: state.failures + 1 };
  }
}
