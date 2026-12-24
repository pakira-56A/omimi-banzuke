import { describe, expect, it } from "vitest";
import { LIMITS } from "@/lib/constants";
import { cleanHitokoto } from "@/lib/hitokoto";

const MAX = LIMITS.oshiCommentMaxLength;

describe("cleanHitokoto", () => {
  it("改行と、半角・全角の空白を取り除く", () => {
    expect(cleanHitokoto(" 最高 すぎて\r\n無限\u3000ループ\t\n")).toBe("最高すぎて無限ループ");
  });

  it("空白だけなら空になる", () => {
    expect(cleanHitokoto(" \u3000\n")).toBe("");
  });

  it("空白を除いたあとの文字数で、上限まで残す", () => {
    expect(cleanHitokoto("あ ".repeat(MAX))).toBe("あ".repeat(MAX));
    expect(cleanHitokoto("あ".repeat(MAX + 1))).toBe("あ".repeat(MAX));
  });

  it("上限の所で絵文字が半分に切れたら、その絵文字ごと外す", () => {
    expect(cleanHitokoto(`${"あ".repeat(MAX - 1)}🤯`)).toBe("あ".repeat(MAX - 1));
  });
});
