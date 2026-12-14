import { SearchIcon } from "lucide-react";
import Link from "next/link";
import { HeaderMenu } from "@/components/layout/header-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { APP_NAME } from "@/lib/constants";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="mx-auto flex h-14 max-w-3xl items-center gap-2 px-4">
        <Link href="/" className="shrink-0 font-bold" aria-label={APP_NAME}>
          <span className="text-2xl md:hidden">👂</span>
          <span className="hidden md:inline">👂 {APP_NAME}</span>
        </Link>
        {/* ログインは未実装 */}
        <Button variant="outline" aria-label="Googleでログイン">
          <span className="sm:hidden">ログイン</span>
          <span className="hidden sm:inline">Googleログイン</span>
        </Button>
        {/* 検索は未実装 */}
        <div role="search" className="relative min-w-0 flex-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input type="search" placeholder="曲名・歌手名" aria-label="投稿済みの曲を探す" className="pl-8" />
        </div>
        <HeaderMenu />
      </div>
    </header>
  );
}
