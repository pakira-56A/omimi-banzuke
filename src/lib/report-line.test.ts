import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { readLine, reportKey, reportUsageKey } from "./report-line";

const line = (headers: Record<string, string>) => readLine(new Headers(headers));
const fromIp = (ip: string) => line({ "x-vercel-forwarded-for": ip });

beforeEach(() => {
  vi.stubEnv("AUTH_SECRET", "test-secret");
});
afterEach(() => {
  vi.unstubAllEnvs();
});

describe("回線の見分け", () => {
  it("Vercel が付けたヘッダーだけを見る。利用者が送れるヘッダーを変えても、別の回線にならない", () => {
    expect(fromIp("203.0.113.1")).toBe("203.0.113.1");
    expect(line({ "x-forwarded-for": "203.0.113.9" })).toBe(line({ "x-real-ip": "203.0.113.8" }));
  });

  it("取れない・IP アドレスでない値は、全部同じ1つの回線にする", () => {
    expect(fromIp("")).toBe(line({}));
    expect(fromIp("not-an-ip")).toBe(line({}));
  });

  it("IPv6 は前半の64ビットが同じなら同じ回線。違えば別の回線", () => {
    expect(fromIp("2001:db8:0:1::1")).toBe(fromIp("2001:DB8::1:ffff:2:3:4"));
    expect(fromIp("2001:db8:0:1::1")).not.toBe(fromIp("2001:db8:0:2::1"));
  });

  it("IPv6 の形で書いた IPv4 は、元の IPv4 として見分ける", () => {
    expect(fromIp("::ffff:203.0.113.1")).toBe("203.0.113.1");
  });
});

describe("DB に入れる値", () => {
  it("IP アドレスを含まず、同じ回線でも曲ごと・時刻ごとに別の値になる", () => {
    const key = reportKey("203.0.113.1", "song-a");
    expect(key).toMatch(/^[0-9a-f]{64}$/);
    expect(reportKey("203.0.113.1", "song-a")).toBe(key);
    expect(reportKey("203.0.113.1", "song-b")).not.toBe(key);
    expect(reportKey("203.0.113.2", "song-a")).not.toBe(key);
    expect(reportUsageKey("203.0.113.1", new Date(0))).not.toBe(reportUsageKey("203.0.113.1", new Date(60_000)));
  });

  it("鍵が違えば別の値になり、鍵が無ければ作らない", () => {
    const key = reportKey("203.0.113.1", "song-a");
    vi.stubEnv("AUTH_SECRET", "another");
    expect(reportKey("203.0.113.1", "song-a")).not.toBe(key);
    vi.stubEnv("AUTH_SECRET", "");
    expect(() => reportKey("203.0.113.1", "song-a")).toThrow();
  });
});
