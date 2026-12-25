"use client";

import { Toaster } from "sonner";

// ヘッダー（h-14 = 56px）のすぐ下に出す。画面の地色（うす紫）に埋もれないよう、濃い黄色の地・白い枠・太字にする
const BELOW_HEADER_PX = 64;

// sonner の色づけより強く効かせるため、どれも `!` を付ける
const TOAST_CLASS = "bg-yellow-300! text-gray-900! border-2! border-white! font-bold! shadow-lg!";
// 失敗のお知らせだけは、赤い地に白い字で見分ける
const ERROR_CLASS = "bg-red-700! text-white!";

// アプリ全体のお知らせ（フラッシュメッセージ）の置き場所
export function AppToaster() {
  return (
    <Toaster
      position="top-center"
      offset={{ top: BELOW_HEADER_PX }}
      mobileOffset={{ top: BELOW_HEADER_PX }}
      toastOptions={{ classNames: { toast: TOAST_CLASS, error: ERROR_CLASS } }}
    />
  );
}
