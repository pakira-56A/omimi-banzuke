import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { IconTooltip } from "@/components/common/icon-tooltip";
import { AnalyticsChoiceProvider } from "@/components/layout/analytics-choice-provider";
import { AnalyticsNotice } from "@/components/layout/analytics-notice";
import { LoginStateProvider } from "@/components/layout/login-state";
import { MiniPlayer } from "@/components/player/mini-player";
import { PlayerProvider } from "@/components/player/player-provider";
import { AppToaster } from "@/components/common/app-toaster";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { APP_CATCHPHRASE, APP_NAME, SITE_URL } from "@/lib/constants";
import "./globals.css";
import { Kaisei_Decol, M_PLUS_Rounded_1c, RocknRoll_One } from "next/font/google";
import { MOCHIY_THIN_FAMILY } from "@/lib/mochiy-thin-faces";
import { OMIMI_THIN_FAMILY } from "@/lib/omimi-thin-faces";
import { cn } from "@/lib/utils";

// 本文・ボタン・タブ・フッター：見出し（RocknRoll One）と丸みをそろえるため、角の丸いゴシックにする。
// 可変フォントでないので、使っている太さ（normal〜extrabold）だけ読む。light はスマホで細すぎたので使わへん。semibold は近い 700 で出る。
// 先読みすると、小分けのファイルを全部（約310個）取りに行って最初の表示が重くなるので、見出しともに先読みしない
const sans = M_PLUS_Rounded_1c({
  weight: ["400", "500", "700", "800"],
  display: "swap",
  preload: false,
  variable: "--font-sans",
});
const display = RocknRoll_One({
  weight: "400",
  display: "swap",
  preload: false,
  variable: "--font-display",
});

// 部門ごとの書体（部門名とひとこと用。対応は constants.ts の CATEGORY_FONTS、つなぎは globals.css の --font-category-*）。
// 使う太さだけ読む。字の範囲ごとに分かれて配られるので、画面に出ている字の分だけ取りに行く。出ない画面もあるので先読みはしない
const kaiseiDecol = Kaisei_Decol({ weight: "700", display: "swap", preload: false, variable: "--font-kaisei-decol" });
// ドーパミンと微笑みの書体は細くした自前のファイルを使うので、小分けにしたファイル（*-thin-faces.ts）の名前を並べて渡す
const thinFonts = { "--font-omimi-thin": OMIMI_THIN_FAMILY, "--font-mochiy-thin": MOCHIY_THIN_FAMILY } as CSSProperties;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: APP_NAME,
  description: APP_CATCHPHRASE,
  // 画像は opengraph-image.png から自動で入る。ここに images を書くと、そちらが優先されてしまう
  openGraph: { siteName: APP_NAME, type: "website", locale: "ja_JP" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ja"
      className={cn("h-full antialiased", "font-sans", sans.variable, display.variable, kaiseiDecol.variable)}
      style={thinFonts}
    >
      <body className="min-h-full flex flex-col pb-[calc(4.5rem+env(safe-area-inset-bottom))]">
        <LoginStateProvider>
          <PlayerProvider>
            <SiteHeader />
            <AnalyticsChoiceProvider>
              <AnalyticsNotice />
              {children}
            </AnalyticsChoiceProvider>
            <SiteFooter />
            <MiniPlayer />
            <IconTooltip />
            <AppToaster />
          </PlayerProvider>
        </LoginStateProvider>
      </body>
    </html>
  );
}
