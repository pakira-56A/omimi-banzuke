"use client";

import { ExternalLinkIcon, XIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import type { UrlCheck } from "@/components/post/use-url-check";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { VideoSourceSection } from "@/components/post/video-source-section";
import { POST_FORM } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";
import { stripStartTime, thumbnailUrl, youtubeSearchUrl } from "@/lib/youtube-url";

type Props = {
  url: string;
  onUrlChange: (value: string) => void;
  check: UrlCheck;
  keyword: string;
  hasVideo: boolean;
  locked: boolean;
};

// URL 入力欄の上の吹き出し（エラー → 確認中 → 入力中の案内 の順に1つだけ出す）
function UrlHint({ check, focused }: { check: Props["check"]; focused: boolean }) {
  // 理由の文は長いことがあるので、枠の幅で折り返す。投稿済みのときはリンクを押せるようにする
  const errorClassName = cn(UI_STYLES.bubbleError, "top-auto bottom-full mb-2 max-w-full whitespace-normal", (check.duplicateId || check.retry) && "pointer-events-auto");
  const error: ReactNode = check.duplicateId ? (
    <Link href={`/songs/${check.duplicateId}`} className="underline hover:no-underline">
      {POST_FORM.urlPosted}
    </Link>
  ) : check.error && check.retry ? (
    <>
      {check.error}{" "}
      <button type="button" className="underline hover:no-underline" onClick={check.retry}>
        {POST_FORM.urlRetry}
      </button>
    </>
  ) : (
    check.error
  );
  const hint = check.invalid
    ? { role: "alert", className: UI_STYLES.bubbleError, text: POST_FORM.urlInvalid }
    : error
      ? { role: "alert", className: errorClassName, text: error }
      : check.checking
        ? { role: "status", className: UI_STYLES.bubble, text: POST_FORM.urlChecking }
        : focused
          ? { role: "status", className: UI_STYLES.bubble, text: POST_FORM.urlTitleNote }
          : null;
  if (!hint) return null;
  return (
    <p id="url-hint" role={hint.role} className={hint.className}>
      {hint.text}
    </p>
  );
}

// 「YouTubeのURLで投稿するなら」の枠（YouTube を開くボタンと URL の入力欄）
export function UrlSection({ url, onUrlChange, check, keyword, hasVideo, locked }: Props) {
  const [focused, setFocused] = useState(false);
  return (
    <VideoSourceSection heading={POST_FORM.urlHeading} hasVideo={hasVideo} locked={locked}>
      <div
        className={cn("flex flex-wrap items-center gap-3", check.done && UI_STYLES.sectionDisabled)}
        inert={check.done}
      >
        <a
          href={youtubeSearchUrl(keyword.trim())}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(buttonVariants(), UI_STYLES.youtubeButton)}
          aria-label={POST_FORM.youtubeLinkLabel}
        >
          <Image src="/yt-logo-white.png" alt="" width={84} height={28} />
          <ExternalLinkIcon aria-hidden="true" />
        </a>
        <p className={UI_STYLES.hintText}>{POST_FORM.urlPasteHint}</p>
      </div>
      <div className="relative">
        <UrlHint check={check} focused={focused} />
        <Input
          id="url"
          value={url}
          placeholder={POST_FORM.urlPlaceholder}
          onChange={(event) => onUrlChange(event.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            onUrlChange(stripStartTime(url));
          }}
          aria-invalid={check.invalid || Boolean(check.error ?? check.duplicateId)}
          aria-describedby="url-hint"
          className={cn(UI_STYLES.textInput, UI_STYLES.inputWithClear, "h-11")}
        />
        {url !== "" ? (
          <button
            type="button"
            aria-label={POST_FORM.urlClear}
            className={UI_STYLES.clearButton}
            onClick={() => {
              onUrlChange("");
              check.reset();
            }}
          >
            <XIcon aria-hidden="true" className="size-4" />
          </button>
        ) : null}
      </div>
      {check.videoId !== null && check.title !== null ? (
        <div className="flex flex-col items-center gap-2" role="status" aria-label={POST_FORM.urlVideoLabel}>
          {/* eslint-disable-next-line @next/next/no-img-element -- 外部の YouTube 画像。最適化は不要 */}
          <img src={thumbnailUrl(check.videoId)} alt="" className="aspect-video w-36 max-w-full rounded-md bg-muted object-cover" />
          <p className="max-w-full text-center text-sm font-medium break-words">{check.title}</p>
        </div>
      ) : null}
    </VideoSourceSection>
  );
}
