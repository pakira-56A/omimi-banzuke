import { describe, expect, it } from "vitest";
import { LIMITS } from "@/lib/constants";
import { cleanHitokoto, cleanHitokotoInput } from "@/lib/hitokoto";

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

  it.each(["🤯", "👨‍👩‍👧", "🇯🇵", "👍🏽", "❤️"])("上限の所で %s が入りきらなければ、途中で切らずに丸ごと外す", (emoji) => {
    for (let short = 1; short < emoji.length; short++) {
      const text = "あ".repeat(MAX - short);
      expect(cleanHitokoto(`${text}${emoji}`)).toBe(text);
    }
    const fits = `${"あ".repeat(MAX - emoji.length)}${emoji}`;
    expect(cleanHitokoto(`${fits}あ`)).toBe(fits);
  });
});

describe("cleanHitokotoInput", () => {
  it("途中に空白入りの文を入れても、カーソルは入れた文の直後に残る", () => {
    expect(cleanHitokotoInput("最高ほんま にすぎて", 7)).toEqual({ text: "最高ほんまにすぎて", caret: 6 });
  });

  it("上限いっぱいの文の頭に足すと、元の文は消えず、足した分が入らない", () => {
    const full = "あ".repeat(MAX);
    expect(cleanHitokotoInput(`いいい${full}`, 3)).toEqual({ text: full, caret: 0 });
  });

  it("残りの文字数の分だけ、足した文が入る", () => {
    const rest = "あ".repeat(MAX - 2);
    expect(cleanHitokotoInput(`い う え${rest}`, 5)).toEqual({ text: `いう${rest}`, caret: 2 });
  });

  it("上限の近くで途中に絵文字を入れても、入りきらなければ丸ごと入らず、元の文は残る", () => {
    const rest = "あ".repeat(MAX - 4);
    expect(cleanHitokotoInput(`い👨‍👩‍👧${rest}`, 1 + "👨‍👩‍👧".length)).toEqual({ text: `い${rest}`, caret: 1 });
  });
});
