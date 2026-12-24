import { SHARE_IMAGE_SIZE } from "@/components/ogp/share-image";
import { songShareImage } from "@/components/ogp/share-text";
import { SHARE_IMAGE } from "@/lib/constants";
import { getSongForShareImage } from "@/lib/share-image-data";

export const alt = SHARE_IMAGE.songAlt;
export const size = SHARE_IMAGE_SIZE;
export const contentType = "image/png";

export default async function SongImage({ params }: { params: Promise<{ id: string }> }) {
  return songShareImage(await getSongForShareImage((await params).id));
}
