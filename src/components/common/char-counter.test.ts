import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { CharCounter } from "@/components/common/char-counter";

const MAX = 10;

function render(count: number, multiline: boolean) {
  const multilineText = multiline ? "あ".repeat(count) : undefined;
  const props = { count, max: MAX, multilineText, children: createElement<{ maxLength?: number }>(multiline ? "textarea" : "input") };
  return renderToStaticMarkup(createElement(CharCounter, props));
}

describe.each([
  ["1行の欄", false],
  ["複数行の欄", true],
])("CharCounter（%s）", (_, multiline) => {
  // 複数行の欄では、高さを決める見えない写しにも文字数が入るので、画面に出る方（最後の <p>）だけを見る
  const counter = (count: number) => {
    const html = render(count, multiline);
    return html.slice(html.lastIndexOf("<p"));
  };

  it.each([
    [0, MAX],
    [MAX - 1, 1],
    [MAX, 0],
    [MAX + 3, 0], // 変換中に一時的に超えたとき
  ])("%i文字なら、グレーで「あと %i 字まで」を出し、数字だけ太字にする", (count, rest) => {
    const html = counter(count);
    expect(html).toContain(`>あと <strong>${rest}</strong> 字まで</p>`);
    expect(html).toContain("text-gray-500");
    expect(html).not.toMatch(/text-red|font-bold/);
  });

  it("欄の内側の右下に重ねる", () => {
    expect(counter(0)).toMatch(/class="[^"]*absolute[^"]*right-3/);
    expect(counter(0)).toMatch(/class="[^"]*bottom-/);
  });
});

it("1行の欄には、上限の maxLength が必ず付く", () => {
  expect(render(0, false)).toMatch(new RegExp(`<input maxlength="${MAX}"`, "i"));
});

it("複数行の欄には付けない（貼り付けを、改行や空白を取り除く前の長さで切ってしまうため）", () => {
  expect(render(0, true)).not.toMatch(/maxlength/i);
});
