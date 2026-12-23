import {
  PencilSimpleIcon,
  PencilSimpleLineIcon,
  TrashIcon,
  TrashSimpleIcon,
} from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { SONG_ROW_ACTIONS } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

const OWNER_BUTTON = cn(UI_STYLES.detailActionBase, UI_STYLES.detailActionOwner);
const ICON = UI_STYLES.detailActionIcon;

// 削除ボタン（モックなので押しても何も起きない）。詳細・編集の両画面で使う
export function DeleteButton() {
  return (
    <button type="button" className={cn(OWNER_BUTTON, "px-4")}>
      <TrashSimpleIcon weight="fill" className={`${ICON} group-hover:hidden`} aria-hidden />
      <TrashIcon weight="fill" className={`${ICON} hidden group-hover:block`} aria-hidden />
      {SONG_ROW_ACTIONS.remove}
    </button>
  );
}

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
