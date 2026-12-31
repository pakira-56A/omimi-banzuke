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

// マイページを出している間の「目立たせるか」。印は読むと消えるので、最初に読んだ結果をここに持つ
// （描画のやり直しで読み直しても、同じ答えを返すため）。null はまだ読んでいない
let highlighting: boolean | null = null;
let showing = 0;

export function readLoginHighlight(): boolean {
  return (highlighting ??= takeJustLoggedIn());
}

// マイページを出したときに呼ぶ。返す関数は、画面を離れたときに呼ぶ。
// 離れたらもう目立たせない。開発中の「出し直し」では消さないように、ひと呼吸おいてから確かめる
export function holdLoginHighlight(): () => void {
  showing += 1;
  return () => {
    showing -= 1;
    setTimeout(() => {
      if (showing === 0) highlighting = false;
    }, 0);
  };
}
