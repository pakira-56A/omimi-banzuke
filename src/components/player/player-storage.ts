import { parseSavedPlayer, type SavedPlayer } from "@/components/player/player-state";
import { PLAYER_STORAGE } from "@/lib/constants";

// 再生の小窓の状態を sessionStorage に読み書きする（計算は player-state.ts）。
// sessionStorage が使えない（ブラウザの設定・容量切れ）ときは、保存をあきらめるだけで、再生は止めない

// 保存されていた状態を読む。無い・壊れているときは null。壊れた値は消しておく
export function readSavedPlayer(): SavedPlayer | null {
  try {
    const raw = window.sessionStorage.getItem(PLAYER_STORAGE.key);
    const saved = parseSavedPlayer(raw);
    if (raw !== null && !saved) window.sessionStorage.removeItem(PLAYER_STORAGE.key);
    return saved;
  } catch {
    return null;
  }
}

// serializePlayer の結果を置く。null なら保存を消す
export function writeSavedPlayer(serialized: string | null): void {
  try {
    if (serialized === null) window.sessionStorage.removeItem(PLAYER_STORAGE.key);
    else window.sessionStorage.setItem(PLAYER_STORAGE.key, serialized);
  } catch {
    // 保存できなくても、再生は続ける
  }
}
