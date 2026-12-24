import type { ReactNode } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

type Option<T extends string> = { id: T; label: string };

// 複数選べるボタンの並び（部門・中毒ポイントの絞り込み）
export function MultiToggleGroup<T extends string, O extends Option<T>>({
  label,
  options,
  value,
  onChange,
  itemClassName,
  centered = false,
  renderLabel = (option) => option.label,
}: {
  label: string;
  options: readonly O[];
  value: T[];
  onChange: (value: T[]) => void;
  itemClassName: string;
  centered?: boolean; // 折り返した行も中央にそろえる
  renderLabel?: (option: O) => ReactNode;
}) {
  return (
    <ToggleGroup
      multiple
      variant="outline"
      value={value}
      onValueChange={(next) => onChange(next as T[])}
      aria-label={label}
      className={centered ? "flex-wrap justify-center" : "flex-wrap"}
    >
      {options.map((option) => (
        <ToggleGroupItem key={option.id} value={option.id} className={itemClassName}>
          {renderLabel(option)}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
