"use client";

import { useEffect, useState } from "react";
import { LIMITS } from "@/lib/constants";
import { fetchViewCount } from "@/lib/dummy-candidates";
import { extractVideoId, isYoutubeVideoUrl } from "@/lib/youtube-url";

// 貼られた URL が YouTube の動画か、再生回数が上限以下かを調べる
export function useUrlCheck(url: string) {
  const [checked, setChecked] = useState<{ url: string; count: number } | null>(null);
  const urlTrimmed = url.trim();
  const invalid = urlTrimmed !== "" && !isYoutubeVideoUrl(url);
  const valid = urlTrimmed !== "" && !invalid;
  const checking = valid && checked?.url !== urlTrimmed;
  const over = valid && checked?.url === urlTrimmed && checked.count > LIMITS.maxViewCount;
  // 投稿に使える URL が入った
  const done = valid && !checking && !over;

  useEffect(() => {
    if (urlTrimmed === "" || !isYoutubeVideoUrl(urlTrimmed)) return;
    let cancelled = false;
    fetchViewCount(extractVideoId(urlTrimmed)).then((count) => {
      if (!cancelled) setChecked({ url: urlTrimmed, count });
    });
    return () => {
      cancelled = true;
    };
  }, [urlTrimmed]);

  return { invalid, checking, over, done, reset: () => setChecked(null) };
}

export type UrlCheck = ReturnType<typeof useUrlCheck>;
