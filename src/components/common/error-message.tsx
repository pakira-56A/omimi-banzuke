"use client";

import { useEffect } from "react";
import { StatusMessage } from "@/components/common/status-message";
import { Button } from "@/components/ui/button";
import { PAGE_DATA } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

// 画面を描けなかったときの本文。メッセージと再読み込みボタンを出す。error.tsx と global-error.tsx の両方から呼ぶ
export function ErrorMessage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className={UI_STYLES.pageMain}>
      <StatusMessage>
        <p className="font-bold">{PAGE_DATA.errorTitle}</p>
        <p>{PAGE_DATA.errorBody}</p>
        <Button className={UI_STYLES.newPostButton} onClick={() => retry()}>
          {PAGE_DATA.retry}
        </Button>
      </StatusMessage>
    </main>
  );
}
