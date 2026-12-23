import { UI_STYLES } from "@/lib/ui-styles";

export function RequiredMark() {
  return (
    <span className={UI_STYLES.requiredMark} aria-label="必須">
      ＊
    </span>
  );
}
