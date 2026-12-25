"use client";

import { TrashIcon, TrashSimpleIcon } from "@phosphor-icons/react/ssr";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { deletePostAction } from "@/app/post/actions";
import { HoverIconSwap } from "@/components/common/hover-icon-swap";
import { usePlayer } from "@/components/player/player-provider";
import { dialogOpenWhile, queueWithout } from "@/components/song-detail/delete-flow";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { DELETE_POST, SONG_ROW_ACTIONS } from "@/lib/constants";
import { orFailure } from "@/lib/post-result";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

// 削除ボタン。押すと確認モーダル→「削除」で投稿を消し、完了メッセージを出してマイページへ。失敗したらモーダルを開いたまま理由を出す。
// 消している間は「やめる」を押せず、モーダルも閉じない（送った削除は取り消せないため）。消した曲は、再生の小窓からも外す。
// 詳細画面は文字つきのボタン、マイページ一覧（iconOnly）はごみ箱のアイコンだけ。モーダルと完了メッセージは同じ
export function DeleteButton({ songId, songTitle, iconOnly = false }: { songId: string; songTitle: string; iconOnly?: boolean }) {
  const router = useRouter();
  const player = usePlayer();
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // 消した曲が小窓に残ると、もう無い曲を流し続け、「投稿を見る」も開けない
  function removeFromPlayer() {
    const rest = queueWithout(player.queue, player.index, songId);
    if (rest === null) return;
    if (rest.length === 0) return player.stop();
    player.playFrom(rest, 0);
    // playFrom は再生を始めるので、止めていたなら止めたままに戻す
    if (!player.playing) player.toggle();
  }

  async function handleDelete() {
    setDeleting(true);
    const result = await orFailure(deletePostAction(songId));
    setDeleting(false);
    if (result.status === "error") {
      toast.error(result.message);
      return;
    }
    removeFromPlayer();
    setOpen(false);
    toast.success(DELETE_POST.done);
    router.push("/mypage");
  }

  return (
    <Dialog open={open} onOpenChange={(requested) => setOpen(dialogOpenWhile(deleting, requested))} closeOnOutsideTap>
      <DialogTrigger
        render={
          iconOnly ? (
            <button type="button" aria-label={SONG_ROW_ACTIONS.remove} className={UI_STYLES.songDeleteButton} />
          ) : (
            <button
              type="button"
              className={cn(UI_STYLES.detailActionBase, UI_STYLES.detailActionOwner, "px-4")}
            />
          )
        }
      >
        <HoverIconSwap before={TrashSimpleIcon} after={TrashIcon} detail={!iconOnly} />
        {!iconOnly && SONG_ROW_ACTIONS.remove}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader className={UI_STYLES.listenHeader}>
          <DialogTitle className={UI_STYLES.listenTitle}>{DELETE_POST.confirm}</DialogTitle>
          <DialogDescription className={UI_STYLES.deleteTarget}>
            {songTitle}
            <br />
            <span className={UI_STYLES.deleteWarning}>{DELETE_POST.irreversible}</span>
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="items-center justify-center bg-transparent sm:justify-center">
          <Button variant="outline" disabled={deleting} onClick={() => setOpen(false)}>
            {DELETE_POST.cancel}
          </Button>
          <Button className={UI_STYLES.dangerButton} disabled={deleting} onClick={handleDelete}>
            {deleting ? DELETE_POST.deleting : SONG_ROW_ACTIONS.remove}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
