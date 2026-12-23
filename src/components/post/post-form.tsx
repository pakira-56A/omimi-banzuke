"use client";

import { ExternalLinkIcon, XIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CandidateList } from "@/components/post/candidate-list";
import { CategoryPicker } from "@/components/post/category-picker";
import { SearchForm } from "@/components/post/search-form";
import { OshiCheckboxes } from "@/components/post/oshi-checkboxes";
import { Button, buttonVariants } from "@/components/ui/button";
import { RequiredMark } from "@/components/post/required-mark";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";
import { LIMITS, type CategoryId, type OshiPointId } from "@/lib/constants";
import {
  extractVideoId,
  isYoutubeVideoUrl,
  stripStartTime,
} from "@/lib/youtube-url";
import {
  fetchViewCount,
  searchCandidates,
  type Candidate,
} from "@/lib/dummy-candidates";

export function PostForm() {
  const [keyword, setKeyword] = useState("");
  const [remaining, setRemaining] = useState<number>(
    LIMITS.searchesPerUserPerDay,
  );
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [url, setUrl] = useState("");
  const [comment, setComment] = useState("");
  const [category, setCategory] = useState<CategoryId | null>(null);
  const [oshiPoints, setOshiPoints] = useState<OshiPointId[]>([]);
  const [posted, setPosted] = useState(false);
  const [urlFocused, setUrlFocused] = useState(false);
  const [searched, setSearched] = useState(false);
  const [checked, setChecked] = useState<{ url: string; count: number } | null>(
    null,
  );

  const query = keyword.trim();
  const youtubeHref = query
    ? `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`
    : "https://www.youtube.com/";
  const urlTrimmed = url.trim();
  const urlInvalid = urlTrimmed !== "" && !isYoutubeVideoUrl(url);
  const urlValid = urlTrimmed !== "" && !urlInvalid;
  const urlChecking = urlValid && checked?.url !== urlTrimmed;
  const urlOver =
    urlValid &&
    checked?.url === urlTrimmed &&
    checked.count > LIMITS.maxViewCount;
  const hasVideo =
    selectedId !== null || (urlValid && !urlChecking && !urlOver);
  const searchDone = selectedId !== null;
  const urlDone = urlValid && !urlChecking && !urlOver;
  const searchSectionLocked = urlDone && !searchDone;
  const urlSectionLocked = searchDone && !urlDone;
  const canPost = hasVideo && category !== null && oshiPoints.length > 0;

  useEffect(() => {
    if (urlTrimmed === "" || !isYoutubeVideoUrl(urlTrimmed)) return;
    let cancelled = false;
    fetchViewCount(extractVideoId(urlTrimmed)).then((count) => {
      if (!cancelled) setChecked({ url: urlTrimmed, count });
    });
    return () => {
      cancelled = true;
    };
  }, [urlTrimmed]);

  if (posted) {
    return (
      <div className="space-y-4">
        <p className="font-medium">
          投稿した（モックなので、実際には保存していない）。
        </p>
        <Link href="/" className="inline-flex min-h-11 items-center underline">
          番付を見る
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 md:flex-row md:items-stretch">
        <section
          className={cn(
            UI_STYLES.sectionBox,
            "md:min-w-0 md:flex-1",
            searchSectionLocked && UI_STYLES.sectionDisabled,
          )}
          inert={searchSectionLocked}
        >
          <h2 className="text-lg font-bold">
            <span className={cn(!hasVideo && UI_STYLES.missing)}>
              YouTubeで探して投稿するなら
            </span>
          </h2>
          <SearchForm
            keyword={keyword}
            remaining={remaining}
            onKeywordChange={setKeyword}
            onSearch={() => {
              setRemaining((value) => value - 1);
              setCandidates(searchCandidates(keyword));
              setSelectedId(null);
              setSearched(true);
            }}
          />
          {candidates.length > 0 ? (
            <>
              <p className="text-sm text-foreground/75">
                動画タイトルが投稿タイトルに反映されるよ
              </p>
              <CandidateList
                candidates={candidates}
                selectedId={selectedId}
                onSelect={(id) => setSelectedId(id === selectedId ? null : id)}
              />
            </>
          ) : null}
          {searched && candidates.length === 0 ? (
            <p className="text-sm text-foreground/75">
              再生回数300万回以下では見つからなかった。
              <br />
              隣のURL指定する方法でも投稿できるよ
            </p>
          ) : null}
        </section>

        <p
          className={cn(
            "-my-2 text-center text-sm font-light text-foreground/75 md:my-0 md:flex md:flex-none md:items-center",
            (searchSectionLocked || urlSectionLocked) && "opacity-40",
          )}
        >
          or
        </p>

        <section
          className={cn(
            UI_STYLES.sectionBox,
            "md:min-w-0 md:flex-1",
            urlSectionLocked && UI_STYLES.sectionDisabled,
          )}
          inert={urlSectionLocked}
        >
          <h2 className="text-lg font-bold">
            <span className={cn(!hasVideo && UI_STYLES.missing)}>
              YouTubeのURLで投稿するなら
            </span>
          </h2>
          <div
            className={cn(
              "flex flex-wrap items-center gap-3",
              urlDone && UI_STYLES.sectionDisabled,
            )}
            inert={urlDone}
          >
            <a
              href={youtubeHref}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants(), UI_STYLES.youtubeButton)}
              aria-label="YouTube で探す（別のタブで開く）"
            >
              <Image src="/yt-logo-white.png" alt="" width={84} height={28} />
              <ExternalLinkIcon aria-hidden="true" />
            </a>
            <p className={UI_STYLES.hintText}>URL をコピーして貼ってね</p>
          </div>
          <div className="relative">
            {urlInvalid ? (
              <p id="url-hint" role="alert" className={UI_STYLES.bubbleError}>
                YouTube の動画の URL を貼ってね
              </p>
            ) : urlOver ? (
              <p id="url-hint" role="alert" className={UI_STYLES.bubbleError}>
                300万回以上再生されてる有名曲やから、投稿できへんわｺﾞﾒﾝ
              </p>
            ) : urlChecking ? (
              <p id="url-hint" role="status" className={UI_STYLES.bubble}>
                再生回数を確認中…
              </p>
            ) : urlFocused ? (
              <p id="url-hint" role="status" className={UI_STYLES.bubble}>
                動画タイトルが投稿タイトルに反映するよ
              </p>
            ) : null}
            <Input
              id="url"
              value={url}
              placeholder="https://www.youtube.com/watch?v=..."
              onChange={(event) => setUrl(event.target.value)}
              onFocus={() => setUrlFocused(true)}
              onBlur={() => {
                setUrlFocused(false);
                setUrl(stripStartTime(url));
              }}
              aria-invalid={urlInvalid || urlOver}
              aria-describedby="url-hint"
              className={cn(
                UI_STYLES.textInput,
                UI_STYLES.inputWithClear,
                "h-11",
              )}
            />
            {url !== "" ? (
              <button
                type="button"
                aria-label="URLを消す"
                className={UI_STYLES.clearButton}
                onClick={() => {
                  setUrl("");
                  setChecked(null);
                }}
              >
                <XIcon aria-hidden="true" className="size-4" />
              </button>
            ) : null}
          </div>
        </section>
      </div>

      <section className={UI_STYLES.sectionBox}>
        <div className="space-y-1">
          <p className={UI_STYLES.formLabel}>
            <span className={cn(!category && UI_STYLES.missing)}>
              これを聞くと何が出る？
            </span>
            <RequiredMark />
          </p>
          <CategoryPicker value={category} onChange={setCategory} />
        </div>
        <div className="space-y-1">
          <p className={UI_STYLES.formLabel}>
            <span className={cn(oshiPoints.length === 0 && UI_STYLES.missing)}>
              これのどこ推し？
            </span>
            <RequiredMark />
          </p>
          <OshiCheckboxes value={oshiPoints} onChange={setOshiPoints} />
        </div>
        <div className="space-y-1">
          <label htmlFor="comment" className={UI_STYLES.formLabel}>
            推し文
          </label>
          <div className="relative">
            <Textarea
              id="comment"
              value={comment}
              placeholder="なんでリピートしちゃうのか...一言で！"
              maxLength={LIMITS.oshiCommentMaxLength}
              onChange={(event) => setComment(event.target.value)}
              className={cn(UI_STYLES.textInput, "min-h-[4.5rem] pb-7")}
            />
            <p className={cn(UI_STYLES.counter, "tabular-nums")}>
              {comment.length} / {LIMITS.oshiCommentMaxLength}
            </p>
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <Button
          className={cn(
            UI_STYLES.primaryButton,
            UI_STYLES.submitButton,
            "min-h-11 px-6",
          )}
          disabled={!canPost}
          onClick={() => setPosted(true)}
        >
          この曲を投稿する
        </Button>
      </div>
    </div>
  );
}
