import Image from "next/image";
import { X_SHARE_LABEL } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

// Xのシェア画面（投稿画面）を新しいタブで開くボタン。
// 文面は「1行目は空行／#アプリ名／動画名／投稿詳細画面URL」。OGP画像は投稿詳細画面（本実装で作る）のメタ情報から出る
export function XShareButton({
  href,
  label = X_SHARE_LABEL,
  detail = false,
}: {
  href: string; // シェア画面の URL（x-share.ts で作る）
  label?: string;
  detail?: boolean; // 詳細画面用の見た目（グレー枠・横幅いっぱい）
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className={detail ? UI_STYLES.xShareButtonDetail : UI_STYLES.xShareButton}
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
