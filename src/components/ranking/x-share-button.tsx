import Image from "next/image";
import { APP_NAME } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

// Xのシェア画面（投稿画面）を新しいタブで開くボタン。曲名と動画URLを入れる
export function XShareButton({
  title,
  videoId,
  besideVotes = false,
}: {
  title: string;
  videoId: string;
  besideVotes?: boolean;
}) {
  const params = new URLSearchParams({
    text: `${title} | ${APP_NAME}`,
    url: `https://www.youtube.com/watch?v=${videoId}`,
  });
  return (
    <a
      href={`https://x.com/intent/post?${params}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Xでシェアする"
      className={
        besideVotes ? UI_STYLES.xShareButtonBesideVotes : UI_STYLES.xShareButton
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
