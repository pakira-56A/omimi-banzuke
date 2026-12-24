import type { ReactNode } from "react";
import { PAGE_DATA } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

// 一覧や曲の代わりに、画面の中央へ出す短いお知らせ（読み込み中・読み込めなかった・ログインが必要）
export function StatusMessage({ children }: { children: ReactNode }) {
  return (
    <div role="status" className={UI_STYLES.statusMessage}>
      {children}
    </div>
  );
}

export function LoadingMessage() {
  return (
    <StatusMessage>
      <p>{PAGE_DATA.loading}</p>
      {/* 応答の後半が届かず待ち続けることがあるので、10秒たったら読み直せるようにする。
          待っている間の fallback は React が動かさず onClick や useEffect が効かないので、リンクと CSS だけで出す */}
      <a href="" className={`${UI_STYLES.newPostButton} loading-retry`}>
        {PAGE_DATA.retry}
      </a>
    </StatusMessage>
  );
}
