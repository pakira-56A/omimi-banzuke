import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import type { HomeViewId } from "@/lib/constants";

import { RankingBoard } from "./ranking-board";
import { ViewToggle } from "./view-toggle";

// 画面のクリックは使わず、表示の切替の最初の値だけを差し替えて、切替UIへ渡す hot を確かめる
const initial = vi.hoisted(() => ({ view: "posted" }));
vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react")>();
  return { ...actual, useState: (value: unknown) => actual.useState(value === "posted" ? initial.view : value) };
});
vi.mock("./view-toggle", () => ({ ViewToggle: vi.fn(() => null) }));
vi.mock("./listen-dialog", () => ({ ListenDialog: () => null }));
vi.mock("./ranking-list", () => ({ RankingList: () => null }));

const propsFor = (view: HomeViewId) => {
  initial.view = view;
  vi.mocked(ViewToggle).mockClear();
  renderToStaticMarkup(createElement(RankingBoard, { songs: [] }));
  return vi.mocked(ViewToggle).mock.calls[0][0];
};

describe("一覧の画面が切替UIへ渡す値", () => {
  it("人気順のときだけ hot（紫）にする", () => {
    expect(propsFor("popular")).toMatchObject({ view: "popular", hot: true });
    expect(propsFor("posted")).toMatchObject({ view: "posted", hot: false });
  });
});
