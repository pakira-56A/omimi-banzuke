import { parseSavedPlayer, type SavedPlayer } from "@/components/player/player-state";
import { PLAYER_STORAGE } from "@/lib/constants";
import { readSaved, writeSaved } from "@/lib/saved-value";

// 再生の小窓の状態を sessionStorage に読み書きする（計算は player-state.ts、読み書きは saved-value.ts）

// 保存されていた状態を読む。無い・壊れているときは null
export function readSavedPlayer(): SavedPlayer | null {
  return readSaved(PLAYER_STORAGE.key, parseSavedPlayer);
}

// serializePlayer の結果を置く。null なら保存を消す
export function writeSavedPlayer(serialized: string | null): void {
  writeSaved(PLAYER_STORAGE.key, serialized);
}
