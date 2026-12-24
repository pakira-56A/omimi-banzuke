import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { CharCounter } from "@/components/common/char-counter";

const MAX = 10;

// 複数行の欄では、高さを決める見えない写しにも文字数が入るので、画面に出る方（最後の <p>）だけを見る
describe.each([
  ["1行の欄", false],
  ["複数行の欄", true],
])("CharCounter（%s）", (_, multiline) => {
  const render = (count: number) => {
    const multilineText = multiline ? "あ".repeat(count) : undefined;
    const props = { count, max: MAX, multilineText, children: createElement("i") };
    const html = renderToStaticMarkup(createElement(CharCounter, props));
    expect(html).toContain("<i></i>");
    return html.slice(html.lastIndexOf("<p"));
  };

  it.each([0, MAX - 1, MAX])("%i文字（上限まで）は、グレーで「あと N 字まで」を出し、数字だけ太字にする", (count) => {
    const html = render(count);
    expect(html).toContain(`>あと <strong>${MAX - count}</strong> 字まで</p>`);
    expect(html).toContain("text-gray-500");
    expect(html).not.toContain("text-red-700");
    expect(html).not.toContain("font-bold");
  });

  it.each([1, 3])("上限を%i文字超えたら、超えた分の数だけを赤い太字で出し、グレーは残らない", (over) => {
    const html = render(MAX + over);
    expect(html).toContain(`<span aria-hidden="true">-${over}</span>`);
    expect(html).toContain(`${over}文字オーバー`);
    expect(html).not.toContain("あと");
    expect(html).toContain("font-bold text-red-700");
    expect(html).not.toContain("text-gray-500");
  });

  it("欄の内側の右下に重ねる", () => {
    expect(render(0)).toMatch(/class="[^"]*absolute[^"]*right-3/);
    expect(render(0)).toMatch(/class="[^"]*bottom-/);
  });
});
