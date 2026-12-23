"use client";

import { useState } from "react";
import { GearIcon } from "@phosphor-icons/react/ssr";
import { ProfileForm } from "@/components/mypage/profile-form";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { PROFILE_EDIT } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

export type Profile = { name: string; iconUrl: string | null };

// 歯車ボタン→プロフィール編集モーダル。保存したら onSave で親に渡す（モックなので保存先は画面の state だけ）
export function ProfileEditDialog({ profile, onSave }: { profile: Profile; onSave: (profile: Profile) => void }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(profile);

  function handleOpenChange(next: boolean) {
    if (next) setDraft(profile); // 開くたびに今の値から編集を始める
    setOpen(next);
  }

  function handleIconChange(file: File) {
    setDraft((prev) => ({ ...prev, iconUrl: URL.createObjectURL(file) }));
  }

  function handleSave() {
    onSave({ ...draft, name: draft.name.trim() || profile.name });
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button variant="outline" aria-label={PROFILE_EDIT.button} className={UI_STYLES.gearButton} />}>
        <GearIcon weight="fill" className="size-5 sm:size-6" aria-hidden />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader className={UI_STYLES.listenHeader}>
          <DialogTitle className={UI_STYLES.listenTitle}>{PROFILE_EDIT.title}</DialogTitle>
          <DialogDescription>{PROFILE_EDIT.description}</DialogDescription>
        </DialogHeader>
        <ProfileForm
          name={draft.name}
          iconUrl={draft.iconUrl}
          onNameChange={(name) => setDraft((prev) => ({ ...prev, name }))}
          onIconChange={handleIconChange}
        />
        <DialogFooter className="items-center justify-center bg-transparent sm:justify-center">
          <Button className={`${UI_STYLES.primaryButton} ${UI_STYLES.listenPlay}`} onClick={handleSave}>
            <span className="font-bold sm:text-base">{PROFILE_EDIT.save}</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
