import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { UI_STYLES } from "@/lib/ui-styles";
import { OSHI_POINTS, type OshiPointId } from "@/lib/constants";

type Props = {
  value: OshiPointId[];
  onChange: (value: OshiPointId[]) => void;
  label?: string;
};

export function OshiFilter({ value, onChange, label = "推しポイントで絞り込む" }: Props) {
  return (
    <ToggleGroup
      multiple
      variant="outline"
      value={value}
      onValueChange={(next) => onChange(next as OshiPointId[])}
      aria-label={label}
      className="flex-wrap"
    >
      {OSHI_POINTS.map((point) => (
        <ToggleGroupItem key={point.id} value={point.id} className={UI_STYLES.selectButtonCompact}>
          {point.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
