import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { UI_STYLES } from "@/lib/ui-styles";

// モーダルの見出し（中央寄せ・太字。説明文は任意）
export function ModalHeader({ title, description }: { title: string; description?: string }) {
  return (
    <DialogHeader className={UI_STYLES.listenHeader}>
      <DialogTitle className={UI_STYLES.listenTitle}>{title}</DialogTitle>
      {description ? <DialogDescription>{description}</DialogDescription> : null}
    </DialogHeader>
  );
}

// モーダルの下の、中央寄せの決定ボタン（オレンジ）。
// secondary は、決定ボタンと並べる副ボタン（PC は決定ボタンの左、スマホは下に置く）
export function ModalActionFooter({
  disabled,
  onClick,
  secondary,
  children,
}: {
  disabled?: boolean;
  onClick: () => void;
  secondary?: ReactNode;
  children: ReactNode;
}) {
  return (
    <DialogFooter className="items-center justify-center bg-transparent sm:justify-center">
      {secondary}
      <Button className={`${UI_STYLES.primaryButton} ${UI_STYLES.listenPlay}`} disabled={disabled} onClick={onClick}>
        {children}
      </Button>
    </DialogFooter>
  );
}
