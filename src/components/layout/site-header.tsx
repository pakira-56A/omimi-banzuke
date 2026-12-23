import { HeaderMenu } from "@/components/layout/header-menu";
import { HeaderLeft } from "@/components/layout/header-left";
import { HeaderSearch } from "@/components/layout/header-search";
import { getSongs } from "@/lib/dummy-songs";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="mx-auto flex h-14 max-w-3xl items-center justify-evenly gap-2 px-4">
        <HeaderLeft />
        <HeaderSearch titles={getSongs().map((song) => ({ id: song.id, title: song.title, postedBy: song.postedBy }))} />
        <HeaderMenu />
      </div>
    </header>
  );
}
