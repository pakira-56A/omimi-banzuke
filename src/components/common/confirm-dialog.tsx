"use client";

import { useState, type ReactElement, type ReactNode } from "react";

import { dialogOpenWhile } from "@/components/song-detail/delete-flow";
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
import { UI_STYLES } from "@/lib/ui-styles";

type Props = {
  trigger: ReactElement; // 押すとモーダルを出すボタン（中身は triggerContent）
  triggerContent: ReactNode;
  title: string;
  description: ReactNode;
  cancel: string;
  confirm: string;
  pending: string; // 送っている間の、赤いボタンの文字
  confirmLeft?: boolean; // true なら、スマホでも横並びにして赤いボタンを左に置く
  onConfirm: () => Promise<boolean>; // うまくいったら true（モーダルを閉じる）。false なら開いたまま
};

// 取り消せない操作の前に出す、確認のモーダル（やめる・赤いボタン）。
// 送っている間は「やめる」を押せず、モーダルも閉じない（送った操作は取り消せないため）
export function ConfirmDialog({ trigger, triggerContent, title, description, cancel, confirm, pending, confirmLeft = false, onConfirm }: Props) {
  const [open, setOpen] = useState(false);
  const [sending, setSending] = useState(false);

  async function handleConfirm() {
    setSending(true);
    const done = await onConfirm();
    setSending(false);
    if (done) setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={(requested) => setOpen(dialogOpenWhile(sending, requested))} closeOnOutsideTap>
      <DialogTrigger render={trigger}>{triggerContent}</DialogTrigger>
      <DialogContent>
        <DialogHeader className={UI_STYLES.listenHeader}>
          <DialogTitle className={UI_STYLES.listenTitle}>{title}</DialogTitle>
          <DialogDescription className="whitespace-pre-line">{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter className={`items-center justify-center bg-transparent sm:justify-center ${confirmLeft ? "flex-row-reverse sm:flex-row-reverse" : ""}`}>
          <Button variant="outline" disabled={sending} onClick={() => setOpen(false)}>
            {cancel}
          </Button>
          <Button className={UI_STYLES.dangerButton} disabled={sending} onClick={handleConfirm}>
            {sending ? pending : confirm}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
