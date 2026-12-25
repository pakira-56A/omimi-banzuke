import { CATEGORY_FONTS, type CategoryId } from "@/lib/constants";

// 部門名を、その部門の書体で出す（絵文字は呼ぶ側で並べる）。
// セロトニンの書体はかなが小さめなので、ほかの部門名と同じ大きさに見えるよう拡大する
export function CategoryName({ category, className }: { category: { id: CategoryId; label: string }; className?: string }) {
  const font = CATEGORY_FONTS[category.id].className;
  return (
    <span className={className ? `${font} ${className}` : font}>
      <span className={category.id === "serotonin" ? "text-[1.1em]" : undefined}>{category.label}</span>
    </span>
  );
}
