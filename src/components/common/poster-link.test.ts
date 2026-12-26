import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { useIsOwner } from "@/components/layout/login-state";

import { PosterLink } from "./poster-link";

// ログイン中の本人かどうかは、差し替えて両方を確かめる
vi.mock("@/components/layout/login-state", () => ({ useIsOwner: vi.fn() }));

const hrefOf = (isOwner: boolean) => {
  vi.mocked(useIsOwner).mockReturnValue(isOwner);
  const props = { userId: "AbC123", children: "投稿者" };
  const html = renderToStaticMarkup(createElement(PosterLink, props));
  return html.match(/href="([^"]*)"/)?.[1];
};

describe("投稿者名のリンク", () => {
  it("他人なら /users/<ユーザーID>", () => {
    expect(hrefOf(false)).toBe("/users/AbC123");
    expect(useIsOwner).toHaveBeenCalledWith("AbC123");
  });

  it("自分なら /mypage", () => {
    expect(hrefOf(true)).toBe("/mypage");
  });
});
