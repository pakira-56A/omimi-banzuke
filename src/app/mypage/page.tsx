import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingMessage } from "@/components/common/status-message";
import { LoginRequired } from "@/components/layout/login-state";
import { MyPageView } from "@/components/mypage/mypage-view";
import { getSongs, getViewer } from "@/lib/page-data";
import { songsPostedBy } from "@/lib/ranking";
import { UI_STYLES } from "@/lib/ui-styles";

export const metadata: Metadata = { title: "マイページ" };

export default function MyPage() {
  return (
    <main className={`mypage-cyan ${UI_STYLES.pageMain}`}>
      <Suspense fallback={<LoadingMessage />}>
        <MyPageContent />
      </Suspense>
    </main>
  );
}

async function MyPageContent() {
  const viewer = await getViewer();
  if (!viewer) return <LoginRequired />;
  const songs = await getSongs();
  return <MyPageView viewer={viewer} songs={songsPostedBy(songs, viewer.id)} allSongs={songs} />;
}
