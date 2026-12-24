import { commonShareImage, renderShareImage } from "@/components/ogp/share-image";
import { SHARE_IMAGE } from "@/lib/constants";
import { hitokotoLines, userNameLine } from "@/lib/share-image-text";

// 曲のページの画像。ひとこと全文のかたまりを真ん中に置き、文字は左揃えにする。ひとことが無ければ共通の画像
export function songShareImage(comment: string | undefined): Promise<Response> {
  if (!comment) return commonShareImage();
  const { lines, fontSize } = hitokotoLines(comment);
  return renderShareImage(
    "DelaGothicOne-Regular.ttf",
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", fontSize }}>
      {lines.map((line, index) => (
        <div key={index} style={{ display: "flex", whiteSpace: "nowrap" }}>
          {line}
        </div>
      ))}
    </div>,
  );
}

// 投稿者ページの画像。「<ユーザー名>が／中毒中の曲はこれ！？」の2行を、真ん中に中央寄せで置く
export function userShareImage(name: string | undefined): Promise<Response> {
  if (!name) return commonShareImage();
  const { text, fontSize } = userNameLine(name, SHARE_IMAGE.userNameSuffix);
  return renderShareImage(
    "RocknRollOne-Regular.ttf",
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", whiteSpace: "nowrap" }}>
      <div style={{ display: "flex", fontSize }}>{text}</div>
      <div style={{ display: "flex", fontSize: 88 }}>{SHARE_IMAGE.userCatch}</div>
    </div>,
  );
}
