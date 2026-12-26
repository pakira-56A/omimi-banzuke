"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useState, useTransition } from "react";
import { createPostAction } from "@/app/post/actions";
import { PostFields } from "@/components/post/post-fields";
import { SearchSection } from "@/components/post/search-section";
import { SubmitButton } from "@/components/post/submit-button";
import { UrlSection } from "@/components/post/url-section";
import { useSearchesLeft } from "@/components/post/use-searches-left";
import { useUrlCheck } from "@/components/post/use-url-check";
import { videoSource } from "@/components/post/video-source";
import { cn } from "@/lib/utils";
import { POST_FORM, POSTED_MESSAGE, type CategoryId, type OshiPointId } from "@/lib/constants";
import { orFailure, type SearchesLeft } from "@/lib/post-result";
import { myPagePath } from "@/lib/user-path";

// 曲の投稿。動画は「探す」か「URL を貼る」のどちらか一方で選び、もう一方は操作できなくする
export function PostForm({ searchesLeft }: { searchesLeft: SearchesLeft }) {
  const [remaining, setRemaining] = useSearchesLeft(searchesLeft);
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

  const { videoId, startSeconds, searchLocked, urlLocked } = videoSource(selectedId, urlCheck);
  const hasVideo = videoId !== null;
  const canPost = videoId !== null && category !== null && oshiPoints.length > 0 && comment !== "";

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
      const result = await orFailure(createPostAction({ videoId, startSeconds, category, oshiPoints, comment }));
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
        router.push(myPagePath(category));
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
          locked={searchLocked}
        />

        <p
          className={cn(
            "-my-2 text-center text-sm font-normal text-foreground/75 md:my-0 md:flex md:flex-none md:items-center",
            (searchLocked || urlLocked) && "opacity-40",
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
          locked={urlLocked}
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
