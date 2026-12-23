import { Volume2, VolumeX } from "lucide-react";
import { GaugeSlider } from "@/components/player/gauge-slider";
import { PLAYER } from "@/lib/constants";

// 音量のアイコン・スライダー・数値（0〜100）
export function VolumeControl({
  volume,
  onChange,
  className,
}: {
  volume: number;
  onChange: (volume: number) => void;
  className: string;
}) {
  const VolumeIcon = volume === 0 ? VolumeX : Volume2;
  return (
    <div className={`flex items-center gap-2 text-green-900 ${className}`}>
      <VolumeIcon className="size-5 shrink-0 sm:size-4" strokeWidth={1.5} aria-hidden />
      <GaugeSlider max={100} value={volume} percent={volume} label={PLAYER.volume} onChange={onChange} className="flex-1" />
      <span
        className="w-8 shrink-0 text-right text-sm font-bold tabular-nums sm:text-xs"
        aria-hidden
      >
        {volume}
      </span>
    </div>
  );
}
