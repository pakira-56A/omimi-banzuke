"use client";

import {
  ChatCenteredDotsIcon,
  ChatCenteredIcon,
  HouseIcon,
  HouseSimpleIcon,
  HeartIcon,
  HeartbeatIcon,
  UserCircleGearIcon,
  UserCircleIcon,
} from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRequireLogin } from "@/components/layout/login-state";
import { FOOTER_NAV } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

// あるある神経衰弱と同じ：メニュー名は太字、アイコンは常に塗りつぶし、ホバーで背景色と文字・アイコン色を反転。今いる画面も反転させる
const ITEM_STYLES = {
  home: {
    Icon: HouseIcon,
    HoverIcon: HouseSimpleIcon,
    tone: UI_STYLES.footerToneHome,
  },
  post: {
    Icon: ChatCenteredIcon,
    HoverIcon: ChatCenteredDotsIcon,
    tone: UI_STYLES.footerTonePost,
  },
  favorites: {
    Icon: HeartIcon,
    HoverIcon: HeartbeatIcon,
    tone: UI_STYLES.footerToneFavorites,
  },
  mypage: {
    Icon: UserCircleIcon,
    HoverIcon: UserCircleGearIcon,
    tone: UI_STYLES.footerToneMypage,
  },
} as const;

export function SiteFooter() {
  const requireLogin = useRequireLogin();
  const pathname = usePathname();
  // ログイン後のメニューだけ、未ログインなら止める（確かめ方は login-state の1か所）
  const guard = (needsLogin: boolean) => (needsLogin ? requireLogin : undefined);
  return (
    <footer className="fixed inset-x-0 bottom-0 z-40 border-t bg-background pb-[env(safe-area-inset-bottom)]">
      <nav className="mx-auto max-w-3xl px-4 py-1">
        <ul className="grid grid-cols-4 gap-2">
          {FOOTER_NAV.map((item) => {
            const { Icon, HoverIcon, tone } = ITEM_STYLES[item.id];
            const className = `${UI_STYLES.footerItem} ${tone}`;
            const content = (
              <>
                <Icon
                  weight="fill"
                  className={`${UI_STYLES.footerIcon} group-hover:hidden`}
                  aria-hidden
                />
                <HoverIcon
                  weight="fill"
                  className={`${UI_STYLES.footerIcon} hidden group-hover:block`}
                  aria-hidden
                />
                {item.label}
              </>
            );
            return (
              <li key={item.id}>
                {item.href ? (
                  <Link
                    href={item.href}
                    className={className}
                    aria-current={pathname === item.href ? "page" : undefined}
                    onClick={guard(item.needsLogin)}
                  >
                    {content}
                  </Link>
                ) : (
                  <button type="button" className={className}>
                    {content}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </footer>
  );
}
