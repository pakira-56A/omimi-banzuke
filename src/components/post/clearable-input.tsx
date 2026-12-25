import { XIcon } from "lucide-react";
import type { ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

type Props = ComponentProps<typeof Input> & {
  // × ボタンの読み上げ名
  clearLabel: string;
  onClear: () => void;
};

// 入力欄と、内側の右端の ×（文字がある間だけ出す）。投稿画面の「探す」と URL の入力欄で使う
export function ClearableInput({ clearLabel, onClear, className, value, ...props }: Props) {
  return (
    <div className="relative">
      <Input value={value} className={cn(UI_STYLES.textInput, UI_STYLES.inputWithClear, "h-11", className)} {...props} />
      {value ? (
        <button type="button" aria-label={clearLabel} className={UI_STYLES.clearButton} onClick={onClear}>
          <XIcon aria-hidden="true" className="size-4" />
        </button>
      ) : null}
    </div>
  );
}
