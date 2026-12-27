import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { CATEGORIES, LIMITS, OSHI_POINTS } from "@/lib/constants";

// src/ の書き方の決まりを、ファイルを読んで確かめる。文字と地の色の読みやすさは scripts/check-contrast.mjs が見る
const SRC = fileURLToPath(new URL("..", import.meta.url));
const sources = readdirSync(SRC, { recursive: true, encoding: "utf8" })
  .filter((path) => /\.(tsx?|css)$/.test(path) && !/\.test\.ts$/.test(path))
  .map((path) => ({ path, text: readFileSync(`${SRC}/${path}`, "utf8") }));
const screens = sources.filter(({ path }) => path.endsWith(".tsx"));

// 細字になる書き方（Tailwind のクラス、CSS と style の太さ指定）
const THIN = /\bfont-(thin|extralight|light)\b|\bfont-\[[123]00\]|\b(font-weight|fontWeight)\s*:\s*["']?([123]00|lighter)\b/g;

// 画面の文字になりうる物（文字列と JSX の地の文）を取り出す。コメントは入らない
function textsOf(path: string, source: string) {
  const found: { text: string; attribute?: string }[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isStringLiteralLike(node) || ts.isJsxText(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) {
      found.push({ text: node.text.trim() });
    }
    if (ts.isJsxAttribute(node) && node.initializer) {
      const value = ts.isJsxExpression(node.initializer) ? node.initializer.expression : node.initializer;
      if (value && (ts.isNumericLiteral(value) || ts.isStringLiteral(value))) found.push({ text: value.text, attribute: node.name.getText() });
    }
    ts.forEachChild(node, visit);
  };
  visit(ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX));
  return found;
}

const screenTexts = screens.flatMap(({ path, text }) => textsOf(path, text).map((found) => ({ path, ...found })));
const violations = (matches: (found: (typeof screenTexts)[number]) => boolean) =>
  screenTexts.filter(matches).map(({ path, text }) => `${path}: ${text}`);

describe("デザインシステムの決まり", () => {
  it("調べる対象が読めている", () => {
    expect(sources.map(({ path }) => path)).toContain("lib/ui-styles.ts");
    expect(screens.length).toBeGreaterThan(0);
  });

  it("細字（font-light など）を使わない", () => {
    expect(sources.flatMap(({ path, text }) => (text.match(THIN) ?? []).map((found) => `${path}: ${found}`))).toEqual([]);
  });

  it("画面に部門名・中毒ポイント名を直接書かない（constants.ts を使う）", () => {
    // 中毒ポイントは「声」「音」など1字の名前があるので、その字だけの文字列を探す
    expect(violations(({ text }) => CATEGORIES.some(({ label }) => text.includes(label)) || OSHI_POINTS.some(({ label }) => text === label))).toEqual([]);
  });

  it("画面に上限値を直接書かない（constants.ts の LIMITS を使う）", () => {
    // 入力の字数の指定に数字を書く形と、「15文字まで」「300万回」のように文に書く形を止める
    expect(violations(({ text, attribute }) => attribute === "maxLength" && /^\d+$/.test(text))).toEqual([]);
    expect(violations(({ text }) => /\d\s*(文字|字|回|件)(まで|以内)|\d\s*万回/.test(text))).toEqual([]);
    expect(violations(({ text }) => text.replaceAll(/[,_]/g, "") === String(LIMITS.maxViewCount))).toEqual([]);
  });
});
