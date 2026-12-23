"use client";

import { useState } from "react";
import { ProfileEditDialog, type Profile } from "@/components/mypage/profile-edit-dialog";
import { RankingBoard } from "@/components/ranking/ranking-board";
import { MOCK_LOGIN_USER } from "@/lib/constants";
import type { Song } from "@/lib/songs";
import { UI_STYLES } from "@/lib/ui-styles";

// マイページ本体。見出しはカレントユーザー名。プロフィールの編集結果は画面の state だけ（永続化なし）
export function MyPageView({ songs }: { songs: Song[] }) {
  const [profile, setProfile] = useState<Profile>({ name: MOCK_LOGIN_USER, iconUrl: null });
  return (
    <>
      <div className="relative flex items-center justify-center px-12">
        <h1 className={`${UI_STYLES.pageTitle} text-center`}>{profile.name}</h1>
        <div className="absolute right-0">
          <ProfileEditDialog profile={profile} onSave={setProfile} />
        </div>
      </div>
      <RankingBoard songs={songs} variant="mine" />
    </>
  );
}
