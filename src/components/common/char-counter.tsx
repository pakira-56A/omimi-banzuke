import { cn } from "@/lib/utils";

type Props = { count: number; max: number; className?: string };

// 入力欄の「今の文字数 / 上限」。上限を超えたら、超えた分の数だけを「-3」のように赤い太字で出す
export function CharCounter({ count, max, className }: Props) {
  const over = count - max;
  if (over <= 0) {
    return (
      <p className={cn(className, "tabular-nums")}>
        {count} / {max}
      </p>
    );
  }
  return (
    <p className={cn(className, "font-bold text-red-700 tabular-nums")}>
      <span aria-hidden>-{over}</span>
      <span className="sr-only">{over}文字オーバー</span>
    </p>
  );
}
