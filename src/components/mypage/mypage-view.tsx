"use client";

import { UserPageHeading } from "@/components/common/user-page-heading";
import { ProfileEditDialog } from "@/components/mypage/profile-edit-dialog";
import { RankingBoard } from "@/components/ranking/ranking-board";
import type { CategoryId } from "@/lib/constants";
import type { Song } from "@/lib/songs";
import type { UserProfile } from "@/lib/user-profile";

// マイページ本体。allSongs は、絞り込みモーダルが絞り込む元の全投稿。viewer はログイン中の本人（DB の値）で、見出し・⚙️ の初期値・X シェアに使う。保存すると、サーバーから新しい viewer が届く
export function MyPageView({ viewer, songs, allSongs, initialTab }: { viewer: UserProfile; songs: Song[]; allSongs: Song[]; initialTab?: CategoryId }) {
  return (
    <>
      <UserPageHeading user={viewer} action={<ProfileEditDialog profile={viewer} />} />
      <RankingBoard songs={songs} listenSongs={allSongs} variant="mine" initialTab={initialTab} />
    </>
  );
}
