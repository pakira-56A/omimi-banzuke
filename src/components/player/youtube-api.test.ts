import { describe, expect, it } from "vitest";
import { isOtherVideo } from "@/components/player/youtube-api";

describe("isOtherVideo：前の曲のエラーが遅れて届いたのを見分ける", () => {
  it("プレーヤーの動画が読み込ませた動画と同じなら、今の曲のエラー", () => {
    expect(isOtherVideo("https://www.youtube.com/watch?v=aaaaaaaaaaa", "aaaaaaaaaaa")).toBe(false);
    expect(isOtherVideo("https://www.youtube.com/watch?t=3&v=aaaaaaaaaaa", "aaaaaaaaaaa")).toBe(false);
  });

  it("プレーヤーの動画が別物なら、前の曲のエラー", () => {
    expect(isOtherVideo("https://www.youtube.com/watch?v=aaaaaaaaaaa", "bbbbbbbbbbb")).toBe(true);
  });

  it("URL から動画が読めなければ、今の曲のエラーとして扱う（飛ばせなくならないように）", () => {
    expect(isOtherVideo("", "aaaaaaaaaaa")).toBe(false);
    expect(isOtherVideo("https://www.youtube.com/watch", "aaaaaaaaaaa")).toBe(false);
    expect(isOtherVideo("https://www.youtube.com/watch?v=", "aaaaaaaaaaa")).toBe(false);
  });
});
