import { LIMITS } from "@/lib/constants";

// 選んだ画像の真ん中を正方形に切り取り、小さい JPEG（data URL）にする。画像として読めないファイルは例外になる。
// 描き直すので、写真に入っている撮影場所などの情報は残らない
export async function shrinkIcon(file: File): Promise<string> {
  const image = await createImageBitmap(file);
  try {
    const size = LIMITS.iconSizePx;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("canvas が使えません");

    // JPEG は透明を持てず黒くなるので、先に白で塗る
    context.fillStyle = "#fff";
    context.fillRect(0, 0, size, size);
    context.imageSmoothingQuality = "high";
    const side = Math.min(image.width, image.height);
    context.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, size, size);
    return canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    image.close();
  }
}
