import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { HomeViewId } from "@/lib/constants";

import { ViewToggle } from "./view-toggle";

// 期待する色は docs/decisions.md の決定（人気順は全体が紫 fuchsia、ホバーは押す先のボタンの地だけ）。
// ui-styles.ts の定数とは比べず、色の名前をここに書く（定数の側を壊しても落ちるように）
function render(view: HomeViewId) {
  const html = renderToStaticMarkup(createElement(ViewToggle, { view, variant: "ranking", onChange: () => {}, hot: view === "popular" }));
  const classes = [...html.matchAll(/class="([^"]*)"/g)].map((match) => match[1].split(" "));
  const pressed = [...html.matchAll(/aria-pressed="(true|false)"/g)].map((match) => match[1] === "true");
  const [group, posted, popular] = classes;
  return { group, posted, popular, pressed };
}

const colors = (classes: string[]) => classes.filter((name) => /(^|:)(bg|text|border)-[a-z]+(-\d+)?$/.test(name) && !/text-(sm|xs|base)$/.test(name));
const hovers = (classes: string[]) => classes.filter((name) => name.startsWith("hover:"));

describe("人気順／投稿一覧の切替の色", () => {
  it("人気順を選んだら、枠も両方のボタンも紫になる", () => {
    const { group, posted, popular, pressed } = render("popular");

    expect(pressed).toEqual([false, true]);
    expect(colors(group)).toEqual(["border-fuchsia-700", "bg-white"]);
    for (const button of [posted, popular]) {
      expect(colors(button).filter((name) => !name.startsWith("hover:"))).toEqual([
        "text-fuchsia-700",
        "aria-pressed:bg-fuchsia-700",
        "aria-pressed:text-white",
      ]);
    }
  });

  it("投稿一覧を選んでいる間は、紫を使わず緑", () => {
    const { group, posted, popular, pressed } = render("posted");

    expect(pressed).toEqual([true, false]);
    expect(colors(group)).toEqual(["border-green-900", "bg-white"]);
    expect([...group, ...posted, ...popular].join(" ")).not.toContain("fuchsia");
  });

  it.each(["posted", "popular"] as const)("ホバーで変わるのは、押す先（選んでいない方）のボタンの地だけ（%s を表示中）", (view) => {
    const { group, posted, popular } = render(view);

    expect(hovers(group)).toEqual(["hover:shadow-none"]);
    expect(hovers(posted)).toEqual(["hover:not-aria-pressed:bg-amber-100"]);
    expect(hovers(popular)).toEqual(["hover:not-aria-pressed:bg-pink-200"]);
  });
});
