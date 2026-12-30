/** アクセス解析に送らない画面（運営だけが使う） */
const UNCOUNTED_PATH = /^\/owner(\/|$)/;

/**
 * アクセス解析に送る URL を作る。プライバシーポリシーの約束どおり、利用者の ID と「?」「#」以降を消す。
 * 送らない画面と、読み取れない URL は null（消し残しがあるかもしれないので、数えない方に倒す）。
 */
export function toAnalyticsUrl(url: string): string | null {
  if (!URL.canParse(url)) return null;
  const { origin, pathname } = new URL(url);
  if (UNCOUNTED_PATH.test(pathname)) return null;
  return origin + pathname.replace(/^\/users\/[^/]+/, "/users/[id]");
}
