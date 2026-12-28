import { PencilSimpleIcon, PencilSimpleLineIcon } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { HoverIconSwap } from "@/components/common/hover-icon-swap";
import { DeleteButton } from "@/components/song-detail/delete-button";
import { SONG_ROW_ACTIONS } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

// 自分の投稿の編集画面へのリンク（鉛筆のアイコンだけ）。マイページの一覧は、これだけ出す（削除は編集画面と曲のページから）
export function EditLink({ songId }: { songId: string }) {
  return (
    <Link href={`/post/edit?id=${songId}`} aria-label={SONG_ROW_ACTIONS.edit} className={UI_STYLES.songEditButton}>
      <HoverIconSwap before={PencilSimpleIcon} after={PencilSimpleLineIcon} />
    </Link>
  );
}

// 曲のページで、自分の投稿に出す 削除・編集（削除が左、編集が右。アイコンだけ。出すかどうかは呼ぶ側が決める）
export function OwnerButtons({ songId, songTitle }: { songId: string; songTitle: string }) {
  return (
    <>
      <DeleteButton songId={songId} songTitle={songTitle} />
      <EditLink songId={songId} />
    </>
  );
}
