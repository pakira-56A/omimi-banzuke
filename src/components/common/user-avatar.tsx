"use client";

import { cn } from "cn";
import { useState } from "react";
import { UI_STYLES } from "@/lib/ui-styles";

// 投稿者の丸いアイコン。画像があれば画像、無い・読み込めないときは名前の頭文字
export function UserAvatar({ name, iconUrl, className }: { name: string; iconUrl?: string; className?: string }) {
  const [failedUrl, setFailedUrl] = useState<string>();
  return (
    <span className={cn(UI_STYLES.avatar, className)} aria-hidden="true">
      {iconUrl && iconUrl !== failedUrl ? (
        // 外部（Google など）の画像URLをそのまま出すので next/image は使わない
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={iconUrl}
          alt=""
          // Google の画像は、参照元のURLを送ると断られることがある
          referrerPolicy="no-referrer"
          className="size-full object-cover"
          onError={() => setFailedUrl(iconUrl)}
          // 画面の準備（hydration）より先に失敗していると onError が来ないので、ここでも見る
          ref={(img) => {
            if (img?.complete && img.naturalWidth === 0) setFailedUrl(iconUrl);
          }}
        />
      ) : (
        name.slice(0, 1)
      )}
    </span>
  );
}
