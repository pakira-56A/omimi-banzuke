import { Pause, Play, SkipBack, SkipForward, type LucideIcon } from "lucide-react";
import Image from "next/image";
import { PLAYER, X_SHARE_LABEL } from "@/lib/constants";
import type { Song } from "@/lib/songs";
import { UI_STYLES } from "@/lib/ui-styles";
import { buildXShareUrl } from "@/lib/x-share";

// 前へ・再生/停止・次へ の1つ（白い塗りつぶしアイコン）
function ControlButton({
  label,
  icon: Icon,
  onClick,
  collapsed,
}: {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  collapsed: boolean;
}) {
  // 縮小表示のときだけ、アイコンを少し小さくする
  const iconSize = collapsed ? "size-5" : "size-6";
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={UI_STYLES.miniPlayerButton}
    >
      <Icon className={iconSize} fill="currentColor" aria-hidden />
    </button>
  );
}

type Props = {
  current: Song;
  playing: boolean;
  collapsed: boolean;
  onPrev: () => void;
  onToggle: () => void;
  onNext: () => void;
};

// 小窓の操作ボタンの行。拡大表示のときだけ、今再生中の投稿を X でシェアするボタンも出す
export function PlayerControls({ current, playing, collapsed, onPrev, onToggle, onNext }: Props) {
  return (
    <div className="relative flex items-center justify-center gap-6">
      <ControlButton label={PLAYER.prev} icon={SkipBack} onClick={onPrev} collapsed={collapsed} />
      <ControlButton
        label={playing ? PLAYER.pause : PLAYER.play}
        icon={playing ? Pause : Play}
        onClick={onToggle}
        collapsed={collapsed}
      />
      <ControlButton label={PLAYER.next} icon={SkipForward} onClick={onNext} collapsed={collapsed} />
      {!collapsed && (
        <a
          href={buildXShareUrl(current.title, current.id)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={X_SHARE_LABEL}
          className={UI_STYLES.miniPlayerShare}
        >
          <Image src="/x-logo-black.png" alt="" width={14} height={14} />
        </a>
      )}
    </div>
  );
}
