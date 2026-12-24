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
};

// 3つの書体のうち、いちばん広い字幅の目安（全角1字を1とする）
const realWidth = (char: string) => (/[mwMW]/.test(char) ? 1.1 : /[a-z]/.test(char) ? 0.75 : 1);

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
});

describe("userNameLine", () => {
  it("短い名前はそのまま、いちばん大きい字で出す", () => {
    expect(userNameLine("こたつ番長", "が")).toEqual({ text: "こたつ番長が", fontSize: 88 });
  });

  it("上限いっぱいの名前でも、いちばん大きい字のまま1行に収まる", () => {
    const name = "あ".repeat(LIMITS.userNameMaxLength);
    expect(userNameLine(name, "が")).toEqual({ text: `${name}が`, fontSize: 88 });
  });

  it("長い名前は「…」で切り、1行の幅に収める", () => {
    const { text, fontSize } = userNameLine("あ".repeat(40), "が");
    expect(text).toBe(`${"あ".repeat(17)}…が`);
    expect(fontSize * text.length).toBeLessThanOrEqual(1040);
  });

  it("組み合わせの絵文字を途中で割らない", () => {
    expect(userNameLine("👨‍👩‍👧".repeat(20), "が").text).toBe(`${"👨‍👩‍👧".repeat(17)}…が`);
  });
});
