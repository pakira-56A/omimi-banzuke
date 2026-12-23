// 全角・半角、大文字・小文字、ひらがな・カタカナ、空白の違いを無視して比べるための形にそろえる
export function normalizeForSearch(text: string): string {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u30a1-\u30f6]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0x60))
    .replace(/\s+/g, "");
}
