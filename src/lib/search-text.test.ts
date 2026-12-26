import { describe, expect, it } from "vitest";
import { matchesSearch, normalizeForSearch } from "@/lib/search-text";

describe("matchesSearch", () => {
  const song = ["ハロウィンシルバ", "ぱきら", "AuralVampireOfficial"];

  it("動画の投稿者名を、大文字・小文字を問わず拾う", () => {
    expect(matchesSearch(song, normalizeForSearch("vampire"))).toBe(true);
    expect(matchesSearch(song, normalizeForSearch("VAMPIRE"))).toBe(true);
  });

  it("ひらがな・カタカナを問わず拾う", () => {
    expect(matchesSearch(song, normalizeForSearch("はろうぃん"))).toBe(true);
    expect(matchesSearch(song, normalizeForSearch("パキラ"))).toBe(true);
  });

  it("動画の投稿者名が無い曲でも落ちず、当たらない語は拾わない", () => {
    expect(matchesSearch(["曲名", "投稿者", undefined], normalizeForSearch("vampire"))).toBe(false);
  });
});
