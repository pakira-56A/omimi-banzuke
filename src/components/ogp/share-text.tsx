import { commonShareImage, renderShareImage, ShareLine } from "@/components/ogp/share-image";
import { CATEGORY_FONTS, SHARE_IMAGE, type CategoryId } from "@/lib/constants";
import { hitokotoLines, userNameLine } from "@/lib/share-image-text";

// 曲のページはお気に入りの画面と同じ紫（fuchsia-700）の地、投稿者ページは画面と同じ緑（user-page-green）の地。字はどちらもクリーム色
const SONG_DESIGN = { base: "song-base.png", color: "#fef0a8" };
// ひとことの書体は、部門ごとに変える（対応は constants.ts の CATEGORY_FONTS。画面と同じ書体）
const songFont = (category: CategoryId) => CATEGORY_FONTS[category].ogpFile;
// 部門の書体に無い字（笑いの「★」、「﨑」「𠮷」など）は、この順に描く。渡さないと四角に化ける。
// OmimiGothic は Dela Gothic One を少し細くした書体で、字の数が多いので最後の控えにする
const SONG_FALLBACK_FONTS = [songFont("dopamine"), songFont("serotonin"), "OmimiGothic-Regular.ttf"];
// 投稿者名も、RocknRoll One に無い字（「﨑」「𠮷」など）は、部門の書体で描く
const USER_DESIGN = {
  base: "user-base.png",
  fonts: [...new Set(["RocknRollOne-Regular.ttf", ...SONG_FALLBACK_FONTS, songFont("laugh")])],
  color: "#fef0a8",
};

// 曲のページの画像。ひとこと全文のかたまりを地の真ん中（ロゴを避けて少し下）に置き、文字は左揃えにする。ひとことが無ければ共通の画像
export function songShareImage(song: { comment?: string; category: CategoryId } | undefined): Promise<Response> {
  if (!song?.comment) return commonShareImage();
  const { lines, fontSize } = hitokotoLines(song.comment);
  return renderShareImage(
    { ...SONG_DESIGN, fonts: [...new Set([songFont(song.category), ...SONG_FALLBACK_FONTS])] },
    lines.join(""),
    (emojis) => (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", marginTop: 50 }}>
        {lines.map((line, index) => (
          <ShareLine key={index} text={line} fontSize={fontSize} emojis={emojis} />
        ))}
      </div>
    ),
  );
}

// 投稿者ページの画像。「<ユーザー名>が／中毒中の曲はこれ！？」の2行を、真ん中に中央寄せで置く
export function userShareImage(name: string | undefined): Promise<Response> {
  if (!name) return commonShareImage();
  const { text, fontSize } = userNameLine(name, SHARE_IMAGE.userNameSuffix);
  return renderShareImage(
    USER_DESIGN,
    text + SHARE_IMAGE.userCatch,
    (emojis) => (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <ShareLine text={text} fontSize={fontSize} emojis={emojis} />
        <ShareLine text={SHARE_IMAGE.userCatch} fontSize={88} emojis={emojis} />
      </div>
    ),
  );
}
