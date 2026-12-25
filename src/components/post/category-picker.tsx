import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { CategoryIcon } from "@/components/common/category-icon";
import { CategoryName } from "@/components/common/category-name";
import { UI_STYLES } from "@/lib/ui-styles";
import { CATEGORIES, POST_FORM, type CategoryId } from "@/lib/constants";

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
      aria-label={POST_FORM.categoryLabel}
      className="flex-nowrap gap-1 sm:flex-wrap sm:gap-2"
    >
      {CATEGORIES.map((category) => (
        <ToggleGroupItem
          key={category.id}
          value={category.id}
          className={UI_STYLES.selectButton}
        >
          <CategoryIcon id={category.id} /> <CategoryName category={category} />
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
