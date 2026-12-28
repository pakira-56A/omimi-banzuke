import { describe, expect, it, vi } from "vitest";

import { readProgress } from "./use-youtube-player";

describe("再生位置の読み取り", () => {
  it("曲を替えている途中は、プレーヤーを読まずに頭（0秒）にする（前の曲の位置を、新しい曲の位置にしない）", () => {
    const read = vi.fn(() => ({ position: 123, duration: 240 }));
    expect(readProgress(true, null, read)).toEqual({ position: 0, duration: 0 });
    expect(read).not.toHaveBeenCalled();
  });

  it("曲を替えている途中でも、途中から始める曲はその位置にする", () => {
    expect(readProgress(true, { position: 30, duration: 200 }, () => ({ position: 123, duration: 240 }))).toEqual({ position: 30, duration: 200 });
  });

  it("替え終わったら、プレーヤーから読んだ値にする（小数は切り捨て）", () => {
    expect(readProgress(false, null, () => ({ position: 12.7, duration: 240.9 }))).toEqual({ position: 12, duration: 240 });
  });

  it("途中から始める曲が流れ出すまでは、位置は始める位置のまま、長さは読めた値（読めなければ覚えていた値）", () => {
    expect(readProgress(false, { position: 30, duration: 200 }, () => ({ position: 0, duration: 240 }))).toEqual({ position: 30, duration: 240 });
    expect(readProgress(false, { position: 30, duration: 200 }, () => ({ position: 0, duration: 0 }))).toEqual({ position: 30, duration: 200 });
  });
});
