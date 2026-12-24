import { describe, expect, it } from "vitest";
import { LIMITS } from "@/lib/constants";
import { cleanHitokoto, cleanHitokotoInput, isHitokotoTooLong } from "@/lib/hitokoto";

const MAX = LIMITS.oshiCommentMaxLength;

describe("cleanHitokoto", () => {
  it("改行と、半角・全角の空白を取り除く", () => {
    expect(cleanHitokoto(" 最高 すぎて\r\n無限\u3000ループ\t\n")).toBe("最高すぎて無限ループ");
  });

  it("空白だけなら空になる", () => {
    expect(cleanHitokoto(" \u3000\n")).toBe("");
  });

  it("上限を超えた文も切らずに残す", () => {
    expect(cleanHitokoto("あ ".repeat(MAX + 3))).toBe("あ".repeat(MAX + 3));
  });
});

describe("cleanHitokotoInput", () => {
  it("途中に空白入りの文を入れても、カーソルは入れた文の直後に残る", () => {
    expect(cleanHitokotoInput("最高ほんま にすぎて", 7)).toEqual({ text: "最高ほんまにすぎて", caret: 6 });
  });

  it("上限いっぱいの文の頭に足すと、足した分も元の文も残り、カーソルは足した文の直後に残る", () => {
    const full = "あ".repeat(MAX);
    expect(cleanHitokotoInput(`い い い${full}`, 5)).toEqual({ text: `いいい${full}`, caret: 3 });
  });
});

describe("isHitokotoTooLong", () => {
  it("上限ちょうどまでは投稿でき、1文字でも超えたら止める", () => {
    expect(isHitokotoTooLong("")).toBe(false);
    expect(isHitokotoTooLong("あ".repeat(MAX))).toBe(false);
    expect(isHitokotoTooLong("あ".repeat(MAX + 1))).toBe(true);
  });
});
