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
  iconUrl,
  disabled,
  onNameChange,
  onIconChange,
}: {
  name: string;
  iconUrl: string | null;
  disabled: boolean;
  onNameChange: (name: string) => void;
  onIconChange: (file: File) => void;
}) {
  return (
    <div className="flex flex-col items-center gap-4">
      <label className="relative cursor-pointer">
        <div className={UI_STYLES.profileIconPreview}>
          {iconUrl ? (
            // 縮めた画像の data URL か Google の画像URLなので next/image の最適化は使わない
            <Image src={iconUrl} alt="" width={80} height={80} unoptimized referrerPolicy="no-referrer" className="size-full object-cover" />
          ) : (
            <UserCircleIcon weight="fill" className="size-16" aria-hidden />
          )}
        </div>
        <span className="absolute -top-1 -right-1 flex size-7 items-center justify-center rounded-full border-2 border-green-900 bg-white text-green-900">
          <PencilSimpleIcon weight="fill" className="size-4" aria-hidden />
        </span>
        <input
          type="file"
          disabled={disabled}
          accept="image/*"
          aria-label={PROFILE_EDIT.iconLabel}
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onIconChange(file);
            e.target.value = ""; // 同じファイルをもう一度選んでも反応させる
          }}
        />
      </label>
      <CharCounter count={name.length} max={LIMITS.userNameMaxLength}>
        <Input
          value={name}
          disabled={disabled}
          aria-label={PROFILE_EDIT.nameLabel}
          onChange={(e) => onNameChange(e.target.value)}
          className="px-1.5 text-center font-bold text-green-900"
        />
      </CharCounter>
    </div>
  );
}
