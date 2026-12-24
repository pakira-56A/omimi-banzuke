import Link from "next/link";
import { StatusMessage } from "@/components/common/status-message";
import { SONG_NOT_FOUND } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

// 見られない投稿の URL を開いたとき。消した投稿か、もともと無い投稿かは区別せず、同じ画面を出す
export default function SongNotFound() {
  return (
    <main className={UI_STYLES.detailPage}>
      <div className={UI_STYLES.detailInner}>
        <StatusMessage>
          <p className="font-bold">{SONG_NOT_FOUND.title}</p>
          <Link href="/" className={UI_STYLES.newPostButton}>
            {SONG_NOT_FOUND.home}
          </Link>
        </StatusMessage>
      </div>
    </main>
  );
}
