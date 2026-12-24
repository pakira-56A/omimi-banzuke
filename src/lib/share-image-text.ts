// シェア画像（1200×630）に載せる文を、右上のロゴに重ならない大きさと行に分ける。
// 画像を描く側の自動の折り返しは、「！」が続くと行が増えてロゴに重なるので、ここで行を決める
const TEXT_WIDTH = 920; // 行の終わりに「、」などを1字足しても、地の色からはみ出さない幅
const TEXT_HEIGHT = 350;
export const SHARE_LINE_HEIGHT = 1.35;
const FONT_SIZES = [96, 88, 76, 64, 56];

const NAME_LINE_WIDTH = 1040;
const NAME_MAX_SIZE = 88;
const NAME_MAX_LENGTH = 18; // 入力の上限より長い名前（Google から来た名前など）が届いたときの備え

// 行の頭に1つだけ残ると読みにくい字。前の行の終わりに付ける
const NOT_AT_LINE_START = /^[、。，．！？!?ー〜～…っゃゅょッャュョぁぃぅぇぉァィゥェォ」』）)]$/;

// 絵文字の組み合わせを途中で割らずに、見た目の1字ずつに分ける
const segmenter = new Intl.Segmenter("ja", { granularity: "grapheme" });
const splitChars = (text: string) => Array.from(segmenter.segment(text), ({ segment }) => segment);

// 字の幅（全角1字を1とする）。3つの書体のうち広いものに合わせる。m・w は全角より広く、数字は全角に近い書体がある
const charWidth = (char: string) => (/^[mwMW]$/.test(char) ? 1.1 : /^[a-z -/:;]$/.test(char) ? 0.7 : 1);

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

// 「<ユーザー名>が」の1行。長い名前は字を小さくし、それでも長ければ「…」で切る
export function userNameLine(name: string, suffix: string): { text: string; fontSize: number } {
  const chars = splitChars(name);
  const shown = chars.length > NAME_MAX_LENGTH ? [...chars.slice(0, NAME_MAX_LENGTH - 1), "…"] : chars;
  const fontSize = Math.min(NAME_MAX_SIZE, Math.floor(NAME_LINE_WIDTH / (shown.length + suffix.length)));
  return { text: shown.join("") + suffix, fontSize };
}
