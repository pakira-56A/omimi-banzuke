import { LIMITS } from "@/lib/constants";

// ひとことを、改行と空白（全角・半角、文字の間も）の無い文にそろえる。上限を超えた分は切らない（isHitokotoTooLong で止める）
export function cleanHitokoto(text: string): string {
  return text.replace(/\s+/g, "");
}

// 入力欄用。文をそろえ、カーソルは直前の文字のすぐ後ろに残す
export function cleanHitokotoInput(text: string, caret: number): { text: string; caret: number } {
  const before = cleanHitokoto(text.slice(0, caret));
  return { text: before + cleanHitokoto(text.slice(caret)), caret: before.length };
}

// 上限を超えていたら、投稿・更新をさせない
export function isHitokotoTooLong(text: string): boolean {
  return text.length > LIMITS.oshiCommentMaxLength;
}
