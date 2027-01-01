// シェア画像に、描けずに欠ける字が残らないかを、描く前に確かめる。
// 画像を作る部品（next/og）は、外から取れなかった字や絵文字を黙って抜かして描くので、ここで先に取っておく

const TIMEOUT_MS = 3000; // 外から取る全部を合わせた上限。遅いと、読みに来た側が先に諦めて画像が出ない
// 同梱の書体に無い字を探す先（next/og が使うのと同じ Google Fonts）
const GOOGLE_FONTS = ["Noto Sans JP", "Noto Sans KR", "Noto Sans SC", "Noto Sans"];
// 絵文字の配信元（next/og の既定と同じ）
const EMOJI_BASE = "https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/";

const segmenter = new Intl.Segmenter("ja", { granularity: "grapheme" });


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

// 外から取れた物を覚えておき、同じ物は次から取りに行かない（画像を作るたびに外を待たない）。
// 取れなかった物は覚えない（外が一時的に落ちていただけなら、次は取れる）。上限を超えたら、古く入れた物から捨てる
const REMEMBER_MAX = 100;
function remember<T>(load: (key: string, signal: AbortSignal) => Promise<T | null>) {
  const found = new Map<string, T>();
  return async (key: string, signal: AbortSignal): Promise<T | null> => {
    const known = found.get(key);
    if (known !== undefined) return known;
    const value = await load(key, signal);
    if (value === null) return null;
    if (found.size >= REMEMBER_MAX) found.delete(found.keys().next().value as string);
    found.set(key, value);
    return value;
  };
}

// 絵文字の絵を、画像に埋め込める形（data URL）で取る。無ければ null
const loadEmoji = remember(async (emoji, signal) => {
  const response = await fetch(emojiUrl(emoji), { signal });
  return response.ok ? `data:image/svg+xml;base64,${Buffer.from(await response.arrayBuffer()).toString("base64")}` : null;
});

// 書体のうち、text の字だけが入ったファイルを取る。覚える名前は「書体の名前 + 改行 + 字」
const fontKey = (family: string, text: string) => `${family}\n${text}`;
const loadGoogleFont = remember(async (key, signal) => {
  const [family, text] = [key.slice(0, key.indexOf("\n")), key.slice(key.indexOf("\n") + 1)];
  const css = await fetch(`https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}&text=${encodeURIComponent(text)}`, { signal });
  const url = css.ok ? (await css.text()).match(/src: url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\) format\('(?:opentype|truetype)'\)/)?.[1] : undefined;
  const font = url ? await fetch(url, { signal }) : undefined;
  return font?.ok ? Buffer.from(await font.arrayBuffer()) : null;
});

// next/og は、U+FFFF より上の字（「𠮷」など）の書体を、前半の16ビットだけで覚える。
// 前半が同じ別の字が後に来ると、前の字の書体で描いて四角に化けるので、その書体に無い字が混ざるかを調べる
function mixesRareKanji(text: string, fonts: Buffer[]): boolean {
  const finders = fonts.map(glyphFinder);
  const chosen = new Map<number, ((char: string) => boolean) | undefined>();
  return Array.from(segmenter.segment(text), ({ segment }) => segment)
    .filter((segment) => !/\p{Emoji}/u.test(segment))
    .flatMap((segment) => Array.from(segment))
    .filter((char) => char.length === 2)
    .some((char) => {
      const head = char.charCodeAt(0);
      if (!chosen.has(head)) chosen.set(head, finders.find((has) => has(char)));
      return !chosen.get(head)?.(char);
    });
}

// 文を、絵で描く絵文字と、そのあいだの文字のかたまりに分ける
export function splitByEmoji(text: string, emojis: EmojiImages): { text: string; image?: string }[] {
  const parts: { text: string; image?: string }[] = [];
  for (const { segment } of segmenter.segment(text)) {
    const image = emojis.get(segment);
    const last = parts.at(-1);
    if (image || !last || last.image) parts.push({ text: segment, image });
    else last.text += segment;
  }
  return parts;
}

// 字を描く書体の番号を返す関数を作る。fonts の先頭が主役で、その字がある最初の書体の番号。どれにも無ければ -1
export function fontPicker(fonts: Buffer[]): (char: string) => number {
  const finders = fonts.map(glyphFinder);
  return (char) => finders.findIndex((has) => has(char));
}

// 文字のかたまりを、同じ書体で描く字の続きごとに分ける（fontOf は fontPicker で作る）。
// next/og は、かたまりの先頭の字がある書体で、そのかたまりを丸ごと描く。
// 分けずに渡すと、行の先頭が主役の書体に無い記号（「─」など）のとき、その行が丸ごと控えの書体になる
export function splitByFont(text: string, fontOf: (char: string) => number): string[] {
  const parts: { text: string; font: number }[] = [];
  for (const { segment } of segmenter.segment(text)) {
    const font = fontOf(Array.from(segment)[0]);
    const last = parts.at(-1);
    if (last?.font === font) last.text += segment;
    else parts.push({ text: segment, font });
  }
  return parts.map((part) => part.text);
}

// 絵文字 → 絵（data URL）
export type EmojiImages = Map<string, string>;

// 1行を描くのに要る物。絵文字の絵と、字を描く書体の番号を返す関数
export type ShareGlyphs = { emojis: EmojiImages; fontOf: (char: string) => number };

// 描く前に、同梱の書体に無い字の書体と、絵文字の絵を外から取る。どうしても描けない字が残るなら null。
// 絵文字はここで取った絵をそのまま描く。next/og に取り直させると、そこで失敗したときに欠けた画像が出る
export async function loadMissingGlyphs(text: string, fonts: Buffer[]): Promise<{ fonts: Buffer[]; emojis: EmojiImages } | null> {
  const finders = fonts.map(glyphFinder);
  const inFonts = (char: string) => finders.some((has) => has(char));
  const missing = [...new Set(Array.from(segmenter.segment(text), ({ segment }) => segment))].filter(
    (segment) => !Array.from(segment).every(inFonts),
  );
  const emojiChars = missing.filter((segment) => /\p{Emoji}/u.test(segment));
  let chars = missing
    .filter((segment) => !emojiChars.includes(segment))
    .flatMap((segment) => Array.from(segment))
    .filter((char) => !inFonts(char));
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  try {
    const emojis: EmojiImages = new Map();
    for (const [emoji, image] of await Promise.all(emojiChars.map(async (char) => [char, await loadEmoji(char, signal)] as const))) {
      if (!image) return null;
      emojis.set(emoji, image);
    }
    const extra: Buffer[] = [];
    const wanted = chars.join("");
    const candidates = wanted ? await Promise.all(GOOGLE_FONTS.map((family) => loadGoogleFont(fontKey(family, wanted), signal))) : [];
    for (const font of candidates) {
      if (!font) continue;
      const has = glyphFinder(font);
      if (!chars.some(has)) continue;
      extra.push(font);
      chars = chars.filter((char) => !has(char));
    }
    return chars.length === 0 && !mixesRareKanji(text, [...fonts, ...extra]) ? { fonts: extra, emojis } : null;
  } catch {
    return null; // 外につながらない・時間切れ
  }
}
