import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

// Base UI の Root に渡った指定を受け取って確かめる（テスト環境にブラウザが無く、実際のタップは再現できないため）
const rootProps = vi.hoisted(() => [] as Record<string, unknown>[]);
vi.mock("@base-ui/react/dialog", () => ({
  Dialog: {
    Root: (props: Record<string, unknown>) => {
      rootProps.push(props);
      return null;
    },
  },
}));

import { Dialog } from "@/components/ui/dialog";

function render(props: Parameters<typeof Dialog>[0]) {
  renderToStaticMarkup(createElement(Dialog, props));
  return rootProps.at(-1);
}

describe("Dialog（外側のタップ）", () => {
  beforeEach(() => {
    rootProps.length = 0;
  });

  it("何も指定しなければ、外側のタップで閉じない", () => {
    expect(render({})?.disablePointerDismissal).toBe(true);
  });

  it("closeOnOutsideTap を付けたら、外側のタップで閉じる", () => {
    expect(render({ closeOnOutsideTap: true })?.disablePointerDismissal).toBe(false);
  });

  it("closeOnOutsideTap は Base UI へそのまま渡さない", () => {
    expect(render({ closeOnOutsideTap: true })).not.toHaveProperty("closeOnOutsideTap");
  });
});
