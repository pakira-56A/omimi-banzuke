import Image from "next/image";
import { X_SHARE_LABEL } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

// Xのシェア画面（投稿画面）を新しいタブで開くボタン。
// 文面は「1行目は空行／#アプリ名 #RUNTEQ祭／動画名／投稿詳細画面URL」。OGP画像は投稿詳細画面（本実装で作る）のメタ情報から出る
export function XShareButton({
  href,
  label = X_SHARE_LABEL,
  filled = false,
  tip,
}: {
  href: string; // シェア画面の URL（x-share.ts で作る）
  label?: string;
  filled?: boolean; // 見出しの行に置く版（ふだんグレー背景・白ロゴ・影あり、ホバーで白背景・黒ロゴ・影なし）
  tip?: string; // ホバーで出す吹き出しの文面（無ければ label を出す。改行できる）
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      data-tip={tip}
      className={filled ? UI_STYLES.xShareButtonFilled : UI_STYLES.xShareButton}
    >
      <Image
        src="/x-logo-black.png"
        alt=""
        width={16}
        height={16}
        className={filled ? "hidden group-hover:block" : "opacity-70 drop-shadow-md group-hover:hidden"}
      />
      <Image
        src="/x-logo-white.png"
        alt=""
        width={16}
        height={16}
        className={filled ? "group-hover:hidden" : "hidden group-hover:block"}
      />
    </a>
  );
}
