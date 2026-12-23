import { SearchIcon } from "lucide-react";
import { HeaderMenu } from "@/components/layout/header-menu";
import { HeaderLeft } from "@/components/layout/header-left";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="mx-auto flex h-14 max-w-3xl items-center gap-2 px-4">
        <HeaderLeft />
        {/* 検索は未実装 */}
        <div role="search" className="flex min-w-0 flex-1 gap-0.5">
          <Input type="search" placeholder="曲名・歌手名" aria-label="投稿済みの曲を探す" className={UI_STYLES.searchInput} />
          <Button type="submit" aria-label="探す" className={cn(UI_STYLES.headerButton, UI_STYLES.searchButton, "shrink-0")}>
            <SearchIcon className="size-5" />
          </Button>
        </div>
        <HeaderMenu />
      </div>
    </header>
  );
}
