"use client";

import Link from "next/link";
import { useState } from "react";
import { CandidateList } from "@/components/post/candidate-list";
import { CategoryPicker } from "@/components/post/category-picker";
import { SearchForm } from "@/components/post/search-form";
import { OshiFilter } from "@/components/ranking/oshi-filter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";
import { LIMITS, type CategoryId, type OshiPointId } from "@/lib/constants";
import { searchCandidates, type Candidate } from "@/lib/dummy-candidates";

export function PostForm() {
  const [artist, setArtist] = useState("");
  const [song, setSong] = useState("");
  const [remaining, setRemaining] = useState<number>(LIMITS.searchesPerUserPerDay);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [url, setUrl] = useState("");
  const [comment, setComment] = useState("");
  const [category, setCategory] = useState<CategoryId | null>(null);
  const [oshiPoints, setOshiPoints] = useState<OshiPointId[]>([]);
  const [posted, setPosted] = useState(false);

  const hasVideo = selectedId !== null || url.trim() !== "";
  const missing = [
    hasVideo ? null : "動画",
    category ? null : "「これを聞くと何が出る？」",
    oshiPoints.length > 0 ? null : "「これのどこ推し？」",
  ].filter((item) => item !== null);

  if (posted) {
    return (
      <div className="space-y-4">
        <p className="font-medium">投稿した（モックなので、実際には保存していない）。</p>
        <Link href="/" className="inline-flex min-h-11 items-center underline">
          番付を見る
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <h2 className="text-lg font-bold">動画を探す</h2>
        <SearchForm
          artist={artist}
          song={song}
          remaining={remaining}
          onArtistChange={setArtist}
          onSongChange={setSong}
          onSearch={() => {
            setRemaining((value) => value - 1);
            setCandidates(searchCandidates());
            setSelectedId(null);
          }}
        />
        {candidates.length > 0 ? <CandidateList candidates={candidates} selectedId={selectedId} onSelect={setSelectedId} /> : null}
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold">URLを貼って投稿する</h2>
        <p className="text-sm text-foreground/75">探せる回数は減らない。タイトルは YouTube の動画タイトルをそのまま使う。</p>
        <label htmlFor="url" className={UI_STYLES.formLabel}>
          YouTube の URL（任意）
        </label>
        <Input id="url" value={url} onChange={(event) => setUrl(event.target.value)} className={cn(UI_STYLES.textInput, "h-11")} />
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-bold">曲のことを教える</h2>
        <div className="space-y-2">
          <p className="text-sm font-medium">これを聞くと何が出る？（1つ）</p>
          <CategoryPicker value={category} onChange={setCategory} />
        </div>
        <div className="space-y-2">
          <p className="text-sm font-medium">これのどこ推し？（1つ以上）</p>
          <OshiFilter value={oshiPoints} onChange={setOshiPoints} label="これのどこ推し？" />
        </div>
        <div className="space-y-1">
          <label htmlFor="comment" className={UI_STYLES.formLabel}>
            推し文（任意・{LIMITS.oshiCommentMaxLength}文字まで）
          </label>
          <Input
            id="comment"
            value={comment}
            maxLength={LIMITS.oshiCommentMaxLength}
            onChange={(event) => setComment(event.target.value)}
            className={cn(UI_STYLES.textInput, "h-11")}
          />
          <p className={cn(UI_STYLES.counter, "tabular-nums")}>
            {comment.length} / {LIMITS.oshiCommentMaxLength}
          </p>
        </div>
      </section>

      <div className="space-y-2">
        <Button className={cn(UI_STYLES.submitButton, "min-h-11 px-6")} disabled={missing.length > 0} onClick={() => setPosted(true)}>
          この曲を投稿する
        </Button>
        {missing.length > 0 ? <p className="text-sm text-foreground/75">あと選ぶもの：{missing.join("、")}</p> : null}
      </div>
    </div>
  );
}
