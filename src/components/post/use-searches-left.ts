"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { japanDay } from "@/lib/japan-day";
import type { SearchesLeft } from "@/lib/post-result";

// 今日の残りの検索回数。探すたびに画面側で減らし、サーバーから新しい値が届いたらそれに合わせる
export function useSearchesLeft(fromServer: SearchesLeft) {
  const [received, setReceived] = useState(fromServer);
  const [left, setLeft] = useState(fromServer.left);
  const router = useRouter();

  // 届くたびに別の物になるので、数が前と同じでも「新しく届いた」と分かる
  if (received !== fromServer) {
    setReceived(fromServer);
    setLeft(fromServer.left);
  }

  // 画面に戻ってきたとき、日付が変わっていたら取り直す（入力した内容は残る）
  useEffect(() => {
    const refreshIfNewDay = () => {
      if (document.visibilityState === "visible" && japanDay(new Date()) !== fromServer.day) router.refresh();
    };
    refreshIfNewDay();
    document.addEventListener("visibilitychange", refreshIfNewDay);
    window.addEventListener("focus", refreshIfNewDay);
    return () => {
      document.removeEventListener("visibilitychange", refreshIfNewDay);
      window.removeEventListener("focus", refreshIfNewDay);
    };
  }, [fromServer.day, router]);

  return [left, setLeft] as const;
}
