"use client";

import Image from "next/image";
import { PencilSimpleIcon, UserCircleIcon } from "@phosphor-icons/react/ssr";
import { CharCounter } from "@/components/common/char-counter";
import { Input } from "@/components/ui/input";
import { LIMITS, PROFILE_EDIT } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

// ユーザーアイコン（ファイル選択→画面内プレビュー）とユーザー名の入力欄。保存は親が行う
export function ProfileForm({
  name,
  nameLength,
  iconUrl,
  onNameChange,
  onIconChange,
}: {
  name: string;
  nameLength: number; // 保存するときの文字数（前後の空白を除く）
  iconUrl: string | null;
  onNameChange: (name: string) => void;
  onIconChange: (file: File) => void;
}) {
  return (
    <div className="flex flex-col items-center gap-4">
      <label className="relative cursor-pointer">
        <div className={UI_STYLES.profileIconPreview}>
          {iconUrl ? (
            // ブラウザ内の blob URL なので next/image の最適化は使わない
            <Image src={iconUrl} alt="" width={80} height={80} unoptimized className="size-full object-cover" />
          ) : (
            <UserCircleIcon weight="fill" className="size-16" aria-hidden />
          )}
        </div>
        <span className="absolute -top-1 -right-1 flex size-7 items-center justify-center rounded-full border-2 border-green-900 bg-white text-green-900">
          <PencilSimpleIcon weight="fill" className="size-4" aria-hidden />
        </span>
        <input
          type="file"
          accept="image/*"
          aria-label={PROFILE_EDIT.iconLabel}
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onIconChange(file);
          }}
        />
      </label>
      <div className="w-full space-y-1">
        <Input
          value={name}
          aria-label={PROFILE_EDIT.nameLabel}
          onChange={(e) => onNameChange(e.target.value)}
          className="h-10 text-center font-bold text-green-900"
        />
        <CharCounter count={nameLength} max={LIMITS.userNameMaxLength} className="text-right text-xs text-green-900" />
      </div>
    </div>
  );
}
