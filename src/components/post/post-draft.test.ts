import { describe, expect, it } from "vitest";
import { parsePostDraft, serializePostDraft, withSelectedVideo, type PostDraft } from "@/components/post/post-draft";
import { CATEGORIES, LIMITS, OSHI_POINTS, POST_DRAFT_STORAGE } from "@/lib/constants";
import { videoIdFromUrl } from "@/lib/youtube-url";

const FULL: PostDraft = {
  keyword: "テスト曲",
  url: "https://youtu.be/abcdefghijk?t=30",
  category: CATEGORIES[0].id,
  oshiPoints: [OSHI_POINTS[0].id, OSHI_POINTS[1].id],
  comment: "声がずっと残る",
  sensitive: true,
};
const EMPTY: PostDraft = { keyword: "", url: "", category: null, oshiPoints: [], comment: "", sensitive: false };

// 正しい下書きの一部だけを差し替えた、保存の文字列
const saved = (changes: Record<string, unknown>) => JSON.stringify({ ...JSON.parse(serializePostDraft(FULL)), ...changes });

describe("投稿の下書き", () => {
  it("保存した内容が、そのまま戻る", () => {
    expect(parsePostDraft(serializePostDraft(FULL))).toEqual(FULL);
  });

  it("書きかけ（部門が未選択・ポイント0個・ひとことが空）も戻る", () => {
    expect(parsePostDraft(serializePostDraft(EMPTY))).toEqual(EMPTY);
    expect(parsePostDraft(serializePostDraft({ ...EMPTY, keyword: "テスト" }))).toEqual({ ...EMPTY, keyword: "テスト" });
  });

  it("形が正しくない URL も、打ったまま戻る", () => {
    expect(parsePostDraft(saved({ url: "youtube" }))?.url).toBe("youtube");
  });

  it("無い・壊れた値は捨てる", () => {
    for (const raw of [null, "", "{", "null", "[]", "1", '"text"']) expect(parsePostDraft(raw)).toBeNull();
  });

  it("古い版・版の無い値は捨てる", () => {
    expect(parsePostDraft(saved({ version: POST_DRAFT_STORAGE.version - 1 }))).toBeNull();
    expect(parsePostDraft(saved({ version: undefined }))).toBeNull();
  });

  it("知らない部門・中毒ポイントは捨てる", () => {
    expect(parsePostDraft(saved({ category: "unknown" }))).toBeNull();
    expect(parsePostDraft(saved({ category: undefined }))).toBeNull();
    expect(parsePostDraft(saved({ oshiPoints: [OSHI_POINTS[0].id, "unknown"] }))).toBeNull();
    expect(parsePostDraft(saved({ oshiPoints: OSHI_POINTS[0].id }))).toBeNull();
  });

  it("同じ中毒ポイントが重なっていたら1つにする", () => {
    expect(parsePostDraft(saved({ oshiPoints: [OSHI_POINTS[0].id, OSHI_POINTS[0].id] }))?.oshiPoints).toEqual([OSHI_POINTS[0].id]);
  });

  it("上限ちょうどの文字は通し、超えたら捨てる", () => {
    const limits = { keyword: LIMITS.searchKeywordMaxLength, comment: LIMITS.oshiCommentMaxLength };
    for (const [key, max] of Object.entries(limits)) {
      expect(parsePostDraft(saved({ [key]: "a".repeat(max) }))).not.toBeNull();
      expect(parsePostDraft(saved({ [key]: "a".repeat(max + 1) }))).toBeNull();
    }
  });

  it("URL は上限ちょうどまで戻し、長すぎたら URL だけ空にして、ほかの入力は戻す", () => {
    const max = "a".repeat(POST_DRAFT_STORAGE.maxUrlLength);
    expect(parsePostDraft(saved({ url: max }))).toEqual({ ...FULL, url: max });
    expect(parsePostDraft(saved({ url: `${max}a` }))).toEqual({ ...FULL, url: "" });
  });

  it("文字列でない入力は捨てる", () => {
    for (const key of ["keyword", "url", "comment"]) {
      expect(parsePostDraft(saved({ [key]: 1 }))).toBeNull();
      expect(parsePostDraft(saved({ [key]: undefined }))).toBeNull();
    }
  });

  it("センシティブの印が boolean でない・無い値は捨てる", () => {
    expect(parsePostDraft(saved({ sensitive: "true" }))).toBeNull();
    expect(parsePostDraft(saved({ sensitive: undefined }))).toBeNull();
  });

  it("知らない項目は持ち込まない", () => {
    expect(parsePostDraft(saved({ extra: "x" }))).toEqual(FULL);
  });
});

describe("withSelectedVideo", () => {
  it.each(["", "URL ではない文字"])("探して選んだ動画を、読み戻せる URL にする（URL の欄が「%s」のとき）", (url) => {
    const saved = parsePostDraft(serializePostDraft(withSelectedVideo({ ...FULL, url }, "a-b_c123456")));
    expect(saved && videoIdFromUrl(saved.url)).toBe("a-b_c123456");
    expect(saved).toEqual({ ...FULL, url: saved?.url });
  });

  it("選んでいないときは、貼った URL を変えない", () => {
    expect(withSelectedVideo(FULL, null)).toEqual(FULL);
  });
});
