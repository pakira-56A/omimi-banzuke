import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoadingMessage } from "@/components/common/status-message";
import { UserPageHeading } from "@/components/common/user-page-heading";
import { OwnPageLink } from "@/components/ranking/own-page-link";
import { RankingBoard } from "@/components/ranking/ranking-board";
import { noticePath } from "@/lib/notice";
import { getSongs, getUserProfile, getViewerId } from "@/lib/page-data";
import { songsPostedBy } from "@/lib/ranking";
import { UI_STYLES } from "@/lib/ui-styles";

type Props = PageProps<"/users/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const user = await getUserProfile((await params).id);
  return { title: user ? `${user.name}の投稿` : undefined };
}

export default function UserPostsPage({ params }: Props) {
  return (
    <main className={`user-page-green ${UI_STYLES.pageMain}`}>
      <Suspense fallback={<LoadingMessage />}>
        <UserPosts params={params} />
      </Suspense>
    </main>
  );
}

async function UserPosts({ params }: Pick<Props, "params">) {
  const user = await getUserProfile((await params).id);
  if (!user) redirect(noticePath("user"));
  const [songs, viewerId] = await Promise.all([getSongs(), getViewerId()]);
  return (
    <>
      <UserPageHeading user={user} suffix="の投稿" />
      <OwnPageLink userId={user.id} />
      <RankingBoard songs={songsPostedBy(songs, user.id)} listenSongs={songs} poster={{ id: user.id, name: user.name }} isOwnUserPage={user.id === viewerId} variant="user" />
    </>
  );
}
