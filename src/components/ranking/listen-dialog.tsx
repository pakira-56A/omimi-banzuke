"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { CATEGORIES, LISTEN, MOCK_LOGIN_USER, OSHI_POINTS, type CategoryId, type ListenOrderId, type ListenTargetId, type OshiPointId } from "@/lib/constants";
import { DEFAULT_LISTEN_FILTER, pickListenSongs, type ListenFilter } from "@/lib/listen-filter";
import type { Song } from "@/lib/songs";
import { UI_STYLES } from "@/lib/ui-styles";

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
  const [playedCount, setPlayedCount] = useState<number | null>(null);

  // 画面描画中は乱数を使えんので、曲数は投稿順で数える（順番で数は変わらん）
  const count = pickListenSongs(songs, { ...filter, order: "posted" }, MOCK_LOGIN_USER).length;
  const update = (patch: Partial<ListenFilter>) => setFilter((prev) => ({ ...prev, ...patch }));

  function handlePlay() {
    // 再生は未実装（本実装で行う）。モックでは曲数を出して閉じるだけ
    setPlayedCount(count);
    setOpen(false);
  }

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger render={<Button className={UI_STYLES.primaryButton} />}>
          <Play aria-hidden /> {LISTEN.buttonLabel}
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{LISTEN.title}</DialogTitle>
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
            <p className={UI_STYLES.listenGroupTitle}>{LISTEN.targetLabel}</p>
            <RadioGroup<ListenTargetId> name="listen-target" options={LISTEN.targets} value={filter.target} onChange={(target) => update({ target })} />
          </div>

          <div>
            <p className={UI_STYLES.listenGroupTitle}>{LISTEN.orderLabel}</p>
            <RadioGroup<ListenOrderId> name="listen-order" options={LISTEN.orders} value={filter.order} onChange={(order) => update({ order })} />
          </div>

          <label className={`${UI_STYLES.selectCheckbox} w-fit`}>
            <input type="checkbox" checked={filter.excludeMine} onChange={(e) => update({ excludeMine: e.target.checked })} className={UI_STYLES.checkbox} />
            {LISTEN.excludeMine}
          </label>

          <DialogFooter className="items-center">
            {count === 0 && <p className={UI_STYLES.listenEmpty}>{LISTEN.emptyMessage}</p>}
            <Button className={UI_STYLES.primaryButton} disabled={count === 0} onClick={handlePlay}>
              {LISTEN.submitLabel}（{count}曲）
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {playedCount !== null && <p className={UI_STYLES.listenResult}>{playedCount}曲が対象になったよ（再生は準備中）</p>}
    </>
  );
}
