"use client";

import { ListMagnifyingGlassIcon } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { searchVideosAction } from "@/app/post/actions";
import { ModalHeader } from "@/components/common/modal-parts";
import { VideoChannel } from "@/components/common/video-meta";
import { CandidateList } from "@/components/post/candidate-list";
import { SearchForm } from "@/components/post/search-form";
import { shownPosted, shownResult } from "@/components/post/video-source";
import { VideoPreview, VideoThumb } from "@/components/post/video-preview";
import { FavoriteButton } from "@/components/ranking/favorite-button";
import {
  FavoriteProvider,
  useFavorite,
} from "@/components/ranking/favorite-provider";
import { VideoSourceSection } from "@/components/post/video-source-section";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { POST_FORM } from "@/lib/constants";
import {
  isOutdated,
  orFailure,
  type PostedSong,
  type SearchResult,
} from "@/lib/post-result";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

type Props = {
  // 今日の残りの回数。未ログインなら null
  remaining: number | null;
  onRemainingChange: (value: number) => void;
  // 未ログインで「探す」を押したとき（探さずに、ログインへ進む）
  onLogin: () => void;
  // 画面が古い版のままで、探せなかったとき
  onOutdated: () => void;
  keyword: string;
  onKeywordChange: (value: string) => void;
  selectedId: string | null;
  onSelectedIdChange: (id: string | null) => void;
  hasVideo: boolean;
  locked: boolean;
};

// 探した言葉に当てはまる投稿済みの曲（YouTube の候補とは別に出す）。枠のどこを押しても曲のページへ移る。
// リンクの中にボタンは入れられないので、曲名のリンクを枠いっぱいに広げて、ハートだけ手前に重ねる。
// withOtherHint は、YouTube の候補が無いときの「ほかの曲を探すなら」の案内を出すか
// ハートの上に、押す前から出しておく吹き出し。お気に入りに入れたら消す
function FavoriteBubble() {
  const { isFavorite } = useFavorite();
  if (isFavorite) return null;
  return (
    <span className={cn(UI_STYLES.bubble, UI_STYLES.postedFavoriteBubble)}>
      {POST_FORM.postedFavoriteBubble}
    </span>
  );
}

function PostedSongs({
  songs,
  withOtherHint,
}: {
  songs: PostedSong[];
  withOtherHint: boolean;
}) {
  return (
    <div role="status" className="space-y-3 pt-4">
      <ul className="space-y-3">
        {songs.map((song) => (
          <li
            key={song.id}
            data-tip={POST_FORM.postedCardTip}
            className={UI_STYLES.postedCard}
          >
            <div className={UI_STYLES.thumbCenterRow}>
              <VideoThumb videoId={song.videoId} />
              <div className={UI_STYLES.postedSide}>
                {/* 枠いっぱいに広げた曲名のリンクより手前に出して、ハートを押せるようにする */}
                <div className="relative z-10" data-no-tip>
                  <FavoriteProvider
                    song={{
                      id: song.id,
                      isFavorite: song.isFavorite,
                      favoriteCount: 0,
                    }}
                  >
                    <FavoriteBubble />
                    <FavoriteButton className={UI_STYLES.favoriteButton} />
                  </FavoriteProvider>
                </div>
                <span className={UI_STYLES.postedBadge}>
                  {POST_FORM.postedBadge}
                </span>
              </div>
            </div>
            <p className="break-words">
              <Link
                href={`/songs/${song.id}`}
                className={UI_STYLES.postedCardLink}
              >
                {song.title}
              </Link>
            </p>
            {song.channel ? <VideoChannel channel={song.channel} /> : null}
          </li>
        ))}
      </ul>
      {withOtherHint ? (
        <p className="text-sm text-foreground/75">
          {POST_FORM.searchPostedOther}
        </p>
      ) : null}
    </div>
  );
}

// 候補のモーダルを選ばずに閉じたあとの案内（1行目だけ中央。URL の欄はスマホ幅で下・タブレット幅から右にあるので、指の向きを変える）
function NotChosenGuide() {
  return (
    <div className="space-y-1 text-sm text-foreground/75">
      <p className="text-center">{POST_FORM.candidatesNotChosen}</p>
      <ul className="list-disc space-y-1 pl-5">
        <li>{POST_FORM.candidatesNotChosenReopen}</li>
        <li>
          {POST_FORM.candidatesNotChosenUrl}
          <span className="min-[600px]:hidden">👇</span>
          <span className="hidden min-[600px]:inline">👉</span>
          {POST_FORM.candidatesNotChosenUrlTail}
        </li>
      </ul>
    </div>
  );
}

export function SearchSection({
  remaining,
  onRemainingChange,
  onLogin,
  onOutdated,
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
    if ("remaining" in next && next.remaining !== undefined)
      onRemainingChange(next.remaining);
    if (isOutdated(next)) onOutdated();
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
    result?.status === "found" && result.hiddenCount > 0 ? (
      <p className={UI_STYLES.searchHiddenNote}>{POST_FORM.searchHidden}</p>
    ) : null;

  return (
    <VideoSourceSection
      heading={POST_FORM.searchHeading}
      hasVideo={hasVideo}
      locked={locked}
    >
      <SearchForm
        keyword={keyword}
        remaining={remaining}
        searching={searching}
        notFound={result?.status === "found" && candidates.length === 0}
        onKeywordChange={onKeywordChange}
        onSearch={remaining === null ? onLogin : search}
        onClear={clear}
        beforeSearch={
          candidates.length > 0 ? (
            <Button
              variant="outline"
              className={cn(
                UI_STYLES.secondaryButton,
                UI_STYLES.primaryButtonSize,
              )}
              onClick={openList}
            >
              <ListMagnifyingGlassIcon aria-hidden />
              {POST_FORM.candidatesOpen}
            </Button>
          ) : null
        }
      />
      {/* 候補があるときは、投稿済みカードはモーダルの中だけに出す。フォームの下に出すのは、候補が1件も無いときだけ */}
      {posted.length > 0 && candidates.length === 0 ? <PostedSongs songs={posted} withOtherHint /> : null}
      {/* 候補のモーダルを選ばずに閉じたあとは、次の操作を文で案内する */}
      {candidates.length > 0 && !selected && !listOpen ? <NotChosenGuide /> : null}
      {candidates.length > 0 ? (
        <>
          {selected ? (
            <VideoPreview
              videoId={selected.id}
              title={selected.title}
              channel={selected.channel}
              viewCount={selected.viewCount}
            />
          ) : null}
          {/* 選ぶ用のモーダルなので、外側のタップでは閉じない。一覧が長いときはモーダルの中で縦にスクロールする */}
          <Dialog open={listOpen} onOpenChange={setListOpen}>
            <DialogContent
              className={UI_STYLES.candidateDialog}
              closeClassName={UI_STYLES.dialogCloseInvert}
              closeTip={POST_FORM.candidatesClose}
            >
              <div className={UI_STYLES.candidateScroll}>
                {/* 選ぶ前に「もう投稿されてる」と気づけるよう、投稿済みの曲はモーダルの題より上に出す（題も一緒にスクロールする） */}
                {posted.length > 0 ? (
                  <PostedSongs songs={posted} withOtherHint={false} />
                ) : null}
                <ModalHeader title={POST_FORM.candidatesHeading} />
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
                  className={cn(
                    UI_STYLES.primaryButton,
                    UI_STYLES.primaryButtonSize,
                    "w-full",
                  )}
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
