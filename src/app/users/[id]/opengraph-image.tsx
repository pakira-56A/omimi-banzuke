import { commonShareImage, renderShareImage, SHARE_IMAGE_SIZE } from "@/components/ogp/share-image";
import { UserShareText } from "@/components/ogp/share-text";
import { getUserNameById } from "@/lib/mock-users";

export const alt = "投稿者の名前と「中毒中の曲はこれ！？」の文字、お耳が中毒番付のロゴ";
export const size = SHARE_IMAGE_SIZE;
export const contentType = "image/png";

export default async function UserShareImage({ params }: { params: Promise<{ id: string }> }) {
  const name = getUserNameById((await params).id);
  if (!name) return commonShareImage();
  return renderShareImage("RocknRollOne-Regular.ttf", <UserShareText name={name} />);
}
