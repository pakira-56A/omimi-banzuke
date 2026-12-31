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
// secondary（副ボタン）を渡したときだけ、1行目に summary（文言）、2行目に副ボタン・決定ボタンを横並びで半分ずつ置く（スマホでも縦に積まない）
export function ModalActionFooter({
  disabled,
  onClick,
  secondary,
  summary,
  label,
  children,
}: {
  disabled?: boolean;
  onClick: () => void;
  secondary?: ReactNode;
  summary?: ReactNode;
  // 決定ボタンの読み上げ用の名前（見えている文言と変えたいときだけ）
  label?: string;
  children: ReactNode;
}) {
  const action = (
    <Button className={`${UI_STYLES.primaryButton} ${UI_STYLES.listenPlay}`} disabled={disabled} onClick={onClick} aria-label={label}>
      {children}
    </Button>
  );
  if (!secondary) return <DialogFooter className="items-center justify-center bg-transparent sm:justify-center">{action}</DialogFooter>;
  return (
    <DialogFooter className={UI_STYLES.modalActionStack}>
      {summary ? <p className={UI_STYLES.modalActionSummary}>{summary}</p> : null}
      <div className={UI_STYLES.modalActionPair}>
        {secondary}
        {action}
      </div>
    </DialogFooter>
  );
}
