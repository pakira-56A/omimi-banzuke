// シェア画像に、描けずに欠ける字が残らないかを、描く前に確かめる。
// 画像を作る部品（next/og）は、外から取れなかった字を黙って抜かして描くので、ここで先に調べる

const TIMEOUT_MS = 3000;
// 同梱の書体に無い字を探す先（next/og が使うのと同じ Google Fonts）
const GOOGLE_FONTS = ["Noto Sans JP", "Noto Sans KR", "Noto Sans SC", "Noto Sans"];
// next/og が絵文字を取りに行く先
const EMOJI_BASE = "https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/";

const segmenter = new Intl.Segmenter("ja", { granularity: "grapheme" });

const get = (url: string, method = "GET") => fetch(url, { method, signal: AbortSignal.timeout(TIMEOUT_MS) });

// 書体のファイル（ttf）の cmap という表を読んで、その字があるかを返す関数を作る
export function glyphFinder(font: Buffer): (char: string) => boolean {
  const tables = Array.from({ length: font.readUInt16BE(4) }, (_, i) => 12 + i * 16);
  const record = tables.find((at) => font.toString("latin1", at, at + 4) === "cmap");
  if (record === undefined) return () => false;
  const cmap = font.readUInt32BE(record + 8);
  const subtables = Array.from({ length: font.readUInt16BE(cmap + 2) }, (_, i) => cmap + font.readUInt32BE(cmap + 8 + i * 8));
  // 形式12は、すべての字を「始まり・終わり・字形の番号」の並びで持つ。形式4は、U+FFFF までの字だけを持つ
  const full = subtables.find((at) => font.readUInt16BE(at) === 12);
  if (full !== undefined) {
    const groups = Array.from({ length: font.readUInt32BE(full + 12) }, (_, i) => full + 16 + i * 12);
    return (char) => {
      const code = char.codePointAt(0) ?? 0;
      return groups.some((at) => font.readUInt32BE(at) <= code && code <= font.readUInt32BE(at + 4));
    };
  }
  const basic = subtables.find((at) => font.readUInt16BE(at) === 4);
  if (basic === undefined) return () => false;
  const size = font.readUInt16BE(basic + 6);
  const ends = Array.from({ length: size / 2 }, (_, i) => basic + 14 + i * 2);
  return (char) => {
    const code = char.codePointAt(0) ?? 0;
    const end = ends.find((at) => font.readUInt16BE(at) >= code);
    return end !== undefined && code < 0xffff && font.readUInt16BE(end + size + 2) <= code;
  };
}

// 絵文字の画像の URL。名前の付け方は next/og と同じ（つなぎの無い絵文字は、U+FE0F を外す）
export function emojiUrl(emoji: string): string {
  const chars = emoji.includes("\u200D") ? emoji : emoji.replaceAll("\uFE0F", "");
  return `${EMOJI_BASE}${Array.from(chars, (char) => char.codePointAt(0)?.toString(16)).join("-")}.svg`;
}

async function loadGoogleFont(family: string, text: string): Promise<Buffer | null> {
  const css = await get(`https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}&text=${encodeURIComponent(text)}`);
  const url = css.ok ? (await css.text()).match(/src: url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\) format\('(?:opentype|truetype)'\)/)?.[1] : undefined;
  const font = url ? await get(url) : undefined;
  return font?.ok ? Buffer.from(await font.arrayBuffer()) : null;
}

// text を fonts だけで描けるなら []、外の書体を足せば描けるならその書体、どうしても描けない字が残るなら null
export async function findExtraFonts(text: string, fonts: Buffer[]): Promise<Buffer[] | null> {
  const finders = fonts.map(glyphFinder);
  const inFonts = (char: string) => finders.some((has) => has(char));
  const missing = [...new Set(Array.from(segmenter.segment(text), ({ segment }) => segment))].filter(
    (segment) => !Array.from(segment).every(inFonts),
  );
  const emojis = missing.filter((segment) => /\p{Emoji}/u.test(segment));
  let chars = missing
    .filter((segment) => !emojis.includes(segment))
    .flatMap((segment) => Array.from(segment))
    .filter((char) => !inFonts(char));
  try {
    const found = await Promise.all(emojis.map(async (emoji) => (await get(emojiUrl(emoji), "HEAD")).ok));
    if (found.includes(false)) return null;
    const extra: Buffer[] = [];
    for (const family of GOOGLE_FONTS) {
      if (chars.length === 0) break;
      const font = await loadGoogleFont(family, chars.join(""));
      if (!font) continue;
      const has = glyphFinder(font);
      if (!chars.some(has)) continue;
      extra.push(font);
      chars = chars.filter((char) => !has(char));
    }
    return chars.length === 0 ? extra : null;
  } catch {
    return null; // 外につながらない・時間切れ
  }
}
