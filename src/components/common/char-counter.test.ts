import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { CharCounter } from "@/components/common/char-counter";

const MAX = 10;

// 画面で実際に渡している文字色
describe.each(["text-gray-500", "text-green-900"])("CharCounter（元の文字色 %s）", (color) => {
  const render = (count: number) =>
    renderToStaticMarkup(createElement(CharCounter, { count, max: MAX, className: `text-right text-xs ${color}` }));

  it.each([MAX - 1, MAX])("%i文字（上限まで）は、元の文字色で「今の文字数 / 上限」を出す", (count) => {
    const html = render(count);
    expect(html).toContain(`${count} / ${MAX}`);
    expect(html).toContain(color);
    expect(html).not.toContain("text-red-700");
    expect(html).not.toContain("font-bold");
  });

  it.each([1, 3])("上限を%i文字超えたら、超えた分の数だけを赤い太字で出し、元の文字色は残らない", (over) => {
    const html = render(MAX + over);
    expect(html).toContain(`<span aria-hidden="true">-${over}</span>`);
    expect(html).toContain(`${over}文字オーバー`);
    expect(html).not.toContain(`/ ${MAX}`);
    expect(html).toContain("font-bold text-red-700");
    expect(html).not.toContain(color);
    // 位置とサイズのクラスは残る
    expect(html).toContain("text-right text-xs");
  });
});
