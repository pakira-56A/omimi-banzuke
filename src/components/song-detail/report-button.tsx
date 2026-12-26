"use client";

import { FlagIcon } from "@phosphor-icons/react/ssr";
import { useState } from "react";
import { toast } from "sonner";

import { reportSongAction } from "@/app/songs/[id]/actions";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { useIsOwner, useLoginState } from "@/components/layout/login-state";
import { LOGIN_REQUIRED_MESSAGE, REPORT } from "@/lib/constants";
import { orFailure } from "@/lib/post-result";
import { UI_STYLES } from "@/lib/ui-styles";

type Props = {
  songId: string;
  postedById: string;
  reported: boolean; // ログイン中の本人が、この投稿をもう通報しているか（サーバーで調べた値）
};

// 通報ボタン（赤い旗の線のアイコンだけ。少し透かす）。押すと、通報の説明つきの確認モーダルを出す。
// 通報できるのはログイン中の人だけ。未ログインで押したらお知らせだけ出す。自分の投稿には出さず、通報したあとは「通報済み」の文字に替える
export function ReportButton({ songId, postedById, reported }: Props) {
  const { loading, loggedIn } = useLoginState();
  const isOwner = useIsOwner(postedById);
  // この画面で通報が通った直後（サーバーの値が届く前）も「通報済み」にする
  const [justReported, setJustReported] = useState(false);

  async function handleReport(): Promise<boolean> {
    const result = await orFailure(reportSongAction(songId));
    if (result.status === "error") {
      toast.error(result.message);
      return false;
    }
    toast.success(REPORT.done);
    setJustReported(true);
    return true;
  }

  if (loading || isOwner) return null;
  const icon = <FlagIcon className="size-5" aria-hidden />;
  if (!loggedIn) {
    return (
      <button
        type="button"
        aria-label={REPORT.label}
        className={UI_STYLES.reportButton}
        // id を付けて、同じメッセージが2つ重ならないようにする
        onClick={() => toast.error(LOGIN_REQUIRED_MESSAGE, { id: LOGIN_REQUIRED_MESSAGE })}
      >
        {icon}
      </button>
    );
  }
  if (reported || justReported) return <p className={UI_STYLES.reportedNote}>{REPORT.reported}</p>;

  return (
    <ConfirmDialog
      trigger={<button type="button" aria-label={REPORT.label} className={UI_STYLES.reportButton} />}
      triggerContent={icon}
      title={REPORT.confirm}
      description={REPORT.lead}
      cancel={REPORT.cancel}
      confirm={REPORT.submit}
      pending={REPORT.sending}
      onConfirm={handleReport}
    />
  );
}
