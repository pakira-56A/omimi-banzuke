"use client";

import { FlagIcon } from "@phosphor-icons/react/ssr";
import { toast } from "sonner";

import { reportSongAction } from "@/app/songs/[id]/actions";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { REPORT } from "@/lib/constants";
import { orFailure } from "@/lib/post-result";
import { UI_STYLES } from "@/lib/ui-styles";

// 通報ボタン（赤い旗の線のアイコンだけ。少し透かす）。押すと、通報の説明つきの確認モーダルを出す。ログインなしでも押せる
export function ReportButton({ songId }: { songId: string }) {
  async function handleReport(): Promise<boolean> {
    const result = await orFailure(reportSongAction(songId));
    if (result.status === "error") toast.error(result.message);
    else toast.success(REPORT.done);
    return result.status === "done";
  }

  return (
    <ConfirmDialog
      trigger={<button type="button" aria-label={REPORT.label} className={UI_STYLES.reportButton} />}
      triggerContent={<FlagIcon className="size-5" aria-hidden />}
      title={REPORT.confirm}
      description={REPORT.lead}
      cancel={REPORT.cancel}
      confirm={REPORT.submit}
      pending={REPORT.sending}
      confirmLeft
      onConfirm={handleReport}
    />
  );
}
