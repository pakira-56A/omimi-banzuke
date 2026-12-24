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

// categories・oshiPoints は、開いた画面で今選んでいる部門と中毒ポイント（空なら未選択＝すべて）。
// order は、切替UIで選んでいる並び（人気順／新着順）。切替UIが無い画面では渡さない（前に選んだ再生順のまま）
// showTarget・showExcludeMine・showExcludeFavorites は、その欄・チェックを出すか。一覧そのものが対象を決めている画面では出さない
export function ListenDialog({ songs, categories, oshiPoints, order, showTarget, showExcludeMine, showExcludeFavorites }: {
  songs: Song[];
  categories: CategoryId[];
  oshiPoints: OshiPointId[];
  order?: ListenOrderId;
  showTarget: boolean;
  showExcludeMine: boolean;
  showExcludeFavorites: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [selected, setFilter] = useState<ListenFilter>(DEFAULT_LISTEN_FILTER);
  const { start } = usePlayer();

  // 出していない欄・チェックは、選んでいない扱い（対象は全投稿、除外は無し）にする
  const filter: ListenFilter = {
    ...selected,
    target: showTarget ? selected.target : "all",
    excludeMine: showExcludeMine && selected.excludeMine,
    excludeFavorites: showExcludeFavorites && selected.excludeFavorites,
  };

  // 画面描画中は乱数を使えんので、曲数は新着順で数える（順番で数は変わらん）
  const count = pickListenSongs(songs, { ...filter, order: "newest" }, MOCK_LOGIN_USER).length;
  const update = (patch: Partial<ListenFilter>) => setFilter((prev) => ({ ...prev, ...patch }));

  // 開くたびに、部門・中毒ポイント・再生順を画面の今の状態で入れ直す（対象と除外は前のまま。画面側は変えない）
  function handleOpenChange(next: boolean) {
    if (next) update({ categories, oshiPoints, ...(order ? { order } : {}) });
    setOpen(next);
  }

  // 対象と同じものを除外すると0曲になるので、片方を選んだらもう片方を外す
  // （対象「お気に入り」と除外「お気に入り」、対象「自分の投稿」と除外「自分が投稿した曲」）
  function handleTargetChange(target: ListenTargetId) {
    update({ target, ...(target === "favorites" ? { excludeFavorites: false } : {}), ...(target === "mine" ? { excludeMine: false } : {}) });
  }

  function handleExcludeMineChange(excludeMine: boolean) {
    update(excludeMine && filter.target === "mine" ? { excludeMine, target: "all" } : { excludeMine });
  }

  function handleExcludeFavoritesChange(excludeFavorites: boolean) {
    update(excludeFavorites && filter.target === "favorites" ? { excludeFavorites, target: "all" } : { excludeFavorites });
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
          <ModalHeader title={LISTEN.title} />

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

          {showTarget && (
            <ListenGroup title={LISTEN.targetLabel}>
              <RadioGroup<ListenTargetId> name="listen-target" options={LISTEN.targets} value={filter.target} onChange={handleTargetChange} />
            </ListenGroup>
          )}

          {(showExcludeMine || showExcludeFavorites) && (
            <ListenGroup title={LISTEN.excludeLabel}>
              <div className="flex flex-wrap gap-2">
                {showExcludeMine && (
                  <ChoiceOption type="checkbox" checked={filter.excludeMine} onChange={handleExcludeMineChange}>
                    {LISTEN.excludeMine}
                  </ChoiceOption>
                )}
                {showExcludeFavorites && (
                  <ChoiceOption type="checkbox" checked={filter.excludeFavorites} onChange={handleExcludeFavoritesChange}>
                    {LISTEN.excludeFavorites}
                  </ChoiceOption>
                )}
              </div>
            </ListenGroup>
          )}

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
