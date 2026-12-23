import {
  PencilSimpleIcon,
  PencilSimpleLineIcon,
} from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { DeleteButton } from "@/components/song-detail/delete-button";
import { SONG_ROW_ACTIONS } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

const OWNER_BUTTON = cn(UI_STYLES.detailActionBase, UI_STYLES.detailActionOwner);
const ICON = UI_STYLES.detailActionIcon;

// 自分の投稿の詳細画面だけに出す 編集・削除
export function OwnerButtons({ songId }: { songId: string }) {
  return (
    <div className={UI_STYLES.detailActions}>
      <Link href={`/post/edit?id=${songId}`} className={OWNER_BUTTON}>
        <PencilSimpleIcon weight="fill" className={`${ICON} group-hover:hidden`} aria-hidden />
        <PencilSimpleLineIcon weight="fill" className={`${ICON} hidden group-hover:block`} aria-hidden />
        {SONG_ROW_ACTIONS.edit}
      </Link>
      <DeleteButton />
    </div>
  );
}
