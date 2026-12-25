import { FilmSlateIcon, PlayIcon } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { ChoiceOption } from "@/components/common/choice-option";
import { VideoThumb } from "@/components/post/video-preview";
import { POST_FORM } from "@/lib/constants";
import type { Candidate } from "@/lib/post-result";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

type Props = {
  candidates: Candidate[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

// 見つかった動画の一覧（モーダルの中に出す）。
// 1件は白地で、左にサムネイル、右に投稿者名と再生回数の2行、その下に動画タイトル、いちばん下に選ぶラジオボタン
export function CandidateList({ candidates, selectedId, onSelect }: Props) {
  return (
    <ul className="space-y-3" aria-label={POST_FORM.candidatesLabel}>
      {candidates.map((candidate) => (
        <li
          key={candidate.id}
          className={cn(UI_STYLES.candidateCard, candidate.id === selectedId && UI_STYLES.candidateCardSelected)}
        >
          <div className="flex items-center gap-3">
            <VideoThumb videoId={candidate.id} />
            <div className="min-w-0 space-y-1">
              <p className={UI_STYLES.candidateMeta}>
                <FilmSlateIcon role="img" aria-label={POST_FORM.candidateChannelLabel} />
                <span className="min-w-0 break-words">{candidate.channel}</span>
              </p>
              <p className={cn(UI_STYLES.candidateMeta, "tabular-nums")}>
                <PlayIcon role="img" aria-label={POST_FORM.candidateViewsLabel} />
                {POST_FORM.candidateViews(candidate.viewCount)}
              </p>
            </div>
          </div>
          <p className="text-sm font-medium break-words">{candidate.title}</p>
          {candidate.postedSongId ? (
            <Link href={`/songs/${candidate.postedSongId}`} className={UI_STYLES.ownPageLink}>
              {POST_FORM.candidatePosted}
            </Link>
          ) : (
            <div className={UI_STYLES.candidateChoice}>
              <ChoiceOption type="radio" name="candidate" checked={candidate.id === selectedId} onChange={() => onSelect(candidate.id)}>
                {POST_FORM.candidateSelect}
              </ChoiceOption>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
