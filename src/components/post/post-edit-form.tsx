"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { DeleteButton } from "@/components/song-detail/delete-button";
import { PostFields } from "@/components/post/post-fields";
import { SubmitButton } from "@/components/post/submit-button";
import { POST_EDIT, type CategoryId, type OshiPointId } from "@/lib/constants";
import { getSongById } from "@/lib/dummy-songs";
import { isHitokotoTooLong } from "@/lib/hitokoto";
import { UI_STYLES } from "@/lib/ui-styles";
import { thumbnailUrl } from "@/lib/youtube-url";

const DEFAULT_SONG_ID = "s01";

// 投稿の編集。動画（曲名・サムネイル）は読み取り専用で、部門・中毒ポイント・ひとことだけ変えられる
export function PostEditForm() {
  const router = useRouter();
  const id = useSearchParams().get("id") ?? DEFAULT_SONG_ID;
  const song = getSongById(id) ?? getSongById(DEFAULT_SONG_ID);
  const [category, setCategory] = useState<CategoryId | null>(song?.category ?? null);
  const [oshiPoints, setOshiPoints] = useState<OshiPointId[]>(song?.oshiPoints ?? []);
  const [comment, setComment] = useState(song?.comment ?? "");
  if (!song) return null;

  return (
    <>
      <section className={UI_STYLES.detailCard}>
        <h1 className={UI_STYLES.detailTitle}>{song.title}</h1>
        {/* eslint-disable-next-line @next/next/no-img-element -- 外部の YouTube 画像。最適化は不要 */}
        <img src={thumbnailUrl(song.videoId)} alt={song.title} className={UI_STYLES.thumbSmall} />
        <p className={UI_STYLES.hintText}>{POST_EDIT.videoNote}</p>
      </section>
      <PostFields
        category={category}
        onCategoryChange={setCategory}
        oshiPoints={oshiPoints}
        onOshiPointsChange={setOshiPoints}
        comment={comment}
        onCommentChange={setComment}
      />
      <div className="flex items-center justify-between gap-2">
        <DeleteButton songTitle={song.title} />
        <SubmitButton
          disabled={category === null || oshiPoints.length === 0 || isHitokotoTooLong(comment)}
          onClick={() => {
            toast.success(POST_EDIT.updatedMessage);
            router.push("/mypage");
          }}
        >
          {POST_EDIT.submit}
        </SubmitButton>
      </div>
    </>
  );
}
