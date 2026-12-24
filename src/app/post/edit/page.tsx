import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoadingMessage } from "@/components/common/status-message";
import { LoginRequired } from "@/components/layout/login-state";
import { PostEditForm } from "@/components/post/post-edit-form";
import { POST_EDIT } from "@/lib/constants";
import { noticePath } from "@/lib/notice";
import { getSong, getViewer } from "@/lib/page-data";
import { UI_STYLES } from "@/lib/ui-styles";

export const metadata: Metadata = {
  title: POST_EDIT.title,
};

type Props = { searchParams: Promise<{ id?: string | string[] }> };

export default function PostEditPage({ searchParams }: Props) {
  return (
    <main className={UI_STYLES.editPage}>
      <div className={UI_STYLES.detailInner}>
        <Suspense fallback={<LoadingMessage />}>
          <EditTarget searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

// 編集画面は自分の投稿だけ。無い曲と他人の曲は、どちらも「無い」として扱う（保存するときのサーバー側の確認は guards.ts で別に行う）
async function EditTarget({ searchParams }: Props) {
  const viewer = await getViewer();
  if (!viewer) return <LoginRequired />;
  const { id } = await searchParams;
  const song = typeof id === "string" ? await getSong(id) : undefined;
  if (song?.postedById !== viewer.id) redirect(noticePath("edit"));
  return <PostEditForm key={song.id} song={song} />;
}
