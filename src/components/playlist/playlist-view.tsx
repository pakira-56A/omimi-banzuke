"use client";

import { usePlayer } from "@/components/player/player-provider";
import { PlaylistRow } from "@/components/playlist/playlist-row";
import { ListenDialog } from "@/components/ranking/listen-dialog";
import { MOCK_SONG_SECONDS, PLAYLIST } from "@/lib/constants";
import { DEFAULT_LISTEN_FILTER } from "@/lib/listen-filter";
import type { Song } from "@/lib/songs";
import { UI_STYLES } from "@/lib/ui-styles";
import { formatDuration } from "@/lib/utils";

// 再生リストの中身。小窓のプレイヤーの並びを、再生順のまま一覧にする（シャッフルした順もそのまま）。
// 見出しは「N件（合計の再生時間）の再生リスト」（空なら「再生リスト」）。そのすぐ下に「条件を見る・変える」ボタン。押すと、並びを作った絞り込みの条件が選ばれた状態で絞り込みモーダルが開き、確認も変更もそこでする。
// 条件が不明（一覧の曲を押して並びが替わった）なら、モーダルは初期値で開く。
// 空のときは「再生リストはまだ空やで」と「絞り込んで作る」ボタン。押すと、その場で絞り込みモーダルが初期値の条件で開く（「一覧で見る」「再生」で、この画面に一覧が出る）。
// allSongs は、絞り込みモーダルが絞り込む元の曲（全投稿）。届くまでは「条件を見る・変える」「絞り込んで作る」を出さない。
// 1曲は小さいカード（左に小さいサムネイル、右に曲名など）。サムネイルを押すと、並びは変えずにその曲から流す。小窓に出ている曲のカードには「再生中」などのバッジが付く
export function PlaylistView({ allSongs }: { allSongs?: Song[] }) {
  const { queue, condition } = usePlayer();
  if (queue.length === 0) {
    return (
      <>
        <h1 className={UI_STYLES.pageTitleCenter}>{PLAYLIST.title}</h1>
        <div className="py-8 text-center">
          <p className={UI_STYLES.emptyMessage}>{PLAYLIST.empty}</p>
          {allSongs && (
            <div className={UI_STYLES.playlistCreate}>
              <ListenDialog songs={allSongs} current={DEFAULT_LISTEN_FILTER} create />
            </div>
          )}
        </div>
      </>
    );
  }

  return (
    <>
      <h1 className={UI_STYLES.pageTitleCenter}>{PLAYLIST.titleWithCount(queue.length, formatDuration(queue.length * MOCK_SONG_SECONDS))}</h1>
      {allSongs && (
        <div className={UI_STYLES.playlistCondition}>
          <ListenDialog songs={allSongs} poster={condition?.poster} current={condition?.filter ?? null} />
        </div>
      )}
      <ol className={UI_STYLES.playlistList}>
        {queue.map((song, index) => (
          <li key={song.id}>
            <PlaylistRow queue={queue} index={index} />
          </li>
        ))}
      </ol>
    </>
  );
}
