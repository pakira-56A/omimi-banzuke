"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { usePlayer } from "@/components/player/player-provider";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { CATEGORIES, LISTEN, MOCK_LOGIN_USER, MOCK_SONG_SECONDS, OSHI_POINTS, type CategoryId, type ListenOrderId, type ListenTargetId, type OshiPointId } from "@/lib/constants";
import { DEFAULT_LISTEN_FILTER, pickListenSongs, type ListenFilter } from "@/lib/listen-filter";
import type { Song } from "@/lib/songs";
import { UI_STYLES } from "@/lib/ui-styles";
import { formatDuration } from "@/lib/utils";

function RadioGroup<T extends string>({ name, options, value, onChange }: {
  name: string;
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <label key={option.id} className={UI_STYLES.selectCheckbox}>
          <input type="radio" name={name} checked={value === option.id} onChange={() => onChange(option.id)} className={UI_STYLES.checkbox} />
          {option.label}
        </label>
      ))}
    </div>
  );
}

export function ListenDialog({ songs }: { songs: Song[] }) {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<ListenFilter>(DEFAULT_LISTEN_FILTER);
  const { start } = usePlayer();

  // 画面描画中は乱数を使えんので、曲数は投稿順で数える（順番で数は変わらん）
  const count = pickListenSongs(songs, { ...filter, order: "posted" }, MOCK_LOGIN_USER).length;
  const update = (patch: Partial<ListenFilter>) => setFilter((prev) => ({ ...prev, ...patch }));

  function handlePlay() {
    // 絞り込んだ曲を、選んだ再生順で小窓のプレイヤーに渡して再生を始める
    start(pickListenSongs(songs, filter, MOCK_LOGIN_USER));
    setOpen(false);
  }

  return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger render={<Button className={`${UI_STYLES.primaryButton} ${UI_STYLES.listenTrigger}`} />}>
          <Play aria-hidden fill="currentColor" /> {LISTEN.buttonLabel}
        </DialogTrigger>
        <DialogContent>
          <DialogHeader className={UI_STYLES.listenHeader}>
            <DialogTitle className={UI_STYLES.listenTitle}>{LISTEN.title}</DialogTitle>
            <DialogDescription>{LISTEN.description}</DialogDescription>
          </DialogHeader>

          <div>
            <p className={UI_STYLES.listenGroupTitle}>{LISTEN.categoryLabel}</p>
            <ToggleGroup multiple variant="outline" value={filter.categories} onValueChange={(next) => update({ categories: next as CategoryId[] })} aria-label={LISTEN.categoryLabel} className="flex-wrap">
              {CATEGORIES.map((category) => (
                <ToggleGroupItem key={category.id} value={category.id} className={UI_STYLES.selectButton}>
                  {category.emoji} {category.label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>

          <div>
            <p className={UI_STYLES.listenGroupTitle}>{LISTEN.oshiLabel}</p>
            <ToggleGroup multiple variant="outline" value={filter.oshiPoints} onValueChange={(next) => update({ oshiPoints: next as OshiPointId[] })} aria-label={LISTEN.oshiLabel} className="flex-wrap">
              {OSHI_POINTS.map((point) => (
                <ToggleGroupItem key={point.id} value={point.id} className={UI_STYLES.selectButton}>
                  {point.label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>

          <div>
            <p className={UI_STYLES.listenGroupTitle}>{LISTEN.excludeLabel}</p>
            <div className="flex flex-wrap gap-2">
              <label className={UI_STYLES.selectCheckbox}>
                <input type="checkbox" checked={filter.excludeMine} onChange={(e) => update({ excludeMine: e.target.checked })} className={UI_STYLES.checkbox} />
                {LISTEN.excludeMine}
              </label>
              <label className={UI_STYLES.selectCheckbox}>
                <input type="checkbox" checked={filter.excludeFavorites} onChange={(e) => update({ excludeFavorites: e.target.checked })} className={UI_STYLES.checkbox} />
                {LISTEN.excludeFavorites}
              </label>
            </div>
          </div>

          <div>
            <p className={UI_STYLES.listenGroupTitle}>{LISTEN.orderLabel}</p>
            <RadioGroup<ListenOrderId> name="listen-order" options={LISTEN.orders} value={filter.order} onChange={(order) => update({ order })} />
          </div>

          <div>
            <p className={UI_STYLES.listenGroupTitle}>{LISTEN.targetLabel}</p>
            <RadioGroup<ListenTargetId> name="listen-target" options={LISTEN.targets} value={filter.target} onChange={(target) => update({ target })} />
          </div>

          <DialogFooter className="items-center justify-center bg-transparent sm:justify-center">
            <Button className={`${UI_STYLES.primaryButton} ${UI_STYLES.listenPlay}`} disabled={count === 0} onClick={handlePlay}>
              <Play aria-hidden fill="currentColor" /> <span className="font-bold sm:text-base">{count}曲（{formatDuration(count * MOCK_SONG_SECONDS)}）{LISTEN.submitLabel}</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
  );
}
