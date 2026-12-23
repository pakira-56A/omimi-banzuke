import { OSHI_POINTS, POST_FORM, type OshiPointId } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

type Props = {
  value: OshiPointId[];
  onChange: (value: OshiPointId[]) => void;
};

// 複数選べると分かるよう、チェックボックスで出す
export function OshiCheckboxes({ value, onChange }: Props) {
  const toggle = (id: OshiPointId, checked: boolean) =>
    onChange(checked ? [...value, id] : value.filter((selected) => selected !== id));

  return (
    <div role="group" aria-label={POST_FORM.oshiLabel} className="flex gap-1 sm:flex-wrap sm:gap-2">
      {OSHI_POINTS.map((point) => (
        <label key={point.id} className={UI_STYLES.selectCheckbox}>
          <input
            type="checkbox"
            checked={value.includes(point.id)}
            onChange={(event) => toggle(point.id, event.target.checked)}
            className={UI_STYLES.checkbox}
          />
          {point.label}
        </label>
      ))}
    </div>
  );
}
