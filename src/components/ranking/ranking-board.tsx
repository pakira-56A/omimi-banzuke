"use client";

import { useState, type ReactNode } from "react";
import { ListenDialog } from "@/components/ranking/listen-dialog";
import { OshiFilter } from "@/components/ranking/oshi-filter";
import { RankingList } from "@/components/ranking/ranking-list";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UI_STYLES } from "@/lib/ui-styles";
import { CATEGORIES, HOME_VIEWS, type HomeViewId, type OshiPointId } from "@/lib/constants";
import { rankSongs, sortByNewest } from "@/lib/ranking";
import type { RowVariant, Song } from "@/lib/songs";

export function RankingBoard({ songs, variant = "ranking", actions }: { songs: Song[]; variant?: RowVariant; actions?: ReactNode }) {
  const [oshiPoints, setOshiPoints] = useState<OshiPointId[]>([]);
  const [view, setView] = useState<HomeViewId>("posted")
  const [popularHover, setPopularHover] = useState(false);
  const hasToggle = variant === "ranking" || variant === "mine";
  const listHot = hasToggle && view === "popular";
  const hot = listHot || (hasToggle && popularHover);
  const listFor = (categoryId: (typeof CATEGORIES)[number]["id"]) => {
    const ranked = rankSongs(songs, categoryId, oshiPoints);
    return hasToggle && view === "posted" ? sortByNewest(ranked) : ranked;
  };

  return (
    <Tabs defaultValue={CATEGORIES[0].id} className="gap-4">
      <div className={UI_STYLES.listenTriggerRow}>
        <ListenDialog songs={songs} />
        {actions}
      </div>

      {hasToggle && (
        <div className={hot ? UI_STYLES.viewToggleHot : UI_STYLES.viewToggle} role="group" aria-label="表示の切り替え">
          {HOME_VIEWS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={view === item.id}
              onClick={() => setView(item.id)}
              onMouseEnter={item.id === "popular" ? () => setPopularHover(true) : undefined}
              onMouseLeave={item.id === "popular" ? () => setPopularHover(false) : undefined}
              onFocus={item.id === "popular" ? () => setPopularHover(true) : undefined}
              onBlur={item.id === "popular" ? () => setPopularHover(false) : undefined}
              className={hot ? UI_STYLES.viewToggleButtonHot : UI_STYLES.viewToggleButton}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      <TabsList className={UI_STYLES.tabList}>
        {CATEGORIES.map((category) => (
          <TabsTrigger key={category.id} value={category.id} className={UI_STYLES.tabTrigger}>
            <span className="whitespace-nowrap">{category.emoji}<span className="ml-0.5">{category.label}</span></span>
            {variant !== "ranking" && (
              <span className={UI_STYLES.tabCount}>{rankSongs(songs, category.id, oshiPoints).length}</span>
            )}
          </TabsTrigger>
        ))}
      </TabsList>

      {CATEGORIES.map((category) => (
        <TabsContent key={category.id} value={category.id} className={listHot ? UI_STYLES.recordBoxHot : UI_STYLES.recordBox}>
          <div className="mb-3">
            <OshiFilter value={oshiPoints} onChange={setOshiPoints} />
          </div>
          <RankingList songs={listFor(category.id)} variant={variant} showRank={!hasToggle || view === "popular"} />
        </TabsContent>
      ))}
    </Tabs>
  );
}
