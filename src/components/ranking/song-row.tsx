import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { OSHI_POINTS } from "@/lib/constants";
import type { Song } from "@/lib/songs";

export function SongRow({ rank, song }: { rank: number; song: Song }) {
  return (
    <Card size="sm">
      <CardContent className="flex items-start gap-3">
        <span className="w-7 shrink-0 text-center text-lg font-bold tabular-nums">
          {rank}
          <span className="sr-only">位</span>
        </span>
        <div className="min-w-0 flex-1 space-y-1.5">
          <h2 className="line-clamp-2 font-medium break-words">{song.title}</h2>
          <p className="text-xs text-muted-foreground">投稿した人: {song.postedBy}</p>
          <ul className="flex flex-wrap gap-1" aria-label="推しポイント">
            {OSHI_POINTS.filter((point) => song.oshiPoints.includes(point.id)).map((point) => (
              <li key={point.id}>
                <Badge variant="secondary">{point.label}</Badge>
              </li>
            ))}
          </ul>
        </div>
        <p className="shrink-0 text-sm font-medium tabular-nums">{song.votes}票</p>
      </CardContent>
    </Card>
  );
}
