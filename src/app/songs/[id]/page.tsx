import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReportSection } from "@/components/song-detail/report-section";
import { SongDetailCard } from "@/components/song-detail/song-detail-card";
import { getSongById, getSongIds } from "@/lib/dummy-songs";
import { UI_STYLES } from "@/lib/ui-styles";

type Props = { params: Promise<{ id: string }> };

// モックは曲が決まっているので事前に作る。本実装では動的に取る
export function generateStaticParams() {
  return getSongIds().map((id) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const song = getSongById((await params).id);
  return { title: song?.title };
}

export default async function SongDetailPage({ params }: Props) {
  const song = getSongById((await params).id);
  if (!song) notFound();
  return (
    <main className={UI_STYLES.detailPage}>
      <div className={UI_STYLES.detailInner}>
        <SongDetailCard song={song} />
        <ReportSection />
      </div>
    </main>
  );
}
