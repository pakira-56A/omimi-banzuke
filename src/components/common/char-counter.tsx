import type { ReactNode } from "react";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

// 「あと N 字まで」。上限を超えたら、超えた分の数だけを「-3」のように赤い太字で出す
function CounterText({ count, max, className }: { count: number; max: number; className: string }) {
  const rest = max - count;
  if (rest >= 0) {
    return (
      <p className={cn(className, "tabular-nums")}>
        あと <strong>{rest}</strong> 字まで
      </p>
    );
  }
  return (
    <p className={cn(className, "font-bold text-red-700 tabular-nums")}>
      <span aria-hidden>{rest}</span>
      <span className="sr-only">{-rest}文字オーバー</span>
    </p>
  );
}

type Props = {
  count: number;
  max: number;
  // 複数行の欄（Textarea。見た目は UI_STYLES.textInput）だけ、欄に入っている文を渡す
  multilineText?: string;
  // Input か Textarea を1つ
  children: ReactNode;
};

// 文字数カウンターつきの入力欄。欄を包んで使うと、内側の右下に文字数を出す。
// 文言・位置・色は全アプリで同じなので、使う側では変えられない。入力は上限で切らず、超えている間は使う側で送信ボタンを無効にする
export function CharCounter({ count, max, multilineText, children }: Props) {
  if (multilineText === undefined) {
    return (
      <div className="relative w-full *:data-[slot=input]:h-15 *:data-[slot=input]:pt-1 *:data-[slot=input]:pb-6">
        {children}
        <CounterText count={count} max={max} className={cn(UI_STYLES.counter, "bottom-1")} />
      </div>
    );
  }
  return (
    <div className="relative grid w-full grid-cols-1 *:col-start-1 *:row-start-1 *:data-[slot=textarea]:h-full *:data-[slot=textarea]:resize-none">
      {/* 欄の高さを決める見えない写し（最初から3行ぶん）。文の末尾に文字数の幅を足し、最後の行で重なるときだけ1行伸ばす */}
      <div
        aria-hidden
        className={cn(
          UI_STYLES.textInput,
          "invisible min-h-[calc(3lh+1rem+4px)] px-2.5 py-2 wrap-break-word whitespace-pre-wrap",
        )}
      >
        {multilineText}
        <CounterText count={count} max={max} className="ml-2 inline-block align-top text-xs leading-5" />
      </div>
      {children}
      <CounterText count={count} max={max} className={cn(UI_STYLES.counter, "bottom-[calc(0.5rem+2px)] leading-5")} />
    </div>
  );
}
