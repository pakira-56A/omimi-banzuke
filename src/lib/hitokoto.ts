import { LIMITS } from "@/lib/constants";

// 改行と空白（全角・半角、文字の間も）を取り除く
export const removeSpaces = (text: string) => text.replace(/\s+/g, "");
const segmenter = new Intl.Segmenter("ja", { granularity: "grapheme" });

// 上限の文字数まで残す。家族の絵文字や国旗など、いくつもの字でできた1字は途中で切らず、入りきらなければ丸ごと外す
function cut(text: string, length: number): string {
  let kept = "";
  for (const { segment } of segmenter.segment(text)) {
    if (kept.length + segment.length > length) break;
    kept += segment;
  }
  return kept;
}

// ひとことを、改行と空白（全角・半角、文字の間も）の無い、上限の文字数までの文にそろえる。上限を超えた分は切るので、保存するときの検査には使わない（post-input.ts が断る）
export function cleanHitokoto(text: string): string {
  return cut(removeSpaces(text), LIMITS.oshiCommentMaxLength);
}

// 入力欄用。カーソルの直前に入った文字をそろえる。上限を超えたら、後ろに元からある文は残し、いま入れた分を削る
export function cleanHitokotoInput(text: string, caret: number): { text: string; caret: number } {
  const after = cleanHitokoto(text.slice(caret));
  const before = cut(removeSpaces(text.slice(0, caret)), LIMITS.oshiCommentMaxLength - after.length);
  return { text: before + after, caret: before.length };
}
