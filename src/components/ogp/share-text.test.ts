import { afterEach, expect, it, vi } from "vitest";
import { songShareImage } from "@/components/ogp/share-text";

// 絵文字の配信元の返事だけを差し替える（描く部品が自分のプログラムを読むのにも fetch を使うので、ほかは本物に通す）
const realFetch = globalThis.fetch;
const stubEmoji = (reply: () => Response) => {
  const emoji = vi.fn(reply);
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => (String(url).includes("twemoji") ? emoji() : realFetch(url, init)));
  return emoji;
};
afterEach(() => vi.unstubAllGlobals());

const svg = (body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36">${body}</svg>`;
const draw = async (comment: string) => Buffer.from(await (await songShareImage({ comment, category: "laugh" })).arrayBuffer());

it("絵文字は1回だけ取り、2回目の取得が失敗する状態でも、絵文字の欠けた画像を出さない", async () => {
  // 何も描かれていない絵文字の画像。欠けたときの見た目と同じになる
  stubEmoji(() => new Response(svg("")));
  const lacking = await draw("最高🎉");

  const flaky = stubEmoji(() => new Response("Service Unavailable", { status: 503 }));
  flaky.mockImplementationOnce(() => new Response(svg('<path fill="red" d="M0 0h36v36H0z"/>')));
  expect((await draw("最高🤯")).equals(lacking)).toBe(false);
  expect(flaky).toHaveBeenCalledTimes(1);
});
