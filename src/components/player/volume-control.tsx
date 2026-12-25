import { Volume2, VolumeOff } from "lucide-react";
import { GaugeSlider } from "@/components/player/gauge-slider";
import { PLAYER } from "@/lib/constants";

// 音量のアイコン（押すとミュートの切り替え）・スライダー・数値（0〜100）。
// ミュート中は 0 と見せる（覚えている音量は消さない。ゲージを動かすとミュートが解ける）
export function VolumeControl({
  volume,
  muted,
  onChange,
  onToggleMute,
  className,
}: {
  volume: number;
  muted: boolean;
  onChange: (volume: number) => void;
  onToggleMute: () => void;
  className: string;
}) {
  const shown = muted ? 0 : volume;
  const VolumeIcon = shown === 0 ? VolumeOff : Volume2;
  return (
    <div className={`flex items-center gap-1 text-green-900 ${className}`}>
      <button
        type="button"
        aria-label={muted ? PLAYER.unmute : PLAYER.mute}
        aria-pressed={muted}
        onClick={onToggleMute}
        className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full hover:bg-green-900 hover:text-white focus-visible:bg-green-900 focus-visible:text-white"
      >
        <VolumeIcon className="size-5" strokeWidth={1.5} aria-hidden />
      </button>
      <GaugeSlider max={100} value={shown} percent={shown} label={PLAYER.volume} onChange={onChange} className="min-w-0 flex-1" />
      <span className="w-8 shrink-0 text-right text-sm font-bold tabular-nums" aria-hidden>
        {shown}
      </span>
    </div>
  );
}
