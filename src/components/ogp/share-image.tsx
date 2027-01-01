import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { ReactNode } from "react";
import { logError } from "@/lib/log-error";
import { fontPicker, loadMissingGlyphs, type ShareGlyphs, splitByEmoji, splitByFont } from "@/lib/share-image-glyphs";
import { SHARE_LINE_HEIGHT } from "@/lib/share-image-text";

export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 };

// ひとことやユーザー名を変えたら画像も変わるように、長く覚えさせない（既定は1年）
const CACHE_CONTROL = "public, max-age=0, s-maxage=60";

// 描く所で詰まっても、画像の応答を止めない
const RENDER_TIMEOUT_MS = 5000;

const asset = (...path: string[]) => readFile(join(process.cwd(), "src", ...path));

type ShareDesign = { base: string; fonts: string[]; color: string };

// fonts は先頭が主役の書体。2つ目からは、前の書体に無い字だけに使う。
// 右上のロゴとアプリ名が入った土台の絵に、文字を真ん中に載せる。text は draw が描く文で、描けない字が残るときは共通の画像にする
export async function renderShareImage(design: ShareDesign, text: string, draw: (glyphs: ShareGlyphs) => ReactNode): Promise<Response> {
  const [base, ...bundled] = await Promise.all([
    asset("assets", "ogp", design.base),
    ...design.fonts.map((font) => asset("assets", "fonts", font)),
  ]);
  const missing = await loadMissingGlyphs(text, bundled);
  if (!missing) return commonShareImage();
  const fonts = [...bundled, ...missing.fonts];
  const image = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundImage: `url(data:image/png;base64,${base.toString("base64")})`,
          color: design.color,
          fontFamily: "share0",
          lineHeight: SHARE_LINE_HEIGHT,
        }}
      >
        {draw({ emojis: missing.emojis, fontOf: fontPicker(fonts) })}
      </div>
    ),
    {
      ...SHARE_IMAGE_SIZE,
      fonts: fonts.map((data, index) => ({ name: `share${index}`, data, style: "normal", weight: 400 })),
    },
  );
  try {
    // 描くのに失敗したら、画像なしにせず共通の画像を出す
    return pngResponse(await withTimeout(image.arrayBuffer(), RENDER_TIMEOUT_MS));
  } catch (error) {
    logError(error, "シェア画像を描けなかった");
    return commonShareImage();
  }
}

// 折り返さない1行。絵文字は、先に取っておいた絵を、文字と同じ大きさで並べる。
// 文字は、同じ書体で描く字の続きごとに分けて置き、主役の書体に無い字だけを控えの書体で描かせる
export function ShareLine({ text, fontSize, glyphs }: { text: string; fontSize: number; glyphs: ShareGlyphs }) {
  // 高さを決めておかないと、絵文字だけの行が縮んで行の間が詰まる
  const height = Math.round(fontSize * SHARE_LINE_HEIGHT);
  return (
    <div style={{ display: "flex", alignItems: "center", height, fontSize, whiteSpace: "pre" }}>
      {splitByEmoji(text, glyphs.emojis).map((part, index) =>
        part.image ? (
          // eslint-disable-next-line @next/next/no-img-element -- 画像の中に描く絵なので、next/image は使えない
          <img key={index} src={part.image} alt="" width={fontSize} height={fontSize} />
        ) : (
          splitByFont(part.text, glyphs.fontOf).map((run, at) => (
            <div key={`${index}-${at}`} style={{ display: "flex" }}>
              {run}
            </div>
          ))
        ),
      )}
    </div>
  );
}

function withTimeout<T>(work: Promise<T>, ms: number): Promise<T> {
  let timer: NodeJS.Timeout;
  const limit = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("シェア画像を描く時間切れ")), ms);
  });
  return Promise.race([work, limit]).finally(() => clearTimeout(timer));
}

// ひとことが空のときや、曲・投稿者が見つからないときに出す、アプリ共通の画像
export async function commonShareImage(): Promise<Response> {
  return pngResponse(new Uint8Array(await asset("app", "opengraph-image.png")));
}

function pngResponse(body: BodyInit): Response {
  return new Response(body, { headers: { "Content-Type": "image/png", "Cache-Control": CACHE_CONTROL } });
}
