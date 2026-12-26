"use client";

import { TrashIcon, TrashSimpleIcon } from "@phosphor-icons/react/ssr";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { deletePostAction } from "@/app/post/actions";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { HoverIconSwap } from "@/components/common/hover-icon-swap";
import { usePlayer } from "@/components/player/player-provider";
import { DELETE_POST, SONG_ROW_ACTIONS } from "@/lib/constants";
import { orFailure } from "@/lib/post-result";
import { UI_STYLES } from "@/lib/ui-styles";

// 削除ボタン。押すと確認モーダル→「削除」で投稿を消し、完了メッセージを出してマイページへ。失敗したらモーダルを開いたまま理由を出す。
// 消した曲は、再生の小窓からも外す。どの画面でも、ごみ箱のアイコンだけのボタン。編集画面（danger）だけ赤にする
export function DeleteButton({ songId, songTitle, danger = false }: { songId: string; songTitle: string; danger?: boolean }) {
  const router = useRouter();
  const player = usePlayer();

  async function handleDelete(): Promise<boolean> {
    const result = await orFailure(deletePostAction(songId));
    if (result.status === "error") {
      toast.error(result.message);
      return false;
    }
    // 消した曲が小窓に残ると、もう無い曲を流し続け、「投稿を見る」も開けない
    player.remove(songId);
    toast.success(DELETE_POST.done);
    router.push("/mypage");
    return true;
  }

  return (
    <ConfirmDialog
      trigger={<button type="button" aria-label={SONG_ROW_ACTIONS.remove} className={danger ? UI_STYLES.songDeleteButtonDanger : UI_STYLES.songDeleteButton} />}
      triggerContent={<HoverIconSwap before={TrashSimpleIcon} after={TrashIcon} />}
      title={DELETE_POST.confirm}
      align="center"
      description={
        <span className={UI_STYLES.deleteTarget}>
          <span className={UI_STYLES.deleteTitle}>{songTitle}</span>
          <span className={UI_STYLES.deleteWarning}>{DELETE_POST.irreversible}</span>
        </span>
      }
      cancel={DELETE_POST.cancel}
      confirm={SONG_ROW_ACTIONS.remove}
      pending={DELETE_POST.deleting}
      onConfirm={handleDelete}
    />
  );
}
