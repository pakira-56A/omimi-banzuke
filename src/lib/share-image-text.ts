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

export function hitokotoLines(text: string): { lines: string[]; fontSize: number } {
  const chars = splitChars(text);
  const total = chars.reduce((sum, char) => sum + charWidth(char), 0);
  const countLines = (size: number) => Math.ceil((total * size) / TEXT_WIDTH);
  const fontSize =
    FONT_SIZES.find((size) => countLines(size) * size * SHARE_LINE_HEIGHT <= TEXT_HEIGHT) ?? FONT_SIZES[FONT_SIZES.length - 1];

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
