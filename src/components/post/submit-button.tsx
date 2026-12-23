import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

// 投稿画面・編集画面の送信ボタン（オレンジ）
export function SubmitButton({
  disabled,
  onClick,
  children,
}: {
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Button
      className={cn(UI_STYLES.primaryButton, UI_STYLES.submitButton, "min-h-11 px-6")}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}
