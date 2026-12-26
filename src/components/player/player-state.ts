import type { Song } from "@/lib/songs";

// 再生の状態と、その進め方（次の曲の決め方・再生できない曲の飛ばし方）。画面や YouTube に触らない計算だけを置く
export type PlayerState = {
  queue: Song[];
  index: number;
  playing: boolean;
  volume: number; // 0〜100
  muted: boolean; // 音量アイコンで切り替える。音量の値は覚えたまま、音だけ消す
  // 曲を読み込み直すたびに1つ増える番号。同じ曲をもう一度頭から流すときも増える
  loadId: number;
  // 続けて再生できなかった曲の数。1曲でも流れたら0に戻す
  failures: number;
  // 開いているモーダルの数と、モーダルが開いたせいで止めているか（閉じたら続きから流す）
  modals: number;
  heldByModal: boolean;
};

export type PlayerAction =
  | { type: "start"; queue: Song[] }
  | { type: "playFrom"; queue: Song[]; index: number }
  | { type: "toggle" }
  | { type: "next" }
  | { type: "prev" }
  | { type: "setVolume"; volume: number }
  | { type: "toggleMute" }
  | { type: "stop" }
  | { type: "remove"; songId: string }
  | { type: "modalOpened" }
  | { type: "modalClosed" }
  // ここから下は、YouTube のプレーヤーから届く知らせ
  | { type: "played" }
  | { type: "paused" }
  | { type: "ended"; loadId: number }
  | { type: "failed"; loadId: number }
  // プレーヤーの中の音量・ミュートを動かした（読んだ値をそのまま入れる）
  | { type: "volumeObserved"; volume: number; muted: boolean };

export const INITIAL_PLAYER_STATE: PlayerState = { queue: [], index: 0, playing: false, volume: 70, muted: false, loadId: 0, failures: 0, modals: 0, heldByModal: false };

// 並びの全曲が続けて再生できなかったか（次の1回の失敗で、ひと回りするか）
export function isLastFailure(state: PlayerState): boolean {
  return state.failures + 1 >= state.queue.length;
}

function begin(state: PlayerState, queue: Song[]): PlayerState {
  return { ...state, queue, index: 0, playing: queue.length > 0, loadId: state.loadId + 1, failures: 0, heldByModal: false };
}

// 前へ・次へのボタン。端（先頭で前へ・末尾で次へ）では何もしない（回り込まない）
function step(state: PlayerState, by: 1 | -1): PlayerState {
  const index = state.index + by;
  if (index < 0 || index >= state.queue.length) return state;
  return { ...state, index, loadId: state.loadId + 1, failures: 0 };
}

// 曲が終わった・再生できなかったときの自動送り。末尾の次は先頭へ回る
function advance(state: PlayerState): PlayerState {
  if (state.queue.length === 0) return state;
  return { ...state, index: (state.index + 1) % state.queue.length, loadId: state.loadId + 1 };
}

function stopped(state: PlayerState): PlayerState {
  return { ...INITIAL_PLAYER_STATE, volume: state.volume, muted: state.muted, modals: state.modals, loadId: state.loadId + 1 };
}

// 消した曲を並びから外す。今の曲でなければ、流している曲はそのまま（読み込み直さない）。
// 今の曲なら次の曲へ進み、ほかに曲が無ければ終える。止めていたなら、止めたまま
function without(state: PlayerState, songId: string): PlayerState {
  const queue = state.queue.filter((song) => song.id !== songId);
  if (queue.length === state.queue.length) return state;
  if (queue.length === 0) return stopped(state);
  const current = state.queue[state.index];
  if (current.id !== songId) return { ...state, queue, index: queue.indexOf(current) };
  const before = state.queue.slice(0, state.index).filter((song) => song.id !== songId).length;
  return { ...state, queue, index: before % queue.length, loadId: state.loadId + 1, failures: 0 };
}

export function playerReducer(state: PlayerState, action: PlayerAction): PlayerState {
  switch (action.type) {
    case "start":
      return begin(state, action.queue);
    // 一覧の表示順のまま、index の曲から再生する（並びは回さない。前の曲へは「前へ」で戻れる）。
    // 小窓に出ている曲をもう一度押したら、頭から流し直さず、再生／一時停止を切り替える（小窓のボタンと同じ動き）
    case "playFrom":
      if (state.queue[state.index]?.id === action.queue[action.index]?.id && state.queue.length > 0) return { ...state, playing: !state.playing, heldByModal: false };
      return { ...begin(state, action.queue), index: action.index };
    case "toggle":
      return { ...state, playing: !state.playing, heldByModal: false };
    case "next":
      return step(state, 1);
    case "prev":
      return step(state, -1);
    case "setVolume":
      // ゲージを動かしたら、ミュートは解ける
      return { ...state, volume: action.volume, muted: false };
    case "toggleMute":
      return { ...state, muted: !state.muted };
    case "stop":
      return stopped(state);
    case "remove":
      return without(state, action.songId);
    // モーダルの幕は YouTube のプレーヤーに重なるので、開いている間は止め、閉じたら続きから流す。
    // 自分で止めていた曲は、閉じても流さない
    case "modalOpened":
      return state.playing ? { ...state, modals: state.modals + 1, playing: false, heldByModal: true } : { ...state, modals: state.modals + 1 };
    case "modalClosed": {
      const modals = Math.max(0, state.modals - 1);
      if (modals > 0 || !state.heldByModal) return { ...state, modals };
      return { ...state, modals, heldByModal: false, playing: state.queue.length > 0 };
    }
    case "played":
      return state.playing && state.failures === 0 ? state : { ...state, playing: true, failures: 0 };
    case "paused":
      return state.playing ? { ...state, playing: false } : state;
    // 曲が終わったら次の曲を流す。1曲だけの並びでも、同じ曲を頭から流し直す。前の曲の知らせが遅れて届いたら捨てる
    case "ended":
      if (action.loadId !== state.loadId) return state;
      return { ...advance(state), playing: true };
    // 再生できない曲（削除・埋め込み不可）は次の曲へ進む。並びの全曲がだめなら、回り続けずに終える
    case "failed":
      if (action.loadId !== state.loadId || state.queue.length === 0) return state;
      if (isLastFailure(state)) return stopped(state);
      return { ...advance(state), failures: state.failures + 1 };
    case "volumeObserved":
      if (action.volume === state.volume && action.muted === state.muted) return state;
      return { ...state, volume: action.volume, muted: action.muted };
  }
}
