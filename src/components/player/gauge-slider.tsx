import type { CSSProperties } from "react";
import { UI_STYLES } from "@/lib/ui-styles";

// ゲージの「進んだ分」の割合を CSS 変数で渡す
function gaugeStyle(percent: number): CSSProperties {
  return { "--gauge-percent": `${percent}%` } as CSSProperties;
}

// 小窓のスライダー（再生位置・音量。つまみと軌道はオレンジ）
export function GaugeSlider({
  max,
  value,
  percent,
  label,
  onChange,
  disabled = false,
  className,
}: {
  max: number;
  value: number;
  percent: number; // ゲージの進んだ分（0〜100）
  label: string;
  onChange: (value: number) => void;
  disabled?: boolean;
  className: string;
}) {
  return (
    <input
      type="range"
      min={0}
      max={max}
      value={value}
      style={gaugeStyle(percent)}
      aria-label={label}
      disabled={disabled}
      onChange={(e) => onChange(Number(e.target.value))}
      className={`${UI_STYLES.miniPlayerVolume} ${className}`}
    />
  );
}
