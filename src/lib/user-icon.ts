import { createHash } from "node:crypto";

// マイページで保存したアイコンは、縮めた JPEG そのもの（data URL）で users.icon_url に入っている。
// 画面には画像そのものを渡さず、受け口（/api/users/<id>/icon）の短い URL を渡す。
// 同じ人の曲が何曲並んでも、ブラウザが画像を読むのは1回で済む
export const ICON_DATA_PREFIX = "data:image/jpeg;base64,";

// 画像の中身から作る短い印。URL に付けて、画像を変えたら URL も変わるようにする（古い画像が残らない）
function iconVersion(dataUrl: string): string {
  return createHash("sha256").update(dataUrl).digest("base64url").slice(0, 12);
}

// 画面に渡すアイコンの URL。保存した画像なら受け口の URL、Google の画像 URL はそのまま、無ければ null
export function iconSrc(userId: string, iconUrl: string | null): string | null {
  if (!iconUrl?.startsWith(ICON_DATA_PREFIX)) return iconUrl;
  return `/api/users/${encodeURIComponent(userId)}/icon?v=${iconVersion(iconUrl)}`;
}

// 保存した画像（JPEG）の中身。data URL でなければ undefined（Google の URL などは、受け口から返さない）
function iconJpegBytes(iconUrl: string | undefined): Buffer | undefined {
  if (!iconUrl?.startsWith(ICON_DATA_PREFIX)) return undefined;
  return Buffer.from(iconUrl.slice(ICON_DATA_PREFIX.length), "base64");
}

// 受け口の返事。返すのは保存した JPEG だけで、Google の URL などへは転送しない（無ければ 404）。
// URL の印（v）が今の画像と同じなら、URL ごと長く覚えてよい。違う・無いときは、毎回確かめさせる
export function iconResponse(iconUrl: string | undefined, version: string | null): Response {
  const bytes = iconJpegBytes(iconUrl);
  if (!iconUrl || !bytes) return new Response(null, { status: 404, headers: { "X-Content-Type-Options": "nosniff" } });
  const fresh = version === iconVersion(iconUrl);
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": "image/jpeg",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": fresh ? "public, max-age=31536000, immutable" : "no-cache",
    },
  });
}
