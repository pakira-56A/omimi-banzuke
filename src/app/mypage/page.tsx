import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingMessage } from "@/components/common/status-message";
import { LoginRequired } from "@/components/layout/login-state";
import { MyPageView } from "@/components/mypage/mypage-view";
import { CATEGORIES } from "@/lib/constants";
import { getSongs, getViewer } from "@/lib/page-data";
import { songsPostedBy } from "@/lib/ranking";
import { UI_STYLES } from "@/lib/ui-styles";

export const metadata: Metadata = { title: "マイページ" };

// ?tab=<部門> が付いていたら、その部門のタブを開く（投稿した直後に、投稿した部門を見せる）
export default function MyPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  return (
    <main className={`mypage-cyan ${UI_STYLES.pageMain}`}>
      <Suspense fallback={<LoadingMessage />}>
        <MyPageContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function MyPageContent({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const viewer = await getViewer();
  if (!viewer) return <LoginRequired />;
  const songs = await getSongs();
  const { tab } = await searchParams;
  const initialTab = CATEGORIES.find((category) => category.id === tab)?.id;
  return <MyPageView viewer={viewer} songs={songsPostedBy(songs, viewer.id)} allSongs={songs} initialTab={initialTab} />;
}
