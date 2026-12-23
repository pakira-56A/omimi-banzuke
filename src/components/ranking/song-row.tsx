import { UserAvatar } from "@/components/common/user-avatar";
import { SongThumbnailButton } from "@/components/ranking/song-thumbnail-button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { OSHI_POINTS } from "@/lib/constants";
import type { Song } from "@/lib/songs";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

export function SongRow({ rank, queue }: { rank: number; queue: Song[] }) {
  const song = queue[rank - 1];
  return (
    <Card size="sm" className={UI_STYLES.songCard}>
      <CardContent className="flex items-start gap-3">
        <span className={UI_STYLES.rankNumber}>
          {rank}
          <span className="sr-only">位</span>
        </span>
        <SongThumbnailButton queue={queue} index={rank - 1} />
        <div className="min-w-0 flex-1 space-y-1.5">
          <h2 className={UI_STYLES.songTitle}>{song.title}</h2>
          <p className={UI_STYLES.byline}>
            by <UserAvatar name={song.postedBy} iconUrl={song.postedByIconUrl} />
            {song.postedBy}
          </p>
          <ul className="flex flex-wrap gap-1" aria-label="推しポイント">
            {OSHI_POINTS.filter((point) => song.oshiPoints.includes(point.id)).map((point) => (
              <li key={point.id}>
                <Badge variant="secondary" className={cn(UI_STYLES.badge)}>
                  {point.label}
                </Badge>
              </li>
            ))}
          </ul>
        </div>
        <p className={UI_STYLES.votes}>{song.votes}票</p>
      </CardContent>
    </Card>
  );
}
