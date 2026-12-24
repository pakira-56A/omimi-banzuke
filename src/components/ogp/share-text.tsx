import { commonShareImage, renderShareImage } from "@/components/ogp/share-image";
import { SHARE_IMAGE, type CategoryId } from "@/lib/constants";
import { hitokotoLines, userNameLine } from "@/lib/share-image-text";

// 曲のページはお気に入りの画面と同じ紫（fuchsia-700）の地、投稿者ページは画面と同じ緑（user-page-green）の地。字はどちらもクリーム色
const SONG_DESIGN = { base: "song-base.png", color: "#fef0a8" };
// ひとことの書体は、部門ごとに変える（OmimiGothic は Dela Gothic One を少し細くしたもの）
const SONG_FONTS: Record<CategoryId, string> = {
  serotonin: "KaiseiDecol-Bold.ttf",
  dopamine: "OmimiGothic-Regular.ttf",
  laugh: "MochiyPopOne-Regular.ttf",
};
// 部門の書体に無い字（笑いの「★」、ドーパミンの「①」など）は、この2つで順に描く。渡さないと四角に化ける
const SONG_FALLBACK_FONTS = [SONG_FONTS.dopamine, SONG_FONTS.serotonin];
// 投稿者名も、RocknRoll One に無い字（「﨑」「𠮷」など）は、部門の書体で描く
const USER_DESIGN = {
  base: "user-base.png",
  fonts: ["RocknRollOne-Regular.ttf", ...SONG_FALLBACK_FONTS, SONG_FONTS.laugh],
  color: "#fef0a8",
};

// 曲のページの画像。ひとこと全文のかたまりを地の真ん中（ロゴを避けて少し下）に置き、文字は左揃えにする。ひとことが無ければ共通の画像
export function songShareImage(song: { comment?: string; category: CategoryId } | undefined): Promise<Response> {
  if (!song?.comment) return commonShareImage();
  const { lines, fontSize } = hitokotoLines(song.comment);
  return renderShareImage(
    { ...SONG_DESIGN, fonts: [...new Set([SONG_FONTS[song.category], ...SONG_FALLBACK_FONTS])] },
    lines.join(""),
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", marginTop: 50, fontSize }}>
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
    USER_DESIGN,
    text + SHARE_IMAGE.userCatch,
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", whiteSpace: "nowrap" }}>
      <div style={{ display: "flex", fontSize }}>{text}</div>
      <div style={{ display: "flex", fontSize: 88 }}>{SHARE_IMAGE.userCatch}</div>
    </div>,
  );
}
