import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { CATEGORIES, type CategoryId } from "@/lib/constants";

type Props = {
  value: CategoryId | null;
  onChange: (value: CategoryId | null) => void;
};

export function CategoryPicker({ value, onChange }: Props) {
  return (
    <ToggleGroup
      variant="outline"
      value={value ? [value] : []}
      onValueChange={(next) => onChange((next[0] as CategoryId | undefined) ?? null)}
      aria-label="これを聞くと何が出る？"
      className="flex-wrap"
    >
      {CATEGORIES.map((category) => (
        <ToggleGroupItem
          key={category.id}
          value={category.id}
          className="min-h-11 px-4 text-xs text-green-900 hover:bg-green-100 hover:text-green-900 aria-pressed:bg-green-900 aria-pressed:hover:bg-green-700 aria-pressed:hover:text-white aria-pressed:font-bold aria-pressed:text-white"
        >
          {category.emoji} {category.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
