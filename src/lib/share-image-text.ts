// シェア画像（1200×630）に載せる文字の大きさと長さを決める。右上のロゴに重ならない範囲に収める

// ひとことの文字の大きさ。長いほど小さくし、上限の50字でも4行までに収める
export function hitokotoFontSize(text: string): number {
  const length = Array.from(text).length;
  if (length <= 10) return 96;
  if (length <= 22) return 88;
  if (length <= 39) return 76;
  return 64;
}

const NAME_LINE_WIDTH = 1040;
const NAME_MAX_SIZE = 88;
const NAME_MAX_LENGTH = 18;

// 「<ユーザー名>が」の1行。長い名前は字を小さくし、それでも長ければ「…」で切る
export function userNameLine(name: string): { text: string; fontSize: number } {
  const chars = Array.from(name);
  const shown = chars.length > NAME_MAX_LENGTH ? `${chars.slice(0, NAME_MAX_LENGTH - 1).join("")}…` : name;
  const text = `${shown}が`;
  return { text, fontSize: Math.min(NAME_MAX_SIZE, Math.floor(NAME_LINE_WIDTH / Array.from(text).length)) };
}
