import { JUST_LOGGED_IN_STORAGE } from "@/lib/constants";
import { readSaved, writeSaved } from "@/lib/saved-value";

// 「いまログインしたところ」の印。ログインを始めるときに置き、マイページを開いたときに1回だけ受け取って消す。
// Google の画面をはさんで戻ってくるので、ページの読み直しをまたげる sessionStorage に置く（タブを閉じると消える）

const MARK = "1";

export function markJustLoggedIn(): void {
  writeSaved(JUST_LOGGED_IN_STORAGE.key, MARK);
}

// ログインできなかったときに消す（次にマイページを開いたとき、ログイン直後の扱いにしないため）
export function clearJustLoggedIn(): void {
  writeSaved(JUST_LOGGED_IN_STORAGE.key, null);
}

// 印があれば true を返して消す。2回目からは false
export function takeJustLoggedIn(): boolean {
  const marked = readSaved(JUST_LOGGED_IN_STORAGE.key, (raw) => (raw === MARK ? true : null)) === true;
  if (marked) clearJustLoggedIn();
  return marked;
}
