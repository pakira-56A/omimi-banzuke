"use client";

import { useState } from "react";
import { OshiFilter } from "@/components/ranking/oshi-filter";
import { RankingList } from "@/components/ranking/ranking-list";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UI_STYLES } from "@/lib/ui-styles";
import { CATEGORIES, type OshiPointId } from "@/lib/constants";
import { rankSongs } from "@/lib/ranking";
import type { Song } from "@/lib/songs";

export function RankingBoard({ songs }: { songs: Song[] }) {
  const [oshiPoints, setOshiPoints] = useState<OshiPointId[]>([]);

  return (
    <Tabs defaultValue={CATEGORIES[0].id} className="gap-4">
      <TabsList className="w-full">
        {CATEGORIES.map((category) => (
          <TabsTrigger key={category.id} value={category.id} className={UI_STYLES.tabTrigger}>
            {category.emoji} {category.label}
          </TabsTrigger>
        ))}
      </TabsList>

      <OshiFilter value={oshiPoints} onChange={setOshiPoints} />

      {/* 再生は未実装。モックではボタンだけ置く */}
      <div className="flex flex-wrap gap-2">
        <Button className={UI_STYLES.primaryButton}>ここに出てる曲を流す</Button>
        <Button variant="outline" className={UI_STYLES.secondaryButton}>全曲シャッフル</Button>
      </div>

      {CATEGORIES.map((category) => (
        <TabsContent key={category.id} value={category.id}>
          <RankingList songs={rankSongs(songs, category.id, oshiPoints)} />
        </TabsContent>
      ))}
    </Tabs>
  );
}
