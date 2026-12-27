import { describe, expect, it } from "vitest";

import { LIMITS } from "@/lib/constants";

import { startSecondsFromUrl, videoIdFromUrl } from "./youtube-url";

const ID = "abc-DEF_123";

describe("URL から動画の ID を取り出す", () => {
  it.each([
    `https://www.youtube.com/watch?v=${ID}&t=30s`,
    `https://music.youtube.com/watch?list=x&v=${ID}`,
    `https://youtu.be/${ID}?si=xyz`,
    `https://youtu.be/${ID}/`,
    `https://m.youtube.com/shorts/${ID}`,
    ` https://www.youtube.com/live/${ID} `,
    `youtu.be/${ID}`,
    `www.youtube.com/watch?v=${ID}`,
    ` m.youtube.com/shorts/${ID} `,
  ])("%s", (url) => {
    expect(videoIdFromUrl(url)).toBe(ID);
  });

  it.each([
    "",
    ID,
    "https://www.youtube.com/",
    "https://www.youtube.com/watch?v=short",
    `https://example.com/watch?v=${ID}`,
    `example.com/watch?v=${ID}`,
    "ねこ ふんじゃった",
    `ftp://youtu.be/${ID}`,
    `https://youtube.com.example.com/watch?v=${ID}`,
    `javascript:alert("https://youtu.be/${ID}")`,
  ])("動画の URL でなければ null（%s）", (url) => {
    expect(videoIdFromUrl(url)).toBeNull();
  });
});

describe("URL から開始秒を読む", () => {
  it.each([
    [`https://youtu.be/${ID}?si=xyz&t=90`, 90],
    [`https://www.youtube.com/watch?v=${ID}&t=90s`, 90],
    [`https://www.youtube.com/watch?t=1m30s&v=${ID}`, 90],
    [`https://www.youtube.com/watch?v=${ID}&t=1h2m3s`, 3723],
    [`https://www.youtube.com/watch?v=${ID}&t=2m`, 120],
    [`https://www.youtube.com/watch?v=${ID}&start=45`, 45],
    [`https://www.youtube.com/watch?v=${ID}&time_continue=12`, 12],
    [`https://www.youtube.com/watch?v=${ID}#t=1m5s`, 65],
    [` youtu.be/${ID}?t=30 `, 30],
    [`https://youtu.be/${ID}?t=abc&start=20`, 20],
    [`https://youtu.be/${ID}?t=${LIMITS.maxStartSeconds}`, LIMITS.maxStartSeconds],
  ])("%s → %d秒", (url, seconds) => {
    expect(startSecondsFromUrl(url)).toBe(seconds);
  });

  it.each([
    `https://youtu.be/${ID}`,
    ...["", "0", "0s", "abc", "-5", "1.5", "30s1m", "1e3", String(LIMITS.maxStartSeconds + 1), "9".repeat(400)].map((t) => `https://youtu.be/${ID}?t=${t}`),
    "https://example.com/?t=30",
    "ねこ ふんじゃった",
  ])("無い・読めない・0・上限超えは、指定なし（%s）", (url) => {
    expect(startSecondsFromUrl(url)).toBeUndefined();
  });
});
