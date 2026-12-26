import { inspect } from "node:util";

import { DrizzleQueryError } from "drizzle-orm";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { logError } from "./log-error";

const log = vi.spyOn(console, "error");
beforeEach(() => void log.mockReset());
afterEach(() => void log.mockReset());

it("DB のエラーは元の原因だけを残し、保存しようとした値は出さない", () => {
  const cause = new Error("connection refused");
  logError(new DrizzleQueryError("insert into songs values ($1, $2)", ["ひみつのひとこと", "user-id"], cause), "見出し");

  expect(log.mock.calls).toEqual([["見出し", cause]]);
  expect(inspect(log.mock.calls)).not.toMatch(/ひみつのひとこと|user-id/);
});

it("ほかのエラーは、そのまま残す", () => {
  const error = new Error("想定外");
  logError(error);

  expect(log.mock.calls).toEqual([[error]]);
});
