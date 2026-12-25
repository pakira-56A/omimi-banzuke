import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { reportKey, reportUsageKey } from "./report-key";

const USER = "user-a";

beforeEach(() => {
  vi.stubEnv("AUTH_SECRET", "test-secret");
});
afterEach(() => {
  vi.unstubAllEnvs();
});

describe("DB に入れる値", () => {
  it("users.id を含まず、同じ人でも曲ごと・時刻ごとに別の値になる", () => {
    const key = reportKey(USER, "song-a");
    expect(key).toMatch(/^[0-9a-f]{64}$/);
    expect(key).not.toContain(USER);
    expect(reportUsageKey(USER, new Date(0))).not.toContain(USER);
    expect(reportKey(USER, "song-a")).toBe(key);
    expect(reportKey(USER, "song-b")).not.toBe(key);
    expect(reportKey("user-b", "song-a")).not.toBe(key);
    expect(reportUsageKey(USER, new Date(0))).not.toBe(reportUsageKey(USER, new Date(60_000)));
    expect(reportUsageKey(USER, new Date(0))).not.toBe(reportUsageKey("user-b", new Date(0)));
  });

  it("鍵が違えば別の値になり、鍵が無ければ作らない", () => {
    const key = reportKey(USER, "song-a");
    vi.stubEnv("AUTH_SECRET", "another");
    expect(reportKey(USER, "song-a")).not.toBe(key);
    vi.stubEnv("AUTH_SECRET", "");
    expect(() => reportKey(USER, "song-a")).toThrow();
  });
});
