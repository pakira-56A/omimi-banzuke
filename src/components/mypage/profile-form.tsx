"use client";

import Image from "next/image";
import { UserCircleIcon } from "@phosphor-icons/react/ssr";
import { Input } from "@/components/ui/input";
import { PROFILE_EDIT } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

// ユーザーアイコン（ファイル選択→画面内プレビュー）とユーザー名の入力欄。保存は親が行う
export function ProfileForm({
  name,
  iconUrl,
  onNameChange,
  onIconChange,
}: {
  name: string;
  iconUrl: string | null;
  onNameChange: (name: string) => void;
  onIconChange: (file: File) => void;
}) {
  return (
    <div className="space-y-4">
      <div>
        <p className={UI_STYLES.listenGroupTitle}>{PROFILE_EDIT.iconLabel}</p>
        <div className="flex items-center gap-4">
          <div className={UI_STYLES.profileIconPreview}>
            {iconUrl ? (
              // ブラウザ内の blob URL なので next/image の最適化は使わない
              <Image src={iconUrl} alt="" width={80} height={80} unoptimized className="size-full object-cover" />
            ) : (
              <UserCircleIcon weight="fill" className="size-16" aria-hidden />
            )}
          </div>
          <Input
            type="file"
            accept="image/*"
            aria-label={PROFILE_EDIT.iconLabel}
            className="h-auto min-w-0 flex-1"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onIconChange(file);
            }}
          />
        </div>
      </div>
      <label className="block">
        <span className={UI_STYLES.listenGroupTitle}>{PROFILE_EDIT.nameLabel}</span>
        <Input value={name} onChange={(e) => onNameChange(e.target.value)} className="mt-2 h-10" />
      </label>
    </div>
  );
}
