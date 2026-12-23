import Image from "next/image";
import { APP_NAME, SITE_URL } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

// Xのシェア画面（投稿画面）を新しいタブで開くボタン。
// 文面は「1行目は空行／#アプリ名／動画名／投稿詳細画面URL」。OGP画像は投稿詳細画面（本実装で作る）のメタ情報から出る
export function XShareButton({
  title,
  songId,
  besideVotes = false,
  detail = false,
}: {
  title: string;
  songId: string;
  besideVotes?: boolean;
  detail?: boolean; // 詳細画面用の見た目（グレー枠・横幅いっぱい）
}) {
  const params = new URLSearchParams({
    text: `\n#${APP_NAME}\n${title}\n${SITE_URL}/songs/${songId}`,
  });
  return (
    <a
      href={`https://x.com/intent/post?${params}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Xでシェアする"
      className={
        detail
          ? UI_STYLES.xShareButtonDetail
          : besideVotes
            ? UI_STYLES.xShareButtonBesideVotes
            : UI_STYLES.xShareButton
      }
    >
      <Image
        src="/x-logo-black.png"
        alt=""
        width={16}
        height={16}
        className="opacity-70 drop-shadow-md group-hover:hidden"
      />
      <Image
        src="/x-logo-white.png"
        alt=""
        width={16}
        height={16}
        className="hidden group-hover:block"
      />
    </a>
  );
}
