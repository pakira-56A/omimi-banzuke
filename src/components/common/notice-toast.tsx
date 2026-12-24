"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";
import { NOTICE_DURATION_MS } from "@/lib/constants";
import { NOTICE_PARAM, noticeMessage } from "@/lib/notice";

// 開けない URL（消した投稿・無い投稿者・無いページなど）からホームへ移ってきたときに、理由をお知らせする。
// 出したら URL から合言葉を消すので、読み直すともう出ない。決まった合言葉でなければ何も出さず、URL だけ直す
export function NoticeToast() {
  const key = useSearchParams().get(NOTICE_PARAM);
  useEffect(() => {
    if (key === null) return;
    const message = noticeMessage(key);
    // id を付けて、同じお知らせが2つ重ならないようにする
    if (message) toast.info(message, { id: message, duration: NOTICE_DURATION_MS });
    const url = new URL(window.location.href);
    url.searchParams.delete(NOTICE_PARAM);
    window.history.replaceState(null, "", url);
  }, [key]);
  return null;
}
