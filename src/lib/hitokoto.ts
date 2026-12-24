import { LIMITS } from "@/lib/constants";

// ひとことを、改行と空白（全角・半角、文字の間も）の無い、上限の文字数までの文にそろえる。
// 入力欄と、保存するときの検査の両方で使う
export function cleanHitokoto(text: string): string {
  return text
    .replace(/\s+/g, "")
    .slice(0, LIMITS.oshiCommentMaxLength)
    .replace(/[\uD800-\uDBFF]$/, ""); // 絵文字の途中で切れたら、半分だけ残さず外す
}
