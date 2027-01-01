import { readFileSync } from "node:fs";
import { Children, isValidElement } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { renderShareImage, ShareLine } from "@/components/ogp/share-image";
import { fontPicker } from "@/lib/share-image-glyphs";

// 描く処理が終わらない状態にして、その間に5秒進める
vi.mock("next/og", () => ({
  ImageResponse: class {
    arrayBuffer() {
      queueMicrotask(() => vi.advanceTimersByTime(5000));
      return new Promise(() => {});
    }
  },
}));
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

it("描く処理が5秒で終わらなければ、共通の画像を出す", async () => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  const response = await renderShareImage({ base: "song-base.png", fonts: ["MochiyPopOne-Regular.ttf"], color: "#fff" }, "最高", () => null);
  expect(Buffer.from(await response.arrayBuffer()).equals(readFileSync("src/app/opengraph-image.png"))).toBe(true);
  expect(log).toHaveBeenCalledOnce();
});

// 行を組み立てた結果の、文字のかたまりを順に取り出す
const runsOf = (text: string, mainFont: string) => {
  const fonts = [mainFont, "OmimiGothic-Thin.ttf", "KaiseiDecol-Bold.ttf"].map((name) => readFileSync(`src/assets/fonts/${name}`));
  const line = ShareLine({ text, fontSize: 64, glyphs: { emojis: new Map([["🎉", "data:image/svg+xml;base64,"]]), fontOf: fontPicker(fonts) } });
  return Children.toArray(line.props.children).map((child) => (isValidElement<{ children?: string; src?: string }>(child) ? (child.props.children ?? "絵") : ""));
};

it("行の先頭が主役の書体に無い記号でも、記号だけを別のかたまりにして、残りを主役の書体で描かせる", () => {
  expect(runsOf("──まだガンには効かないが", "OmimiGothic-Thin.ttf")).toEqual(["──", "まだガンには効かないが"]);
  expect(runsOf("──まだ🎉効く", "MochiyPopOne-Thin.ttf")).toEqual(["──", "まだ", "絵", "効く"]);
  expect(runsOf("﨑山たろうは", "RocknRollOne-Regular.ttf")).toEqual(["﨑", "山たろうは"]);
  // セロトニンの書体には「─」があるので、分けない
  expect(runsOf("──まだ", "KaiseiDecol-Bold.ttf")).toEqual(["──まだ"]);
});
