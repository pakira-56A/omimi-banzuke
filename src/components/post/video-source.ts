import type { UrlCheck } from "@/components/post/use-url-check";
import type { PostedSong, SearchResult } from "@/lib/post-result";

// startSeconds は、再生を始める秒。URL から選んだときだけ入る
type Source = { videoId: string | null; startSeconds?: number; searchLocked: boolean; urlLocked: boolean };

// 投稿する動画と、操作できなくする枠を決める。有効な選び方は、いつも「探す」か「URL」のどちらか一方だけ。
// URL は確認している間から「探す」を止める（確認中に候補を選ぶと、貼った URL と違う動画が投稿されるため）
export function videoSource(selectedId: string | null, url: Pick<UrlCheck, "videoId" | "startSeconds" | "checking" | "done">): Source {
  if (selectedId !== null) return { videoId: selectedId, searchLocked: false, urlLocked: true };
  return { ...(url.done ? { videoId: url.videoId, startSeconds: url.startSeconds } : { videoId: null }), searchLocked: url.checking || url.done, urlLocked: false };
}

// 探している間は、前の結果を出さない（前の候補を選ぶと、画面から消えた動画が選ばれたままになるため）
export function shownResult(result: SearchResult | null, searching: boolean): SearchResult | null {
  return searching ? null : result;
}

// 探した言葉に当てはまる投稿済みの曲。YouTube の候補が出たときも、回数が尽きた・失敗したときも出す
export function shownPosted(result: SearchResult | null): PostedSong[] {
  return result?.posted ?? [];
}
