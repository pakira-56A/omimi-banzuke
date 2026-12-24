import { describe, expect, it } from "vitest";

import { videoIdFromUrl } from "./youtube-url";

const ID = "abc-DEF_123";

describe("URL から動画の ID を取り出す", () => {
  it.each([
    `https://www.youtube.com/watch?v=${ID}&t=30s`,
    `https://music.youtube.com/watch?list=x&v=${ID}`,
    `https://youtu.be/${ID}?si=xyz`,
    `https://youtu.be/${ID}/`,
    `https://m.youtube.com/shorts/${ID}`,
    ` https://www.youtube.com/live/${ID} `,
  ])("%s", (url) => {
    expect(videoIdFromUrl(url)).toBe(ID);
  });

  it.each([
    "",
    ID,
    "https://www.youtube.com/",
    "https://www.youtube.com/watch?v=short",
    `https://example.com/watch?v=${ID}`,
    `https://youtube.com.example.com/watch?v=${ID}`,
    `javascript:alert("https://youtu.be/${ID}")`,
  ])("動画の URL でなければ null（%s）", (url) => {
    expect(videoIdFromUrl(url)).toBeNull();
  });
});
