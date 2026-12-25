import { describe, expect, it } from "vitest";

import { dialogOpenWhile, queueWithout } from "./delete-flow";

describe("dialogOpenWhile", () => {
  it("消している間は、閉じようとしても開いたまま", () => {
    expect(dialogOpenWhile(true, false)).toBe(true);
  });

  it("消していなければ、言われたとおりに開け閉めする", () => {
    expect(dialogOpenWhile(false, false)).toBe(false);
    expect(dialogOpenWhile(false, true)).toBe(true);
  });
});

describe("queueWithout", () => {
  const [a, b, c] = [{ id: "a" }, { id: "b" }, { id: "c" }];

  it("並びに無い曲なら、小窓は触らない", () => {
    expect(queueWithout([a, b], 0, "x")).toBeNull();
    expect(queueWithout([], 0, "a")).toBeNull();
  });

  it("今の曲を消したら、次の曲が先頭になる", () => {
    expect(queueWithout([a, b, c], 1, "b")).toEqual([c, a]);
  });

  it("末尾の今の曲を消したら、先頭の曲へ回る", () => {
    expect(queueWithout([a, b, c], 2, "c")).toEqual([a, b]);
  });

  it("ほかの曲を消したら、今の曲は先頭のまま、順番も変わらない", () => {
    expect(queueWithout([a, b, c], 1, "a")).toEqual([b, c]);
    expect(queueWithout([a, b, c], 1, "c")).toEqual([b, a]);
  });

  it("1曲だけの並びでその曲を消したら、空になる", () => {
    expect(queueWithout([a], 0, "a")).toEqual([]);
  });
});
