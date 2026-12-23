import type { Metadata } from "next";
import { RankingBoard } from "@/components/ranking/ranking-board";
import { getPosterNames, getSongsByUser } from "@/lib/dummy-songs";
import { UI_STYLES } from "@/lib/ui-styles";

type Props = { params: Promise<{ name: string }> };

// モックは投稿者が決まっているので事前に作る。本実装では動的に取る
export function generateStaticParams() {
  return getPosterNames().map((name) => ({ name }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name } = await params;
  return { title: `${decodeURIComponent(name)}の投稿` };
}

export default async function UserPostsPage({ params }: Props) {
  const name = decodeURIComponent((await params).name);
  return (
    <main className="user-page-green mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-6">
      <h1 className={`${UI_STYLES.pageTitle} text-center`}>{name}の投稿</h1>
      <RankingBoard songs={getSongsByUser(name)} variant="user" />
    </main>
  );
}
