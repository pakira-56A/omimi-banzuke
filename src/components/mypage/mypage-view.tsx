"use client";

import { useState } from "react";
import { ProfileEditDialog, type Profile } from "@/components/mypage/profile-edit-dialog";
import { XShareButton } from "@/components/ranking/x-share-button";
import { RankingBoard } from "@/components/ranking/ranking-board";
import { USER_PAGE } from "@/lib/constants";
import type { Song } from "@/lib/songs";
import type { UserProfile } from "@/lib/user-profile";
import { buildUserShareUrl } from "@/lib/x-share";
import { UI_STYLES } from "@/lib/ui-styles";

// マイページ本体。allSongs は、絞り込みモーダルが絞り込む元の全投稿。viewer はログイン中の本人（DB の値）で、見出し・⚙️ の初期値・X シェアに使う。プロフィールの編集結果は画面の state だけ（永続化なし）
export function MyPageView({ viewer, songs, allSongs }: { viewer: UserProfile; songs: Song[]; allSongs: Song[] }) {
  const [profile, setProfile] = useState<Profile>({ name: viewer.name, iconUrl: viewer.iconUrl });
  return (
    <>
      {/* 名前は画面の真ん中。長くてボタンに当たるときは、左の空きを使い、それでも入らなければ折り返す */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1">
        <h1 className={`col-start-2 text-balance wrap-anywhere ${UI_STYLES.pageTitleCenter}`}>{profile.name}</h1>
        <div className="flex items-center gap-1 justify-self-end">
          <XShareButton
            href={buildUserShareUrl(profile.name, viewer.id)}
            label={USER_PAGE.shareLabel}
          />
          <ProfileEditDialog profile={profile} onSave={setProfile} />
        </div>
      </div>
      <RankingBoard songs={songs} listenSongs={allSongs} variant="mine" />
    </>
  );
}
