"use client";

import { useEffect, useState } from "react";
import { checkVideoAction } from "@/app/post/actions";
import { canRetryCheck, isOutdated, orFailure, type VideoCheckResult } from "@/lib/post-result";
import { startSecondsFromUrl, videoIdFromUrl } from "@/lib/youtube-url";

// 貼られた URL の動画が投稿できるか（本当にある・再生回数が上限以下・まだ投稿されていない）を、サーバーに確かめる。
// 未ログイン（loggedIn が false）ではサーバーに聞けないので、URL の形だけを見る。ログインして戻ったあとに、ここで確かめる
export function useUrlCheck(url: string, loggedIn: boolean) {
  const [checked, setChecked] = useState<{ videoId: string; result: VideoCheckResult } | null>(null);
  // やり直した回数。同じ URL のままでも、増やすともう一度確かめる
  const [attempt, setAttempt] = useState(0);
  const videoId = videoIdFromUrl(url);
  const result = videoId !== null && checked?.videoId === videoId ? checked.result : null;

  useEffect(() => {
    if (videoId === null || !loggedIn) return;
    let cancelled = false;
    orFailure(checkVideoAction(videoId)).then((next) => {
      if (!cancelled) setChecked({ videoId, result: next });
    });
    return () => {
      cancelled = true;
    };
  }, [videoId, attempt, loggedIn]);

  return {
    videoId,
    // URL に付いていた、再生を始める秒
    startSeconds: startSecondsFromUrl(url),
    invalid: url.trim() !== "" && videoId === null,
    checking: loggedIn && videoId !== null && result === null,
    // 未ログインで動画の URL が入った（曲を確かめるのはログインしたあとだと、欄の下で伝える）
    waitingLogin: !loggedIn && videoId !== null,
    // 投稿できない理由（失敗も含む）
    error: result?.status === "error" ? result.message : null,
    // 画面が古い版のままで、確かめられなかった
    outdated: isOutdated(result),
    // 投稿済みなら、その曲の ID
    duplicateId: result?.status === "duplicate" ? result.songId : null,
    // 投稿に使える URL が入った（未ログインなら、動画の URL の形をしている）
    done: loggedIn ? result?.status === "ok" : videoId !== null,
    // 投稿できる動画の曲名・投稿者名・再生回数（入力欄の下に、サムネイルと一緒に出す）
    video: result?.status === "ok" ? { title: result.title, channel: result.channel, viewCount: result.viewCount } : null,
    // 一時的な失敗のときだけ、同じ URL のまま確かめ直せる（URL を消して貼り直さなくてよい）
    retry: canRetryCheck(result)
      ? () => {
          setChecked(null);
          setAttempt((count) => count + 1);
        }
      : null,
    reset: () => setChecked(null),
  };
}

export type UrlCheck = ReturnType<typeof useUrlCheck>;
