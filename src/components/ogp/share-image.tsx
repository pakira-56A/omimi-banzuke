import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { ReactNode } from "react";
import { SHARE_LINE_HEIGHT } from "@/lib/share-image-text";

export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 };

// ひとことやユーザー名を変えたら画像も変わるように、長く覚えさせない（既定は1年）
const CACHE_CONTROL = "public, max-age=0, s-maxage=60";

const asset = (...path: string[]) => readFile(join(process.cwd(), "src", ...path));

type ShareDesign = { base: string; fonts: string[]; color: string };

// fonts は先頭が主役の書体。2つ目からは、前の書体に無い字だけに使う。
// 右上のロゴとアプリ名が入った土台の絵に、文字を真ん中に載せる
export async function renderShareImage(design: ShareDesign, children: ReactNode): Promise<Response> {
  const [base, ...fonts] = await Promise.all([
    asset("assets", "ogp", design.base),
    ...design.fonts.map((font) => asset("assets", "fonts", font)),
  ]);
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
        {children}
      </div>
    ),
    {
      ...SHARE_IMAGE_SIZE,
      fonts: fonts.map((data, index) => ({ name: `share${index}`, data, style: "normal", weight: 400 })),
    },
  );
  try {
    // 絵文字とフォントに無い字は、描くときに外から取ってくる。取れずに失敗したら、画像なしにせず共通の画像を出す
    return pngResponse(await image.arrayBuffer());
  } catch (error) {
    console.error("シェア画像を描けなかった", error);
    return commonShareImage();
  }
}

// ひとことが空のときや、曲・投稿者が見つからないときに出す、アプリ共通の画像
export async function commonShareImage(): Promise<Response> {
  return pngResponse(new Uint8Array(await asset("app", "opengraph-image.png")));
}

function pngResponse(body: BodyInit): Response {
  return new Response(body, { headers: { "Content-Type": "image/png", "Cache-Control": CACHE_CONTROL } });
}
