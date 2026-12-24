import { MultiToggleGroup } from "@/components/common/multi-toggle-group";
import { UI_STYLES } from "@/lib/ui-styles";
import { OSHI_POINTS, RANKING_TEXT, type OshiPointId } from "@/lib/constants";

type Props = {
  value: OshiPointId[];
  onChange: (value: OshiPointId[]) => void;
  label?: string;
};

export function OshiFilter({ value, onChange, label = RANKING_TEXT.oshiFilterLabel }: Props) {
  return (
    <MultiToggleGroup
      label={label}
      options={OSHI_POINTS}
      value={value}
      onChange={onChange}
      itemClassName={UI_STYLES.selectButtonCompact}
      centered
    />
  );
}
