import { CirclePlus, House, UserRound } from "lucide-react";
import Link from "next/link";
import { FOOTER_NAV } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

// あるある神経衰弱と同じ：メニュー名は太字、アイコンは線画→ホバーで塗りつぶし＋背景色と文字色を反転
const ITEM_STYLES = {
  home: { Icon: House, tone: UI_STYLES.footerToneHome },
  post: { Icon: CirclePlus, tone: UI_STYLES.footerTonePost },
  mypage: { Icon: UserRound, tone: UI_STYLES.footerToneMypage },
} as const;

export function SiteFooter() {
  return (
    <footer className="fixed inset-x-0 bottom-0 z-40 border-t bg-background pb-[env(safe-area-inset-bottom)]">
      <nav className="mx-auto max-w-3xl px-4 py-1">
        <ul className="grid grid-cols-3 gap-2">
          {FOOTER_NAV.map((item) => {
            const { Icon, tone } = ITEM_STYLES[item.id];
            const className = `${UI_STYLES.footerItem} ${tone}`;
            const content = (
              <>
                <Icon className={UI_STYLES.footerIcon} aria-hidden />
                {item.label}
              </>
            );
            return (
              <li key={item.id}>
                {item.href ? (
                  <Link href={item.href} className={className}>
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
