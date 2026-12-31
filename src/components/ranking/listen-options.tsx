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

// 1つだけ選ぶ選択肢の並び（再生順）
export function RadioGroup<T extends string>({ name, options, value, onChange, disabledIds = [] }: {
  name: string;
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  // 押せない選択肢の id（灰色で出す）
  disabledIds?: readonly T[];
}) {
  return (
    <div className={UI_STYLES.listenRadioRow}>
      {options.map((option) => (
        <ChoiceOption key={option.id} type="radio" name={name} checked={value === option.id} disabled={disabledIds.includes(option.id)} onChange={() => onChange(option.id)}>
          {option.label}
        </ChoiceOption>
      ))}
    </div>
  );
}

// つながった枠の中から1つ選ぶ切り替え（「再生対象」の行の「ふくむ｜だけ｜除く」）。disabled は行ごと押せなくする（灰色）
export function SegmentToggle<T extends string>({ label, options, value, onChange, disabled }: {
  label: string;
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
}) {
  return (
    <div className={UI_STYLES.segment} role="group" aria-label={label}>
      {options.map((option) => (
        <button key={option.id} type="button" aria-pressed={value === option.id} disabled={disabled} onClick={() => onChange(option.id)} className={UI_STYLES.segmentButton}>
          {option.label}
        </button>
      ))}
    </div>
  );
}
