import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OwnPageLink } from "@/components/ranking/own-page-link";
import { RankingBoard } from "@/components/ranking/ranking-board";
import { getSongs, getSongsByUser } from "@/lib/dummy-songs";
import { getUserIds, getUserNameById } from "@/lib/mock-users";
import { UI_STYLES } from "@/lib/ui-styles";

type Props = { params: Promise<{ id: string }> };

// モックは投稿者が決まっているので事前に作る。本実装では動的に取る
export function generateStaticParams() {
  return getUserIds().map((id) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const name = getUserNameById((await params).id);
  return { title: name ? `${name}の投稿` : undefined };
}

export default async function UserPostsPage({ params }: Props) {
  const id = (await params).id;
  const name = getUserNameById(id);
  if (!name) notFound();
  return (
    <main className={`user-page-green ${UI_STYLES.pageMain}`}>
      <h1 className={`wrap-anywhere ${UI_STYLES.pageTitleCenter}`}>{name}の投稿</h1>
      <OwnPageLink userId={id} />
      <RankingBoard songs={getSongsByUser(name)} listenSongs={getSongs()} userName={name} variant="user" />
    </main>
  );
}
