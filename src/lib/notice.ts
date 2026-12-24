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

// ファイルや仕組み用の置き場。画面ではないので、無くてもホームへは移さない
const NON_PAGE_ROOTS = [".well-known", "_next", "api"];
// 最後の区切りが「名前.拡張子」の形（/foo.png、/favicon.ico、/robots.txt など）
const FILE_NAME = /\.[a-z0-9]+$/i;

// どのページにも当てはまらない URL が、画面の URL か。画面ならホームへ移してお知らせし、
// ファイルの URL なら普通の 404 を返す（検索エンジンやブラウザが、無いファイルの代わりにホームの HTML を受け取らないように）
export function isPagePath(segments: string[]): boolean {
  if (NON_PAGE_ROOTS.includes(segments[0])) return false;
  return !FILE_NAME.test(segments.at(-1) ?? "");
}
