"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useState, useTransition } from "react";
import { createPostAction } from "@/app/post/actions";
import { PostFields } from "@/components/post/post-fields";
import { SearchSection } from "@/components/post/search-section";
import { SubmitButton } from "@/components/post/submit-button";
import { UrlSection } from "@/components/post/url-section";
import { useUrlCheck } from "@/components/post/use-url-check";
import { cn } from "@/lib/utils";
import { POST_FORM, POSTED_MESSAGE, type CategoryId, type OshiPointId } from "@/lib/constants";
import { orFailure } from "@/lib/post-result";
import { userPath } from "@/lib/user-path";

// 曲の投稿。動画は「探す」か「URL を貼る」のどちらか一方で選び、もう一方は操作できなくする
export function PostForm({ userId, searchesLeft }: { userId: string; searchesLeft: number }) {
  const [remaining, setRemaining] = useState(searchesLeft);
  // 変えると、検索の結果が消える
  const [searchKey, setSearchKey] = useState(0);
  const [keyword, setKeyword] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [url, setUrl] = useState("");
  const [comment, setComment] = useState("");
  const [category, setCategory] = useState<CategoryId | null>(null);
  const [oshiPoints, setOshiPoints] = useState<OshiPointId[]>([]);
  const router = useRouter();
  const [posting, startPosting] = useTransition();
  const urlCheck = useUrlCheck(url);

  const searchDone = selectedId !== null;
  const hasVideo = searchDone || urlCheck.done;
  const searchSectionLocked = urlCheck.done && !searchDone;
  const urlSectionLocked = searchDone && !urlCheck.done;
  const videoId = searchDone ? selectedId : urlCheck.done ? urlCheck.videoId : null;
  const canPost = videoId !== null && category !== null && oshiPoints.length > 0;

  // 画面を移っても Next.js が入力を残すので、投稿し終えたら空に戻す（次に開いたとき、前の曲が残らないように）
  const clear = () => {
    setSearchKey((key) => key + 1);
    setKeyword("");
    setSelectedId(null);
    setUrl("");
    setComment("");
    setCategory(null);
    setOshiPoints([]);
  };

  const submit = () => {
    if (!canPost) return;
    startPosting(async () => {
      const result = await orFailure(createPostAction({ videoId, category, oshiPoints, comment }));
      if (result.status === "error") {
        toast.error(result.message);
        return;
      }
      clear();
      if (result.status === "duplicate") {
        toast.info(POST_FORM.duplicate);
        router.push(`/songs/${result.songId}`);
      } else {
        toast.success(POSTED_MESSAGE);
        router.push(userPath(userId));
      }
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 md:flex-row md:items-stretch">
        <SearchSection
          key={searchKey}
          remaining={remaining}
          onRemainingChange={setRemaining}
          keyword={keyword}
          onKeywordChange={setKeyword}
          selectedId={selectedId}
          onSelectedIdChange={setSelectedId}
          hasVideo={hasVideo}
          locked={searchSectionLocked}
        />

        <p
          className={cn(
            "-my-2 text-center text-sm font-normal text-foreground/75 md:my-0 md:flex md:flex-none md:items-center",
            (searchSectionLocked || urlSectionLocked) && "opacity-40",
          )}
        >
          {POST_FORM.or}
        </p>

        <UrlSection
          url={url}
          onUrlChange={setUrl}
          check={urlCheck}
          keyword={keyword}
          hasVideo={hasVideo}
          locked={urlSectionLocked}
        />
      </div>

      <PostFields
        category={category}
        onCategoryChange={setCategory}
        oshiPoints={oshiPoints}
        onOshiPointsChange={setOshiPoints}
        comment={comment}
        onCommentChange={setComment}
      />

      <div className="flex justify-end">
        <SubmitButton
          disabled={!canPost}
          pendingLabel={posting ? POST_FORM.submitting : undefined}
          onClick={submit}
        >
          {POST_FORM.submit}
        </SubmitButton>
      </div>
    </div>
  );
}
