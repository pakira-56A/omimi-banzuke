// 文字数の表示は共通部品 CharCounter だけで出す（「あと N 字まで」や「今の数 / 上限」を画面に直接書かせない）。
// 使い方: eslint.config.mjs で `import { charCounterRule } from "./eslint-char-counter.mjs";` して、設定の並びに `charCounterRule` を足す。
// 上限の定数は `LIMITS.〇〇MaxLength` の形で持つ前提。名前が違うアプリは、下の `LIMITS` と `MaxLength$` を直す。
const MESSAGE = "文字数の表示は自作せず、共通部品 CharCounter（@/components/common/char-counter）で入力欄を包む";

export const charCounterRule = {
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
      ].map((selector) => ({ selector, message: MESSAGE })),
    ],
  },
};
