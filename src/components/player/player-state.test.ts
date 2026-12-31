import { describe, expect, it } from "vitest";
import {
  INITIAL_PLAYER_STATE,
  isLastFailure,
  parseSavedPlayer,
  playerReducer,
  resumeOf,
  serializePlayer,
  startPositionOf,
  type PlayerAction,
  type PlayerState,
} from "@/components/player/player-state";
import { PLAYER_STORAGE } from "@/lib/constants";
import { DEFAULT_LISTEN_FILTER, type ListenCondition } from "@/lib/listen-filter";
import type { Song } from "@/lib/songs";

function song(id: string): Song {
  return { id, videoId: `v-${id}`, title: id, postedById: "u1", isFavorite: false, postedBy: "u", category: "laugh", oshiPoints: [], favoriteCount: 0, isSensitive: false, postedAt: "2026-12-25T00:00:00Z" };
}
const QUEUE = [song("a"), song("b"), song("c")];

function run(actions: PlayerAction[], from: PlayerState = INITIAL_PLAYER_STATE): PlayerState {
  return actions.reduce(playerReducer, from);
}
const currentId = (state: PlayerState) => state.queue[state.index]?.id;

describe("playerReducer：再生の始め方", () => {
  it("start は並びの先頭から再生する", () => {
    const state = run([{ type: "start", queue: QUEUE }]);
    expect(currentId(state)).toBe("a");
    expect(state.playing).toBe(true);
  });

  it("load は並びを入れ替えて、先頭の曲を止めたまま出す", () => {
    const state = run([{ type: "start", queue: [song("x")] }, { type: "load", queue: QUEUE }]);
    expect(state.queue.map((s) => s.id)).toEqual(["a", "b", "c"]);
    expect(currentId(state)).toBe("a");
    expect(state.playing).toBe(false);
    expect(state.loadId).toBe(2);
  });

  it("モーダルの中で load したら、流していた曲があっても、閉じたあと流れ出さない", () => {
    const state = run([{ type: "start", queue: [song("x")] }, { type: "modalOpened" }, { type: "load", queue: QUEUE }, { type: "modalClosed" }]);
    expect(currentId(state)).toBe("a");
    expect(state.playing).toBe(false);
    expect(state.heldByModal).toBe(false);
    expect(state.modals).toBe(0);
  });

  it("load のあとにサムネイルを押すと、並びはそのままで、押した曲から流れる", () => {
    const state = run([{ type: "load", queue: QUEUE }, { type: "playFrom", queue: QUEUE, index: 2 }]);
    expect(state.queue.map((s) => s.id)).toEqual(["a", "b", "c"]);
    expect(currentId(state)).toBe("c");
    expect(state.playing).toBe(true);
  });

  it("playFrom は並びを一覧の順のまま保ち、押した曲から始める", () => {
    const state = run([{ type: "playFrom", queue: QUEUE, index: 1 }]);
    expect(state.queue.map((s) => s.id)).toEqual(["a", "b", "c"]);
    expect(currentId(state)).toBe("b");
    expect(state.playing).toBe(true);
  });

  it("小窓に出ている曲をもう一度押すと、頭から流し直さず、一時停止と再生を切り替える", () => {
    const first = run([{ type: "playFrom", queue: QUEUE, index: 0 }]);
    const paused = playerReducer(first, { type: "playFrom", queue: QUEUE, index: 0 });
    expect(paused.playing).toBe(false);
    expect(paused.loadId).toBe(first.loadId);
    const resumed = playerReducer(paused, { type: "playFrom", queue: QUEUE, index: 0 });
    expect(resumed.playing).toBe(true);
    expect(resumed.loadId).toBe(first.loadId);
  });

  it("別の一覧から小窓に出ている曲を押すと、読み込み直さず、並びだけその一覧に替えて流し続ける", () => {
    const first = run([{ type: "playFrom", queue: QUEUE, index: 1 }]);
    const other = playerReducer(first, { type: "playFrom", queue: [song("z"), song("b")], index: 1 });
    expect(other.queue.map((s) => s.id)).toEqual(["z", "b"]);
    expect(currentId(other)).toBe("b");
    expect(other.playing).toBe(true);
    expect(other.loadId).toBe(first.loadId);
  });

  it("止めている曲を別の一覧から押すと、読み込み直さず、並びを替えて流す", () => {
    const first = run([{ type: "playFrom", queue: QUEUE, index: 1 }, { type: "paused" }]);
    const other = playerReducer(first, { type: "playFrom", queue: [song("b"), song("z")], index: 0 });
    expect(other.queue.map((s) => s.id)).toEqual(["b", "z"]);
    expect(other.playing).toBe(true);
    expect(other.loadId).toBe(first.loadId);
  });

  it("小窓に出ていない曲を押すと、その曲を頭から流す", () => {
    const first = run([{ type: "playFrom", queue: QUEUE, index: 0 }, { type: "paused" }]);
    const second = playerReducer(first, { type: "playFrom", queue: QUEUE, index: 2 });
    expect(currentId(second)).toBe("c");
    expect(second.playing).toBe(true);
    expect(second.loadId).toBeGreaterThan(first.loadId);
  });

  it("空の並びでは再生中にしない", () => {
    expect(run([{ type: "start", queue: [] }]).playing).toBe(false);
  });
});

describe("playerReducer：前へ・次へ", () => {
  it("次へ・前へで、並びの隣の曲に替える", () => {
    const playingB = run([{ type: "playFrom", queue: QUEUE, index: 1 }]);
    expect(currentId(playerReducer(playingB, { type: "next" }))).toBe("c");
    expect(currentId(playerReducer(playingB, { type: "prev" }))).toBe("a");
  });

  it("先頭で前へ・末尾で次へを押しても、何も変えない（回り込まない）", () => {
    const first = run([{ type: "start", queue: QUEUE }]);
    expect(playerReducer(first, { type: "prev" })).toBe(first);
    const last = run([{ type: "playFrom", queue: QUEUE, index: 2 }]);
    expect(playerReducer(last, { type: "next" })).toBe(last);
  });

  it("1曲だけの並びでは、前へも次へも何も変えない", () => {
    const only = run([{ type: "start", queue: [song("a")] }]);
    expect(playerReducer(only, { type: "prev" })).toBe(only);
    expect(playerReducer(only, { type: "next" })).toBe(only);
  });

  it("止めている間に次へを押しても、止めたまま曲だけ替える", () => {
    const state = run([{ type: "start", queue: QUEUE }, { type: "paused" }, { type: "next" }]);
    expect(currentId(state)).toBe("b");
    expect(state.playing).toBe(false);
  });
});

describe("playerReducer：曲の終わり", () => {
  // 曲の終わりでも、再生できない曲でも、並びの次の曲を再生する
  it.each(["ended", "failed"] as const)("%s が届いたら、並びの次の曲を再生する", (type) => {
    const started = run([{ type: "start", queue: QUEUE }]);
    const state = playerReducer(started, { type, loadId: started.loadId });
    expect(currentId(state)).toBe("b");
    expect(state.playing).toBe(true);
    expect(state.loadId).toBeGreaterThan(started.loadId);
  });

  it("最後の曲が終わったら先頭へ戻る", () => {
    let state = run([{ type: "start", queue: QUEUE }]);
    for (let i = 0; i < 3; i++) state = playerReducer(state, { type: "ended", loadId: state.loadId });
    expect(currentId(state)).toBe("a");
  });

  it("1曲だけの並びでも、読み込み直しの番号を増やして同じ曲を流し直す", () => {
    const started = run([{ type: "start", queue: [song("a")] }]);
    const state = playerReducer(started, { type: "ended", loadId: started.loadId });
    expect(currentId(state)).toBe("a");
    expect(state.loadId).toBeGreaterThan(started.loadId);
  });

  it("前の曲の「終わった」が遅れて届いても、今の曲は飛ばさない", () => {
    const started = run([{ type: "start", queue: QUEUE }]);
    const moved = playerReducer(started, { type: "next" });
    expect(playerReducer(moved, { type: "ended", loadId: started.loadId })).toBe(moved);
  });
});

describe("playerReducer：再生できない曲", () => {
  it("同じ曲の「再生できない」が2回届いても、1曲しか飛ばさない", () => {
    const started = run([{ type: "start", queue: QUEUE }]);
    const state = run([{ type: "failed", loadId: started.loadId }, { type: "failed", loadId: started.loadId }], started);
    expect(currentId(state)).toBe("b");
  });

  it("並びの全曲が再生できなければ、回り続けずに小窓を閉じる（並びと音量は残す）", () => {
    let state = run([{ type: "start", queue: QUEUE }, { type: "setVolume", volume: 30 }]);
    for (let i = 0; i < 2; i++) state = playerReducer(state, { type: "failed", loadId: state.loadId });
    expect(isLastFailure(state)).toBe(true);
    state = playerReducer(state, { type: "failed", loadId: state.loadId });
    expect(state).toMatchObject({ queue: QUEUE, closed: true });
    expect(state.playing).toBe(false);
    expect(state.volume).toBe(30);
  });

  it("途中で1曲でも流れたら、失敗の数え直しをする", () => {
    let state = run([{ type: "start", queue: QUEUE }]);
    state = playerReducer(state, { type: "failed", loadId: state.loadId });
    state = playerReducer(state, { type: "played" });
    for (let i = 0; i < 2; i++) state = playerReducer(state, { type: "failed", loadId: state.loadId });
    // b が流れたあと、c・a と2曲だめでも、まだひと回りしていないので続ける
    expect(state.queue).toHaveLength(3);
    expect(currentId(state)).toBe("a");
  });
});

describe("playerReducer：プレーヤーからの知らせ", () => {
  it("プレーヤー側で止めたら停止、流れたら再生中にそろえる", () => {
    const started = run([{ type: "start", queue: QUEUE }]);
    const paused = playerReducer(started, { type: "paused" });
    expect(paused.playing).toBe(false);
    expect(playerReducer(paused, { type: "played" }).playing).toBe(true);
  });

  it("状態が変わらない知らせでは、同じ状態をそのまま返す（描き直さない）", () => {
    const started = run([{ type: "start", queue: QUEUE }]);
    expect(playerReducer(started, { type: "played" })).toBe(started);
  });

  it("プレーヤーの中で動かした音量・ミュートを、そのまま入れる", () => {
    const started = run([{ type: "start", queue: QUEUE }]);
    const state = playerReducer(started, { type: "volumeObserved", volume: 40, muted: true });
    expect(state.volume).toBe(40);
    expect(state.muted).toBe(true);
    expect(state.loadId).toBe(started.loadId);
  });

  it("読んだ音量・ミュートが今と同じなら、同じ状態をそのまま返す（描き直さない）", () => {
    const started = run([{ type: "start", queue: QUEUE }]);
    expect(playerReducer(started, { type: "volumeObserved", volume: started.volume, muted: started.muted })).toBe(started);
  });

  it("終了すると並びと条件は残して再生を止め、小窓を閉じた印を付けて、遅れて届く知らせを捨てられるよう番号を進める", () => {
    const started = run([{ type: "start", queue: QUEUE }]);
    const state = playerReducer(started, { type: "stop" });
    expect(state).toMatchObject({ queue: QUEUE, condition: started.condition, playing: false, closed: true });
    expect(state.loadId).toBeGreaterThan(started.loadId);
  });

  it("終了したあと同じ並びの同じ曲を押すと、止めたり流したりの切り替えではなく頭から流す", () => {
    const stopped = run([{ type: "start", queue: QUEUE }, { type: "stop" }]);
    const state = playerReducer(stopped, { type: "playFrom", queue: QUEUE, index: 0 });
    expect(state).toMatchObject({ queue: QUEUE, index: 0, playing: true, closed: false });
    expect(state.loadId).toBeGreaterThan(stopped.loadId);
  });
});

describe("playerReducer：消した曲を並びから外す", () => {
  const playingB = run([{ type: "playFrom", queue: QUEUE, index: 1 }, { type: "played" }]); // 並びは a, b, c で b を再生中

  it("並びに無い曲なら、何も変えない", () => {
    expect(playerReducer(playingB, { type: "remove", songId: "x" })).toBe(playingB);
  });

  it("ほかの曲を消しても、今の曲は読み込み直さない（頭に戻さない）", () => {
    for (const songId of ["c", "a"]) {
      const state = playerReducer(playingB, { type: "remove", songId });
      expect(currentId(state)).toBe("b");
      expect(state.loadId).toBe(playingB.loadId);
      expect(state.playing).toBe(true);
      expect(state.queue.map((s) => s.id)).not.toContain(songId);
    }
  });

  it("今の曲より前の曲を消しても、今の曲は変わらない", () => {
    const state = playerReducer(playingB, { type: "remove", songId: "a" });
    expect(currentId(state)).toBe("b");
    expect(state.index).toBe(0);
    expect(state.loadId).toBe(playingB.loadId);
  });

  it("今の曲を消したら、次の曲を読み込む", () => {
    const state = playerReducer(playingB, { type: "remove", songId: "b" });
    expect(currentId(state)).toBe("c");
    expect(state.loadId).toBeGreaterThan(playingB.loadId);
    expect(state.playing).toBe(true);
  });

  it("末尾の今の曲を消したら、先頭の曲へ回る", () => {
    const playingC = run([{ type: "next" }], playingB);
    expect(currentId(playingC)).toBe("c");
    expect(currentId(playerReducer(playingC, { type: "remove", songId: "c" }))).toBe("a");
  });

  it("止めている間に今の曲を消したら、止めたまま次の曲に替える", () => {
    const paused = playerReducer(playingB, { type: "toggle" });
    const state = playerReducer(paused, { type: "remove", songId: "b" });
    expect(currentId(state)).toBe("c");
    expect(state.playing).toBe(false);
  });

  it("1曲だけの並びでその曲を消したら、小窓を閉じる", () => {
    const state = run([{ type: "start", queue: [song("a")] }, { type: "remove", songId: "a" }]);
    expect(state.queue).toEqual([]);
    expect(state.playing).toBe(false);
  });
});

describe("playerReducer：モーダルが開いている間は止める", () => {
  const started = run([{ type: "start", queue: QUEUE }]);

  it("再生中にモーダルが開いたら止め、閉じたら続きから流す（読み込み直さない）", () => {
    const opened = playerReducer(started, { type: "modalOpened" });
    expect(opened.playing).toBe(false);
    const closed = playerReducer(opened, { type: "modalClosed" });
    expect(closed.playing).toBe(true);
    expect(closed.loadId).toBe(started.loadId);
  });

  it("自分で止めていた曲は、モーダルを閉じても流さない", () => {
    const state = run([{ type: "toggle" }, { type: "modalOpened" }, { type: "modalClosed" }], started);
    expect(state.playing).toBe(false);
  });

  it("モーダルが2枚重なっている間は、1枚閉じても止めたまま", () => {
    const one = run([{ type: "modalOpened" }, { type: "modalOpened" }, { type: "modalClosed" }], started);
    expect(one.playing).toBe(false);
    expect(playerReducer(one, { type: "modalClosed" }).playing).toBe(true);
  });

  it("モーダルの中で今の曲を消したら、閉じたあと次の曲を流す", () => {
    const state = run([{ type: "modalOpened" }, { type: "remove", songId: "a" }, { type: "modalClosed" }], started);
    expect(currentId(state)).toBe("b");
    expect(state.playing).toBe(true);
  });

  it("モーダルの中で最後の1曲を消して小窓を閉じたら、閉じたあとも流さない", () => {
    const state = run([{ type: "start", queue: [song("a")] }, { type: "modalOpened" }, { type: "remove", songId: "a" }, { type: "modalClosed" }]);
    expect(state.queue).toEqual([]);
    expect(state.playing).toBe(false);
    expect(state.modals).toBe(0);
  });

  it("モーダルが開いている間に再生を始めたら、幕の下では流さず、閉じたら流す", () => {
    for (const action of [{ type: "start", queue: QUEUE }, { type: "playFrom", queue: QUEUE, index: 1 }] satisfies PlayerAction[]) {
      const held = run([{ type: "modalOpened" }, action]);
      expect(held.playing).toBe(false);
      expect(held.heldByModal).toBe(true);
      expect(playerReducer(held, { type: "modalClosed" })).toMatchObject({ playing: true, heldByModal: false });
    }
  });

  it("モーダルが開いている間にプレーヤーが流れ出しても、再生中にせず、閉じたら流す", () => {
    const held = run([{ type: "modalOpened" }, { type: "played" }], started);
    expect(held.playing).toBe(false);
    expect(held.heldByModal).toBe(true);
    expect(playerReducer(held, { type: "played" })).toBe(held);
    expect(playerReducer(held, { type: "modalClosed" }).playing).toBe(true);
  });

  it("モーダルの中から再生を始めたら、閉じても止めない・二重に流さない", () => {
    const state = run([{ type: "modalOpened" }, { type: "start", queue: QUEUE }, { type: "modalClosed" }], started);
    expect(state.playing).toBe(true);
    expect(state.heldByModal).toBe(false);
  });

  it("何も流していないときは、モーダルを開け閉めしても何も流さない", () => {
    const state = run([{ type: "modalOpened" }, { type: "modalClosed" }]);
    expect(state.playing).toBe(false);
    expect(state.queue).toEqual([]);
  });
});

describe("ページを読み直しても続きから流す：保存", () => {
  const playingB = run([{ type: "playFrom", queue: QUEUE, index: 1 }, { type: "setVolume", volume: 40 }, { type: "toggleMute" }]);
  const at = (state: PlayerState, position: number) => ({ loadId: state.loadId, position, duration: 200 });

  it("並び・番号・流していたか・音量・ミュート・再生位置を保存して、同じ値で読み戻せる", () => {
    const saved = parseSavedPlayer(serializePlayer(playingB, at(playingB, 83)));
    expect(saved).toEqual({ queue: QUEUE, condition: null, index: 1, playing: true, volume: 40, muted: true, closed: false, position: 83, duration: 200 });
  });

  it("止めていたら、止めていたと保存する", () => {
    const paused = playerReducer(playingB, { type: "toggle" });
    expect(parseSavedPlayer(serializePlayer(paused, at(paused, 10)))?.playing).toBe(false);
  });

  it("モーダルのせいで止めている間は、流していたと保存する", () => {
    const held = playerReducer(playingB, { type: "modalOpened" });
    expect(parseSavedPlayer(serializePlayer(held, null))?.playing).toBe(true);
  });

  it("前の曲の再生位置は使わない（曲を替えた直後は頭から）", () => {
    const next = playerReducer(playingB, { type: "next" });
    expect(parseSavedPlayer(serializePlayer(next, at(playingB, 83)))?.position).toBe(0);
  });

  it("終了したあとは、並びを残して「閉じた・止まっている」で保存する。並びが空なら保存を消す（null を返す）", () => {
    const stopped = playerReducer(playingB, { type: "stop" });
    expect(parseSavedPlayer(serializePlayer(stopped, at(playingB, 83)))).toMatchObject({ queue: QUEUE, closed: true, playing: false });
    expect(serializePlayer(INITIAL_PLAYER_STATE, null)).toBeNull();
  });

  it("並びが上限より長いときは、今の曲のまわりだけを残す", () => {
    const long = Array.from({ length: PLAYER_STORAGE.maxQueue + 50 }, (_, i) => song(`s${i}`));
    for (const index of [0, 120, long.length - 1]) {
      const state = run([{ type: "playFrom", queue: long, index }]);
      const saved = parseSavedPlayer(serializePlayer(state, null));
      expect(saved?.queue).toHaveLength(PLAYER_STORAGE.maxQueue);
      expect(saved?.queue[saved.index].id).toBe(`s${index}`);
    }
  });
});

describe("ページを読み直しても続きから流す：読み込んだ値の確かめ", () => {
  const good = { version: PLAYER_STORAGE.version, queue: QUEUE, index: 1, playing: true, volume: 70, muted: false, position: 12, duration: 200 };
  const parse = (value: unknown) => parseSavedPlayer(JSON.stringify(value));

  it("正しい値は通す。知らない項目は捨てる", () => {
    const saved = parse({ ...good, extra: 1, queue: [{ ...QUEUE[0], extra: "x" }, QUEUE[1]] });
    expect(saved).toEqual({ queue: [QUEUE[0], QUEUE[1]], condition: null, index: 1, playing: true, volume: 70, muted: false, closed: false, position: 12, duration: 200 });
  });

  it("センシティブの印が無い古い値は、印なし（false）で戻す。印つきはそのまま戻す", () => {
    const old: Record<string, unknown> = { ...QUEUE[0] };
    delete old.isSensitive;
    expect(parse({ ...good, queue: [old], index: 0 })?.queue).toEqual([QUEUE[0]]);
    expect(parse({ ...good, queue: [{ ...QUEUE[0], isSensitive: true }], index: 0 })?.queue[0].isSensitive).toBe(true);
  });

  it("保存が無い・JSON でない・オブジェクトでない値は捨てる", () => {
    for (const raw of [null, "", "{", "null", "[]", "42", '"text"']) expect(parseSavedPlayer(raw)).toBeNull();
  });

  it("形の合わない値は捨てる", () => {
    const broken = [
      { ...good, version: PLAYER_STORAGE.version + 1 },
      { ...good, queue: [] },
      { ...good, queue: "abc" },
      { ...good, queue: [null] },
      { ...good, queue: [{ ...QUEUE[0], videoId: "a b<script>" }] },
      { ...good, queue: [{ ...QUEUE[0], id: 1 }] },
      ...[0, -1, 1.5, "90", null, PLAYER_STORAGE.maxSeconds + 1].map((startSeconds) => ({ ...good, queue: [{ ...QUEUE[0], startSeconds }], index: 0 })),
      { ...good, queue: [{ ...QUEUE[0], isSensitive: "yes" }], index: 0 },
      { ...good, queue: [{ ...QUEUE[0], category: "unknown" }] },
      { ...good, queue: [{ ...QUEUE[0], oshiPoints: ["unknown"] }] },
      { ...good, queue: [QUEUE[0], { id: "only-id" }] },
      { ...good, queue: Array.from({ length: PLAYER_STORAGE.maxQueue + 1 }, () => QUEUE[0]) },
      { ...good, playing: "yes" },
      { ...good, muted: 1 },
      { ...good, volume: 101 },
      { ...good, volume: -1 },
      { ...good, volume: "70" },
      { ...good, position: -5 },
      { ...good, position: null },
      { ...good, position: PLAYER_STORAGE.maxSeconds + 1 },
      { ...good, duration: "long" },
    ];
    for (const value of broken) expect(parse(value)).toBeNull();
  });

  it("番号が範囲外・整数でない値は捨てる", () => {
    for (const index of [-1, QUEUE.length, 1.5, "1", null]) expect(parse({ ...good, index })).toBeNull();
  });
});

describe("ページを読み直しても続きから流す：復元", () => {
  const saved = { queue: QUEUE, condition: null, index: 2, playing: true, volume: 30, muted: true, closed: false, position: 45, duration: 180 };

  it("保存した曲・音量・ミュートに戻り、同じ位置から流す", () => {
    const state = run([{ type: "restore", saved }]);
    expect(currentId(state)).toBe("c");
    expect(state).toMatchObject({ playing: true, volume: 30, muted: true });
    expect(resumeOf(state)).toMatchObject({ position: 45, duration: 180 });
  });

  it("止めていたなら、止めたまま同じ位置で戻る", () => {
    const state = run([{ type: "restore", saved: { ...saved, playing: false } }]);
    expect(state.playing).toBe(false);
    expect(resumeOf(state)?.position).toBe(45);
  });

  it("自動再生を止められたら（paused の知らせ）、同じ位置のまま止まる", () => {
    const state = run([{ type: "restore", saved }, { type: "paused" }]);
    expect(state.playing).toBe(false);
    expect(currentId(state)).toBe("c");
    expect(resumeOf(state)?.position).toBe(45);
  });

  it("曲を替えたら、途中からではなく頭から流す", () => {
    expect(resumeOf(run([{ type: "restore", saved }, { type: "prev" }]))).toBeNull();
    expect(resumeOf(run([{ type: "restore", saved }, { type: "ended", loadId: 1 }]))).toBeNull();
    expect(resumeOf(run([{ type: "restore", saved }, { type: "playFrom", queue: QUEUE, index: 0 }]))).toBeNull();
  });

  it("流している曲のサムネイルを押したら、位置を保ったまま止める", () => {
    const state = run([{ type: "restore", saved }, { type: "playFrom", queue: QUEUE, index: 2 }]);
    expect(state.playing).toBe(false);
    expect(resumeOf(state)?.position).toBe(45);
  });

  it("もう曲を流し始めていたら、復元しない", () => {
    const state = run([{ type: "start", queue: QUEUE }, { type: "restore", saved }]);
    expect(currentId(state)).toBe("a");
    expect(resumeOf(state)).toBeNull();
  });

  it("モーダルが開いている間に戻ったら止めておき、閉じたら流す", () => {
    const held = run([{ type: "modalOpened" }, { type: "restore", saved }]);
    expect(held.playing).toBe(false);
    expect(playerReducer(held, { type: "modalClosed" }).playing).toBe(true);
  });

  it("復元した状態を保存し直しても、プレーヤーが位置を答えるまでは元の位置を保つ", () => {
    const state = run([{ type: "restore", saved }]);
    expect(parseSavedPlayer(serializePlayer(state, null))).toEqual(saved);
  });

  it("終了したあとに読み直すと、並びは戻るが小窓は閉じたまま流れない", () => {
    const stopped = run([{ type: "restore", saved }, { type: "stop" }]);
    const again = parseSavedPlayer(serializePlayer(stopped, null));
    expect(again).toMatchObject({ queue: QUEUE, closed: true, playing: false });
    expect(run([{ type: "restore", saved: again! }])).toMatchObject({ queue: QUEUE, closed: true, playing: false });
  });
});

describe("開始秒つきの曲", () => {
  // a は90秒から、b は頭から、c は30秒から
  const queue = [{ ...song("a"), startSeconds: 90 }, song("b"), { ...song("c"), startSeconds: 30 }];
  const first = run([{ type: "start", queue }]);
  const reload = (state: PlayerState, reported: Parameters<typeof serializePlayer>[1]) => {
    const saved = parseSavedPlayer(serializePlayer(state, reported));
    if (!saved) throw new Error("保存が読めない");
    return run([{ type: "restore", saved }]);
  };

  it("流し始め・次へ・前へ・一覧から選んだときは、その曲の開始秒から始まる", () => {
    expect(startPositionOf(first)).toBe(90);
    const second = playerReducer(first, { type: "next" });
    expect(startPositionOf(second)).toBe(0);
    expect(startPositionOf(playerReducer(second, { type: "prev" }))).toBe(90);
    expect(startPositionOf(run([{ type: "playFrom", queue, index: 2 }]))).toBe(30);
  });

  it("曲が終わったあとの自動送りと、1曲だけの繰り返しでも、開始秒から始まる", () => {
    const last = run([{ type: "playFrom", queue, index: 2 }]);
    expect(startPositionOf(playerReducer(last, { type: "ended", loadId: last.loadId }))).toBe(90);
    const only = run([{ type: "start", queue: [queue[0]] }]);
    const again = playerReducer(only, { type: "ended", loadId: only.loadId });
    expect(again.loadId).not.toBe(only.loadId);
    expect(startPositionOf(again)).toBe(90);
  });

  it("読み直したら、開始秒でなく聴いていた位置から続ける。頭へ戻していたなら頭から", () => {
    for (const position of [120, 0]) {
      expect(startPositionOf(reload(first, { loadId: first.loadId, position, duration: 200 }))).toBe(position);
    }
  });

  it("位置が届く前に読み直しても、頭でなく開始秒に戻る", () => {
    expect(startPositionOf(reload(first, null))).toBe(90);
    // 前の曲の位置しか届いていないとき
    const last = run([{ type: "next" }, { type: "next" }], first);
    expect(startPositionOf(reload(last, { loadId: first.loadId, position: 120, duration: 200 }))).toBe(30);
  });

  it("読み直したあとに曲を替えたら、替えた曲の開始秒から始まる", () => {
    const restored = reload(first, { loadId: first.loadId, position: 120, duration: 200 });
    expect(startPositionOf(run([{ type: "next" }, { type: "next" }], restored))).toBe(30);
  });
});

// 再生リストの画面で「いまの絞り込み」を見せるために、並びを作った条件を並びと一緒に持つ
describe("並びを作った絞り込みの条件", () => {
  const condition: ListenCondition = { filter: { ...DEFAULT_LISTEN_FILTER, target: "user", excludeSensitive: true }, poster: { id: "u1", name: "u" } };

  it("絞り込みモーダルから入れた並び（start・load）は、条件を持つ。条件なしで入れた並びは不明（null）", () => {
    expect(run([{ type: "start", queue: QUEUE, condition }]).condition).toEqual(condition);
    expect(run([{ type: "load", queue: QUEUE, condition }]).condition).toEqual(condition);
    expect(run([{ type: "start", queue: QUEUE, condition }, { type: "start", queue: QUEUE }]).condition).toBeNull();
  });

  it("同じ並びの中で曲を選んでも（再生リストの画面）、次へ・前へでも、条件は残る", () => {
    const state = run([{ type: "load", queue: QUEUE, condition }, { type: "playFrom", queue: QUEUE, index: 2 }, { type: "prev" }, { type: "playFrom", queue: QUEUE, index: 1 }]);
    expect(currentId(state)).toBe("b");
    expect(state.condition).toEqual(condition);
  });

  it("別の一覧の曲を押して並びが替わったら、条件は不明になる（流している曲を押したときも）", () => {
    const other = [song("c"), song("d")];
    expect(run([{ type: "start", queue: QUEUE, condition }, { type: "playFrom", queue: other, index: 1 }]).condition).toBeNull();
    expect(run([{ type: "start", queue: [song("c"), song("a")], condition }, { type: "playFrom", queue: other, index: 0 }]).condition).toBeNull();
  });

  it("保存して読み戻しても、復元しても、条件は残る。形の合わない条件は不明として、並びは通す", () => {
    const state = run([{ type: "start", queue: QUEUE, condition }]);
    const saved = parseSavedPlayer(serializePlayer(state, null));
    expect(saved?.condition).toEqual(condition);
    expect(run([{ type: "restore", saved: saved! }]).condition).toEqual(condition);
    const broken = JSON.stringify({ ...JSON.parse(serializePlayer(state, null)!), condition: { filter: { order: "x" } } });
    expect(parseSavedPlayer(broken)).toMatchObject({ queue: QUEUE, condition: null });
  });
});
