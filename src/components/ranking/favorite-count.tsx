import { HeartIcon } from "@phosphor-icons/react/ssr";
import { UI_STYLES } from "@/lib/ui-styles";

// お気に入りされた数（ピンクのハート＋件数）。順位の基準になる数字
export function FavoriteCount({ count }: { count: number }) {
  return (
    <p className={UI_STYLES.favoriteCount} aria-label={`お気に入り ${count}件`}>
      <HeartIcon weight="fill" className="size-4" aria-hidden />
      {count}
    </p>
  );
}
