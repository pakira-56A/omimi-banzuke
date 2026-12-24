"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useState } from "react";
import { PostFields } from "@/components/post/post-fields";
import { SearchSection } from "@/components/post/search-section";
import { SubmitButton } from "@/components/post/submit-button";
import { UrlSection } from "@/components/post/url-section";
import { useUrlCheck } from "@/components/post/use-url-check";
import { cn } from "@/lib/utils";
import { MOCK_LOGIN_USER_ID, POST_FORM, POSTED_MESSAGE, type CategoryId, type OshiPointId } from "@/lib/constants";
import { isHitokotoTooLong } from "@/lib/hitokoto";
import { userPathById } from "@/lib/user-path";

// 曲の投稿。動画は「探す」か「URL を貼る」のどちらか一方で選び、もう一方は操作できなくする
export function PostForm() {
  const [keyword, setKeyword] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [url, setUrl] = useState("");
  const [comment, setComment] = useState("");
  const [category, setCategory] = useState<CategoryId | null>(null);
  const [oshiPoints, setOshiPoints] = useState<OshiPointId[]>([]);
  const router = useRouter();
  const urlCheck = useUrlCheck(url);

  const searchDone = selectedId !== null;
  const hasVideo = searchDone || urlCheck.done;
  const searchSectionLocked = urlCheck.done && !searchDone;
  const urlSectionLocked = searchDone && !urlCheck.done;
  const canPost = hasVideo && category !== null && oshiPoints.length > 0 && !isHitokotoTooLong(comment);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 md:flex-row md:items-stretch">
        <SearchSection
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
          onClick={() => {
            toast.success(POSTED_MESSAGE);
            router.push(userPathById(MOCK_LOGIN_USER_ID));
          }}
        >
          {POST_FORM.submit}
        </SubmitButton>
      </div>
    </div>
  );
}
