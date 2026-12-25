import { CATEGORY_FONTS, type CategoryId } from "@/lib/constants";

// 部門名を、その部門の書体で出す（絵文字は呼ぶ側で並べる）
export function CategoryName({ category, className }: { category: { id: CategoryId; label: string }; className?: string }) {
  const font = CATEGORY_FONTS[category.id].className;
  return <span className={className ? `${font} ${className}` : font}>{category.label}</span>;
}
