import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // 文字数の表示は共通部品 CharCounter だけで出す（「あと N 字まで」や「今の数 / 上限」を画面に直接書かせない）
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/components/common/char-counter.tsx", "src/**/*.test.ts"],
    rules: {
      "no-restricted-syntax": [
        "error",
        ...[
          "JSXText[value=/^\\s*字まで/]",
          "Literal[value=/^\\s*字まで/]",
          "TemplateElement[value.raw=/^\\s*字まで/]",
          ':matches(JSXElement, JSXFragment) > JSXExpressionContainer > MemberExpression[object.name="LIMITS"][property.name=/MaxLength$/]',
          ':matches(JSXElement, JSXFragment) > JSXExpressionContainer > :matches(BinaryExpression, TemplateLiteral) MemberExpression[object.name="LIMITS"][property.name=/MaxLength$/]',
        ].map((selector) => ({
          selector,
          message: "文字数の表示は自作せず、共通部品 CharCounter（@/components/common/char-counter）で入力欄を包む",
        })),
      ],
    },
  },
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
