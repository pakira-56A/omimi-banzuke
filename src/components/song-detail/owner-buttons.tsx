import { PencilSimpleIcon, PencilSimpleLineIcon } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { HoverIconSwap } from "@/components/common/hover-icon-swap";
import { DeleteButton } from "@/components/song-detail/delete-button";
import { SONG_ROW_ACTIONS } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

const OWNER_BUTTON = cn(UI_STYLES.detailActionBase, UI_STYLES.detailActionOwner);

// 自分の投稿の詳細画面だけに出す 編集・削除（出すかどうかは呼ぶ側の OwnerGate が決める）
export function OwnerButtons({ songId, songTitle }: { songId: string; songTitle: string }) {
  return (
    <div className={UI_STYLES.detailActions}>
      <Link href={`/post/edit?id=${songId}`} className={OWNER_BUTTON}>
        <HoverIconSwap before={PencilSimpleIcon} after={PencilSimpleLineIcon} detail />
        {SONG_ROW_ACTIONS.edit}
      </Link>
      <DeleteButton songId={songId} songTitle={songTitle} />
    </div>
  );
}
