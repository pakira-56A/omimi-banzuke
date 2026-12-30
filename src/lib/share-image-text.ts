import { loadDefaultJapaneseParser } from "budoux";

// シェア画像（1200×630）に載せる文を、右上のロゴに重ならない大きさと行に分ける。
// 画像を描く側の自動の折り返しは、「！」が続くと行が増えてロゴに重なるので、ここで行を決める
const TEXT_WIDTH = 920; // 行の終わりに「、」などを1字足しても、地の色からはみ出さない幅
const TEXT_HEIGHT = 350;
export const SHARE_LINE_HEIGHT = 1.35;
const FONT_SIZES = [96, 88, 76, 64, 56, 48];

const NAME_LINE_WIDTH = 900; // 緑の地の、左右の波のくぼみにもかからない幅
const NAME_MAX_SIZE = 88;
const NAME_MAX_LENGTH = 18; // 入力の上限より長い名前（Google から来た名前など）が届いたときの備え

// 行の頭に1つだけ残ると読みにくい字。前の行の終わりに付ける
const NOT_AT_LINE_START = /^[、。，．！？!?ー〜～…っゃゅょッャュョぁぃぅぇぉァィゥェォ」』）)]$/;

// 絵文字の組み合わせを途中で割らずに、見た目の1字ずつに分ける。
// 漢字などに付く、形の違いを指定する見えない字（「葛城の「葛」」など）は、四角に化けるので外す
const segmenter = new Intl.Segmenter("ja", { granularity: "grapheme" });
const splitChars = (text: string) =>
  Array.from(segmenter.segment(text), ({ segment }) =>
    // U+FE0E（「☺︎」のように、絵文字でなく文字として出す指定）は、絵文字の配信元にも無いので、絵文字からも外す
    /\p{Emoji}/u.test(segment) ? segment.replace(/\uFE0E/g, "") : segment.replace(/[\uFE00-\uFE0F\u{E0100}-\u{E01EF}]/gu, ""),
  );

// 字の幅（全角1字を1とする）。4つの書体のうち広いものに合わせる。数字や「#」「%」は全角に近い書体がある
function charWidth(char: string): number {
  if (/^[¼-¾⅐-ⅿ↉№℉‱ŒœЉЊ]$/.test(char)) return 1.6;
  if (/^[mwMW@]$/.test(char)) return 1.1;
  return /^[a-z !"'()*,\-./:;]$/.test(char) ? 0.7 : 1;
}

const phraseParser = loadDefaultJapaneseParser();

// 行を分けてよい位置（何字目の前か）。文節の切れ目と、空白の後ろ。見た目の1字の途中と、行の頭に置けない字の前は除く
function phraseBreaks(chars: string[]): number[] {
  const phraseStarts = new Set<number>();
  let offset = 0;
  for (const phrase of phraseParser.parse(chars.join(""))) {
    phraseStarts.add(offset);
    offset += phrase.length;
  }
  const breaks: number[] = [];
  let position = 0;
  chars.forEach((char, index) => {
    const afterSpace = chars[index - 1] === " " && char !== " ";
    if (index > 0 && (phraseStarts.has(position) || afterSpace) && !NOT_AT_LINE_START.test(char)) breaks.push(index);
    position += char.length;
  });
  return breaks;
}

// 文節の切れ目だけで count 行に分ける。どの行も maxWidth に収まる分け方のうち、行の幅がいちばんそろうものを選ぶ
function splitByPhrase(chars: string[], breaks: number[], count: number, maxWidth: number): string[] | null {
  const widthBefore = [0];
  for (const char of chars) widthBefore.push(widthBefore[widthBefore.length - 1] + charWidth(char));
  const target = widthBefore[chars.length] / count;
  const ends = [...breaks, chars.length];

  let best = new Map([[0, { cost: 0, starts: [] as number[] }]]);
  for (let row = 0; row < count; row++) {
    const next: typeof best = new Map();
    for (const [start, { cost, starts }] of best) {
      for (const end of ends) {
        const width = widthBefore[end] - widthBefore[start];
        if (end <= start || width > maxWidth + 0.01) continue;
        const total = cost + (width - target) ** 2;
        if (total < (next.get(end)?.cost ?? Infinity)) next.set(end, { cost: total, starts: [...starts, start] });
      }
    }
    best = next;
  }
  const starts = best.get(chars.length)?.starts;
  return starts ? starts.map((start, row) => chars.slice(start, starts[row + 1]).join("")) : null;
}

export function hitokotoLines(text: string): { lines: string[]; fontSize: number } {
  const chars = splitChars(text);
  const total = chars.reduce((sum, char) => sum + charWidth(char), 0);
  const countLines = (size: number) => Math.ceil((total * size) / TEXT_WIDTH);
  const fontSize =
    FONT_SIZES.find((size) => countLines(size) * size * SHARE_LINE_HEIGHT <= TEXT_HEIGHT) ?? FONT_SIZES[FONT_SIZES.length - 1];

  // まず文節の切れ目で分ける。収まらなければ字を2段まで小さくして試し、それでも無理なら下の1字ずつの分け方にする
  const breaks = phraseBreaks(chars);
  const sizeIndex = FONT_SIZES.indexOf(fontSize);
  for (const size of FONT_SIZES.slice(sizeIndex, sizeIndex + 3)) {
    const maxLines = Math.floor(TEXT_HEIGHT / (size * SHARE_LINE_HEIGHT));
    for (let count = Math.max(1, countLines(size)); count <= maxLines; count++) {
      const lines = splitByPhrase(chars, breaks, count, TEXT_WIDTH / size);
      if (lines) return { lines, fontSize: size };
    }
  }

  // 最後の行だけ短くならないように、どの行もほぼ同じ幅にする
  const target = total / countLines(fontSize);
  const lines: string[] = [];
  let line = "";
  let filled = 0;
  let hung = false;
  for (const char of chars) {
    const full = filled >= target * (lines.length + 1) - 0.01;
    // 前の行に付けるのは1字まで（「！」が続いても、行が伸びすぎないように）
    const hang: boolean = full && !hung && NOT_AT_LINE_START.test(char);
    if (line && full && !hang) {
      lines.push(line);
      line = "";
    }
    hung = hang;
    line += char;
    filled += charWidth(char);
  }
  return { lines: line ? [...lines, line] : lines, fontSize };
}

// 「<ユーザー名>が」の1行。長い名前は、1行に収まるまでこの行の字だけを小さくし、それでも長ければ「…」で切る
export function userNameLine(name: string, suffix: string): { text: string; fontSize: number } {
  const chars = splitChars(name);
  const shown = chars.length > NAME_MAX_LENGTH ? [...chars.slice(0, NAME_MAX_LENGTH - 1), "…"] : chars;
  const line = [...shown, ...suffix];
  const width = line.reduce((sum, char) => sum + charWidth(char), 0);
  return { text: line.join(""), fontSize: Math.min(NAME_MAX_SIZE, Math.floor(NAME_LINE_WIDTH / width)) };
}
