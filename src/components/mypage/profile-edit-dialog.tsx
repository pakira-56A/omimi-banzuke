"use client";

import { useState, useTransition } from "react";
import { GearIcon } from "@phosphor-icons/react/ssr";
import { toast } from "sonner";
import { saveProfileAction } from "@/app/mypage/actions";
import { ModalActionFooter, ModalHeader } from "@/components/common/modal-parts";
import { ProfileForm } from "@/components/mypage/profile-form";
import { shrinkIcon } from "@/components/mypage/shrink-icon";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { LIMITS, PROFILE_EDIT, PROFILE_ERRORS } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

type Profile = { name: string; iconUrl: string | null };

// 歯車ボタン→プロフィール編集モーダル。保存できなかったら、メッセージを出して、入力した内容を残したまま開いておく
export function ProfileEditDialog({ profile }: { profile: Profile }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(profile);
  const [saving, startSaving] = useTransition();
  const [shrinking, setShrinking] = useState(false);
  // 保存中・画像を縮めている間は、入力も閉じるのも止める（途中で変えた内容が消えたり、やめた画像が後から入ったりしないように）
  const busy = saving || shrinking;
  // 欄には上限より多く入らないが、Google から来た長い名前は、入った状態で開く。短くするまで保存させない
  const nameTooLong = draft.name.length > LIMITS.userNameMaxLength;
  // 名前もアイコンも開いたときのままなら、保存させない（何も変わらない保存で、1分の回数を使わせない）
  const unchanged = draft.name === profile.name && draft.iconUrl === profile.iconUrl;

  function handleOpenChange(next: boolean) {
    if (busy) return;
    if (next) setDraft(profile); // 開くたびに今の値から編集を始める
    setOpen(next);
  }

  async function handleIconChange(file: File) {
    setShrinking(true);
    try {
      const iconUrl = await shrinkIcon(file);
      setDraft((prev) => ({ ...prev, iconUrl }));
    } catch {
      toast.error(PROFILE_ERRORS.iconInvalid);
    } finally {
      setShrinking(false);
    }
  }

  function handleSave() {
    // アイコンは、選び直したときだけ送る
    const icon = draft.iconUrl !== profile.iconUrl ? (draft.iconUrl ?? undefined) : undefined;
    startSaving(async () => {
      // 通信が切れてサーバーまで届かなかったときも、失敗として受け取る
      const result = await saveProfileAction({ name: draft.name, icon }).catch(
        () => ({ status: "error", message: PROFILE_ERRORS.failed }) as const,
      );
      if (result.status === "error") {
        toast.error(result.message);
        return;
      }
      toast.success(PROFILE_EDIT.saved);
      // 閉じるのを、見出しの描き直しとそろえる（先に閉じると、描き直しが終わるまで歯車を押しても開かない）
      startSaving(() => setOpen(false));
    });
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button variant="outline" aria-label={PROFILE_EDIT.button} className={UI_STYLES.gearButton} />}>
        <GearIcon weight="fill" className="size-6 sm:size-7" aria-hidden />
      </DialogTrigger>
      <DialogContent className="mypage-cyan">
        <ModalHeader title={PROFILE_EDIT.title} />
        <ProfileForm
          name={draft.name}
          iconUrl={draft.iconUrl}
          disabled={busy}
          onNameChange={(name) => setDraft((prev) => ({ ...prev, name }))}
          onIconChange={handleIconChange}
        />
        <ModalActionFooter disabled={unchanged || nameTooLong || busy} onClick={handleSave}>
          <span className="font-bold sm:text-base">{PROFILE_EDIT.save}</span>
        </ModalActionFooter>
      </DialogContent>
    </Dialog>
  );
}
