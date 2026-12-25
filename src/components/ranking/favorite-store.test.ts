import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { LIMITS, POST_ERRORS } from "@/lib/constants";

import { getPressedFavorite, pressFavorite } from "./favorite-store";

// 差し替えるのは、サーバーへの送信だけ。返事を返す時機をテストが決める
const mocks = vi.hoisted(() => ({ action: vi.fn() }));
vi.mock("@/app/favorites/actions", () => ({ setFavoriteAction: mocks.action }));

const DONE = { status: "done" };
const onError = vi.fn();
let replies: { resolve: (value: unknown) => void; reject: (error: Error) => void }[];
let songId = "";
let songNumber = 0;

const press = (value: boolean) => void pressFavorite(songId, value, onError);
const flush = (ms = 0) => vi.advanceTimersByTimeAsync(ms);
const sentValues = () => mocks.action.mock.calls.map(([, value]) => value);

beforeEach(() => {
  vi.useFakeTimers();
  replies = [];
  onError.mockReset();
  mocks.action.mockReset().mockImplementation(() => new Promise((resolve, reject) => replies.push({ resolve, reject })));
  songId = `song-${songNumber++}`;
});

afterEach(() => {
  vi.useRealTimers();
});

test("押すとすぐ1回送り、返事を待たずに状態が変わる", () => {
  press(true);
  expect(sentValues()).toEqual([true]);
  expect(getPressedFavorite(songId)).toBe(true);
});

test("送っている間の連打は、最後の状態だけを1回送る", async () => {
  press(true);
  press(false);
  press(true);
  press(false);
  replies[0].resolve(DONE);
  await flush(LIMITS.favoriteResendMs - 1);
  expect(sentValues()).toEqual([true]);
  await flush(1);
  expect(sentValues()).toEqual([true, false]);
  expect(getPressedFavorite(songId)).toBe(false);
});

test("連打の最後が送った状態と同じなら、もう送らない", async () => {
  press(true);
  press(false);
  press(true);
  replies[0].resolve(DONE);
  await flush(LIMITS.favoriteResendMs);
  expect(sentValues()).toEqual([true]);
});

test("保存できたあとは、少し見せてからサーバーの値に任せる", async () => {
  press(true);
  replies[0].resolve(DONE);
  await flush(LIMITS.favoriteKeepMs - 1);
  expect(getPressedFavorite(songId)).toBe(true);
  await flush(1);
  expect(getPressedFavorite(songId)).toBeUndefined();
});

test("保存できたあとに押し直した状態は、前の分の後始末で消えない", async () => {
  press(true);
  replies[0].resolve(DONE);
  await flush(1);
  press(false);
  await flush(LIMITS.favoriteKeepMs);
  expect(sentValues()).toEqual([true, false]);
  expect(getPressedFavorite(songId)).toBe(false);
});

test("断られたとき・通信が切れたときは、押した状態を捨てて知らせ、次はまた送れる", async () => {
  press(true);
  replies[0].resolve({ status: "error", message: "だめ" });
  await flush();
  expect(getPressedFavorite(songId)).toBeUndefined();
  press(true);
  replies[1].reject(new Error("offline"));
  await flush();
  expect(getPressedFavorite(songId)).toBeUndefined();
  expect(onError.mock.calls).toEqual([["だめ"], [POST_ERRORS.failed]]);
  press(true);
  expect(sentValues()).toEqual([true, true, true]);
});
