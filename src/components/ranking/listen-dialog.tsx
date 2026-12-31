"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ListMusic, Play } from "lucide-react";
import { CategoryIcon } from "@/components/common/category-icon";
import { CategoryName } from "@/components/common/category-name";
import { ChoiceOption } from "@/components/common/choice-option";
import { ModalActionFooter, ModalHeader } from "@/components/common/modal-parts";
import { MultiToggleGroup } from "@/components/common/multi-toggle-group";
import { useLoginState } from "@/components/layout/login-state";
import { usePlayer } from "@/components/player/player-provider";
import { ListenGroup, RadioGroup } from "@/components/ranking/listen-options";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { CATEGORIES, LISTEN, MOCK_SONG_SECONDS, OSHI_POINTS, PLAYLIST, type CategoryId, type ListenOrderId, type ListenTargetId, type OshiPointId } from "@/lib/constants";
import { DEFAULT_LISTEN_FILTER, pickListenSongs, type ListenFilter } from "@/lib/listen-filter";
import type { Song } from "@/lib/songs";
import { UI_STYLES } from "@/lib/ui-styles";
import { formatDuration } from "@/lib/utils";

// 投稿者のページの投稿者（同じ名前の人がいるので、絞り込みは id でする）
export type ListenPoster = { id: string; name: string };

// categories・oshiPoints は、開いた画面で今選んでいる部門と中毒ポイント（空なら未選択＝すべて）。
// order は、切替UIで選んでいる並び（中毒者順／新着順）。切替UIが無い画面では渡さない（前に選んだ再生順のまま）
// target は、開いた画面に合わせた対象の初期値（お気に入りの画面なら「お気に入り」、マイページなら「自分の投稿」）。
// songs は絞り込む元の曲。モーダルの中身はどの画面でも同じなので、画面の一覧でなく全投稿を受け取る
// poster は、投稿者のページで開いたときだけ渡す投稿者。渡すと、対象に「<名前>の投稿」を足す
// excludeSensitive は、ホームの「センシティブを除く」の今の状態。ホーム以外では渡さない（除外「センシティブ」は前のまま）
export function ListenDialog({ songs, categories, oshiPoints, order, target, poster, excludeSensitive }: {
  songs: Song[];
  categories: CategoryId[];
  oshiPoints: OshiPointId[];
  order?: ListenOrderId;
  target: ListenTargetId;
  poster?: ListenPoster;
  excludeSensitive?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<ListenFilter>(DEFAULT_LISTEN_FILTER);
  const { start, load } = usePlayer();
  const router = useRouter();
  const { userId } = useLoginState();
  const people = { viewerId: userId, posterId: poster?.id };
  // 未ログインでは「お気に入り」「自分の投稿」が無いので、対象と除外のその選択肢は押せない（灰色）。除外「センシティブ」は未ログインでも押せる
  const loggedOut = userId === undefined;
  const loginOnlyTargets: ListenTargetId[] = loggedOut ? ["favorites", "mine"] : [];

  // 画面描画中は乱数を使えんので、曲数は新着順で数える（順番で数は変わらん）
  const count = pickListenSongs(songs, { ...filter, order: "newest" }, people).length;
  const targetOptions = poster ? [...LISTEN.targets, { id: LISTEN.userTarget.id, label: LISTEN.userTarget.label(poster.name) }] : LISTEN.targets;
  const update = (patch: Partial<ListenFilter>) => setFilter((prev) => ({ ...prev, ...patch }));

  // 対象と同じものを除外すると0曲になるので、対象を決めたら、ぶつかる除外を外す
  // （対象「お気に入り」と除外「お気に入り」、対象「自分の投稿」と除外「自分の投稿」、対象「センシティブ」と除外「センシティブ」）
  function targetPatch(next: ListenTargetId): Partial<ListenFilter> {
    return {
      target: next,
      ...(next === "favorites" ? { excludeFavorites: false } : {}),
      ...(next === "mine" ? { excludeMine: false } : {}),
      ...(next === "sensitive" ? { excludeSensitive: false } : {}),
    };
  }

  // 開くたびに、部門・中毒ポイント・対象・再生順を画面の今の状態で入れ直す（除外は、対象とぶつからなければ前のまま。画面側は変えない）。
  // 除外「センシティブ」は、ホームで除いているときだけ入れる（除いていない・ホーム以外では前のまま。未ログインでも消さない）
  function handleOpenChange(next: boolean) {
    if (next) update({ categories, oshiPoints, ...(order ? { order } : {}), ...(loggedOut ? { target: "all", excludeFavorites: false, excludeMine: false } : targetPatch(target)), ...(excludeSensitive ? { excludeSensitive: true } : {}) });
    setOpen(next);
  }

  // 除外を入れたとき、同じものが対象になっていたら対象を全投稿に戻す
  function handleExcludeMineChange(excludeMine: boolean) {
    update(excludeMine && filter.target === "mine" ? { excludeMine, target: "all" } : { excludeMine });
  }

  function handleExcludeFavoritesChange(excludeFavorites: boolean) {
    update(excludeFavorites && filter.target === "favorites" ? { excludeFavorites, target: "all" } : { excludeFavorites });
  }

  function handleExcludeSensitiveChange(excludeSensitive: boolean) {
    update(excludeSensitive && filter.target === "sensitive" ? { excludeSensitive, target: "all" } : { excludeSensitive });
  }

  function handleViewList() {
    // 絞り込んだ曲を、選んだ再生順で小窓のプレイヤーの並びに入れる（再生は始めない）。そのあと再生リストの画面へ移る
    load(pickListenSongs(songs, filter, people));
    setOpen(false);
    router.push(PLAYLIST.path);
  }

  function handlePlay() {
    // 絞り込んだ曲を、選んだ再生順で小窓のプレイヤーに渡して再生を始める
    start(pickListenSongs(songs, filter, people));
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
              renderLabel={(category) => <><CategoryIcon id={category.id} /> <CategoryName category={category} /></>}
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
            <RadioGroup<ListenTargetId> name="listen-target" options={targetOptions} value={filter.target} onChange={(next) => update(targetPatch(next))} disabledIds={loginOnlyTargets} />
          </ListenGroup>

          <ListenGroup title={LISTEN.excludeLabel}>
            <div className="flex flex-wrap gap-2">
              <ChoiceOption type="checkbox" checked={filter.excludeFavorites} onChange={handleExcludeFavoritesChange} disabled={loggedOut}>
                {LISTEN.excludeFavorites}
              </ChoiceOption>
              <ChoiceOption type="checkbox" checked={filter.excludeMine} onChange={handleExcludeMineChange} disabled={loggedOut}>
                {LISTEN.excludeMine}
              </ChoiceOption>
              <ChoiceOption type="checkbox" checked={filter.excludeSensitive} onChange={handleExcludeSensitiveChange}>
                {LISTEN.excludeSensitive}
              </ChoiceOption>
            </div>
          </ListenGroup>

          <ListenGroup title={LISTEN.orderLabel}>
            <RadioGroup<ListenOrderId> name="listen-order" options={LISTEN.orders} value={filter.order} onChange={(order) => update({ order })} />
          </ListenGroup>

          <ModalActionFooter
            disabled={count === 0}
            onClick={handlePlay}
            secondary={
              <Button variant="outline" className={`${UI_STYLES.secondaryButton} ${UI_STYLES.listenPlay}`} disabled={count === 0} onClick={handleViewList}>
                <ListMusic aria-hidden /> {LISTEN.viewListLabel}
              </Button>
            }
          >
            <Play aria-hidden fill="currentColor" /> <span className="font-bold sm:text-base">{count}曲（{formatDuration(count * MOCK_SONG_SECONDS)}）{LISTEN.submitLabel}</span>
          </ModalActionFooter>
        </DialogContent>
      </Dialog>
  );
}
