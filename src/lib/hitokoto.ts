import { LIMITS } from "@/lib/constants";

const removeSpaces = (text: string) => text.replace(/\s+/g, "");
// 絵文字の途中で切れたら、半分だけ残さず外す
const cut = (text: string, length: number) => text.slice(0, length).replace(/[\uD800-\uDBFF]$/, "");

// ひとことを、改行と空白（全角・半角、文字の間も）の無い、上限の文字数までの文にそろえる。保存するときの検査にも使う
export function cleanHitokoto(text: string): string {
  return cut(removeSpaces(text), LIMITS.oshiCommentMaxLength);
}

// 入力欄用。カーソルの直前に入った文字をそろえる。上限を超えたら、後ろに元からある文は残し、いま入れた分を削る
export function cleanHitokotoInput(text: string, caret: number): { text: string; caret: number } {
  const after = cleanHitokoto(text.slice(caret));
  const before = cut(removeSpaces(text.slice(0, caret)), LIMITS.oshiCommentMaxLength - after.length);
  return { text: before + after, caret: before.length };
}
