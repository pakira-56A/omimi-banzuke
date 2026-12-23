import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LIMITS, POST_FORM } from "@/lib/constants";
import type { Candidate } from "@/lib/dummy-candidates";

type Props = {
  candidates: Candidate[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

export function CandidateList({ candidates, selectedId, onSelect }: Props) {
  return (
    <ul className="space-y-3" aria-label={POST_FORM.candidatesLabel}>
      {candidates.map((candidate) => {
        const selected = candidate.id === selectedId;
        return (
          <li key={candidate.id}>
            <Card size="sm" className={selected ? "bg-accent ring-2 ring-primary" : undefined}>
              <CardContent className="flex flex-wrap items-center gap-4">
                {/* 再生の小窓は 200×200px 以上にする決まり。モックでは枠だけ置く */}
                <div
                  className="flex shrink-0 items-center justify-center bg-muted text-sm text-foreground/75"
                  style={{ width: LIMITS.playerSizePx, height: LIMITS.playerSizePx }}
                >
                  {POST_FORM.candidatePlayerBox}
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <h3 className="font-medium break-words">{candidate.title}</h3>
                  <p className="text-sm text-foreground/75">{candidate.channel}</p>
                  <p className="text-sm text-foreground/75 tabular-nums">{POST_FORM.candidateViews(candidate.viewCount)}</p>
                  <Button
                    variant={selected ? "secondary" : "outline"}
                    className="mt-2 min-h-11"
                    aria-pressed={selected}
                    onClick={() => onSelect(candidate.id)}
                  >
                    {selected ? POST_FORM.candidateSelected : POST_FORM.candidateSelect}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
