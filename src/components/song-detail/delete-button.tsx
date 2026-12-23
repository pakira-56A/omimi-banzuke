"use client";

import { TrashIcon, TrashSimpleIcon } from "@phosphor-icons/react/ssr";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { DELETE_POST, SONG_ROW_ACTIONS } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

const ICON = UI_STYLES.detailActionIcon;

// 削除ボタン。押すと確認モーダル→「削除」で完了メッセージを出してマイページへ（モックなので実際には消えない）
export function DeleteButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  function handleDelete() {
    setOpen(false);
    toast.success(DELETE_POST.done);
    router.push("/mypage");
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <button
            type="button"
            className={cn(UI_STYLES.detailActionBase, UI_STYLES.detailActionOwner, "px-4")}
          />
        }
      >
        <TrashSimpleIcon weight="fill" className={`${ICON} group-hover:hidden`} aria-hidden />
        <TrashIcon weight="fill" className={`${ICON} hidden group-hover:block`} aria-hidden />
        {SONG_ROW_ACTIONS.remove}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader className={UI_STYLES.listenHeader}>
          <DialogTitle className={UI_STYLES.listenTitle}>{DELETE_POST.confirm}</DialogTitle>
        </DialogHeader>
        <DialogFooter className="items-center justify-center bg-transparent sm:justify-center">
          <Button variant="outline" onClick={() => setOpen(false)}>
            {DELETE_POST.cancel}
          </Button>
          <Button className={UI_STYLES.primaryButton} onClick={handleDelete}>
            {SONG_ROW_ACTIONS.remove}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
