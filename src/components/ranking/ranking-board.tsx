"use client";

import { useState, type ReactNode } from "react";
import { CategoryIcon } from "@/components/common/category-icon";
import { CategoryName } from "@/components/common/category-name";
import { ListenDialog, type ListenPoster } from "@/components/ranking/listen-dialog";
import { OshiFilter } from "@/components/ranking/oshi-filter";
import { RankingList } from "@/components/ranking/ranking-list";
import { ViewToggle } from "@/components/ranking/view-toggle";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";
import { CATEGORIES, CATEGORY_FONTS, LISTEN, RANKING_TEXT, type CategoryId, type HomeViewId, type ListenTargetId, type OshiPointId } from "@/lib/constants";
import { rankSongs, sortByNewest } from "@/lib/ranking";
import type { RowVariant, Song } from "@/lib/songs";

// 絞り込みモーダルを開いたときの「対象」の初期値（画面ごと。無い画面は全投稿。投稿者のページは「<名前>の投稿」）
const LISTEN_TARGET_BY_VARIANT: Partial<Record<RowVariant, ListenTargetId>> = { favorites: "favorites", mine: "mine" };

// listenSongs は、絞り込みモーダルが絞り込む元の曲（全投稿）。渡さなければ、この画面の一覧（songs）を元にする
// poster は、投稿者のページの投稿者。渡すと、モーダルの対象に「<名前>の投稿」が出て、開いたときに選ばれる
// isOwnUserPage は、投稿者のページを本人が開いているか。モーダルを開いている間に変わらないように、サーバーで決めて渡す
export function RankingBoard({ songs, listenSongs = songs, poster, isOwnUserPage = false, variant = "ranking", actions }: { songs: Song[]; listenSongs?: Song[]; poster?: ListenPoster; isOwnUserPage?: boolean; variant?: RowVariant; actions?: ReactNode }) {
  const [oshiPoints, setOshiPoints] = useState<OshiPointId[]>([]);
  const [view, setView] = useState<HomeViewId>("posted");
  const [tab, setTab] = useState<CategoryId>(CATEGORIES[0].id);
  // 部門のタブを1回でも切り替えたか（切り替えるまでは、絞り込みモーダルの部門を未選択＝すべてにする）
  const [tabChanged, setTabChanged] = useState(false);
  const hasToggle = variant === "ranking" || variant === "mine" || variant === "user";
  const listHot = hasToggle && view === "popular";
  const listFor = (categoryId: CategoryId) => {
    const ranked = rankSongs(songs, categoryId, oshiPoints);
    return hasToggle && view === "posted" ? sortByNewest(ranked) : ranked;
  };

  // 自分のページを /users/<自分のID> で開いたときは、「<名前>の投稿」を出さず「自分の投稿」を選んでおく（同じ曲の選択肢を2つ並べない）
  const listenPoster = isOwnUserPage ? undefined : poster;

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
          target={listenPoster ? LISTEN.userTarget.id : isOwnUserPage ? "mine" : (LISTEN_TARGET_BY_VARIANT[variant] ?? "all")}
          poster={listenPoster}
        />
        {actions}
      </div>

      {hasToggle && <ViewToggle view={view} variant={variant} onChange={setView} hot={listHot} />}

      <TabsList className={UI_STYLES.tabList}>
        {CATEGORIES.map((category) => (
          <TabsTrigger key={category.id} value={category.id} className={UI_STYLES.tabTrigger}>
            <span className="whitespace-nowrap"><CategoryIcon id={category.id} /><CategoryName category={category} className="ml-0.5" /></span>
            {variant !== "ranking" && (
              <span className={UI_STYLES.tabCount}>{rankSongs(songs, category.id, oshiPoints).length}</span>
            )}
          </TabsTrigger>
        ))}
      </TabsList>

      {CATEGORIES.map((category) => (
        <TabsContent key={category.id} value={category.id} className={listHot ? UI_STYLES.recordBoxHot : UI_STYLES.recordBox}>
          <div className={cn(UI_STYLES.oshiFilterBox, CATEGORY_FONTS[category.id].className)}>
            <p className={UI_STYLES.listenGroupTitle}>{RANKING_TEXT.oshiFilterLabel}</p>
            <OshiFilter value={oshiPoints} onChange={setOshiPoints} />
          </div>
          <RankingList songs={listFor(category.id)} variant={variant} showRank={listHot} />
        </TabsContent>
      ))}
    </Tabs>
  );
}
