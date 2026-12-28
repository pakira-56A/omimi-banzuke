import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import { charCounterRule } from "./eslint-char-counter.mjs";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // 文字数の表示は共通部品 CharCounter だけで出す（「あと N 字まで」や「今の数 / 上限」を画面に直接書かせない）
  charCounterRule,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
