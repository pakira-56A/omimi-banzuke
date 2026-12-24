import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { emojiUrl, findExtraFonts, glyphFinder } from "@/lib/share-image-glyphs";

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

describe("findExtraFonts", () => {
  it("控えの書体にある字は、外から取らない", async () => {
    const fetch = stubFetch(() => new Response(null, { status: 404 }));
    expect(await findExtraFonts("山﨑と𠮷田が", [rocknRoll, omimi])).toEqual([]);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("絵文字が配信元にあれば描ける。無ければ null", async () => {
    stubFetch(() => new Response(null, { status: 200 }));
    expect(await findExtraFonts("最高🤯", [rocknRoll])).toEqual([]);
    stubFetch(() => new Response(null, { status: 404 }));
    expect(await findExtraFonts("最高🩷", [rocknRoll])).toBeNull();
  });

  it("書体に無い字を外から取れないとき・外につながらないときは null", async () => {
    stubFetch(() => new Response(null, { status: 400 }));
    expect(await findExtraFonts("한", [rocknRoll])).toBeNull();
    stubFetch(() => {
      throw new Error("offline");
    });
    expect(await findExtraFonts("한", [rocknRoll])).toBeNull();
    expect(await findExtraFonts("🤯", [rocknRoll])).toBeNull();
  });
});
