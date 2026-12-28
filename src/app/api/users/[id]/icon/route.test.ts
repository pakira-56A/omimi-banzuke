import { inspect } from "node:util";

import { DrizzleQueryError } from "drizzle-orm";
import { expect, it, vi } from "vitest";

import { GET } from "./route";

const mocks = vi.hoisted(() => ({ getDb: vi.fn() }));
// connection() は Next のリクエストの中でしか動かないので、何もしない関数に替える
vi.mock("next/server", () => ({ connection: async () => {} }));
vi.mock("@/db/client", () => mocks);

it("DB から読めなければ、503 を覚えさせずに返し、ログに値を出さない", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  mocks.getDb.mockImplementation(() => {
    throw new DrizzleQueryError("select icon_url from users where id = $1", ["ひみつのユーザーID"], new Error("接続できない"));
  });

  const response = await GET(new Request("http://localhost/api/users/ひみつのユーザーID/icon?v=abc"), {
    params: Promise.resolve({ id: "ひみつのユーザーID" }),
  });

  expect(response.status).toBe(503);
  expect(response.headers.get("Cache-Control")).toBe("no-store");
  expect(await response.text()).toBe("");
  expect(log.mock.calls).toEqual([["アイコンを DB から読めなかった", { name: "Error", message: "接続できない" }]]);
  expect(inspect(log.mock.calls)).not.toMatch(/ひみつのユーザーID|select icon_url/);
  log.mockRestore();
});
