import { readFileSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { renderShareImage } from "@/components/ogp/share-image";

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
