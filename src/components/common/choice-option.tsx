import type { ReactNode } from "react";
import { UI_STYLES } from "@/lib/ui-styles";

// チェックボックス／ラジオの1つ（選択済みは部門ボタンと同じ見た目）
export function ChoiceOption({
  type,
  name,
  checked,
  onChange,
  children,
}: {
  type: "checkbox" | "radio";
  name?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
}) {
  return (
    <label className={UI_STYLES.selectCheckbox}>
      <input
        type={type}
        name={name}
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className={UI_STYLES.checkbox}
      />
      {children}
    </label>
  );
}
