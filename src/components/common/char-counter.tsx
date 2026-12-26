import { cloneElement, type ReactElement, type ReactNode } from "react";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

// 「あと N 字まで」。日本語の変換中だけ上限を超えることがあるので、そのときも「あと 0 字まで」にする
function CounterText({ count, max, className }: { count: number; max: number; className: string }) {
  return (
    <p className={cn(className, "tabular-nums")}>
      あと <strong>{Math.max(0, max - count)}</strong> 字まで
    </p>
  );
}

type Props = {
  count: number;
  max: number;
  // 複数行の欄（Textarea。見た目は UI_STYLES.textInput）だけ、欄に入っている文を渡す
  multilineText?: string;
  // 複数行の欄の1行目の頭に置くアイコン。渡すと、高さを決める写しも1行目だけ字を下げる（欄の側にも同じ字下げを付ける）
  leadingIcon?: ReactNode;
  // Input か Textarea を1つ
  children: ReactElement<{ maxLength?: number }>;
};

// 文字数カウンターつきの入力欄。欄を包んで使うと、内側の右下に残りの文字数を出す。
// 文言・位置・色は全アプリで同じなので、使う側では変えられない。
// 上限より多くは入力させない。1行の欄は、ここで maxLength を付ける。複数行の欄は、改行などを取り除いてから数えることがあるので、使う側で収める
export function CharCounter({ count, max, multilineText, leadingIcon, children }: Props) {
  if (multilineText === undefined) {
    return (
      <div className="relative w-full *:data-[slot=input]:h-15 *:data-[slot=input]:pt-1 *:data-[slot=input]:pb-6">
        {cloneElement(children, { maxLength: max })}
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
          leadingIcon !== undefined && UI_STYLES.commentInputIndent,
        )}
      >
        {multilineText}
        <CounterText count={count} max={max} className="ml-2 inline-block align-top text-xs leading-5" />
      </div>
      {children}
      {leadingIcon}
      <CounterText count={count} max={max} className={cn(UI_STYLES.counter, "bottom-[calc(0.5rem+2px)] leading-5")} />
    </div>
  );
}
