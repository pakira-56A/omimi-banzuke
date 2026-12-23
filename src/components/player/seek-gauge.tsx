"use client";

import { useEffect, useState } from "react";
import { GaugeSlider } from "@/components/player/gauge-slider";
import { MOCK_SONG_SECONDS, PLAYER } from "@/lib/constants";
import { formatDuration } from "@/lib/utils";

// 再生位置のゲージと残り時間。モック：再生中は1秒ごとに進む。本実装で YouTube の再生位置に差し替える。
export function SeekGauge({ playing }: { playing: boolean }) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(
      () => setSeconds((prev) => Math.min(prev + 1, MOCK_SONG_SECONDS)),
      1000,
    );
    return () => clearInterval(timer);
  }, [playing]);
  return (
    <div className="flex items-center gap-1">
      <GaugeSlider
        max={MOCK_SONG_SECONDS}
        value={seconds}
        percent={(seconds / MOCK_SONG_SECONDS) * 100}
        label={PLAYER.seek}
        onChange={setSeconds}
        className="min-w-0 flex-1"
      />
      <p
        className="shrink-0 text-sm font-bold text-green-900 tabular-nums sm:text-xs"
        aria-hidden
      >
        -{formatDuration(MOCK_SONG_SECONDS - seconds)}
      </p>
    </div>
  );
}
