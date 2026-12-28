import { inspect } from "node:util";

import { DrizzleQueryError } from "drizzle-orm";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { logError } from "./log-error";

const log = vi.spyOn(console, "error");
beforeEach(() => void log.mockReset());
afterEach(() => void log.mockReset());

it("DB のエラーは元の原因の種類とメッセージだけを残し、保存しようとした値は出さない", () => {
  const cause = new Error("connection refused");
  logError(new DrizzleQueryError("insert into songs values ($1, $2)", ["ひみつのひとこと", "user-id"], cause), "見出し");

  expect(log.mock.calls).toEqual([["見出し", { name: "Error", message: "connection refused" }]]);
  expect(inspect(log.mock.calls)).not.toMatch(/ひみつのひとこと|user-id|insert into/);
});

it("DB の手がかり（code・table・column・constraint）は残し、値が入る detail は出さない", () => {
  const cause = Object.assign(new Error('duplicate key value violates unique constraint "songs_video_id_key"'), {
    code: "23505",
    table: "songs",
    constraint: "songs_video_id_key",
    detail: "Key (video_id)=(ひみつの動画ID) already exists.",
  });
  logError(new DrizzleQueryError("insert into songs values ($1)", ["ひみつの動画ID"], cause));

  expect(log.mock.calls).toEqual([
    [{ name: "Error", message: cause.message, code: "23505", table: "songs", constraint: "songs_video_id_key" }],
  ]);
  expect(inspect(log.mock.calls)).not.toMatch(/ひみつの動画ID/);
});

it("ほかのエラーも、種類とメッセージだけを残す（エラーに付いた値は出さない）", () => {
  const error = Object.assign(new TypeError("想定外"), { input: "ひみつの入力" });
  logError(error);

  expect(log.mock.calls).toEqual([[{ name: "TypeError", message: "想定外" }]]);
  expect(inspect(log.mock.calls)).not.toMatch(/ひみつの入力/);
});

it("エラーでない物が投げられたら、中身は出さず種類だけを残す", () => {
  logError("ひみつの文字列", "見出し");

  expect(log.mock.calls).toEqual([["見出し", { name: "string" }]]);
});
