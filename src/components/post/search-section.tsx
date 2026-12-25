"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { searchVideosAction } from "@/app/post/actions";
import { CandidateList } from "@/components/post/candidate-list";
import { SearchForm } from "@/components/post/search-form";
import { shownResult } from "@/components/post/video-source";
import { VideoSourceSection } from "@/components/post/video-source-section";
import { POST_FORM } from "@/lib/constants";
import { orFailure, type PostedSong, type SearchResult } from "@/lib/post-result";
import { UI_STYLES } from "@/lib/ui-styles";

type Props = {
  // 今日の残りの回数
  remaining: number;
  onRemainingChange: (value: number) => void;
  keyword: string;
  onKeywordChange: (value: string) => void;
  selectedId: string | null;
  onSelectedIdChange: (id: string | null) => void;
  hasVideo: boolean;
  locked: boolean;
};

// 探した言葉に当てはまる投稿済みの曲へのリンク（YouTube は検索していない）
function PostedSongs({ songs }: { songs: PostedSong[] }) {
  return (
    <div role="status" className="space-y-2">
      <p className="text-sm font-bold">{POST_FORM.searchPosted}</p>
      <ul className="space-y-1">
        {songs.map((song) => (
          <li key={song.id} className="break-words">
            <Link href={`/songs/${song.id}`} className={UI_STYLES.ownPageLink}>
              {song.title}
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-sm text-foreground/75">{POST_FORM.searchPostedOther}</p>
    </div>
  );
}

// 「YouTubeで探して投稿するなら」の枠（キーワード検索と候補の一覧）
export function SearchSection({
  remaining,
  onRemainingChange,
  keyword,
  onKeywordChange,
  selectedId,
  onSelectedIdChange,
  hasVideo,
  locked,
}: Props) {
  const [latest, setLatest] = useState<SearchResult | null>(null);
  // useTransition の中でサーバーの返事を待つと、待っている間はリンクを押しても画面が移らない。待つのは外でして、印だけ持つ
  const [searching, setSearching] = useState(false);
  const result = shownResult(latest, searching);
  const candidates = result?.status === "found" ? result.candidates : [];

  const search = async () => {
    onSelectedIdChange(null);
    setSearching(true);
    const next: SearchResult = await orFailure(searchVideosAction(keyword));
    setSearching(false);
    setLatest(next);
    if (next.status === "usedUp") onRemainingChange(0);
    if ("remaining" in next && next.remaining !== undefined) onRemainingChange(next.remaining);
    if (next.status === "error") toast.error(next.message);
  };

  return (
    <VideoSourceSection heading={POST_FORM.searchHeading} hasVideo={hasVideo} locked={locked}>
      <SearchForm
        keyword={keyword}
        remaining={remaining}
        searching={searching}
        notFound={result?.status === "found" && candidates.length === 0}
        onKeywordChange={onKeywordChange}
        onSearch={search}
      />
      {result?.status === "posted" ? <PostedSongs songs={result.songs} /> : null}
      {result?.status === "found" && result.hiddenCount > 0 ? (
        <p className="text-sm text-foreground/75">{POST_FORM.searchHidden(result.hiddenCount)}</p>
      ) : null}
      {candidates.length > 0 ? (
        <>
          <p className="text-sm text-foreground/75">{POST_FORM.searchTitleNote}</p>
          <CandidateList
            candidates={candidates}
            selectedId={selectedId}
            onSelect={(id) => onSelectedIdChange(id === selectedId ? null : id)}
          />
        </>
      ) : null}
    </VideoSourceSection>
  );
}
