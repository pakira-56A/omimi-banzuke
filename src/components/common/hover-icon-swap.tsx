import type { Icon } from "@phosphor-icons/react";
import { UI_STYLES } from "@/lib/ui-styles";

// ホバー前後でアイコンを切り替える（親に group を付けておく）。weight は両方 fill か、before だけ regular
export function HoverIconSwap({
  before: Before,
  after: After,
  beforeWeight = "fill",
}: {
  before: Icon;
  after: Icon;
  beforeWeight?: "fill" | "regular";
}) {
  return (
    <>
      <Before
        weight={beforeWeight}
        className={UI_STYLES.iconBeforeHover}
        aria-hidden
      />
      <After
        weight="fill"
        className={UI_STYLES.iconAfterHover}
        aria-hidden
      />
    </>
  );
}
