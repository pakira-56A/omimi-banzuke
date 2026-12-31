"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ListMusic, Play, SlidersHorizontal } from "lucide-react";
import { CategoryIcon } from "@/components/common/category-icon";
import { CategoryName } from "@/components/common/category-name";
import { ModalActionFooter, ModalHeader } from "@/components/common/modal-parts";
import { MultiToggleGroup } from "@/components/common/multi-toggle-group";
import { useLoginState } from "@/components/layout/login-state";
import { usePlayer } from "@/components/player/player-provider";
import { ListenGroup, RadioGroup, SegmentToggle } from "@/components/ranking/listen-options";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { CATEGORIES, LISTEN, OSHI_POINTS, PLAYLIST, type CategoryId, type ListenOrderId, type ListenRowId, type ListenTargetId, type OshiPointId } from "@/lib/constants";
import { countListenRow, DEFAULT_LISTEN_FILTER, listenMode, pickListenSongs, withListenMode, withoutLoginRows, type ListenFilter, type ListenPoster } from "@/lib/listen-filter";
import { totalSeconds, type Song } from "@/lib/songs";
import { UI_STYLES } from "@/lib/ui-styles";
import { formatDuration } from "@/lib/utils";

// categories・oshiPoints は、開いた画面で今選んでいる部門と中毒ポイント（空なら未選択＝すべて）。
// order は、切替UIで選んでいる並び（中毒者数順／新着順）。切替UIが無い画面では渡さない（前に選んだ再生順のまま）
// target は、開いたときに「だけ」にする行（お気に入りの画面なら「お気に入り」、マイページなら「自分の投稿」。all なら、どの行も「だけ」にしない）。
// songs は絞り込む元の曲。モーダルの中身はどの画面でも同じなので、画面の一覧でなく全投稿を受け取る
// poster は、投稿者のページで開いたときだけ渡す投稿者。渡すと、「再生対象」に「<名前>の投稿」の行を足す
// current は、再生リストの画面だけが渡す、今の再生リストを作った条件（不明なら null）。渡すと、開くボタンが「条件を見る・変える」になり、
// 開くたびにこの条件をそのまま入れる（null なら、ほかの画面と同じ入れ方）。
// create は、再生リストが空の画面が渡す。開くボタンが「絞り込んで作る」（オレンジの主ボタン）になる
export function ListenDialog({ songs, categories = [], oshiPoints = [], order, target = "all", poster, current, create }: {
  songs: Song[];
  categories?: CategoryId[];
  oshiPoints?: OshiPointId[];
  order?: ListenOrderId;
  target?: ListenTargetId;
  poster?: ListenPoster;
  current?: ListenFilter | null;
  create?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<ListenFilter>(DEFAULT_LISTEN_FILTER);
  const { start, load } = usePlayer();
  const router = useRouter();
  const { userId } = useLoginState();
  const people = { viewerId: userId, posterId: poster?.id };
  // 未ログインでは「お気に入り」「自分の投稿」が無いので、その行は押せない（灰色）。「センシティブ」の行は未ログインでも押せる
  const loggedOut = userId === undefined;
  const loginOnlyRows: ListenRowId[] = loggedOut ? ["favorites", "mine"] : [];

  // 画面描画中は乱数を使えんので、曲数は新着順で数える（順番で数は変わらん）
  const picked = pickListenSongs(songs, { ...filter, order: "newest" }, people);
  const count = picked.length;
  // 「再生対象」の行。投稿者のページでは「<名前>の投稿」を足す（この行は「除く」が無く、「ふくむ｜だけ」の2つ）
  const rows: { id: ListenRowId; label: string }[] = poster ? [...LISTEN.targets, { id: LISTEN.userTarget.id, label: LISTEN.userTarget.label(poster.name) }] : [...LISTEN.targets];
  const update = (patch: Partial<ListenFilter>) => setFilter((prev) => ({ ...prev, ...patch }));

  // 開くたびに、部門・中毒ポイント・「だけ」の行・再生順を画面の今の状態で入れ直す（「除く」は、「だけ」にする行のほかは前のまま。画面側は変えない）。
  // 未ログインでは、どの行も「だけ」にせず、「お気に入り」「自分の投稿」は「ふくむ」に戻す。
  function handleOpenChange(next: boolean) {
    if (next) {
      setFilter((prev) => {
        if (current) return loggedOut ? withoutLoginRows(current) : current;
        const base = { ...prev, categories, oshiPoints, ...(order ? { order } : {}) };
        const targeted: ListenFilter = loggedOut ? { ...base, target: "all", excludeFavorites: false, excludeMine: false } : target === "all" ? { ...base, target } : withListenMode(base, target, "only");
        return targeted;
      });
    }
    setOpen(next);
  }

  function handleViewList() {
    // 絞り込んだ曲を、選んだ再生順で小窓のプレイヤーの並びに入れる（再生は始めない）。そのあと再生リストの画面へ移る
    load(pickListenSongs(songs, filter, people), { filter, poster });
    setOpen(false);
    router.push(PLAYLIST.path);
  }

  function handlePlay() {
    // 絞り込んだ曲を、選んだ再生順で小窓のプレイヤーに渡して再生を始める
    start(pickListenSongs(songs, filter, people), { filter, poster });
    setOpen(false);
  }

  return (
      <Dialog open={open} onOpenChange={handleOpenChange}>
        {create ? (
          <DialogTrigger render={<Button className={`${UI_STYLES.primaryButton} ${UI_STYLES.listenTrigger}`} />}>
            <SlidersHorizontal aria-hidden /> {PLAYLIST.create}
          </DialogTrigger>
        ) : current === undefined ? (
          <DialogTrigger render={<Button className={`${UI_STYLES.primaryButton} ${UI_STYLES.listenTrigger}`} />}>
            <Play aria-hidden fill="currentColor" /> {LISTEN.buttonLabel}
          </DialogTrigger>
        ) : (
          <DialogTrigger render={<Button className={`${UI_STYLES.primaryButton} ${UI_STYLES.listenTrigger}`} />}>
            <SlidersHorizontal aria-hidden /> {LISTEN.changeLabel}
          </DialogTrigger>
        )}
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
            <ul className={UI_STYLES.listenRows}>
              {rows.map((row) => (
                <li key={row.id} className={UI_STYLES.listenRow}>
                  <span className={UI_STYLES.listenRowLabel}>
                    {row.label}
                    {!loginOnlyRows.includes(row.id) && <span className={UI_STYLES.listenRowCount}>{LISTEN.rowCount(countListenRow(songs, filter, row.id, people))}</span>}
                  </span>
                  <SegmentToggle
                    label={row.label}
                    options={row.id === LISTEN.userTarget.id ? LISTEN.modes.filter((mode) => mode.id !== "exclude") : LISTEN.modes}
                    value={listenMode(filter, row.id)}
                    onChange={(mode) => setFilter((prev) => withListenMode(prev, row.id, mode))}
                    disabled={loginOnlyRows.includes(row.id)}
                  />
                </li>
              ))}
            </ul>
          </ListenGroup>

          <ListenGroup title={LISTEN.orderLabel}>
            <RadioGroup<ListenOrderId> name="listen-order" options={LISTEN.orders} value={filter.order} onChange={(order) => update({ order })} />
          </ListenGroup>

          <ModalActionFooter
            disabled={count === 0}
            onClick={handlePlay}
            label={LISTEN.submitAria(count)}
            summary={LISTEN.summary(count, formatDuration(totalSeconds(picked)))}
            secondary={
              <Button variant="outline" className={`${UI_STYLES.secondaryButton} ${UI_STYLES.listenPlay}`} disabled={count === 0} onClick={handleViewList} aria-label={LISTEN.viewListAria(count)}>
                <ListMusic aria-hidden /> {LISTEN.viewListLabel}
              </Button>
            }
          >
            <Play aria-hidden fill="currentColor" /> {LISTEN.submitLabel}
          </ModalActionFooter>
        </DialogContent>
      </Dialog>
  );
}
