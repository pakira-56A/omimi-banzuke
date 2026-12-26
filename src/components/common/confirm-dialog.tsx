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
import { cn } from "@/lib/utils";

type Props = {
  trigger: ReactElement; // 押すとモーダルを出すボタン（中身は triggerContent）
  triggerContent: ReactNode;
  title: string;
  description: ReactNode;
  align?: "left" | "center"; // 題と説明の寄せ方（既定は左揃え）
  cancel: string;
  confirm: string;
  pending: string; // 送っている間の、赤いボタンの文字
  onConfirm: () => Promise<boolean>; // うまくいったら true（モーダルを閉じる）。false なら開いたまま
};

// 取り消せない操作の前に出す、確認のモーダル（題と説明は左揃えか中央寄せ。ボタンは横並びで、左が赤いボタン・右が「やめる」）。
// 送っている間は「やめる」を押せず、モーダルも閉じない（送った操作は取り消せないため）
export function ConfirmDialog({ trigger, triggerContent, title, description, align = "left", cancel, confirm, pending, onConfirm }: Props) {
  const [open, setOpen] = useState(false);
  const [sending, setSending] = useState(false);

  async function handleConfirm() {
    setSending(true);
    try {
      // 途中で失敗（throw）しても、ボタンを押せないままにしない。そのときは閉じない
      if (await onConfirm()) setOpen(false);
    } finally {
      setSending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(requested) => setOpen(dialogOpenWhile(sending, requested))} closeOnOutsideTap>
      <DialogTrigger render={trigger}>{triggerContent}</DialogTrigger>
      <DialogContent>
        <DialogHeader className={align === "center" ? "text-center" : "text-left"}>
          <DialogTitle className={UI_STYLES.listenTitle}>{title}</DialogTitle>
          <DialogDescription className={cn("whitespace-pre-line", align === "center" ? "text-center" : "text-left")}>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex-row-reverse items-center justify-center bg-transparent sm:flex-row-reverse sm:justify-center">
          <Button variant="outline" className={UI_STYLES.cancelButton} disabled={sending} onClick={() => setOpen(false)}>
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
