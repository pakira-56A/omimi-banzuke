import type { Metadata } from "next";
import { MyPageView } from "@/components/mypage/mypage-view";
import { getMySongs } from "@/lib/dummy-songs";

export const metadata: Metadata = { title: "マイページ" };

export default function MyPage() {
  return (
    <main className="mypage-cyan mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-6">
      <MyPageView songs={getMySongs()} />
    </main>
  );
}
