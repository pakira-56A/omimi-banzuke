import { cn } from "@/lib/utils";

type Props = { count: number; max: number; className?: string };

// 入力欄の「今の文字数 / 上限」。上限に届いたら（変換中に超えた分も含む）赤い太字に変える
export function CharCounter({ count, max, className }: Props) {
  return (
    <p className={cn(className, "tabular-nums", count >= max && "font-bold text-red-700")}>
      {count} / {max}
    </p>
  );
}
