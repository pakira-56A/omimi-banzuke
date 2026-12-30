import { CATEGORIES, OSHI_POINTS, type CategoryId, type OshiPointId } from "@/lib/constants";

// sessionStorage に置いた値の読み書きと検査（再生の小窓・投稿の下書きで共通）。
// sessionStorage が使えない（ブラウザの設定・容量切れ）ときは、保存をあきらめるだけで、例外は出さない

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export const isCategory = (value: unknown): value is CategoryId => CATEGORIES.some((category) => category.id === value);
export const isOshiPoint = (value: unknown): value is OshiPointId => OSHI_POINTS.some((point) => point.id === value);

// 保存されていた文字列を、版の合う JSON のオブジェクトとして読む。無い・壊れている・版が違うときは null
export function parseSavedRecord(raw: string | null, version: number): Record<string, unknown> | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    return isRecord(value) && value.version === version ? value : null;
  } catch {
    return null;
  }
}

// 保存されていた値を読む。無い・壊れているときは null。壊れた値は消しておく
export function readSaved<T>(key: string, parse: (raw: string | null) => T | null): T | null {
  try {
    const raw = window.sessionStorage.getItem(key);
    const saved = parse(raw);
    if (raw !== null && saved === null) window.sessionStorage.removeItem(key);
    return saved;
  } catch {
    return null;
  }
}

// 文字列を置く。null なら保存を消す
export function writeSaved(key: string, serialized: string | null): void {
  try {
    if (serialized === null) window.sessionStorage.removeItem(key);
    else window.sessionStorage.setItem(key, serialized);
  } catch {
    // 保存できなくても、画面の操作は続ける
  }
}
