import { Pause, Play, SkipBack, SkipForward, type LucideIcon } from "lucide-react";
import { ChatCenteredIcon } from "@phosphor-icons/react/ssr";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { PLAYER, X_SHARE_LABEL } from "@/lib/constants";
import type { Song } from "@/lib/songs";
import { UI_STYLES } from "@/lib/ui-styles";
import { buildXShareUrl } from "@/lib/x-share";

// 前へ・再生/停止・次へ の1つ（深緑の塗りつぶしアイコン）
function ControlButton({ label, icon: Icon, onClick }: { label: string; icon: LucideIcon; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className={`${UI_STYLES.miniPlayerButton} ${UI_STYLES.miniPlayerButtonCompact}`}>
      <Icon className="size-5" fill="currentColor" aria-hidden />
    </button>
  );
}

type Props = {
  playing: boolean;
  onPrev: () => void;
  onToggle: () => void;
  onNext: () => void;
};

// 小窓の操作ボタンの行（前へ・再生/停止・次へ）。プレーヤーの横の細い列に収まるよう、小さいボタンで並べる
export function PlayerControls({ playing, onPrev, onToggle, onNext }: Props) {
  return (
    <div className="flex items-center justify-center gap-1">
      <ControlButton label={PLAYER.prev} icon={SkipBack} onClick={onPrev} />
      <ControlButton label={playing ? PLAYER.pause : PLAYER.play} icon={playing ? Pause : Play} onClick={onToggle} />
      <ControlButton label={PLAYER.next} icon={SkipForward} onClick={onNext} />
    </div>
  );
}

// 拡大表示だけに出す行。左端に「投稿を見る」、右端に X シェア、そのあいだに children（音量）を置く
export function PlayerLinks({ current, children }: { current: Song; children: ReactNode }) {
  return (
    <div className="relative flex min-h-10 items-center px-12">
      {/* 再生中の投稿（曲のページ）へ移る。アイコンはフッターの「投稿」と同じ。
          すぐ上が YouTube のプレーヤーなので、吹き出しは下に出す（プレーヤーの上に重ねない） */}
      <Link href={`/songs/${current.id}`} aria-label={PLAYER.openPost} data-tip-below className={UI_STYLES.miniPlayerOpenPost}>
        {/* ふだんは線だけ、ホバー・フォーカスで塗りつぶし */}
        <ChatCenteredIcon weight="regular" className="size-5 group-hover:hidden group-focus-visible:hidden" aria-hidden />
        <ChatCenteredIcon weight="fill" className="hidden size-5 group-hover:block group-focus-visible:block" aria-hidden />
      </Link>
      {children}
      <a
        href={buildXShareUrl(current.title, current.id)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={X_SHARE_LABEL}
        className={UI_STYLES.miniPlayerShare}
      >
        <Image src="/x-logo-black.png" alt="" width={14} height={14} />
      </a>
    </div>
  );
}
