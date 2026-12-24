import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { ReactNode } from "react";

export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 };

// ひとことやユーザー名を変えたら画像も変わるように、長く覚えさせない（既定は1年）
const CACHE_CONTROL = "public, max-age=0, s-maxage=300, stale-while-revalidate=300";

const asset = (...path: string[]) => readFile(join(process.cwd(), "src", ...path));

// 右上のロゴとアプリ名が入った土台の絵に、文字を真ん中に載せる
export async function renderShareImage(fontFile: string, children: ReactNode): Promise<Response> {
  const [base, font] = await Promise.all([asset("assets", "ogp", "share-base.png"), asset("assets", "fonts", fontFile)]);
  return new ImageResponse(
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
          color: "#14532d",
          fontFamily: "share",
          lineHeight: 1.35,
        }}
      >
        {children}
      </div>
    ),
    {
      ...SHARE_IMAGE_SIZE,
      fonts: [{ name: "share", data: font, style: "normal", weight: 400 }],
      headers: { "Cache-Control": CACHE_CONTROL },
    },
  );
}

// ひとことが空のときや、曲・投稿者が見つからないときに出す、アプリ共通の画像
export async function commonShareImage(): Promise<Response> {
  const image = await asset("app", "opengraph-image.png");
  return new Response(new Uint8Array(image), {
    headers: { "Content-Type": "image/png", "Cache-Control": CACHE_CONTROL },
  });
}
