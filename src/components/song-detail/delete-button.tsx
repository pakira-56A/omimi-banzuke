"use client";

import { TrashIcon, TrashSimpleIcon } from "@phosphor-icons/react/ssr";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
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
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

// 削除ボタン。押すと確認モーダル→「削除」で完了メッセージを出してマイページへ（モックなので実際には消えない）。
// 詳細画面は文字つきのボタン、マイページ一覧（iconOnly）はごみ箱のアイコンだけ。モーダルと完了メッセージは同じ
export function DeleteButton({ songTitle, iconOnly = false }: { songTitle: string; iconOnly?: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  function handleDelete() {
    setOpen(false);
    toast.success(DELETE_POST.done);
    router.push("/mypage");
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
          <Button className={UI_STYLES.dangerButton} onClick={handleDelete}>
            {SONG_ROW_ACTIONS.remove}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
