"use client";

import { useState } from "react";
import { ListenDialog } from "@/components/ranking/listen-dialog";
import { OshiFilter } from "@/components/ranking/oshi-filter";
import { RankingList } from "@/components/ranking/ranking-list";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UI_STYLES } from "@/lib/ui-styles";
import { CATEGORIES, type OshiPointId } from "@/lib/constants";
import { rankSongs } from "@/lib/ranking";
import type { Song } from "@/lib/songs";

export function RankingBoard({ songs }: { songs: Song[] }) {
  const [oshiPoints, setOshiPoints] = useState<OshiPointId[]>([]);

  return (
    <Tabs defaultValue={CATEGORIES[0].id} className="gap-4">
      <TabsList className={UI_STYLES.tabList}>
        {CATEGORIES.map((category) => (
          <TabsTrigger key={category.id} value={category.id} className={UI_STYLES.tabTrigger}>
            {category.emoji} {category.label}
          </TabsTrigger>
        ))}
      </TabsList>

      <OshiFilter value={oshiPoints} onChange={setOshiPoints} />

      <div className="flex flex-wrap items-center gap-2">
        <ListenDialog songs={songs} />
      </div>

      {CATEGORIES.map((category) => (
        <TabsContent key={category.id} value={category.id} className={UI_STYLES.recordBox}>
          <RankingList songs={rankSongs(songs, category.id, oshiPoints)} />
        </TabsContent>
      ))}
    </Tabs>
  );
}
