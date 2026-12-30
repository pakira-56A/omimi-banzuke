"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

import { toAnalyticsUrl } from "@/lib/analytics";

function beforeSend(event: BeforeSendEvent) {
  const url = toAnalyticsUrl(event.url);
  return url ? { ...event, url } : null;
}

/** 閲覧を数える部品。ログインしているかどうかに関係なく数える。画面には何も出さない */
export function WebAnalytics() {
  return <Analytics beforeSend={beforeSend} />;
}
