import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LIMITS } from "@/lib/constants";
import type { Candidate } from "@/lib/dummy-candidates";

type Props = {
  candidates: Candidate[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

export function CandidateList({ candidates, selectedId, onSelect }: Props) {
  return (
    <ul className="space-y-3" aria-label="見つかった動画">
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
                  再生の小窓
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <h3 className="font-medium break-words">{candidate.title}</h3>
                  <p className="text-sm text-foreground/75">{candidate.channel}</p>
                  <p className="text-sm text-foreground/75 tabular-nums">再生 {candidate.viewCount.toLocaleString("ja-JP")}回</p>
                  <Button
                    variant={selected ? "secondary" : "outline"}
                    className="mt-2 min-h-11"
                    aria-pressed={selected}
                    onClick={() => onSelect(candidate.id)}
                  >
                    {selected ? "この動画を選んでいる" : "この動画を選ぶ"}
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
