import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { emojiUrl, glyphFinder, loadMissingGlyphs, splitByEmoji } from "@/lib/share-image-glyphs";

const font = (name: string) => readFileSync(join(process.cwd(), "src/assets/fonts", name));
const rocknRoll = font("RocknRollOne-Regular.ttf");
const omimi = font("OmimiGothic-Regular.ttf");

// 外（絵文字の配信元と Google Fonts）の返事だけを差し替える
const stubFetch = (reply: () => Response) => {
  const fetch = vi.fn(async (url: string) => (url ? reply() : Response.error()));
  vi.stubGlobal("fetch", fetch);
  return fetch;
};
afterEach(() => vi.unstubAllGlobals());

it("glyphFinder は、書体にある字と無い字を見分ける", () => {
  const has = glyphFinder(rocknRoll);
  expect(["あ", "髙", "A", "①"].map(has)).toEqual([true, true, true, true]);
  expect(["﨑", "𠮷", "🤯", "한"].map(has)).toEqual([false, false, false, false]);
});

it("emojiUrl は、next/og と同じ名前の付け方にする", () => {
  expect(emojiUrl("❤️")).toMatch(/\/2764\.svg$/);
  expect(emojiUrl("👨‍👩‍👧")).toMatch(/\/1f468-200d-1f469-200d-1f467\.svg$/);
});

it("splitByEmoji は、絵文字と文字のかたまりに分け、空白も残す", () => {
  const emojis = new Map([["🎉", "a"], ["👨‍👩‍👧", "b"]]);
  expect(splitByEmoji("Taro 🎉👨‍👩‍👧 が", emojis)).toEqual([{ text: "Taro " }, { text: "🎉", image: "a" }, { text: "👨‍👩‍👧", image: "b" }, { text: " が" }]);
  expect(splitByEmoji("こたつ", emojis)).toEqual([{ text: "こたつ" }]);
});

// 外から足す物が無い
const NOTHING = { fonts: [], emojis: new Map() };

describe("loadMissingGlyphs", () => {
  it("控えの書体にある字は、外から取らない", async () => {
    const fetch = stubFetch(() => new Response(null, { status: 404 }));
    expect(await loadMissingGlyphs("山﨑と𠮷田が", [rocknRoll, omimi])).toEqual(NOTHING);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("絵文字が配信元にあれば描ける。無ければ null", async () => {
    stubFetch(() => new Response("<svg/>", { status: 200 }));
    const emojis = new Map([["🤯", `data:image/svg+xml;base64,${btoa("<svg/>")}`]]);
    expect(await loadMissingGlyphs("最高🤯", [rocknRoll])).toEqual({ fonts: [], emojis });
    stubFetch(() => new Response(null, { status: 404 }));
    expect(await loadMissingGlyphs("最高🩷", [rocknRoll])).toBeNull();
  });

  it("書体に無い字を外から取れないとき・外につながらないときは null", async () => {
    stubFetch(() => new Response(null, { status: 400 }));
    expect(await loadMissingGlyphs("한", [rocknRoll])).toBeNull();
    stubFetch(() => {
      throw new Error("offline");
    });
    expect(await loadMissingGlyphs("한", [rocknRoll])).toBeNull();
    expect(await loadMissingGlyphs("🤯", [rocknRoll])).toBeNull();
  });

  it("外の返事が遅くても、全部合わせて約3秒で諦める", async () => {
    vi.stubGlobal("fetch", (_url: string, { signal }: { signal: AbortSignal }) =>
      new Promise((_, reject) => signal.addEventListener("abort", () => reject(signal.reason))),
    );
    const start = Date.now();
    expect(await loadMissingGlyphs("한", [rocknRoll])).toBeNull();
    expect(Date.now() - start).toBeLessThan(4000);
  });

  it("「𠮷」のあとに、前半の16ビットが同じで別の書体にしか無い字が来たら null。1つの書体で足りる並びなら描ける", async () => {
    const mochiy = font("MochiyPopOne-Regular.ttf");
    expect(await loadMissingGlyphs("𠮷𠦝", [rocknRoll, omimi, mochiy])).toBeNull();
    expect(await loadMissingGlyphs("𠦝𠮷", [rocknRoll, omimi, mochiy])).toEqual(NOTHING);
    expect(await loadMissingGlyphs("𠮷𠮷", [rocknRoll, omimi, mochiy])).toEqual(NOTHING);
  });
});
