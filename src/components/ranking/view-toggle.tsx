"use client";

import { HOME_VIEWS, HOME_VIEW_LABEL, type HomeViewId, type HomeViewVariant } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

// 中毒者数順／投稿一覧の切り替えUI。中毒者数順を選んでいる間だけ hot（紫）の見た目。ホバーでは押す先のボタンの地だけ変える
export function ViewToggle({
  view,
  variant,
  onChange,
  hot,
}: {
  view: HomeViewId;
  variant: HomeViewVariant;
  onChange: (view: HomeViewId) => void;
  hot: boolean;
}) {
  return (
    <div className={hot ? UI_STYLES.viewToggleHot : UI_STYLES.viewToggle} role="group" aria-label={HOME_VIEW_LABEL}>
      {HOME_VIEWS.map((item) => {
        const isPopular = item.id === "popular";
        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={view === item.id}
            onClick={() => onChange(item.id)}
            className={`${hot ? UI_STYLES.viewToggleButtonHot : UI_STYLES.viewToggleButton}${isPopular ? ` ${UI_STYLES.viewTogglePopularHover}` : ` ${UI_STYLES.viewTogglePostedHover}`}`}
          >
            {item.label[variant]}
          </button>
        );
      })}
    </div>
  );
}
