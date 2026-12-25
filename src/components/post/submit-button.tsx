import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

// 投稿画面・編集画面の送信ボタン（オレンジ）
export function SubmitButton({
  disabled,
  pendingLabel,
  onClick,
  children,
}: {
  disabled: boolean;
  // 通信中だけ渡す。ボタンの文字をこれに替え、もう一度押せなくする
  pendingLabel?: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Button
      className={cn(UI_STYLES.primaryButton, UI_STYLES.submitButton, UI_STYLES.primaryButtonSize)}
      disabled={disabled || pendingLabel !== undefined}
      onClick={onClick}
    >
      {pendingLabel ?? children}
    </Button>
  );
}
