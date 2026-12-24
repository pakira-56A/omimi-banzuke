import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { CharCounter } from "@/components/common/char-counter";

const MAX = 10;

// 画面で実際に渡している文字色
describe.each(["text-gray-500", "text-green-900"])("CharCounter（元の文字色 %s）", (color) => {
  const render = (count: number) =>
    renderToStaticMarkup(createElement(CharCounter, { count, max: MAX, className: `text-right text-xs ${color}` }));

  it("上限の1文字手前では、元の文字色のまま", () => {
    const html = render(MAX - 1);
    expect(html).toContain(`${MAX - 1} / ${MAX}`);
    expect(html).toContain(color);
    expect(html).not.toContain("text-red-700");
    expect(html).not.toContain("font-bold");
  });

  it.each([MAX, MAX + 1])("%i文字では赤い太字だけになり、元の文字色は残らない", (count) => {
    const html = render(count);
    expect(html).toContain(`${count} / ${MAX}`);
    expect(html).toContain("font-bold text-red-700");
    expect(html).not.toContain(color);
    // 位置とサイズのクラスは残る
    expect(html).toContain("text-right text-xs");
  });
});
