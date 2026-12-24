"use client";

import { HOME_VIEWS, HOME_VIEW_LABEL, type HomeViewId, type HomeViewVariant } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

// 人気順／投稿一覧の切り替えUI。人気順にホバー・フォーカス中と人気順選択中は hot（ピンク）の見た目
export function ViewToggle({
  view,
  variant,
  onChange,
  hot,
  onPopularHover,
}: {
  view: HomeViewId;
  variant: HomeViewVariant;
  onChange: (view: HomeViewId) => void;
  hot: boolean;
  onPopularHover: (hovering: boolean) => void;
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
            onMouseEnter={isPopular ? () => onPopularHover(true) : undefined}
            onMouseLeave={isPopular ? () => onPopularHover(false) : undefined}
            onFocus={isPopular ? () => onPopularHover(true) : undefined}
            onBlur={isPopular ? () => onPopularHover(false) : undefined}
            className={`${hot ? UI_STYLES.viewToggleButtonHot : UI_STYLES.viewToggleButton}${isPopular ? "" : ` ${UI_STYLES.viewTogglePostedHover}`}`}
          >
            {item.label[variant]}
          </button>
        );
      })}
    </div>
  );
}
