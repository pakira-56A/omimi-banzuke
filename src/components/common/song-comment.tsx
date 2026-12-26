import { ChatCircleDotsIcon } from "@phosphor-icons/react/ssr";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

// ひとこと。1行目の頭に吹き出しのアイコンを付ける（折り返しても、アイコンは1行目の高さのまま）
export function SongComment({ text, className }: { text: string; className: string }) {
  return (
    <p className={cn(UI_STYLES.commentRow, className)}>
      <ChatCircleDotsIcon aria-hidden />
      <span className="min-w-0 break-words">{text}</span>
    </p>
  );
}
