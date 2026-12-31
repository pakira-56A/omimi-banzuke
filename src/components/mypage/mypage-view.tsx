"use client";

import { useRef, useSyncExternalStore } from "react";
import { UserPageHeading } from "@/components/common/user-page-heading";
import { ProfileEditDialog } from "@/components/mypage/profile-edit-dialog";
import { RankingBoard } from "@/components/ranking/ranking-board";
import { takeJustLoggedIn } from "@/lib/just-logged-in";
import type { CategoryId } from "@/lib/constants";
import type { Song } from "@/lib/songs";
import type { UserProfile } from "@/lib/user-profile";

// 印はほかから書き換わらないので、変化の知らせは受け取らない
const subscribeNothing = () => () => {};

// マイページ本体。allSongs は、絞り込みモーダルが絞り込む元の全投稿。viewer はログイン中の本人（DB の値）で、見出し・⚙️ の初期値・X シェアに使う。保存すると、サーバーから新しい viewer が届く
export function MyPageView({ viewer, songs, allSongs, initialTab }: { viewer: UserProfile; songs: Song[]; allSongs: Song[]; initialTab?: CategoryId }) {
  // ログイン直後に開いたときだけ、名前を目立たせる（Google の名前のままなら ⚙️ で変えてもらうため）。画面を離れると戻る
  // 印は読むと消えるので、この画面を出している間は最初に読んだ結果を持っておく。サーバーで描くときは false
  const taken = useRef<boolean | null>(null);
  const justLoggedIn = useSyncExternalStore(
    subscribeNothing,
    () => (taken.current ??= takeJustLoggedIn()),
    () => false,
  );
  return (
    <>
      <UserPageHeading user={viewer} highlightName={justLoggedIn} action={<ProfileEditDialog profile={viewer} />} />
      <RankingBoard songs={songs} listenSongs={allSongs} variant="mine" initialTab={initialTab} />
    </>
  );
}
