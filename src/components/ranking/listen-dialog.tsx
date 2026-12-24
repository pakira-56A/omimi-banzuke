"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { ChoiceOption } from "@/components/common/choice-option";
import { ModalActionFooter, ModalHeader } from "@/components/common/modal-parts";
import { MultiToggleGroup } from "@/components/common/multi-toggle-group";
import { usePlayer } from "@/components/player/player-provider";
import { ListenGroup, RadioGroup } from "@/components/ranking/listen-options";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { CATEGORIES, LISTEN, MOCK_LOGIN_USER, MOCK_SONG_SECONDS, OSHI_POINTS, type CategoryId, type ListenOrderId, type ListenTargetId, type OshiPointId } from "@/lib/constants";
import { DEFAULT_LISTEN_FILTER, pickListenSongs, type ListenFilter } from "@/lib/listen-filter";
import type { Song } from "@/lib/songs";
import { UI_STYLES } from "@/lib/ui-styles";
import { formatDuration } from "@/lib/utils";

// categories・oshiPoints は、開いた画面で今選んでいる部門と推しポイント（空なら未選択＝すべて）
export function ListenDialog({ songs, categories, oshiPoints }: { songs: Song[]; categories: CategoryId[]; oshiPoints: OshiPointId[] }) {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<ListenFilter>(DEFAULT_LISTEN_FILTER);
  const { start } = usePlayer();

  // 画面描画中は乱数を使えんので、曲数は投稿順で数える（順番で数は変わらん）
  const count = pickListenSongs(songs, { ...filter, order: "posted" }, MOCK_LOGIN_USER).length;
  const update = (patch: Partial<ListenFilter>) => setFilter((prev) => ({ ...prev, ...patch }));

  // 開くたびに、部門と推しポイントを画面の今の状態で入れ直す（対象・除外・再生順は前のまま。画面側は変えない）
  function handleOpenChange(next: boolean) {
    if (next) update({ categories, oshiPoints });
    setOpen(next);
  }

  function handlePlay() {
    // 絞り込んだ曲を、選んだ再生順で小窓のプレイヤーに渡して再生を始める
    start(pickListenSongs(songs, filter, MOCK_LOGIN_USER));
    setOpen(false);
  }

  return (
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogTrigger render={<Button className={`${UI_STYLES.primaryButton} ${UI_STYLES.listenTrigger}`} />}>
          <Play aria-hidden fill="currentColor" /> {LISTEN.buttonLabel}
        </DialogTrigger>
        <DialogContent>
          <ModalHeader title={LISTEN.title} description={LISTEN.description} />

          <ListenGroup title={LISTEN.categoryLabel}>
            <MultiToggleGroup
              label={LISTEN.categoryLabel}
              options={CATEGORIES}
              value={filter.categories}
              onChange={(categories) => update({ categories })}
              itemClassName={UI_STYLES.selectButton}
              renderLabel={(category) => <>{category.emoji} {category.label}</>}
            />
          </ListenGroup>

          <ListenGroup title={LISTEN.oshiLabel}>
            <MultiToggleGroup
              label={LISTEN.oshiLabel}
              options={OSHI_POINTS}
              value={filter.oshiPoints}
              onChange={(oshiPoints) => update({ oshiPoints })}
              itemClassName={UI_STYLES.selectButton}
            />
          </ListenGroup>

          <ListenGroup title={LISTEN.targetLabel}>
            <RadioGroup<ListenTargetId> name="listen-target" options={LISTEN.targets} value={filter.target} onChange={(target) => update({ target })} />
          </ListenGroup>

          <ListenGroup title={LISTEN.excludeLabel}>
            <div className="flex flex-wrap gap-2">
              <ChoiceOption type="checkbox" checked={filter.excludeMine} onChange={(excludeMine) => update({ excludeMine })}>
                {LISTEN.excludeMine}
              </ChoiceOption>
              <ChoiceOption type="checkbox" checked={filter.excludeFavorites} onChange={(excludeFavorites) => update({ excludeFavorites })}>
                {LISTEN.excludeFavorites}
              </ChoiceOption>
            </div>
          </ListenGroup>

          <ListenGroup title={LISTEN.orderLabel}>
            <RadioGroup<ListenOrderId> name="listen-order" options={LISTEN.orders} value={filter.order} onChange={(order) => update({ order })} />
          </ListenGroup>

          <ModalActionFooter disabled={count === 0} onClick={handlePlay}>
            <Play aria-hidden fill="currentColor" /> <span className="font-bold sm:text-base">{count}曲（{formatDuration(count * MOCK_SONG_SECONDS)}）{LISTEN.submitLabel}</span>
          </ModalActionFooter>
        </DialogContent>
      </Dialog>
  );
}
