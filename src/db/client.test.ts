import { afterEach, describe, expect, it, vi } from "vitest";

import { getDb } from "./client";

describe("DB への接続", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("DATABASE_URL が無くても読み込みでは落ちず、使ったときに分かる文言で止まる", () => {
    vi.stubEnv("DATABASE_URL", "");

    expect(() => getDb()).toThrow("DATABASE_URL");
  });
});
