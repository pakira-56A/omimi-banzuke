import { ChoiceOption } from "@/components/common/choice-option";
import { OSHI_POINTS, POST_FORM, type OshiPointId } from "@/lib/constants";

type Props = {
  value: OshiPointId[];
  onChange: (value: OshiPointId[]) => void;
};

// 複数選べるボタン。四角の印は出さず、選んだボタンの色で見せる
export function OshiCheckboxes({ value, onChange }: Props) {
  const toggle = (id: OshiPointId, checked: boolean) =>
    onChange(checked ? [...value, id] : value.filter((selected) => selected !== id));

  return (
    <div role="group" aria-label={POST_FORM.oshiLabel} className="flex flex-wrap gap-2">
      {OSHI_POINTS.map((point) => (
        <ChoiceOption key={point.id} type="checkbox" hideBox checked={value.includes(point.id)} onChange={(checked) => toggle(point.id, checked)}>
          {point.label}
        </ChoiceOption>
      ))}
    </div>
  );
}
