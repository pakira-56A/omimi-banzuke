import { SHARE_IMAGE_SIZE } from "@/components/ogp/share-image";
import { userShareImage } from "@/components/ogp/share-text";
import { SHARE_IMAGE } from "@/lib/constants";
import { getUserNameById } from "@/lib/mock-users";

export const alt = SHARE_IMAGE.userAlt;
export const size = SHARE_IMAGE_SIZE;
export const contentType = "image/png";

export default async function UserImage({ params }: { params: Promise<{ id: string }> }) {
  return userShareImage(getUserNameById((await params).id));
}
