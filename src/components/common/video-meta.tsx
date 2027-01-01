import { FilmSlateIcon, PlayIcon } from "@phosphor-icons/react/ssr";
import { POST_FORM } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

// YouTube の動画の投稿者名（カチンコのアイコンつき）。動画の候補と投稿カードで同じ形に出す
export function VideoChannel({ channel, className }: { channel: string; className?: string }) {
  return (
    <p className={cn(UI_STYLES.candidateMeta, className)}>
      <FilmSlateIcon role="img" aria-label={POST_FORM.candidateChannelLabel} />
      <span className="min-w-0 break-words">{channel}</span>
    </p>
  );
}

// YouTube の再生回数（再生のアイコンつき）。動画の候補と投稿カードで同じ形に出す
export function VideoViews({ viewCount }: { viewCount: number }) {
  return (
    <p className={cn(UI_STYLES.candidateMeta, "shrink-0 tabular-nums")}>
      <PlayIcon role="img" aria-label={POST_FORM.candidateViewsLabel} />
      {POST_FORM.candidateViews(viewCount)}
    </p>
  );
}
