import { POST_FORM } from "@/lib/constants";
import { thumbnailUrl } from "@/lib/youtube-url";

// 動画のサムネイル（URL で投稿する側と、探して投稿する側で同じ大きさにする）
export function VideoThumb({ videoId }: { videoId: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- 外部の YouTube 画像。最適化は不要
  return <img src={thumbnailUrl(videoId)} alt="" loading="lazy" className="aspect-video w-36 max-w-full shrink-0 rounded-md bg-muted object-cover" />;
}

// 投稿する動画のプレビュー（入力欄の下に出す。サムネイルを中央、その下に動画タイトル。タイトルが折り返すときは左ぞろえ）
export function VideoPreview({ videoId, title }: { videoId: string; title: string }) {
  return (
    <div className="flex flex-col items-center gap-2" role="status" aria-label={POST_FORM.urlVideoLabel}>
      <VideoThumb videoId={videoId} />
      <p className="max-w-full text-left text-sm font-medium break-words">{title}</p>
    </div>
  );
}
