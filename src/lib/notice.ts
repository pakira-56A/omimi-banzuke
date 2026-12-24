import { NOTICE_MESSAGES } from "@/lib/constants";

// 開けない URL からホームへ移したときのお知らせ。URL には決まった合言葉（song・user・edit・page）だけを載せ、
// 画面に出す文は constants.ts から引き当てる（URL に入れた文字を、そのまま画面に出さない）
export type NoticeKey = keyof typeof NOTICE_MESSAGES;

export const NOTICE_PARAM = "notice";

// 合言葉を付けたホームのパス。開けないページから redirect() で移す先
export function noticePath(key: NoticeKey): string {
  return `/?${NOTICE_PARAM}=${key}`;
}

// URL の合言葉から、画面に出す文を引く。決まった合言葉でなければ何も出さない
export function noticeMessage(key: string | null | undefined): string | undefined {
  if (!key || !Object.hasOwn(NOTICE_MESSAGES, key)) return undefined;
  return NOTICE_MESSAGES[key as NoticeKey];
}
