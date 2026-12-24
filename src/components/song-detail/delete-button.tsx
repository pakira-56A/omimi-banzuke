"use client";

import { TrashIcon, TrashSimpleIcon } from "@phosphor-icons/react/ssr";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { deletePostAction } from "@/app/post/actions";
import { HoverIconSwap } from "@/components/common/hover-icon-swap";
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
// 詳細画面は文字つきのボタン、マイページ一覧（iconOnly）はごみ箱のアイコンだけ。モーダルと完了メッセージは同じ
export function DeleteButton({ songId, songTitle, iconOnly = false }: { songId: string; songTitle: string; iconOnly?: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const [deleting, startDeleting] = useTransition();

  function handleDelete() {
    startDeleting(async () => {
      const result = await orFailure(deletePostAction(songId));
      if (result.status === "error") {
        toast.error(result.message);
        return;
      }
      setOpen(false);
      toast.success(DELETE_POST.done);
      router.push("/mypage");
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen} closeOnOutsideTap>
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
          <Button variant="outline" onClick={() => setOpen(false)}>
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
