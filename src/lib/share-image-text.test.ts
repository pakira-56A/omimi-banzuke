import { describe, expect, it } from "vitest";
import { LIMITS } from "@/lib/constants";
import { hitokotoLines, SHARE_LINE_HEIGHT, userNameLine } from "@/lib/share-image-text";

const LONG = {
  ふつうの文: "課長のスキップを想像するだけで笑ってしまう。疲れた日にこれを流すと元気が出ます。もう百回は聴いたかも！",
  記号が続く文: "あ！！！！！！！".repeat(7),
  伸ばす文: `中毒${"〜".repeat(14)}やめられない${"〜".repeat(12)}止まらない${"〜".repeat(11)}`,
  絵文字: "🤯".repeat(25),
  英語: "NevergonnagiveyouupnevergonnaletyoudowneverRickRol",
  大文字: "W".repeat(50),
  数字: "2026".repeat(12),
  幅の広い小文字: "mw".repeat(25),
  ...Object.fromEntries(Array.from("#%&+@M", (char) => [`「${char}」の連続`, char.repeat(50)])),
  分数: "½".repeat(50),
};

// 4つの書体のうち、いちばん広い字幅の目安（全角1字を1とする）
const realWidth = (char: string) => (char === "½" ? 1.31 : /[mwMW@]/.test(char) ? 1.1 : /[a-z]/.test(char) ? 0.75 : 1);

describe("hitokotoLines", () => {
  it.each(Object.entries(LONG))("%s は、どの長さでも全文がロゴに重ならない高さと幅に収まる", (_, text) => {
    const chars = Array.from(text).slice(0, 50);
    for (let length = 1; length <= chars.length; length++) {
      const part = chars.slice(0, length).join("");
      const { lines, fontSize } = hitokotoLines(part);
      expect(lines.join("")).toBe(part);
      expect(lines.length * fontSize * SHARE_LINE_HEIGHT).toBeLessThanOrEqual(350);
      const widest = Math.max(...lines.map((line) => Array.from(line).reduce((sum, char) => sum + realWidth(char), 0)));
      expect(widest * fontSize).toBeLessThanOrEqual(1060);
    }
  });

  it("句読点を行の頭に置かない", () => {
    const { lines } = hitokotoLines("サビの前の溜めで毎回、鳥肌が立つ。通勤で聴くと一駅ぶん早い。");
    expect(lines.filter((line) => /^[、。]/.test(line))).toEqual([]);
  });

  it("単語の途中で改行しない", () => {
    const words = ["課長", "スキップ", "想像", "笑って", "疲れた", "元気", "百回"];
    const joined = hitokotoLines(LONG.ふつうの文).lines.join("\n");
    expect(words.filter((word) => !joined.includes(word))).toEqual([]);
  });

  it("大きい字では単語が割れる文は、字を小さくして文節で分ける", () => {
    expect(hitokotoLines("サビが耳から離れなくて仕事にならない").lines).toEqual(["サビが耳から離れなくて", "仕事にならない"]);
  });

  it("英語は、空白の後ろで改行する", () => {
    const { lines } = hitokotoLines("Never gonna give you up never gonna let you down");
    expect(lines.length).toBeGreaterThan(1);
    expect(lines.slice(0, -1).filter((line) => !line.endsWith(" "))).toEqual([]);
  });
});

it("「☺︎」のような、文字として出す指定（U+FE0E）は、絵文字からも外す", () => {
  expect(hitokotoLines("最高\u263A\uFE0E").lines.join("")).toBe("最高\u263A");
  expect(hitokotoLines("最高\u2764\uFE0F").lines.join("")).toBe("最高\u2764\uFE0F");
});

it("漢字に付く、形の違いを指定する見えない字は外す", () => {
  expect(hitokotoLines("葛\u{E0100}城の歌").lines.join("")).toBe("葛城の歌");
  expect(userNameLine("葛\u{E0100}城", "が").text).toBe("葛城が");
});

describe("userNameLine", () => {
  it("短い名前はそのまま、いちばん大きい字で出す", () => {
    expect(userNameLine("こたつ番長", "が")).toEqual({ text: "こたつ番長が", fontSize: 88 });
  });

  it.each(["あ", "W", "m", "🤯"])("上限いっぱいの「%s」の名前は、省略せず、字を小さくして1行に収める", (char) => {
    const name = char.repeat(LIMITS.userNameMaxLength);
    const { text, fontSize } = userNameLine(name, "が");
    expect(text).toBe(`${name}が`);
    expect(fontSize).toBeLessThan(88);
    expect((realWidth(char) * LIMITS.userNameMaxLength + 1) * fontSize).toBeLessThanOrEqual(900);
  });

  it("ローマ字の名前は、字の幅が狭い分だけ大きく出す", () => {
    expect(userNameLine("Taro Yamada", "が")).toEqual({ text: "Taro Yamadaが", fontSize: 88 });
    const long = userNameLine("Hanako Yamamoto", "が");
    expect(long.text).toBe("Hanako Yamamotoが");
    expect(long.fontSize).toBeGreaterThan(userNameLine("あ".repeat(15), "が").fontSize);
  });

  it("長い名前は「…」で切り、1行の幅に収める", () => {
    const { text, fontSize } = userNameLine("あ".repeat(40), "が");
    expect(text).toBe(`${"あ".repeat(17)}…が`);
    expect(fontSize * text.length).toBeLessThanOrEqual(900);
  });

  it("組み合わせの絵文字を途中で割らない", () => {
    expect(userNameLine("👨‍👩‍👧".repeat(20), "が").text).toBe(`${"👨‍👩‍👧".repeat(17)}…が`);
  });
});
