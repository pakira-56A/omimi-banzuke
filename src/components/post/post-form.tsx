"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useEffect, useReducer, useRef, useState, useTransition } from "react";
import { createPostAction } from "@/app/post/actions";
import { useLoginState } from "@/components/layout/login-state";
import { parsePostDraft, serializePostDraft, withSelectedVideo, type PostDraft } from "@/components/post/post-draft";
import { PostFields } from "@/components/post/post-fields";
import { SearchSection } from "@/components/post/search-section";
import { SubmitButton } from "@/components/post/submit-button";
import { UrlSection } from "@/components/post/url-section";
import { useSearchesLeft } from "@/components/post/use-searches-left";
import { useUrlCheck } from "@/components/post/use-url-check";
import { videoSource } from "@/components/post/video-source";
import { cn } from "@/lib/utils";
import { POST_DRAFT_STORAGE, POST_FORM } from "@/lib/constants";
import { isOutdated, orFailure, type SearchesLeft } from "@/lib/post-result";
import { readSaved, writeSaved } from "@/lib/saved-value";
import { myPagePath } from "@/lib/user-path";

const EMPTY_INPUT: PostDraft = { keyword: "", url: "", category: null, oshiPoints: [], comment: "", sensitive: false };

// 曲の投稿。動画は「探す」か「URL を貼る」のどちらか一方で選び、もう一方は操作できなくする。
// 未ログイン（searchesLeft が null）でも入力はできる。入力は変わるたびに取っておき、どのボタンからログインしても、戻ってきたら入力を戻す
export function PostForm({ searchesLeft }: { searchesLeft: SearchesLeft | null }) {
  const loggedIn = searchesLeft !== null;
  const { loginAndStay } = useLoginState();
  const [remaining, setRemaining] = useSearchesLeft(searchesLeft);
  // 変えると、検索の結果が消える
  const [searchKey, setSearchKey] = useState(0);
  // 入力した内容。変えたい項目だけを渡す
  const [input, setInput] = useReducer((now: PostDraft, next: Partial<PostDraft>) => ({ ...now, ...next }), EMPTY_INPUT);
  const { keyword, url, category, oshiPoints, comment, sensitive } = input;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const router = useRouter();
  const [posting, startPosting] = useTransition();
  const urlCheck = useUrlCheck(url, loggedIn);
  // 画面が古い版のままで、操作が断られたか。一度なったら、再読み込みするまで直らない
  const [outdated, setOutdated] = useState(false);
  if (urlCheck.outdated && !outdated) setOutdated(true);

  // 取っておいた入力を戻す。サーバーが描いた画面とずれないよう、画面が出たあとに読む。
  // 別の画面から戻ったときにもう一度動いて、入力し直した内容を上書きしないよう、1回だけにする
  const restored = useRef(false);
  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    const draft = readSaved(POST_DRAFT_STORAGE.key, parsePostDraft);
    if (draft) setInput(draft);
  }, []);

  // ログインできたら、取っておいた物は消す（未ログインのまま戻ったときは、次のログインまで残す）。上の「戻す」より後に動かす
  useEffect(() => {
    if (loggedIn) writeSaved(POST_DRAFT_STORAGE.key, null);
  }, [loggedIn]);

  // 画面が古い版のままなら、ログイン中でも、再読み込みしたあとに戻せるように取っておく。上の「消す」より後に動かす
  useEffect(() => {
    if (outdated) writeSaved(POST_DRAFT_STORAGE.key, serializePostDraft(withSelectedVideo(input, selectedId)));
  }, [outdated, input, selectedId]);

  // 未ログインの間は、入力が変わるたびに取っておく（ヘッダーのボタンでログインしても残り、古い入力も戻らない）
  const change = (next: Partial<PostDraft>) => {
    setInput(next);
    if (!loggedIn) writeSaved(POST_DRAFT_STORAGE.key, serializePostDraft({ ...input, ...next }));
  };

  const { videoId, startSeconds, searchLocked, urlLocked } = videoSource(selectedId, urlCheck);
  const hasVideo = videoId !== null;
  const canPost = videoId !== null && category !== null && oshiPoints.length > 0 && comment !== "";

  // 画面を移っても Next.js が入力を残すので、投稿し終えたら空に戻す（次に開いたとき、前の曲が残らないように）
  const clear = () => {
    setSearchKey((key) => key + 1);
    setSelectedId(null);
    change(EMPTY_INPUT);
  };

  const submit = () => {
    if (!canPost) return;
    if (!loggedIn) {
      void loginAndStay();
      return;
    }
    startPosting(async () => {
      const result = await orFailure(createPostAction({ videoId, startSeconds, category, oshiPoints, comment, sensitive }));
      if (isOutdated(result)) setOutdated(true);
      if (result.status === "error") {
        toast.error(result.message);
        return;
      }
      clear();
      if (result.status === "duplicate") {
        toast.info(POST_FORM.duplicate);
        router.push(`/songs/${result.songId}`);
      } else {
        // 「投稿できたよ」は出さない。マイページに増えた投稿カードで分かるし、メッセージがユーザー名に重なるため
        router.push(myPagePath(category));
      }
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 min-[600px]:flex-row min-[600px]:items-stretch">
        <SearchSection
          key={searchKey}
          remaining={remaining}
          onRemainingChange={setRemaining}
          onLogin={() => void loginAndStay()}
          onOutdated={() => setOutdated(true)}
          keyword={keyword}
          onKeywordChange={(keyword) => change({ keyword })}
          selectedId={selectedId}
          onSelectedIdChange={setSelectedId}
          hasVideo={hasVideo}
          locked={searchLocked}
        />

        <p
          className={cn(
            "-my-2 text-center text-sm font-normal text-foreground/75 min-[600px]:my-0 min-[600px]:flex min-[600px]:flex-none min-[600px]:items-center",
            (searchLocked || urlLocked) && "opacity-40",
          )}
        >
          {POST_FORM.or}
        </p>

        <UrlSection
          url={url}
          onUrlChange={(url) => change({ url })}
          check={urlCheck}
          keyword={keyword}
          hasVideo={hasVideo}
          locked={urlLocked}
        />
      </div>

      <PostFields
        category={category}
        onCategoryChange={(category) => change({ category })}
        oshiPoints={oshiPoints}
        onOshiPointsChange={(oshiPoints) => change({ oshiPoints })}
        comment={comment}
        onCommentChange={(comment) => change({ comment })}
        sensitive={sensitive}
        onSensitiveChange={(sensitive) => change({ sensitive })}
      />

      <div className="flex justify-end">
        <SubmitButton
          disabled={!canPost}
          pendingLabel={posting ? POST_FORM.submitting : undefined}
          onClick={submit}
        >
          {loggedIn ? POST_FORM.submit : POST_FORM.submitLogin}
        </SubmitButton>
      </div>
    </div>
  );
}
