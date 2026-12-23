import type { Metadata } from "next";
import { RankingBoard } from "@/components/ranking/ranking-board";
import { MOCK_LOGIN_USER } from "@/lib/constants";
import { getMySongs } from "@/lib/dummy-songs";
import { UI_STYLES } from "@/lib/ui-styles";

export const metadata: Metadata = { title: "マイページ" };

export default function MyPage() {
  return (
    <main className="mypage-cyan mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-6">
      <div className="text-center">
        <h1 className={UI_STYLES.pageTitle}>マイページ</h1>
        <p className={UI_STYLES.pageText}>{MOCK_LOGIN_USER}</p>
      </div>
      <RankingBoard songs={getMySongs()} variant="user" />
    </main>
  );
}
