// 色のコントラスト検査（WCAG AA）。画面は見ず、色の数値だけで測る。
// 1) scripts/contrast-pairs.txt の全組み合わせが必要な比以上か
// 2) src で使っている text-◯◯ の色が、必ず表の「文字色」に載っているか（表に無い色は落とす）
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const theme = readFileSync("node_modules/tailwindcss/theme.css", "utf8");
const P = { white: [1, 0, 0] };
for (const m of theme.matchAll(/--color-([a-z]+-\d+): oklch\(([\d.]+)% ([\d.]+) ([\d.]+)\)/g)) {
  P[m[1]] = [Number(m[2]) / 100, Number(m[3]), Number(m[4])];
}

const lin = (n) => {
  if (n.startsWith("#")) {
    return [1, 3, 5].map((i) => {
      const x = parseInt(n.slice(i, i + 2), 16) / 255;
      return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
    });
  }
  const [L, C, h] = P[n] ?? (() => { throw new Error(`色が見つからない: ${n}`); })();
  const a = C * Math.cos((h * Math.PI) / 180);
  const b = C * Math.sin((h * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((x) => Math.min(1, Math.max(0, x)));
};
const Y = (n) => { const [r, g, b] = lin(n); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };

const errors = [];
const fgs = new Set();
for (const line of readFileSync("scripts/contrast-pairs.txt", "utf8").split("\n")) {
  if (!line.trim() || line.startsWith("#")) continue;
  const [f, b, need, ...memo] = line.split(/\s+/);
  fgs.add(f);
  const [hi, lo] = [Y(f), Y(b)].sort((x, y) => y - x);
  const r = (hi + 0.05) / (lo + 0.05);
  if (r < Number(need)) errors.push(`コントラスト不足 ${r.toFixed(2)} < ${need}: ${f} on ${b} ${memo.join(" ")}`);
}

const walk = (d) => readdirSync(d).flatMap((e) => {
  const p = join(d, e);
  if (p.startsWith("src/components/ui")) return []; // shadcn 生成物は対象外
  return statSync(p).isDirectory() ? walk(p) : /\.(tsx?|css)$/.test(p) ? [p] : [];
});
for (const f of walk("src")) {
  const src = readFileSync(f, "utf8");
  for (const m of src.matchAll(/\b(?:text|fill)-(white|[a-z]+-\d{2,3}|\[#[0-9a-fA-F]{6}\])/g)) {
    const c = m[1].replace(/^\[|\]$/g, "");
    if (!fgs.has(c) && P[c] !== undefined) errors.push(`表に無い文字色 ${c}（${f}）。scripts/contrast-pairs.txt に行を足す`);
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`コントラスト検査 OK（${fgs.size} 色の文字色を確認）`);
