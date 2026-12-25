import type { UrlCheck } from "@/components/post/use-url-check";
import type { SearchResult } from "@/lib/post-result";

type Source = { videoId: string | null; searchLocked: boolean; urlLocked: boolean };

// 投稿する動画と、操作できなくする枠を決める。有効な選び方は、いつも「探す」か「URL」のどちらか一方だけ。
// URL は確認している間から「探す」を止める（確認中に候補を選ぶと、貼った URL と違う動画が投稿されるため）
export function videoSource(selectedId: string | null, url: Pick<UrlCheck, "videoId" | "checking" | "done">): Source {
  if (selectedId !== null) return { videoId: selectedId, searchLocked: false, urlLocked: true };
  return { videoId: url.done ? url.videoId : null, searchLocked: url.checking || url.done, urlLocked: false };
}

// 探している間は、前の結果を出さない（前の候補を選ぶと、画面から消えた動画が選ばれたままになるため）
export function shownResult(result: SearchResult | null, searching: boolean): SearchResult | null {
  return searching ? null : result;
}
