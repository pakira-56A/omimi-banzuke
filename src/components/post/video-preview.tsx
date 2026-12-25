import type { ReactNode } from "react";
import { POST_FORM } from "@/lib/constants";
import { thumbnailUrl } from "@/lib/youtube-url";

// 動画1件の見た目（サムネイルを中央、その下に動画タイトル）。URL で投稿する側と、探して投稿する側で同じ形にする。
// children は、題名の下に足す物（チャンネル名・再生回数・ボタンなど）
export function VideoThumbTitle({ videoId, title, children }: { videoId: string; title: string; children?: ReactNode }) {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- 外部の YouTube 画像。最適化は不要 */}
      <img src={thumbnailUrl(videoId)} alt="" loading="lazy" className="aspect-video w-36 max-w-full rounded-md bg-muted object-cover" />
      <p className="max-w-full text-center text-sm font-medium break-words">{title}</p>
      {children}
    </>
  );
}

// 投稿する動画のプレビュー（入力欄の下に出す）
export function VideoPreview({ videoId, title }: { videoId: string; title: string }) {
  return (
    <div className="flex flex-col items-center gap-2" role="status" aria-label={POST_FORM.urlVideoLabel}>
      <VideoThumbTitle videoId={videoId} title={title} />
    </div>
  );
}
