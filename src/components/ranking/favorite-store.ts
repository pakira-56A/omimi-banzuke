import { setFavoriteAction } from "@/app/favorites/actions";
import { LIMITS } from "@/lib/constants";
import { orFailure } from "@/lib/post-result";

// 押した直後のハートの状態を、曲の ID ごとに持つ。
// カードの中に持つと、保存中に部門のタブや画面を切り替えたときに消えるので、カードの外（ブラウザのメモリ）に置く
type Pressed = { value: boolean; sending: boolean };

const pressedSongs = new Map<string, Pressed>();
const listeners = new Set<() => void>();

function update(songId: string, pressed: Pressed | null) {
  if (pressed) pressedSongs.set(songId, pressed);
  else pressedSongs.delete(songId);
  listeners.forEach((listener) => listener());
}

export function subscribeFavorites(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// 押したあとの状態。押していなければ undefined（サーバーから来た値を使う）
export const getPressedFavorite = (songId: string) => pressedSongs.get(songId)?.value;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// ハートを value の状態にする。すぐに1回送り、送っている間に押された分は、最後の状態だけを少し待ってからまとめて送る。
// 保存に失敗したら、押した状態を捨てて onError を呼ぶ
export async function pressFavorite(songId: string, value: boolean, onError: (message: string) => void) {
  const sending = pressedSongs.get(songId)?.sending ?? false;
  update(songId, { value, sending: true });
  if (sending) return;

  let sent = value;
  for (;;) {
    const result = await orFailure(setFavoriteAction(songId, sent));
    if (result.status === "error") {
      update(songId, null);
      onError(result.message);
      return;
    }
    if (getPressedFavorite(songId) === sent) break;
    await wait(LIMITS.favoriteResendMs);
    const latest = getPressedFavorite(songId) ?? sent;
    if (latest === sent) break;
    sent = latest;
  }

  // 取り直した一覧が画面に届くまでは、押した状態を見せておく。そのあとは捨てて、サーバーの値に任せる
  const saved: Pressed = { value: sent, sending: false };
  update(songId, saved);
  await wait(LIMITS.favoriteKeepMs);
  if (pressedSongs.get(songId) === saved) update(songId, null);
}
