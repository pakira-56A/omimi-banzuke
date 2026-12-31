"use client";

import { useEffect, useSyncExternalStore } from "react";
import { UserPageHeading } from "@/components/common/user-page-heading";
import { ProfileEditDialog } from "@/components/mypage/profile-edit-dialog";
import { RankingBoard } from "@/components/ranking/ranking-board";
import { holdLoginHighlight, readLoginHighlight } from "@/lib/just-logged-in";
import type { CategoryId } from "@/lib/constants";
import type { Song } from "@/lib/songs";
import type { UserProfile } from "@/lib/user-profile";

// 印はほかから書き換わらないので、変化の知らせは受け取らない
const subscribeNothing = () => () => {};

// マイページ本体。allSongs は、絞り込みモーダルが絞り込む元の全投稿。viewer はログイン中の本人（DB の値）で、見出し・⚙️ の初期値・X シェアに使う。保存すると、サーバーから新しい viewer が届く
export function MyPageView({ viewer, songs, allSongs, initialTab }: { viewer: UserProfile; songs: Song[]; allSongs: Song[]; initialTab?: CategoryId }) {
  // ログイン直後に開いたときだけ、名前を目立たせる（Google の名前のままなら ⚙️ で変えてもらうため）。画面を離れると戻る。サーバーで描くときは false
  const justLoggedIn = useSyncExternalStore(subscribeNothing, readLoginHighlight, () => false);
  useEffect(() => holdLoginHighlight(), []);
  return (
    <>
      <UserPageHeading user={viewer} highlightName={justLoggedIn} action={<ProfileEditDialog profile={viewer} />} />
      <RankingBoard songs={songs} listenSongs={allSongs} variant="mine" initialTab={initialTab} />
    </>
  );
}
