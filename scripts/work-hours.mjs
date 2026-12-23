// コミット時刻から日ごとの作業帯を出す（読み取りだけ）。README の「制作時間」と突き合わせる用。
// 30分以上空いたら別の作業とみなす。使い方: node scripts/work-hours.mjs
import { execSync } from "node:child_process";

const GAP = 30 * 60;
const times = execSync("git log --format=%ct", { encoding: "utf8" })
  .split("\n").filter(Boolean).map(Number).sort((a, b) => a - b);
const days = new Map();
for (const t of times) {
  const d = new Date(t * 1000).toLocaleDateString("sv-SE");
  if (!days.has(d)) days.set(d, []);
  days.get(d).push(t);
}
const hm = (t) => new Date(t * 1000).toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" });
for (const [d, ts] of days) {
  let sum = 0;
  const spans = [];
  let s = ts[0], p = ts[0];
  for (const t of ts.slice(1)) {
    if (t - p > GAP) { spans.push([s, p]); sum += p - s; s = t; }
    p = t;
  }
  spans.push([s, p]); sum += p - s;
  console.log(`${d}  コミット${ts.length}件  作業帯の合計 約${(sum / 3600).toFixed(1)}時間  ${spans.map(([a, b]) => `${hm(a)}-${hm(b)}`).join(" ")}`);
}
console.log("※ 最初のコミット前の作業は含まれないので、実際より短く出る");
