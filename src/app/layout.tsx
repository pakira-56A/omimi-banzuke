import type { Metadata } from "next";
import { IconTooltip } from "@/components/common/icon-tooltip";
import { MockAuthProvider } from "@/components/layout/mock-auth";
import { MiniPlayer } from "@/components/player/mini-player";
import { PlayerProvider } from "@/components/player/player-provider";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { APP_NAME } from "@/lib/constants";
import { Toaster } from "sonner";
import "./globals.css";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = {
  title: APP_NAME,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" className={cn("h-full antialiased", "font-sans", geist.variable)}>
      <body className="min-h-full flex flex-col pb-[calc(4.5rem+env(safe-area-inset-bottom))]">
        <MockAuthProvider>
          <PlayerProvider>
            <SiteHeader />
            {children}
            <SiteFooter />
            <MiniPlayer />
            <IconTooltip />
            <Toaster position="top-right" richColors />
          </PlayerProvider>
        </MockAuthProvider>
      </body>
    </html>
  );
}
