"use client";

import { ListMagnifyingGlassIcon } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { searchVideosAction } from "@/app/post/actions";
import { ModalHeader } from "@/components/common/modal-parts";
import { CandidateList } from "@/components/post/candidate-list";
import { SearchForm } from "@/components/post/search-form";
import { shownPosted, shownResult } from "@/components/post/video-source";
import { VideoPreview } from "@/components/post/video-preview";
import { VideoSourceSection } from "@/components/post/video-source-section";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { POST_FORM } from "@/lib/constants";
import { orFailure, type PostedSong, type SearchResult } from "@/lib/post-result";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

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

// 探した言葉に当てはまる投稿済みの曲へのリンク（YouTube の候補とは別に出す）。
// withOtherHint は、YouTube の候補が無いときの「ほかの曲を探すなら」の案内を出すか
function PostedSongs({ songs, withOtherHint }: { songs: PostedSong[]; withOtherHint: boolean }) {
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
      {withOtherHint ? <p className="text-sm text-foreground/75">{POST_FORM.searchPostedOther}</p> : null}
    </div>
  );
}

// 「YouTubeで探して投稿するなら」の枠（キーワード検索と、候補の一覧のモーダル、選んだ動画）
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
  // 見つかった動画の一覧のモーダルを開いているか（閉じても、検索し直さずに開き直せる）
  const [listOpen, setListOpen] = useState(false);
  // モーダルの中で選んでいる動画（「決定」を押すまでは、投稿する動画にしない）
  const [pendingId, setPendingId] = useState<string | null>(null);
  const openList = () => {
    setPendingId(selectedId);
    setListOpen(true);
  };
  // 何回目の検索か（× で消したあとに届いた、前の検索の結果を出さないため）
  const runRef = useRef(0);
  const result = shownResult(latest, searching);
  const candidates = result?.status === "found" ? result.candidates : [];
  const posted = shownPosted(result);

  const search = async () => {
    onSelectedIdChange(null);
    setSearching(true);
    const run = ++runRef.current;
    const next: SearchResult = await orFailure(searchVideosAction(keyword));
    // 残りの回数は、探している間に × で消されていても合わせる（回数は使っているため）
    if (next.status === "usedUp") onRemainingChange(0);
    if ("remaining" in next && next.remaining !== undefined) onRemainingChange(next.remaining);
    // 探している間に × で消されたら、結果は出さない
    if (run !== runRef.current) return;
    setSearching(false);
    setLatest(next);
    // 候補が見つかったら、一覧のモーダルを開く
    setPendingId(null);
    setListOpen(next.status === "found" && next.candidates.length > 0);
    if (next.status === "error") toast.error(next.message);
  };

  // 入力欄の ×：入力・検索結果・選んだ動画を消して、最初の状態に戻す（残りの回数は変えない）
  const clear = () => {
    onKeywordChange("");
    onSelectedIdChange(null);
    runRef.current += 1;
    setSearching(false);
    setLatest(null);
    setListOpen(false);
  };

  const selected = candidates.find((candidate) => candidate.id === selectedId);
  const hiddenNote =
    result?.status === "found" && result.hiddenCount > 0 ? <p className="text-center text-sm text-foreground/75">{POST_FORM.searchHidden}</p> : null;

  return (
    <VideoSourceSection heading={POST_FORM.searchHeading} hasVideo={hasVideo} locked={locked}>
      <SearchForm
        keyword={keyword}
        remaining={remaining}
        searching={searching}
        notFound={result?.status === "found" && candidates.length === 0}
        onKeywordChange={onKeywordChange}
        onSearch={search}
        onClear={clear}
        beforeSearch={
          candidates.length > 0 ? (
            <Button variant="outline" className={cn(UI_STYLES.secondaryButton, UI_STYLES.primaryButtonSize)} onClick={openList}>
              <ListMagnifyingGlassIcon aria-hidden />
              {POST_FORM.candidatesOpen}
            </Button>
          ) : null
        }
      />
      {posted.length > 0 ? <PostedSongs songs={posted} withOtherHint={candidates.length === 0} /> : null}
      {candidates.length > 0 ? (
        <>
          {selected ? <VideoPreview videoId={selected.id} title={selected.title} /> : null}
          {/* 選ぶ用のモーダルなので、外側のタップでは閉じない。一覧が長いときはモーダルの中で縦にスクロールする */}
          <Dialog open={listOpen} onOpenChange={setListOpen}>
            <DialogContent className={UI_STYLES.candidateDialog}>
              <ModalHeader title={POST_FORM.candidatesHeading} />
              <div className={UI_STYLES.candidateScroll}>
                {hiddenNote}
                <CandidateList
                  candidates={candidates}
                  selectedId={pendingId}
                  onSelect={setPendingId}
                />
              </div>
              {/* 1つでも選んでいる間だけ、下に「決定」を出す。押すと、その動画に決めてモーダルを閉じる */}
              {pendingId ? (
                <Button
                  className={cn(UI_STYLES.primaryButton, UI_STYLES.primaryButtonSize, "w-full")}
                  onClick={() => {
                    onSelectedIdChange(pendingId);
                    setListOpen(false);
                  }}
                >
                  {POST_FORM.candidateDecide}
                </Button>
              ) : null}
            </DialogContent>
          </Dialog>
        </>
      ) : (
        hiddenNote
      )}
    </VideoSourceSection>
  );
}
