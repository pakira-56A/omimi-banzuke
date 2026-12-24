import { commonShareImage, renderShareImage, SHARE_IMAGE_SIZE } from "@/components/ogp/share-image";
import { HitokotoText } from "@/components/ogp/share-text";
import { getSongById } from "@/lib/dummy-songs";

export const alt = "投稿者のひとことと、お耳が中毒番付のロゴ";
export const size = SHARE_IMAGE_SIZE;
export const contentType = "image/png";

export default async function SongShareImage({ params }: { params: Promise<{ id: string }> }) {
  const comment = getSongById((await params).id)?.comment;
  if (!comment) return commonShareImage();
  return renderShareImage("DelaGothicOne-Regular.ttf", <HitokotoText text={comment} />);
}
