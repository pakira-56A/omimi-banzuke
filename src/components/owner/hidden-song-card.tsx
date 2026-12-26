"use client";

import { SongComment } from "@/components/common/song-comment";
import { useState } from "react";
import { toast } from "sonner";

import { deleteHiddenSongAction, restoreSongAction } from "@/app/owner/actions";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { Button } from "@/components/ui/button";
import { CATEGORIES, DELETE_POST, OWNER_PAGE } from "@/lib/constants";
import { orFailure, type SaveResult } from "@/lib/post-result";
import type { Song } from "@/lib/songs";
import { UI_STYLES } from "@/lib/ui-styles";

// 隠れた投稿1件（曲名・ひとこと・投稿者と、戻す・完全に消すボタン）。動画は YouTube で開いて確かめる
export function HiddenSongCard({ song }: { song: Song }) {
  const [saving, setSaving] = useState(false);

  async function run(action: (songId: string) => Promise<SaveResult>, done: string): Promise<boolean> {
    setSaving(true);
    const result = await orFailure(action(song.id));
    setSaving(false);
    if (result.status === "error") toast.error(result.message);
    else toast.success(done);
    return result.status === "done";
  }

  return (
    <section className={UI_STYLES.detailCard}>
      <h2 className={UI_STYLES.deleteTarget}>{song.title}</h2>
      <p className={UI_STYLES.byline}>
        {CATEGORIES.find((category) => category.id === song.category)?.label}・{song.postedBy}
      </p>
      {song.comment && <SongComment text={song.comment} className={UI_STYLES.detailComment} />}
      <a href={`https://www.youtube.com/watch?v=${song.videoId}`} target="_blank" rel="noopener noreferrer" className={UI_STYLES.ownPageLink}>
        {OWNER_PAGE.openVideo}
      </a>
      <div className={UI_STYLES.songActions}>
        <Button type="button" variant="outline" disabled={saving} onClick={() => run(restoreSongAction, OWNER_PAGE.restored)}>
          {OWNER_PAGE.restore}
        </Button>
        <ConfirmDialog
          trigger={<Button type="button" disabled={saving} className={UI_STYLES.dangerButton} />}
          triggerContent={OWNER_PAGE.remove}
          title={OWNER_PAGE.confirmRemove}
          align="center"
          description={
            <span className={UI_STYLES.deleteTarget}>
              <span className={UI_STYLES.deleteTitle}>{song.title}</span>
              <span className={UI_STYLES.deleteWarning}>{DELETE_POST.irreversible}</span>
            </span>
          }
          cancel={DELETE_POST.cancel}
          confirm={OWNER_PAGE.remove}
          pending={DELETE_POST.deleting}
          onConfirm={() => run(deleteHiddenSongAction, OWNER_PAGE.removed)}
        />
      </div>
    </section>
  );
}
