import { FilmSlateIcon, PlayIcon } from "@phosphor-icons/react/ssr";
import Link from "next/link";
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

// 候補1件の中身。左にサムネイル、右に投稿者名と再生回数の2行、右上に選ぶ丸（投稿済みの動画には出さない）、下に動画タイトル
function CandidateBody({ candidate, radio }: { candidate: Candidate; radio?: React.ReactNode }) {
  return (
    <>
      <div className="flex items-center gap-3">
        <VideoThumb videoId={candidate.id} />
        <div className="min-w-0 flex-1 space-y-1">
          <p className={UI_STYLES.candidateMeta}>
            <FilmSlateIcon role="img" aria-label={POST_FORM.candidateChannelLabel} />
            <span className="min-w-0 break-words">{candidate.channel}</span>
          </p>
          <p className={cn(UI_STYLES.candidateMeta, "tabular-nums")}>
            <PlayIcon role="img" aria-label={POST_FORM.candidateViewsLabel} />
            {POST_FORM.candidateViews(candidate.viewCount)}
          </p>
        </div>
        {radio}
      </div>
      <p className="text-sm font-medium break-words">{candidate.title}</p>
    </>
  );
}

// 見つかった動画の一覧（モーダルの中に出す）。
// 選べる動画はカード全体が押せて、選んでいるカードは赤い枠・クリーム色の地になる。決めるのはモーダルの下の「決定」
export function CandidateList({ candidates, selectedId, onSelect }: Props) {
  return (
    <ul className="space-y-3" aria-label={POST_FORM.candidatesLabel}>
      {candidates.map((candidate) => (
        <li key={candidate.id}>
          {candidate.postedSongId ? (
            <div className={UI_STYLES.candidateCard}>
              <CandidateBody candidate={candidate} />
              <Link href={`/songs/${candidate.postedSongId}`} className={UI_STYLES.ownPageLink}>
                {POST_FORM.candidatePosted}
              </Link>
            </div>
          ) : (
            <label className={cn(UI_STYLES.candidateCard, "cursor-pointer", candidate.id === selectedId && UI_STYLES.candidateCardSelected)}>
              <CandidateBody
                candidate={candidate}
                radio={
                  <input
                    type="radio"
                    name="candidate"
                    aria-label={POST_FORM.candidateSelect}
                    className={UI_STYLES.candidateRadio}
                    checked={candidate.id === selectedId}
                    onChange={() => onSelect(candidate.id)}
                  />
                }
              />
            </label>
          )}
        </li>
      ))}
    </ul>
  );
}
