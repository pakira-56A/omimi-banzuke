"use client";

import { Toaster } from "sonner";

// ヘッダー（h-14 = 56px）のすぐ下に出す。画面の地色（うす紫）に埋もれないよう、濃い黄色の地・白い枠・黒い太字にする
const BELOW_HEADER_PX = 64;

// sonner の色づけより強く効かせるため、どれも `!` を付ける。成功・失敗・お知らせのどれも同じ色で出す
const TOAST_CLASS = "bg-yellow-300! text-gray-900! border-2! border-white! shadow-lg!";
// 文字とアイコンにも付ける（sonner が文字の太さとアイコンの色を別に決めているため）
const TEXT_CLASS = "font-bold! text-gray-900!";

// アプリ全体のお知らせ（フラッシュメッセージ）の置き場所
export function AppToaster() {
  return (
    <Toaster
      position="top-center"
      offset={{ top: BELOW_HEADER_PX }}
      mobileOffset={{ top: BELOW_HEADER_PX }}
      toastOptions={{ classNames: { toast: TOAST_CLASS, title: TEXT_CLASS, icon: TEXT_CLASS } }}
    />
  );
}
