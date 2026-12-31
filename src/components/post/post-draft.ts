import { LIMITS, POST_DRAFT_STORAGE, type CategoryId, type OshiPointId } from "@/lib/constants";
import { isCategory, isOshiPoint, parseSavedRecord } from "@/lib/saved-value";

// 投稿画面に入力した内容。未ログインならログインして戻るまで、画面が古い版のままなら再読み込みするまで取っておく。
// 書きかけでも戻せるように、部門の未選択（null）・ポイント0個・空の文字も通す（投稿できる形かは、投稿するときに確かめる）
export type PostDraft = {
  keyword: string;
  url: string;
  category: CategoryId | null;
  oshiPoints: OshiPointId[];
  comment: string;
  sensitive: boolean;
};

const isTextWithin = (value: unknown, max: number): value is string => typeof value === "string" && value.length <= max;

export function serializePostDraft(draft: PostDraft): string {
  return JSON.stringify({ version: POST_DRAFT_STORAGE.version, ...draft });
}

// 探して選んだ動画を、URL の欄に入れた形にする（候補の一覧は再読み込みで消えるので、選んだ動画だけでも戻せるように）。
// 候補を選べるのは、URL の欄に使える URL が無いときだけなので、上書きしてよい
export function withSelectedVideo(draft: PostDraft, selectedId: string | null): PostDraft {
  return selectedId === null ? draft : { ...draft, url: `https://youtu.be/${selectedId}` };
}

// 保存されていた文字列を確かめる。壊れた値・知らない部門や中毒ポイント・長すぎる文字は捨てて null を返す（例外は出さない）。
// URL の欄だけは長さの制限が無く、別の文章を貼ることもあるので、長すぎたら URL だけを空にして、ほかの入力は戻す
export function parsePostDraft(raw: string | null): PostDraft | null {
  const value = parseSavedRecord(raw, POST_DRAFT_STORAGE.version);
  if (!value) return null;
  const { keyword, url, category, oshiPoints, comment, sensitive } = value;
  if (!isTextWithin(keyword, LIMITS.searchKeywordMaxLength) || typeof url !== "string") return null;
  if (!isTextWithin(comment, LIMITS.oshiCommentMaxLength) || typeof sensitive !== "boolean") return null;
  if (category !== null && !isCategory(category)) return null;
  if (!Array.isArray(oshiPoints) || !oshiPoints.every(isOshiPoint)) return null;
  return { keyword, url: isTextWithin(url, POST_DRAFT_STORAGE.maxUrlLength) ? url : "", category, oshiPoints: [...new Set(oshiPoints)], comment, sensitive };
}
