import type { ReactNode } from "react";
import { ChoiceOption } from "@/components/common/choice-option";
import { UI_STYLES } from "@/lib/ui-styles";

// 絞り込みモーダルの1項目（小見出し＋選択肢）
export function ListenGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className={UI_STYLES.listenGroupTitle}>{title}</p>
      {children}
    </div>
  );
}

// 1つだけ選ぶ選択肢の並び（対象・再生順）
export function RadioGroup<T extends string>({ name, options, value, onChange }: {
  name: string;
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <ChoiceOption key={option.id} type="radio" name={name} checked={value === option.id} onChange={() => onChange(option.id)}>
          {option.label}
        </ChoiceOption>
      ))}
    </div>
  );
}
