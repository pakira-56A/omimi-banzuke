import type { Metadata } from "next";
import { IconTooltip } from "@/components/common/icon-tooltip";
import { LoginStateProvider } from "@/components/layout/login-state";
import { MiniPlayer } from "@/components/player/mini-player";
import { PlayerProvider } from "@/components/player/player-provider";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { APP_CATCHPHRASE, APP_NAME, SITE_URL } from "@/lib/constants";
import { Toaster } from "sonner";
import "./globals.css";
import { M_PLUS_Rounded_1c, RocknRoll_One } from "next/font/google";
import { cn } from "@/lib/utils";

// 本文・ボタン・タブ・フッター：見出し（RocknRoll One）と丸みをそろえるため、角の丸いゴシックにする。
// 可変フォントでないので、使っている太さ（normal〜extrabold）だけ読む。light はスマホで細すぎたので使わへん。semibold は近い 700 で出る
const sans = M_PLUS_Rounded_1c({
  subsets: ["latin"],
  weight: ["400", "500", "700", "800"],
  display: "swap",
  variable: "--font-sans",
});
const display = RocknRoll_One({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--font-display",
});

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
    <html lang="ja" className={cn("h-full antialiased", "font-sans", sans.variable, display.variable)}>
      <body className="min-h-full flex flex-col pb-[calc(4.5rem+env(safe-area-inset-bottom))]">
        <LoginStateProvider>
          <PlayerProvider>
            <SiteHeader />
            {children}
            <SiteFooter />
            <MiniPlayer />
            <IconTooltip />
            <Toaster position="top-right" richColors />
          </PlayerProvider>
        </LoginStateProvider>
      </body>
    </html>
  );
}
