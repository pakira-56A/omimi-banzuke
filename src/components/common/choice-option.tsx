import type { ReactNode } from "react";
import { UI_STYLES } from "@/lib/ui-styles";

// チェックボックス／ラジオの1つ（選択済みは部門ボタンと同じ見た目）
export function ChoiceOption({
  type,
  name,
  checked,
  onChange,
  disabled,
  hideBox,
  children,
}: {
  type: "checkbox" | "radio";
  name?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  // 押せない選択肢（灰色で出す）
  disabled?: boolean;
  // 四角（丸）の印を出さず、ボタンの色だけで選択を見せる。余白は一覧の中毒ポイントのボタンにそろえる（キーボードと読み上げには残す）
  hideBox?: boolean;
  children: ReactNode;
}) {
  return (
    <label className={hideBox ? `${UI_STYLES.selectCheckbox} has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-green-900 sm:px-4` : UI_STYLES.selectCheckbox}>
      <input
        type={type}
        name={name}
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        className={hideBox ? "sr-only" : UI_STYLES.checkbox}
      />
      {children}
    </label>
  );
}
