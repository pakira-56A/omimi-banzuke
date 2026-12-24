import { describe, expect, it } from "vitest";
import { hitokotoFontSize, userNameLine } from "@/lib/share-image-text";

describe("hitokotoFontSize", () => {
  it("幅1000に折り返しても、どの長さでも高さ350（ロゴに重ならない範囲）に収まる", () => {
    for (let length = 1; length <= 50; length++) {
      const size = hitokotoFontSize("あ".repeat(length));
      const lines = Math.ceil(length / Math.floor(1000 / size));
      expect(lines * size * 1.35, `${length}字`).toBeLessThanOrEqual(350);
    }
  });
});

describe("userNameLine", () => {
  it("短い名前はそのまま、いちばん大きい字で出す", () => {
    expect(userNameLine("こたつ番長")).toEqual({ text: "こたつ番長が", fontSize: 88 });
  });

  it("長い名前は「…」で切り、1行の幅に収める", () => {
    const { text, fontSize } = userNameLine("あ".repeat(40));
    expect(text).toBe(`${"あ".repeat(17)}…が`);
    expect(fontSize * text.length).toBeLessThanOrEqual(1040);
  });
});
