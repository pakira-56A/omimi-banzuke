import { OSHI_POINTS, type OshiPointId } from "@/lib/constants";

type Props = {
  value: OshiPointId[];
  onChange: (value: OshiPointId[]) => void;
};

// 複数選べると分かるよう、チェックボックスで出す
export function OshiCheckboxes({ value, onChange }: Props) {
  const toggle = (id: OshiPointId, checked: boolean) =>
    onChange(checked ? [...value, id] : value.filter((selected) => selected !== id));

  return (
    <div role="group" aria-label="これのどこ推し？" className="flex flex-wrap gap-2">
      {OSHI_POINTS.map((point) => (
        <label key={point.id} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm">
          <input
            type="checkbox"
            checked={value.includes(point.id)}
            onChange={(event) => toggle(point.id, event.target.checked)}
            className="size-4 accent-primary"
          />
          {point.label}
        </label>
      ))}
    </div>
  );
}
