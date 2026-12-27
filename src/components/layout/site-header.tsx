import { connection } from "next/server";
import { HeaderMenu } from "@/components/layout/header-menu";
import { HeaderLeft } from "@/components/layout/header-left";
import { HeaderSearch, type Suggestion } from "@/components/layout/header-search";
import { logError } from "@/lib/log-error";
import { getSongs } from "@/lib/page-data";
import { UI_STYLES } from "@/lib/ui-styles";

export function SiteHeader() {
  return (
    <header className={UI_STYLES.headerBar}>
      <div className="mx-auto flex h-14 max-w-3xl items-center justify-evenly gap-2 px-4">
        <div className={UI_STYLES.headerLeftSlot}>
          <HeaderLeft />
        </div>
        {/* 待たずに渡す。曲が届く前から検索の欄は出しておく */}
        <HeaderSearch titles={getSuggestions()} />
        <HeaderMenu />
      </div>
    </header>
  );
}

// 検索の候補になる全投稿。ヘッダーは全画面にあるので、取れなくても画面ごと止めず null を渡す（検索の欄がメッセージを出す）
async function getSuggestions(): Promise<Suggestion[] | null> {
  // ビルド中はここで止まる。下の catch に入れると、ビルドの中断まで「取れなかった」と数えてしまう
  await connection();
  try {
    return (await getSongs()).map(({ id, title, postedBy, channel }) => ({ id, title, postedBy, channel }));
  } catch (error) {
    logError(error, "検索の候補を取れなかった");
    return null;
  }
}
