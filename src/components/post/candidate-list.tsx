import { VideoChannel, VideoViews } from "@/components/common/video-meta";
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

// 候補1件の中身。上からサムネイル（左右の中央）・動画タイトル・投稿者名と再生回数（1行）、右上に選ぶ丸
function CandidateBody({ candidate, radio }: { candidate: Candidate; radio: React.ReactNode }) {
  return (
    <div className="relative">
      <div className="min-w-0 space-y-2">
        <div className={UI_STYLES.thumbCenterRow}>
          <VideoThumb videoId={candidate.id} />
        </div>
        <p className="text-sm font-medium break-words">{candidate.title}</p>
        <div className={UI_STYLES.videoMetaRow}>
          <VideoChannel channel={candidate.channel} />
          <VideoViews viewCount={candidate.viewCount} />
        </div>
      </div>
      <span className={UI_STYLES.candidateRadioSlot}>{radio}</span>
    </div>
  );
}

// 見つかった動画の一覧（モーダルの中に出す）。
// 選べる動画はカード全体が押せて、選んでいるカードは赤い枠・クリーム色の地になる。決めるのはモーダルの下の「決定」
export function CandidateList({ candidates, selectedId, onSelect }: Props) {
  return (
    <ul className="space-y-3" aria-label={POST_FORM.candidatesLabel}>
      {candidates.map((candidate) => (
        <li key={candidate.id}>
          <label
            data-tip={POST_FORM.candidateTip}
            className={cn(
              UI_STYLES.candidateCard,
              "cursor-pointer",
              candidate.id === selectedId
                ? UI_STYLES.candidateCardSelected
                : UI_STYLES.candidateCardHover,
            )}
          >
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
        </li>
      ))}
    </ul>
  );
}
