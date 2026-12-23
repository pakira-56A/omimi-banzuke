import Image from "next/image";
import { cn } from "@/lib/utils";
import { buildXShareUrl } from "@/lib/x-share";
import { UI_STYLES } from "@/lib/ui-styles";

// Xのシェア画面（投稿画面）を新しいタブで開くボタン。
// 文面は「1行目は空行／#アプリ名／動画名／投稿詳細画面URL」。OGP画像は投稿詳細画面（本実装で作る）のメタ情報から出る
export function XShareButton({
  title,
  songId,
  besideVotes = false,
  detail = false,
  className,
}: {
  title: string;
  songId: string;
  besideVotes?: boolean;
  detail?: boolean; // 詳細画面用の見た目（グレー枠・横幅いっぱい）
  className?: string; // 並び位置の上書き（右からの距離）
}) {
  return (
    <a
      href={buildXShareUrl(title, songId)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="シェア"
      className={cn(
        detail
          ? UI_STYLES.xShareButtonDetail
          : besideVotes
            ? UI_STYLES.xShareButtonBesideVotes
            : UI_STYLES.xShareButton,
        className,
      )}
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
