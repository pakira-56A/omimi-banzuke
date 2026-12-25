import { CATEGORY_FONTS, type CategoryId } from "@/lib/constants";

// 部門名を、その部門の書体で出す（アイコンは呼ぶ側で並べる）。
// セロトニンの書体はかなが小さめなので、ほかの部門名と同じ大きさに見えるよう拡大する。
// かなの周りの余白が広く、スマホのタブで横幅いっぱいになるので、字間は詰める（最後の字の後ろに付く分は、右の余白で打ち消す）
export function CategoryName({ category, className }: { category: { id: CategoryId; label: string }; className?: string }) {
  const font = CATEGORY_FONTS[category.id].className;
  return (
    <span className={className ? `${font} ${className}` : font}>
      <span className={category.id === "serotonin" ? "mr-[0.08em] text-[1.1em] tracking-[-0.08em]" : undefined}>{category.label}</span>
    </span>
  );
}
