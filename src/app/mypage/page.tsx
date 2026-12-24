import type { Metadata } from "next";
import { MyPageView } from "@/components/mypage/mypage-view";
import { getMySongs, getSongs } from "@/lib/dummy-songs";
import { UI_STYLES } from "@/lib/ui-styles";

export const metadata: Metadata = { title: "マイページ" };

export default function MyPage() {
  return (
    <main className={`mypage-cyan ${UI_STYLES.pageMain}`}>
      <MyPageView songs={getMySongs()} allSongs={getSongs()} />
    </main>
  );
}
