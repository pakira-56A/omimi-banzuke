import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { emojiUrl, fontPicker, glyphFinder, loadMissingGlyphs, splitByEmoji, splitByFont } from "@/lib/share-image-glyphs";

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
    expect(await loadMissingGlyphs("🥶", [rocknRoll])).toBeNull();
  });

  // 取れた物を覚えるので、ほかのテストと同じ絵文字・字を使わない
  it("同じ絵文字の2回目は、外へ取りに行かない", async () => {
    const fetch = stubFetch(() => new Response("<svg/>", { status: 200 }));
    const first = await loadMissingGlyphs("🎺", [rocknRoll]);
    expect(fetch).toHaveBeenCalledTimes(1);
    // 外が落ちていても、覚えた絵で描ける
    const offline = stubFetch(() => Response.error());
    expect(await loadMissingGlyphs("また🎺", [rocknRoll])).toEqual(first);
    expect(offline).not.toHaveBeenCalled();
  });

  it("取れなかった絵文字は覚えず、次はまた取りに行く", async () => {
    stubFetch(() => new Response(null, { status: 404 }));
    expect(await loadMissingGlyphs("🪗", [rocknRoll])).toBeNull();
    const fetch = stubFetch(() => new Response("<svg/>", { status: 200 }));
    expect((await loadMissingGlyphs("🪗", [rocknRoll]))?.emojis.has("🪗")).toBe(true);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("書体も、同じ字なら2回目は外へ取りに行かない。取れなかった書体は覚えない", async () => {
    // 1つ目の書体の CSS だけ返し、ほかの書体は無いことにする。書体のファイルには、「﨑」を持つ同梱の書体を返す
    const reply = (url: string) => {
      if (url.includes("fonts.gstatic.com")) return new Response(new Uint8Array(omimi));
      if (!url.includes("Noto%20Sans%20JP")) return new Response(null, { status: 400 });
      return new Response("src: url(https://fonts.gstatic.com/s/test.ttf) format('truetype');");
    };
    const fetch = vi.fn(async (url: string) => reply(url));
    vi.stubGlobal("fetch", fetch);
    const first = await loadMissingGlyphs("﨑", [rocknRoll]);
    expect(first?.fonts).toHaveLength(1);
    expect(fetch).toHaveBeenCalledTimes(5); // CSS 4つ + 取れた書体のファイル1つ

    fetch.mockClear();
    expect(await loadMissingGlyphs("﨑", [rocknRoll])).toEqual(first);
    // 取れた書体は聞き直さず、取れなかった3つだけ聞き直す
    expect(fetch).toHaveBeenCalledTimes(3);
    expect(fetch.mock.calls.every(([url]) => !url.includes("Noto%20Sans%20JP"))).toBe(true);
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

describe("splitByFont", () => {
  // 主役の書体と、その書体に無い記号。控えは、シェア画像で実際に使う書体
  const cases = [
    { main: "OmimiGothic-Thin.ttf", fallback: "KaiseiDecol-Bold.ttf", mark: "─" },
    { main: "MochiyPopOne-Thin.ttf", fallback: "KaiseiDecol-Bold.ttf", mark: "─" },
    { main: "KaiseiDecol-Bold.ttf", fallback: "OmimiGothic-Thin.ttf", mark: "﨑" },
    { main: "RocknRollOne-Regular.ttf", fallback: "OmimiGothic-Thin.ttf", mark: "﨑" },
  ];
  it.each(cases)("$main で、行の先頭が書体に無い字（$mark）でも、残りの字を別のかたまりにする", ({ main, fallback, mark }) => {
    const fontOf = fontPicker([font(main), font(fallback)]);
    expect([fontOf(mark), fontOf("ま")]).toEqual([1, 0]);
    expect(splitByFont(`${mark}${mark}まだ効かない`, fontOf)).toEqual([`${mark}${mark}`, "まだ効かない"]);
    expect(splitByFont(`まだ${mark}${mark}効かない`, fontOf)).toEqual(["まだ", `${mark}${mark}`, "効かない"]);
  });

  it("主役の書体にある字だけなら分けず、どの書体にも無い字は別のかたまりにする", () => {
    const fontOf = fontPicker([rocknRoll, omimi]);
    expect(splitByFont("Taro は最高", fontOf)).toEqual(["Taro は最高"]);
    expect(fontOf("한")).toBe(-1);
    expect(splitByFont("﨑한国", fontOf)).toEqual(["﨑", "한", "国"]);
    expect(splitByFont("", fontOf)).toEqual([]);
  });
});
