import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoadingMessage } from "@/components/common/status-message";
import { SongDetailCard } from "@/components/song-detail/song-detail-card";
import { noticePath } from "@/lib/notice";
import { getHasReported, getSong } from "@/lib/page-data";
import { UI_STYLES } from "@/lib/ui-styles";

type Props = PageProps<"/songs/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const song = await getSong((await params).id);
  return { title: song?.title };
}

export default function SongDetailPage({ params }: Props) {
  return (
    <main className={UI_STYLES.detailPage}>
      <div className={UI_STYLES.detailInner}>
        <Suspense fallback={<LoadingMessage />}>
          <SongDetail params={params} />
        </Suspense>
      </div>
    </main>
  );
}

async function SongDetail({ params }: Pick<Props, "params">) {
  const { id } = await params;
  const [song, reported] = await Promise.all([getSong(id), getHasReported(id)]);
  if (!song) redirect(noticePath("song"));
  return <SongDetailCard song={song} reported={reported} />;
}
