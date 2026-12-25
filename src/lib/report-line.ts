import { createHmac } from "node:crypto";
import { isIPv4, isIPv6 } from "node:net";

// 通報した回線の見分け。IP アドレスはどこにも残さず、鍵つきで変換した値だけを DB に入れる。
// 曲の ID を混ぜるので、同じ回線でも曲ごとに別の値になる（曲をまたいで同じ人を追えない）。鍵が無い人には、値から IP アドレスを割り出せない

// Vercel が必ず付け直すヘッダー。利用者が同じ名前で送ってきても、Vercel が上書きする
const IP_HEADER = "x-vercel-forwarded-for";
// IP アドレスが取れないとき（手元・Vercel の外）は、全員を1つの回線として数える。
// 通報は1件までしか増えないので、見分けられないまま3件たまって隠れることはない
const UNKNOWN_LINE = "unknown";

export function readLine(headers: Pick<Headers, "get">): string {
  const ip = headers.get(IP_HEADER)?.split(",")[0].trim() ?? "";
  if (isIPv4(ip)) return ip;
  return isIPv6(ip) ? ipv6Line(ip) : UNKNOWN_LINE;
}

// IPv6 は1つの回線に大量の番地が配られ、変えながら何件も通報できるので、回線を表す前半（64ビット）だけを使う
function ipv6Line(ip: string): string {
  // URL に通すと、書き方の違い（大文字・0 の省略）がそろう。%以降（機器の中だけの印）は外す
  const normalized = new URL(`http://[${ip.split("%")[0]}]`).hostname.slice(1, -1);
  const [head, tail] = normalized.split("::");
  const front = head ? head.split(":") : [];
  const back = tail ? tail.split(":") : [];
  const groups = [...front, ...Array<string>(8 - front.length - back.length).fill("0"), ...back];
  // IPv4 を IPv6 の形で書いた物（::ffff:1.2.3.4）は、前半が全部同じなので、IPv4 に戻す
  if (groups.slice(0, 6).join(":") === "0:0:0:0:0:ffff") {
    return groups.slice(6).flatMap((group) => [parseInt(group, 16) >> 8, parseInt(group, 16) & 255]).join(".");
  }
  return groups.slice(0, 4).join(":");
}

export const reportKey = (line: string, songId: string) => transform("report", line, songId);
// 通報の回数を数えるための値。1分ごとに変わる
export const reportUsageKey = (line: string, windowStart: Date) => transform("report-usage", line, windowStart.toISOString());

// 鍵は、ログインのクッキーに使う AUTH_SECRET。先頭に用途を混ぜて、ほかの使い道の値とは重ならないようにする。鍵が無ければ通報を受けない
function transform(...parts: string[]): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET が設定されていません（.env.example を見て .env.local に書く）");
  return createHmac("sha256", secret).update(JSON.stringify(parts)).digest("hex");
}
