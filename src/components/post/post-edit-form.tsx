"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { updatePostAction } from "@/app/post/actions";
import { DeleteButton } from "@/components/song-detail/delete-button";
import { PostFields } from "@/components/post/post-fields";
import { SubmitButton } from "@/components/post/submit-button";
import { POST_EDIT, type CategoryId, type OshiPointId } from "@/lib/constants";
import { orFailure } from "@/lib/post-result";
import type { Song } from "@/lib/songs";
import { UI_STYLES } from "@/lib/ui-styles";
import { myPagePath } from "@/lib/user-path";
import { thumbnailUrl } from "@/lib/youtube-url";

// 投稿の編集。動画（曲名・サムネイル）は読み取り専用で、部門・中毒ポイント・ひとこと・センシティブの印だけ変えられる
export function PostEditForm({ song }: { song: Song }) {
  const router = useRouter();
  const [category, setCategory] = useState<CategoryId | null>(song.category);
  const [oshiPoints, setOshiPoints] = useState<OshiPointId[]>(song.oshiPoints);
  const [comment, setComment] = useState(song.comment ?? "");
  const [sensitive, setSensitive] = useState(song.isSensitive);
  const [saving, startSaving] = useTransition();

  const save = () => {
    if (category === null) return;
    startSaving(async () => {
      const result = await orFailure(updatePostAction({ songId: song.id, category, oshiPoints, comment, sensitive }));
      if (result.status === "error") {
        toast.error(result.message);
        return;
      }
      // 「更新したよ」は出さない。マイページの投稿カードで分かるし、メッセージがユーザー名に重なるため
      // 変えたあとの部門のタブを開く（直した投稿カードがすぐ目に入るように）
      router.push(myPagePath(category));
    });
  };

  return (
    <>
      <section className={UI_STYLES.detailCard}>
        <h1 className={UI_STYLES.editTitle}>{song.title}</h1>
        <div className={UI_STYLES.editVideoRow}>
          {/* eslint-disable-next-line @next/next/no-img-element -- 外部の YouTube 画像。最適化は不要 */}
          <img src={thumbnailUrl(song.videoId)} alt={song.title} className={UI_STYLES.thumbSmall} />
          <div className={UI_STYLES.editVideoSide}>
            <p className={UI_STYLES.hintText}>{POST_EDIT.videoNote}</p>
            <DeleteButton songId={song.id} songTitle={song.title} danger />
          </div>
        </div>
      </section>
      <PostFields
        category={category}
        onCategoryChange={setCategory}
        oshiPoints={oshiPoints}
        onOshiPointsChange={setOshiPoints}
        comment={comment}
        onCommentChange={setComment}
        sensitive={sensitive}
        onSensitiveChange={setSensitive}
      />
      <div className={UI_STYLES.editSubmitRow}>
        <SubmitButton
          disabled={category === null || oshiPoints.length === 0 || comment === ""}
          pendingLabel={saving ? POST_EDIT.submitting : undefined}
          onClick={save}
        >
          {POST_EDIT.submit}
        </SubmitButton>
      </div>
    </>
  );
}
