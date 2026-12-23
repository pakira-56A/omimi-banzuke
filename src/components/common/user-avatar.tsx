import { UI_STYLES } from "@/lib/ui-styles";

// 投稿者の丸いアイコン。画像があれば画像、無ければ名前の頭文字
export function UserAvatar({ name, iconUrl }: { name: string; iconUrl?: string }) {
  return (
    <span className={UI_STYLES.avatar} aria-hidden="true">
      {iconUrl ? (
        // 外部（Google など）の画像URLをそのまま出すので next/image は使わない
        // eslint-disable-next-line @next/next/no-img-element
        <img src={iconUrl} alt="" className="size-full object-cover" />
      ) : (
        name.slice(0, 1)
      )}
    </span>
  );
}
