import { ListMusic, SkipBack, SkipForward } from "lucide-react";
import { ChatCenteredIcon } from "@phosphor-icons/react/ssr";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { PLAYER, PLAYLIST, X_SHARE_LABEL } from "@/lib/constants";
import type { Song } from "@/lib/songs";
import { UI_STYLES } from "@/lib/ui-styles";
import { buildXShareUrl } from "@/lib/x-share";

// 再生位置の行。ゲージ（children）の左に「前へ」、右に「次へ」を置く。
// 再生／停止のボタンは置かない（YouTube のプレーヤーの中のボタンを使う）。
// 前（次）の曲が無いときは、そのボタンをグレーアウトして押せなくする
export function SeekRow({
  canPrev,
  canNext,
  onPrev,
  onNext,
  children,
}: {
  canPrev: boolean;
  canNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  children: ReactNode;
}) {
  const button = `${UI_STYLES.miniPlayerButton} ${UI_STYLES.miniPlayerButtonCompact} shrink-0`;
  return (
    <div className="flex items-center gap-1">
      <button type="button" aria-label={PLAYER.prev} data-tip-below="mobile" disabled={!canPrev} onClick={onPrev} className={button}>
        <SkipBack className="size-5" fill="currentColor" aria-hidden />
      </button>
      <div className="min-w-0 flex-1">{children}</div>
      <button type="button" aria-label={PLAYER.next} data-tip-below="mobile" disabled={!canNext} onClick={onNext} className={button}>
        <SkipForward className="size-5" fill="currentColor" aria-hidden />
      </button>
    </div>
  );
}

// 再生リストの画面へ移るボタン（今の並びを一覧で見る）。拡大表示の音量の行と、スマホの縮小表示の曲名の行で、同じ見た目で出す
// （「投稿を見る」と同じ、白地の丸に深緑のアイコン。ホバーで深緑の地・白いアイコン）
// compact：スマホの縮小表示の曲名の行に置くとき。拡大表示の終了ボタンと同じ 28px に小さくする
export function PlaylistLink({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      href={PLAYLIST.path}
      aria-label={PLAYER.openPlaylist}
      className={compact ? `${UI_STYLES.miniPlayerOpenPost} size-7!` : UI_STYLES.miniPlayerOpenPost}
    >
      <ListMusic className={compact ? "size-4" : "size-5"} aria-hidden />
    </Link>
  );
}

// 拡大表示だけに出す行。左に children（音量）、その右に「再生リスト」・X シェア・「投稿を見る」を置く。
// 「再生リスト」は、再生リストの画面に居る間は出さない（showPlaylist）
export function PlayerLinks({ current, showPlaylist, children }: { current: Song; showPlaylist: boolean; children: ReactNode }) {
  return (
    <div className="flex min-h-10 items-center gap-2">
      {children}
      {showPlaylist && <PlaylistLink />}
      <a
        href={buildXShareUrl(current)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={X_SHARE_LABEL}
        className={UI_STYLES.miniPlayerShare}
      >
        <Image src="/x-logo-black.png" alt="" width={14} height={14} className="group-hover:hidden" />
        <Image src="/x-logo-white.png" alt="" width={14} height={14} className="hidden group-hover:block" />
      </a>
      {/* 再生中の投稿（曲のページ）へ移る。アイコンはフッターの「投稿」と同じ */}
      <Link href={`/songs/${current.id}`} aria-label={PLAYER.openPost} className={UI_STYLES.miniPlayerOpenPost}>
        {/* ふだんは線だけ、ホバー・フォーカスで塗りつぶし */}
        <ChatCenteredIcon weight="regular" className="size-5 group-hover:hidden group-focus-visible:hidden" aria-hidden />
        <ChatCenteredIcon weight="fill" className="hidden size-5 group-hover:block group-focus-visible:block" aria-hidden />
      </Link>
    </div>
  );
}
