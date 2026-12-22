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
          className="min-h-11 px-4 aria-pressed:bg-primary aria-pressed:text-primary-foreground"
        >
          {category.emoji} {category.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
