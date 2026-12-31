"use client";

import { useState, type ReactNode } from "react";
import { CategoryIcon } from "@/components/common/category-icon";
import { CategoryName } from "@/components/common/category-name";
import { ChoiceOption } from "@/components/common/choice-option";
import { ListenDialog, type ListenPoster } from "@/components/ranking/listen-dialog";
import { OshiFilter } from "@/components/ranking/oshi-filter";
import { RankingList } from "@/components/ranking/ranking-list";
import { ViewToggle } from "@/components/ranking/view-toggle";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";
import { CATEGORIES, CATEGORY_FONTS, LISTEN, RANKING_TEXT, type CategoryId, type HomeViewId, type ListenTargetId, type OshiPointId } from "@/lib/constants";
import { rankSongs, sortByNewest, withoutSensitive } from "@/lib/ranking";
import type { RowVariant, Song } from "@/lib/songs";

// 絞り込みモーダルを開いたときの「対象」の初期値（画面ごと。無い画面は全投稿。投稿者のページは「<名前>の投稿」）
const LISTEN_TARGET_BY_VARIANT: Partial<Record<RowVariant, ListenTargetId>> = { favorites: "favorites", mine: "mine" };

// listenSongs は、絞り込みモーダルが絞り込む元の曲（全投稿）。渡さなければ、この画面の一覧（songs）を元にする
// poster は、投稿者のページの投稿者。渡すと、モーダルの対象に「<名前>の投稿」が出て、開いたときに選ばれる
// initialTab は、最初に開く部門のタブ（投稿した直後のマイページで、投稿した部門を開く）
export function RankingBoard({ songs, listenSongs = songs, poster, variant = "ranking", actions, initialTab }: { songs: Song[]; listenSongs?: Song[]; poster?: ListenPoster; variant?: RowVariant; actions?: ReactNode; initialTab?: CategoryId }) {
  const [oshiPoints, setOshiPoints] = useState<OshiPointId[]>([]);
  const [view, setView] = useState<HomeViewId>("posted");
  const [tab, setTab] = useState<CategoryId>(initialTab ?? CATEGORIES[0].id);
  // 前に開いたマイページは、タブの選択を覚えたまま裏に残っている（cacheComponents）。投稿した直後に戻ってきたときは、
  // 覚えていたタブでなく投稿した部門を開く（initialTab が変わったときだけ合わせ直す。自分で切り替えたタブは上書きしない）
  const [appliedInitialTab, setAppliedInitialTab] = useState(initialTab);
  if (initialTab !== appliedInitialTab) {
    setAppliedInitialTab(initialTab);
    if (initialTab) setTab(initialTab);
  }
  // 部門のタブを1回でも切り替えたか（切り替えるまでは、絞り込みモーダルの部門を未選択＝すべてにする）
  const [tabChanged, setTabChanged] = useState(false);
  // ホームだけの「センシティブを除く」。入れている間は、印の付いた曲を一覧から外す（保存しないので、開き直すと外れる）
  const [excludeSensitive, setExcludeSensitive] = useState(false);
  const isHome = variant === "ranking";
  const listed = isHome && excludeSensitive ? withoutSensitive(songs) : songs;
  const hasToggle = variant === "ranking" || variant === "mine" || variant === "user";
  const listHot = hasToggle && view === "popular";
  const listFor = (categoryId: CategoryId) => {
    const ranked = rankSongs(listed, categoryId, oshiPoints);
    return hasToggle && view === "posted" ? sortByNewest(ranked) : ranked;
  };

  return (
    <Tabs
      value={tab}
      onValueChange={(value: CategoryId) => {
        setTab(value);
        setTabChanged(true);
      }}
      className="gap-4"
    >
      <div className={UI_STYLES.listenTriggerRow}>
        <ListenDialog
          songs={listenSongs}
          categories={tabChanged ? [tab] : []}
          oshiPoints={oshiPoints}
          order={hasToggle ? (view === "popular" ? "popular" : "newest") : undefined}
          target={poster ? LISTEN.userTarget.id : (LISTEN_TARGET_BY_VARIANT[variant] ?? "all")}
          poster={poster}
          excludeSensitive={isHome ? excludeSensitive : undefined}
        />
        {actions}
      </div>

      {hasToggle && <ViewToggle view={view} variant={variant} onChange={setView} hot={listHot} />}

      <TabsList className={UI_STYLES.tabList}>
        {CATEGORIES.map((category) => (
          <TabsTrigger key={category.id} value={category.id} className={UI_STYLES.tabTrigger}>
            <span className="whitespace-nowrap"><CategoryIcon id={category.id} /><CategoryName category={category} className="ml-0.5" /></span>
            {variant !== "ranking" && (
              <span className={UI_STYLES.tabCount}>{rankSongs(listed, category.id, oshiPoints).length}</span>
            )}
          </TabsTrigger>
        ))}
      </TabsList>

      {CATEGORIES.map((category) => (
        <TabsContent key={category.id} value={category.id} className={listHot ? UI_STYLES.recordBoxHot : UI_STYLES.recordBox}>
          <div className={cn(UI_STYLES.oshiFilterBox, CATEGORY_FONTS[category.id].className)}>
            <p className={UI_STYLES.listenGroupTitle}>{RANKING_TEXT.oshiFilterLabel}</p>
            <OshiFilter value={oshiPoints} onChange={setOshiPoints} />
            {isHome && (
              <div className={UI_STYLES.sensitiveFilter}>
                <ChoiceOption type="checkbox" checked={excludeSensitive} onChange={setExcludeSensitive}>
                  {RANKING_TEXT.excludeSensitive}
                </ChoiceOption>
              </div>
            )}
          </div>
          <RankingList songs={listFor(category.id)} variant={variant} showRank={listHot} />
        </TabsContent>
      ))}
    </Tabs>
  );
}
