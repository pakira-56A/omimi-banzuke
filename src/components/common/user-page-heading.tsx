import type { ReactNode } from "react";
import { UserAvatar } from "@/components/common/user-avatar";
import { XShareButton } from "@/components/ranking/x-share-button";
import { USER_PAGE } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";
import type { UserProfile } from "@/lib/user-profile";
import { buildUserShareUrl } from "@/lib/x-share";

// マイページと投稿者ページの見出しの行（アイコン＋名前と、右端に X シェア）。
// action はシェアの右に置くボタン。無い画面でも同じ幅と高さを空けて、シェアの位置をそろえる
// highlightName を付けると、名前の背景を黄色にして目立たせる（マイページのログイン直後だけ）
export function UserPageHeading({ user, suffix, action, highlightName = false }: { user: UserProfile; suffix?: string; action?: ReactNode; highlightName?: boolean }) {
  return (
    // 名前は画面の真ん中。長くてボタンに当たるときは、左の空きを使い、それでも入らなければ折り返す
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1">
      <h1 className={`col-start-2 ${UI_STYLES.userPageTitle}`}>
        <UserAvatar name={user.name} iconUrl={user.iconUrl ?? undefined} className={UI_STYLES.titleAvatar} />
        <span className={`min-w-0 text-balance wrap-anywhere ${highlightName ? UI_STYLES.missing : ""}`}>
          {user.name}
          {suffix}
        </span>
      </h1>
      <div className="flex items-center gap-1 justify-self-end">
        <XShareButton href={buildUserShareUrl(user.name, user.id)} label={USER_PAGE.shareLabel} tip={USER_PAGE.shareTip(user.name)} filled />
        {action ?? <span aria-hidden="true" className={UI_STYLES.gearButtonSpace} />}
      </div>
    </div>
  );
}
