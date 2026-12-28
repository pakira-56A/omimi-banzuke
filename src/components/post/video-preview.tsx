import { VideoChannel, VideoViews } from "@/components/common/video-meta";
import { POST_FORM } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";
import { thumbnailUrl } from "@/lib/youtube-url";

// 動画のサムネイル（URL で投稿する側と、探して投稿する側で同じ大きさにする）
export function VideoThumb({ videoId }: { videoId: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- 外部の YouTube 画像。最適化は不要
  return <img src={thumbnailUrl(videoId)} alt="" loading="lazy" className="aspect-video w-36 max-w-full shrink-0 rounded-md bg-muted object-cover" />;
}

type Props = { videoId: string; title: string; channel: string; viewCount: number };

// 投稿する動画のプレビュー（入力欄の下に出す。サムネイルを中央、その下に左ぞろえで動画タイトル、さらに下に動画の投稿者名と再生回数）
export function VideoPreview({ videoId, title, channel, viewCount }: Props) {
  return (
    <div className="flex flex-col gap-2" role="status" aria-label={POST_FORM.urlVideoLabel}>
      <div className={UI_STYLES.thumbCenterRow}>
        <VideoThumb videoId={videoId} />
      </div>
      <p className="text-left text-sm font-medium break-words">{title}</p>
      <div className={UI_STYLES.videoMetaRow}>
        <VideoChannel channel={channel} />
        <VideoViews viewCount={viewCount} />
      </div>
    </div>
  );
}
