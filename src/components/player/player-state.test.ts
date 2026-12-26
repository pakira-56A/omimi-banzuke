import { describe, expect, it } from "vitest";
import { INITIAL_PLAYER_STATE, isLastFailure, playerReducer, type PlayerAction, type PlayerState } from "@/components/player/player-state";
import type { Song } from "@/lib/songs";

function song(id: string): Song {
  return { id, videoId: `v-${id}`, title: id, postedById: "u1", isFavorite: false, postedBy: "u", category: "laugh", oshiPoints: [], favoriteCount: 0, postedAt: "2026-12-25T00:00:00Z" };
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

  it("別の一覧から小窓に出ている曲を押しても、並びは替えずに切り替える", () => {
    const first = run([{ type: "playFrom", queue: QUEUE, index: 1 }]);
    const other = playerReducer(first, { type: "playFrom", queue: [song("b"), song("z")], index: 0 });
    expect(other.queue.map((s) => s.id)).toEqual(["a", "b", "c"]);
    expect(other.playing).toBe(false);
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

  it("並びの全曲が再生できなければ、回り続けずに終える（音量は残す）", () => {
    let state = run([{ type: "start", queue: QUEUE }, { type: "setVolume", volume: 30 }]);
    for (let i = 0; i < 2; i++) state = playerReducer(state, { type: "failed", loadId: state.loadId });
    expect(isLastFailure(state)).toBe(true);
    state = playerReducer(state, { type: "failed", loadId: state.loadId });
    expect(state.queue).toEqual([]);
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

  it("終了すると並びを空にし、遅れて届く知らせを捨てられるよう番号を進める", () => {
    const started = run([{ type: "start", queue: QUEUE }]);
    const state = playerReducer(started, { type: "stop" });
    expect(state.queue).toEqual([]);
    expect(state.loadId).toBeGreaterThan(started.loadId);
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
