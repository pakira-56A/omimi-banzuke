"use client";

import { useState, type ReactNode } from "react";
import { ListenDialog } from "@/components/ranking/listen-dialog";
import { OshiFilter } from "@/components/ranking/oshi-filter";
import { RankingList } from "@/components/ranking/ranking-list";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UI_STYLES } from "@/lib/ui-styles";
import { CATEGORIES, type OshiPointId } from "@/lib/constants";
import { rankSongs } from "@/lib/ranking";
import type { RowVariant, Song } from "@/lib/songs";

export function RankingBoard({ songs, variant = "ranking", actions }: { songs: Song[]; variant?: RowVariant; actions?: ReactNode }) {
  const [oshiPoints, setOshiPoints] = useState<OshiPointId[]>([]);

  return (
    <Tabs defaultValue={CATEGORIES[0].id} className="gap-4">
      <div className={UI_STYLES.listenTriggerRow}>
        <ListenDialog songs={songs} />
        {actions}
      </div>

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
        <TabsContent key={category.id} value={category.id} className={UI_STYLES.recordBox}>
          <div className="mb-3">
            <OshiFilter value={oshiPoints} onChange={setOshiPoints} />
          </div>
          <RankingList songs={rankSongs(songs, category.id, oshiPoints)} variant={variant} />
        </TabsContent>
      ))}
    </Tabs>
  );
}
