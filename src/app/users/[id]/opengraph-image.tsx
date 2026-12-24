import { SHARE_IMAGE_SIZE } from "@/components/ogp/share-image";
import { userShareImage } from "@/components/ogp/share-text";
import { SHARE_IMAGE } from "@/lib/constants";
import { getUserNameForShareImage } from "@/lib/share-image-data";

export const alt = SHARE_IMAGE.userAlt;
export const size = SHARE_IMAGE_SIZE;
export const contentType = "image/png";

export default async function UserImage({ params }: { params: Promise<{ id: string }> }) {
  return userShareImage(await getUserNameForShareImage((await params).id));
}
