import Link from "next/link";
import { VideoThumbTitle } from "@/components/post/video-preview";
import { Button } from "@/components/ui/button";
import { POST_FORM } from "@/lib/constants";
import type { Candidate } from "@/lib/post-result";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

type Props = {
  candidates: Candidate[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

// 見つかった動画の一覧（モーダルの中に出す。1件は白地で、サムネイルの下に動画タイトル）
export function CandidateList({ candidates, selectedId, onSelect }: Props) {
  return (
    <ul className="space-y-3" aria-label={POST_FORM.candidatesLabel}>
      {candidates.map((candidate) => (
        <li
          key={candidate.id}
          className={cn(UI_STYLES.candidateCard, candidate.id === selectedId && UI_STYLES.candidateCardSelected)}
        >
          <VideoThumbTitle videoId={candidate.id} title={candidate.title}>
            <p className="max-w-full text-center text-xs break-words text-foreground/75">{candidate.channel}</p>
            <p className="text-xs text-foreground/75 tabular-nums">{POST_FORM.candidateViews(candidate.viewCount)}</p>
            {candidate.postedSongId ? (
              <Link href={`/songs/${candidate.postedSongId}`} className={UI_STYLES.ownPageLink}>
                {POST_FORM.candidatePosted}
              </Link>
            ) : (
              <Button className={cn(UI_STYLES.primaryButton, "min-h-11 px-6")} onClick={() => onSelect(candidate.id)}>
                {POST_FORM.candidateSelect}
              </Button>
            )}
          </VideoThumbTitle>
        </li>
      ))}
    </ul>
  );
}
