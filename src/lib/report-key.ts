import { createHmac } from "node:crypto";

// 通報した人の見分け。users.id はそのまま入れず、鍵つきで変換した値だけを DB に入れる。
// 曲の ID を混ぜるので、同じ人でも曲ごとに別の値になる（曲をまたいで同じ人を追えない）。鍵が無い人には、値から users.id を割り出せない

export const reportKey = (userId: string, songId: string) => transform("report", userId, songId);
// 通報の回数を数えるための値。1分ごとに変わる
export const reportUsageKey = (userId: string, windowStart: Date) => transform("report-usage", userId, windowStart.toISOString());

// 鍵は、ログインのクッキーに使う AUTH_SECRET。先頭に用途を混ぜて、ほかの使い道の値とは重ならないようにする。鍵が無ければ通報を受けない
function transform(...parts: string[]): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET が設定されていません（.env.example を見て .env.local に書く）");
  return createHmac("sha256", secret).update(JSON.stringify(parts)).digest("hex");
}
