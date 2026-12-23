import { ChoiceOption } from "@/components/common/choice-option";
import { OSHI_POINTS, POST_FORM, type OshiPointId } from "@/lib/constants";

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
        <ChoiceOption key={point.id} type="checkbox" checked={value.includes(point.id)} onChange={(checked) => toggle(point.id, checked)}>
          {point.label}
        </ChoiceOption>
      ))}
    </div>
  );
}
