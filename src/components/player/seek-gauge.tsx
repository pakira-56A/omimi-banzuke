import { GaugeSlider } from "@/components/player/gauge-slider";
import { PLAYER } from "@/lib/constants";
import { formatDuration } from "@/lib/utils";

// 再生位置のゲージと残り時間。秒数は YouTube のプレーヤーから読んだ値を受け取る
export function SeekGauge({ position, duration, onSeek }: { position: number; duration: number; onSeek: (seconds: number) => void }) {
  // 曲の長さが分かるまで（読み込み中）は、ゲージを空にして動かせないようにする
  const known = duration > 0;
  const seconds = Math.min(position, duration);
  return (
    <div className="flex items-center gap-1">
      <GaugeSlider
        max={known ? duration : 1}
        value={seconds}
        percent={known ? (seconds / duration) * 100 : 0}
        label={PLAYER.seek}
        onChange={onSeek}
        disabled={!known}
        className="min-w-0 flex-1"
      />
      <p
        className="shrink-0 text-sm font-bold text-green-900 tabular-nums"
        aria-hidden
      >
        -{formatDuration(duration - seconds)}
      </p>
    </div>
  );
}
