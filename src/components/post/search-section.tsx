"use client";

import { useState } from "react";
import { CandidateList } from "@/components/post/candidate-list";
import { SearchForm } from "@/components/post/search-form";
import { VideoSourceSection } from "@/components/post/video-source-section";
import { LIMITS, POST_FORM } from "@/lib/constants";
import { searchCandidates, type Candidate } from "@/lib/dummy-candidates";

type Props = {
  keyword: string;
  onKeywordChange: (value: string) => void;
  selectedId: string | null;
  onSelectedIdChange: (id: string | null) => void;
  hasVideo: boolean;
  locked: boolean;
};

// 「YouTubeで探して投稿するなら」の枠（キーワード検索と候補の一覧）
export function SearchSection({ keyword, onKeywordChange, selectedId, onSelectedIdChange, hasVideo, locked }: Props) {
  const [remaining, setRemaining] = useState<number>(LIMITS.searchesPerUserPerDay);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [searched, setSearched] = useState(false);

  return (
    <VideoSourceSection heading={POST_FORM.searchHeading} hasVideo={hasVideo} locked={locked}>
      <SearchForm
        keyword={keyword}
        remaining={remaining}
        notFound={searched && candidates.length === 0}
        onKeywordChange={onKeywordChange}
        onSearch={() => {
          setRemaining((value) => value - 1);
          setCandidates(searchCandidates(keyword));
          onSelectedIdChange(null);
          setSearched(true);
        }}
      />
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
