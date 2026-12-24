"use client";

import { useState } from "react";
import { GearIcon } from "@phosphor-icons/react/ssr";
import { ModalActionFooter, ModalHeader } from "@/components/common/modal-parts";
import { ProfileForm } from "@/components/mypage/profile-form";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { LIMITS, PROFILE_EDIT } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

export type Profile = { name: string; iconUrl: string | null };

// 歯車ボタン→プロフィール編集モーダル。保存したら onSave で親に渡す（モックなので保存先は画面の state だけ）
export function ProfileEditDialog({ profile, onSave }: { profile: Profile; onSave: (profile: Profile) => void }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(profile);
  const draftName = draft.name.trim(); // 保存する名前。文字数の表示と判定も、これで数える

  function handleOpenChange(next: boolean) {
    if (next) setDraft(profile); // 開くたびに今の値から編集を始める
    setOpen(next);
  }

  function handleIconChange(file: File) {
    setDraft((prev) => ({ ...prev, iconUrl: URL.createObjectURL(file) }));
  }

  function handleSave() {
    onSave({ ...draft, name: draftName || profile.name });
    setOpen(false);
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
          nameLength={draftName.length}
          iconUrl={draft.iconUrl}
          onNameChange={(name) => setDraft((prev) => ({ ...prev, name }))}
          onIconChange={handleIconChange}
        />
        <ModalActionFooter disabled={draftName.length > LIMITS.userNameMaxLength} onClick={handleSave}>
          <span className="font-bold sm:text-base">{PROFILE_EDIT.save}</span>
        </ModalActionFooter>
      </DialogContent>
    </Dialog>
  );
}
