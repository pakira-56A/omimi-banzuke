import Image from "next/image";
import { Suspense } from "react";
import { NoticeToast } from "@/components/common/notice-toast";
import { LoadingMessage } from "@/components/common/status-message";
import { RankingBoard } from "@/components/ranking/ranking-board";
import { APP_CATCHPHRASE, APP_NAME } from "@/lib/constants";
import { getSongs } from "@/lib/page-data";
import { UI_STYLES } from "@/lib/ui-styles";

export default function Home() {
  return (
    <main className={UI_STYLES.pageMain}>
      {/* URL の合言葉を読むので、Suspense で包む（包まないと、ホーム全体が先に作っておけなくなる） */}
      <Suspense>
        <NoticeToast />
      </Suspense>
      <section className="space-y-2 text-center">
        <h1 className={UI_STYLES.homeLogoTitle}>
          <Image src="/logo.png" alt={APP_NAME} width={593} height={600} className={UI_STYLES.homeLogoImage} priority />
        </h1>
        <p className={UI_STYLES.catchphrase}>{APP_CATCHPHRASE}</p>
      </section>
      <Suspense fallback={<LoadingMessage />}>
        <AllSongs />
      </Suspense>
    </main>
  );
}

async function AllSongs() {
  return <RankingBoard songs={await getSongs()} />;
}
