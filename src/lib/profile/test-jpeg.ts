import { LIMITS } from "@/lib/constants";

// テスト用。大きさの欄（SOF0）だけを持つ、最小の JPEG の形のデータ
export function jpegDataUrl({ width = LIMITS.iconSizePx, height = LIMITS.iconSizePx, padding = 0 }: { width?: number; height?: number; padding?: number } = {}) {
  const bytes = Buffer.concat([
    Buffer.from([0xff, 0xd8]),
    Buffer.from([0xff, 0xe0, 0x00, 0x04, 0x00, 0x00]), // 大きさの欄の前にある、別の欄
    Buffer.from([0xff, 0xc0, 0x00, 0x0b, 8, height >> 8, height & 255, width >> 8, width & 255, 1, 1, 0x11, 0]),
    Buffer.from([0xff, 0xda, 0x00, 0x02]),
    Buffer.alloc(padding),
    Buffer.from([0xff, 0xd9]),
  ]);
  return `data:image/jpeg;base64,${bytes.toString("base64")}`;
}
