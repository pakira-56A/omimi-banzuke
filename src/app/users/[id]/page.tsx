import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoadingMessage } from "@/components/common/status-message";
import { UserPageHeading } from "@/components/common/user-page-heading";
import { RankingBoard } from "@/components/ranking/ranking-board";
import { APP_NAME } from "@/lib/constants";
import { noticePath } from "@/lib/notice";
import { getSongs, getUserProfile, getViewerId } from "@/lib/page-data";
import { songsPostedBy } from "@/lib/ranking";
import { UI_STYLES } from "@/lib/ui-styles";

type Props = PageProps<"/users/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const user = await getUserProfile((await params).id);
  return { title: user ? `${APP_NAME}-${user.name}の投稿` : undefined };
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
  const viewerId = await getViewerId();
  // 本人が自分の投稿者ページを開いたら、編集できるマイページへ移す
  if (user.id === viewerId) redirect("/mypage");
  const songs = await getSongs();
  return (
    <>
      <UserPageHeading user={user} suffix="の投稿" />
      <RankingBoard songs={songsPostedBy(songs, user.id)} listenSongs={songs} poster={{ id: user.id, name: user.name }} variant="user" />
    </>
  );
}
