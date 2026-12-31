import { PLAYER_STORAGE } from "@/lib/constants";
import { parseListenCondition, type ListenCondition } from "@/lib/listen-filter";
import { isCategory, isOshiPoint, isRecord, parseSavedRecord } from "@/lib/saved-value";
import type { Song } from "@/lib/songs";

// 曲のどこまで流したか（秒）と、曲の長さ（秒）。loadId は、どの読み込みの値かの印
export type PlayerProgress = { loadId: number; position: number; duration: number };

// 再生の状態と、その進め方（次の曲の決め方・再生できない曲の飛ばし方）。画面や YouTube に触らない計算だけを置く
export type PlayerState = {
  queue: Song[];
  // 今の並びを作ったときの絞り込みの条件。絞り込みモーダルから入れた並びだけが持つ。一覧の曲を押して並びが替わったら null（不明）
  condition: ListenCondition | null;
  index: number;
  playing: boolean;
  volume: number; // 0〜100
  muted: boolean; // 音量アイコンで切り替える。音量の値は覚えたまま、音だけ消す
  // 曲を読み込み直すたびに1つ増える番号。同じ曲をもう一度最初から（開始秒があればそこから）流すときも増える
  loadId: number;
  // 続けて再生できなかった曲の数。1曲でも流れたら0に戻す
  failures: number;
  // 開いているモーダルの数と、モーダルが開いたせいで止めているか（閉じたら続きから流す）
  modals: number;
  heldByModal: boolean;
  // 小窓を終了ボタンで閉じたか。閉じても並びと条件は残す（再生リストの画面に一覧が残る）。曲を流す・並びを入れると false に戻る
  closed: boolean;
  // ページを読み直す前に流していた位置。読み直したあと、同じ loadId の曲をここから続ける（曲を替えたら使わない）
  resume: PlayerProgress | null;
};

// ページを読み直しても続きから流せるように、sessionStorage へ置く中身
export type SavedPlayer = {
  queue: Song[];
  condition: ListenCondition | null;
  index: number;
  playing: boolean; // 流していたか（モーダルのせいで止めていた間も、流していた扱い）
  volume: number;
  muted: boolean;
  closed: boolean; // 小窓を閉じていたか（読み直しても、小窓は出さず一覧だけ残す）
  position: number;
  duration: number;
};

export type PlayerAction =
  // condition は、並びを作った絞り込みの条件（絞り込みモーダルが渡す）
  | { type: "start"; queue: Song[]; condition?: ListenCondition }
  | { type: "playFrom"; queue: Song[]; index: number }
  // 並びだけ入れ替えて、先頭の曲を止めたまま出す（再生リストの画面で見るため）
  | { type: "load"; queue: Song[]; condition?: ListenCondition }
  | { type: "toggle" }
  | { type: "next" }
  | { type: "prev" }
  | { type: "setVolume"; volume: number }
  | { type: "toggleMute" }
  | { type: "stop" }
  | { type: "remove"; songId: string }
  // ページを読み直したあと、sessionStorage に残っていた状態へ戻す
  | { type: "restore"; saved: SavedPlayer }
  | { type: "modalOpened" }
  | { type: "modalClosed" }
  // ここから下は、YouTube のプレーヤーから届く知らせ
  | { type: "played" }
  | { type: "paused" }
  | { type: "ended"; loadId: number }
  | { type: "failed"; loadId: number }
  // プレーヤーの中の音量・ミュートを動かした（読んだ値をそのまま入れる）
  | { type: "volumeObserved"; volume: number; muted: boolean };

export const INITIAL_PLAYER_STATE: PlayerState = { queue: [], condition: null, index: 0, playing: false, volume: 70, muted: false, loadId: 0, failures: 0, modals: 0, heldByModal: false, closed: false, resume: null };

// 並びの全曲が続けて再生できなかったか（次の1回の失敗で、ひと回りするか）
export function isLastFailure(state: PlayerState): boolean {
  return state.failures + 1 >= state.queue.length;
}

// 流したいときの、再生中かどうかの入れ方。モーダルが開いている間は幕の下で流さず、止めておいて、閉じたら流す
function playOrHold(state: PlayerState, wanted: boolean): Pick<PlayerState, "playing" | "heldByModal"> {
  const held = wanted && state.modals > 0;
  return { playing: wanted && !held, heldByModal: held };
}

// 並びが同じか（曲の id の列で比べる）
function isSameQueue(a: Song[], b: Song[]): boolean {
  return a.length === b.length && a.every((song, at) => song.id === b[at].id);
}

function begin(state: PlayerState, queue: Song[], condition: ListenCondition | null): PlayerState {
  return { ...state, queue, condition, index: 0, closed: false, ...playOrHold(state, queue.length > 0), loadId: state.loadId + 1, failures: 0 };
}

// 並びを入れ替えて、先頭の曲を止めたまま小窓に出す。流していた曲は止まる。
// モーダルのせいで止めていた印も消すので、モーダルを閉じても流れ出さない
function loaded(state: PlayerState, queue: Song[], condition: ListenCondition | null): PlayerState {
  return { ...state, queue, condition, index: 0, closed: false, playing: false, heldByModal: false, loadId: state.loadId + 1, failures: 0 };
}

// 一覧の曲を押した。小窓に出ている曲でなければ、その曲を頭から流す。
// 小窓に出ている曲を、同じ並びで押したら、頭から流し直さず、再生／一時停止を切り替える（小窓のボタンと同じ動き）。
// 別の一覧から押したら、曲は読み込み直さず、並びだけその一覧に入れ替えて流す（次へ・前へが、押した一覧の順になる）。
// 並びが替わったら、並びを作った条件は不明（null）にする。同じ並びのまま（再生リストの画面で押した）なら条件は残す
function playedFrom(state: PlayerState, queue: Song[], index: number): PlayerState {
  const same = isSameQueue(state.queue, queue);
  const isCurrent = !state.closed && state.queue.length > 0 && state.queue[state.index].id === queue[index]?.id;
  if (!isCurrent) return { ...begin(state, queue, same ? state.condition : null), index };
  if (same) return { ...state, playing: !state.playing, heldByModal: false };
  return { ...state, queue, condition: null, index, ...playOrHold(state, true) };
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

// 並びも条件も消して、最初の状態へ戻す（音量だけ残す）
function cleared(state: PlayerState): PlayerState {
  return { ...INITIAL_PLAYER_STATE, volume: state.volume, muted: state.muted, modals: state.modals, loadId: state.loadId + 1 };
}

// 小窓の終了ボタン。再生を止めて小窓を消すが、並びと条件は残す（再生リストの画面の一覧と条件はそのまま。サムネイルを押すとまた流れる）
function stopped(state: PlayerState): PlayerState {
  if (state.queue.length === 0) return cleared(state);
  return { ...state, playing: false, heldByModal: false, closed: true, loadId: state.loadId + 1, failures: 0, resume: null };
}

// 消した曲を並びから外す。今の曲でなければ、流している曲はそのまま（読み込み直さない）。
// 今の曲なら次の曲へ進み、ほかに曲が無ければ終える。止めていたなら、止めたまま
function without(state: PlayerState, songId: string): PlayerState {
  const queue = state.queue.filter((song) => song.id !== songId);
  if (queue.length === state.queue.length) return state;
  if (queue.length === 0) return cleared(state);
  const current = state.queue[state.index];
  if (current.id !== songId) return { ...state, queue, index: queue.indexOf(current) };
  const before = state.queue.slice(0, state.index).filter((song) => song.id !== songId).length;
  return { ...state, queue, index: before % queue.length, loadId: state.loadId + 1, failures: 0 };
}

// 読み直す前の状態へ戻す。もう曲を流し始めていたら、そちらを優先して何もしない。
// モーダルが開いている間に戻ったら、止めておいて、閉じたら流す
function restored(state: PlayerState, saved: SavedPlayer): PlayerState {
  if (state.queue.length > 0) return state;
  const loadId = state.loadId + 1;
  return {
    ...state,
    queue: saved.queue,
    condition: saved.condition,
    index: saved.index,
    ...playOrHold(state, saved.playing && !saved.closed),
    closed: saved.closed,
    volume: saved.volume,
    muted: saved.muted,
    loadId,
    failures: 0,
    resume: { loadId, position: saved.position, duration: saved.duration },
  };
}

// 今の曲を、途中から続けるための位置。読み直す前の曲のままのときだけ返す
export function resumeOf(state: Pick<PlayerState, "loadId" | "resume">): PlayerProgress | null {
  return state.resume?.loadId === state.loadId ? state.resume : null;
}

// 今の曲を流し始める位置（秒）。読み直す前の続きがあればその位置、無ければ曲の開始秒、それも無ければ頭
export function startPositionOf(state: Pick<PlayerState, "loadId" | "resume" | "queue" | "index">): number {
  return resumeOf(state)?.position ?? state.queue[state.index]?.startSeconds ?? 0;
}

// sessionStorage へ置く文字列を作る。曲が無い（終了した）ときは null（保存を消す）。
// reported は、プレーヤーから読んだ今の位置。今の曲の値でなければ使わない
export function serializePlayer(state: PlayerState, reported: PlayerProgress | null): string | null {
  if (state.queue.length === 0) return null;
  const progress = reported?.loadId === state.loadId ? reported : resumeOf(state);
  // 並びが長すぎるときは、今の曲のまわりだけを残す
  const from = Math.max(0, Math.min(state.index - Math.floor(PLAYER_STORAGE.maxQueue / 2), state.queue.length - PLAYER_STORAGE.maxQueue));
  const saved: SavedPlayer = {
    queue: state.queue.slice(from, from + PLAYER_STORAGE.maxQueue),
    condition: state.condition,
    index: state.index - from,
    playing: !state.closed && (state.playing || state.heldByModal),
    closed: state.closed,
    volume: state.volume,
    muted: state.muted,
    position: progress?.position ?? startPositionOf(state),
    duration: progress?.duration ?? 0,
  };
  return JSON.stringify({ version: PLAYER_STORAGE.version, ...saved });
}

const isText = (value: unknown): value is string => typeof value === "string" && value.length > 0;
const isOptionalText = (value: unknown): value is string | undefined => value === undefined || typeof value === "string";
// 0 以上 max 以下の数か（NaN・無限大・文字列などは通さない）
const isWithin = (value: unknown, max: number): value is number => typeof value === "number" && value >= 0 && value <= max;

// 開始秒は、無いか、1以上の整数（この項目ができる前の保存には無い）
const isOptionalStart = (value: unknown): value is number | undefined => value === undefined || (isWithin(value, PLAYER_STORAGE.maxSeconds) && Number.isInteger(value) && value > 0);

// センシティブの印は、無いか、boolean（この項目ができる前の保存には無い。無ければ印なしとして通す）
const isOptionalFlag = (value: unknown): value is boolean | undefined => value === undefined || typeof value === "boolean";

// 保存されていた1曲を確かめる。形が合わなければ null。知らない項目は捨てる
function parseSong(value: unknown): Song | null {
  if (!isRecord(value)) return null;
  const { id, videoId, title, startSeconds, postedById, isFavorite, postedBy, postedByIconUrl, category, oshiPoints, favoriteCount, comment, isSensitive, postedAt } = value;
  if (!isText(id) || !isText(videoId) || !PLAYER_STORAGE.videoIdPattern.test(videoId) || !isText(title) || !isOptionalStart(startSeconds)) return null;
  if (!isText(postedById) || typeof postedBy !== "string" || typeof postedAt !== "string" || typeof isFavorite !== "boolean") return null;
  if (!isCategory(category) || !Array.isArray(oshiPoints) || !oshiPoints.every(isOshiPoint)) return null;
  if (!isWithin(favoriteCount, Number.MAX_SAFE_INTEGER) || !isOptionalText(postedByIconUrl) || !isOptionalText(comment) || !isOptionalFlag(isSensitive)) return null;
  return { id, videoId, title, startSeconds, postedById, isFavorite, postedBy, postedByIconUrl, category, oshiPoints, favoriteCount, comment, isSensitive: isSensitive ?? false, postedAt };
}

// sessionStorage から読んだ文字列を確かめる。壊れた値・形の合わない値・範囲外の番号は捨てて null を返す（例外は出さない）
export function parseSavedPlayer(raw: string | null): SavedPlayer | null {
  const value = parseSavedRecord(raw, PLAYER_STORAGE.version);
  if (!value) return null;
  const { queue, condition, index, playing, volume, muted, closed, position, duration } = value;
  if (!Array.isArray(queue) || queue.length === 0 || queue.length > PLAYER_STORAGE.maxQueue) return null;
  const songs = queue.map(parseSong).filter((song) => song !== null);
  if (songs.length !== queue.length) return null;
  if (!isWithin(index, songs.length - 1) || !Number.isInteger(index)) return null;
  if (typeof playing !== "boolean" || typeof muted !== "boolean" || !isOptionalFlag(closed) || !isWithin(volume, 100)) return null;
  if (!isWithin(position, PLAYER_STORAGE.maxSeconds) || !isWithin(duration, PLAYER_STORAGE.maxSeconds)) return null;
  // 条件は、無い（この項目ができる前の保存・条件なしの並び）か形が合わなければ、不明として通す
  return { queue: songs, condition: parseListenCondition(condition), index, playing, volume: Math.round(volume), muted, closed: closed ?? false, position: Math.floor(position), duration: Math.floor(duration) };
}

export function playerReducer(state: PlayerState, action: PlayerAction): PlayerState {
  switch (action.type) {
    case "start":
      return begin(state, action.queue, action.condition ?? null);
    // 一覧の表示順のまま、index の曲から再生する（並びは回さない。前の曲へは「前へ」で戻れる）
    case "playFrom":
      return playedFrom(state, action.queue, action.index);
    case "load":
      return loaded(state, action.queue, action.condition ?? null);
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
    case "restore":
      return restored(state, action.saved);
    // モーダルの幕は YouTube のプレーヤーに重なるので、開いている間は止め、閉じたら続きから流す。
    // 自分で止めていた曲は、閉じても流さない
    case "modalOpened":
      return state.playing ? { ...state, modals: state.modals + 1, playing: false, heldByModal: true } : { ...state, modals: state.modals + 1 };
    case "modalClosed": {
      const modals = Math.max(0, state.modals - 1);
      if (modals > 0 || !state.heldByModal) return { ...state, modals };
      return { ...state, modals, heldByModal: false, playing: state.queue.length > 0 };
    }
    // モーダルが開いている間に流れ出したら、再生中にはせず、閉じたら流す
    case "played": {
      if (state.closed) return state;
      const next = playOrHold(state, true);
      if (next.playing === state.playing && next.heldByModal === state.heldByModal && state.failures === 0) return state;
      return { ...state, ...next, failures: 0 };
    }
    case "paused":
      return state.playing ? { ...state, playing: false } : state;
    // 曲が終わったら次の曲を流す。1曲だけの並びでも、同じ曲を流し直す。前の曲の知らせが遅れて届いたら捨てる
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
