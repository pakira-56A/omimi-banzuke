"use client";

import { useState } from "react";
import { ProfileEditDialog, type Profile } from "@/components/mypage/profile-edit-dialog";
import { XShareButton } from "@/components/ranking/x-share-button";
import { RankingBoard } from "@/components/ranking/ranking-board";
import { MOCK_LOGIN_USER, MOCK_LOGIN_USER_ID, USER_PAGE } from "@/lib/constants";
import type { Song } from "@/lib/songs";
import { buildUserShareUrl } from "@/lib/x-share";
import { UI_STYLES } from "@/lib/ui-styles";

// マイページ本体。allSongs は、絞り込みモーダルが絞り込む元の全投稿。見出しはカレントユーザー名。プロフィールの編集結果は画面の state だけ（永続化なし）
export function MyPageView({ songs, allSongs }: { songs: Song[]; allSongs: Song[] }) {
  const [profile, setProfile] = useState<Profile>({ name: MOCK_LOGIN_USER, iconUrl: null });
  return (
    <>
      <div className="relative flex items-center justify-center px-12">
        <h1 className={UI_STYLES.pageTitleCenter}>{profile.name}</h1>
        <div className="absolute right-0 flex items-center gap-1">
          <XShareButton
            href={buildUserShareUrl(profile.name, MOCK_LOGIN_USER_ID)}
            label={USER_PAGE.shareLabel}
          />
          <ProfileEditDialog profile={profile} onSave={setProfile} />
        </div>
      </div>
      <RankingBoard songs={songs} listenSongs={allSongs} variant="mine" />
    </>
  );
}
