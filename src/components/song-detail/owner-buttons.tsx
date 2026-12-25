import { PencilSimpleIcon, PencilSimpleLineIcon } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { HoverIconSwap } from "@/components/common/hover-icon-swap";
import { DeleteButton } from "@/components/song-detail/delete-button";
import { SONG_ROW_ACTIONS } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

// 自分の投稿に出す 削除・編集（削除が左、編集が右。アイコンだけ。マイページの一覧と曲のページで共通。出すかどうかは呼ぶ側が決める）
export function OwnerButtons({ songId, songTitle }: { songId: string; songTitle: string }) {
  return (
    <>
      <DeleteButton songId={songId} songTitle={songTitle} />
      <Link href={`/post/edit?id=${songId}`} aria-label={SONG_ROW_ACTIONS.edit} className={UI_STYLES.songEditButton}>
        <HoverIconSwap before={PencilSimpleIcon} after={PencilSimpleLineIcon} />
      </Link>
    </>
  );
}
